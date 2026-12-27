import { createHash } from 'node:crypto'
import pg from 'pg'
import type { Snapshot } from '@worlens/contracts'

export function database(role: 'reader' | 'writer') {
  const { PGHOST, PGDATABASE, PGPASSWORD } = process.env
  if (!PGHOST || !PGPASSWORD || PGDATABASE !== 'worlens')
    throw Error('Missing database configuration')
  const pool = new pg.Pool({
    host: PGHOST,
    database: PGDATABASE,
    password: PGPASSWORD,
    user: 'atlas_' + role,
    max: role === 'reader' ? 10 : 2,
    connectionTimeoutMillis: 2500,
    idleTimeoutMillis: 15000,
    statement_timeout: role === 'reader' ? 3000 : 30000,
    idle_in_transaction_session_timeout: 30000,
  })
  pool.on('error', () => console.error(JSON.stringify({ event: 'pool_error', role })))
  return pool
}
export type Database = ReturnType<typeof database>

// pg-pool removes its idle error listener while a client is checked out. A
// dropped socket both rejects the query and emits an independent client error.
export async function withTransaction<T>(
  pool: Database,
  run: (client: pg.PoolClient) => Promise<T>,
) {
  const client = await pool.connect()
  let disconnect: Error | undefined
  const onError = (error: Error) => {
    disconnect ??= error
  }
  client.on('error', onError)
  let result: T
  try {
    result = await run(client)
  } finally {
    // End read-only transactions and any unfinished write. A failed cleanup
    // must discard the connection without hiding the original query error.
    try {
      if (!disconnect && client.getTransactionStatus() !== 'I') await client.query('ROLLBACK')
    } catch (error) {
      disconnect ??= error as Error
    }
    client.off('error', onError)
    client.release(disconnect)
  }
  if (disconnect) throw disconnect
  return result
}

async function insert(client: pg.PoolClient, digest: string, data: Snapshot) {
  await client.query('INSERT INTO live.releases(digest) VALUES ($1)', [digest])
  await client.query(
    `INSERT INTO live.topics SELECT $1,meta->>'id',meta
    FROM jsonb_array_elements($2::jsonb) meta`,
    [digest, JSON.stringify(data.topics)],
  )
  await client.query(
    `INSERT INTO live.countries SELECT $1,id,name,ST_SetSRID(ST_Point(lon,lat),4326)::geography
    FROM jsonb_to_recordset($2::jsonb) AS c(id text,name text,lon float8,lat float8)`,
    [digest, JSON.stringify(data.countries)],
  )
  await client.query(
    `INSERT INTO live.observations SELECT $1,o.*
    FROM jsonb_to_recordset($2::jsonb) AS o(topic text,country text,year text,value float8,low float8,high float8)`,
    [digest, JSON.stringify(data.observations)],
  )
}

export function publish(pool: Database, load: () => Snapshot) {
  return withTransaction(pool, (client) => publishSnapshot(client, load))
}
async function publishSnapshot(client: pg.PoolClient, load: () => Snapshot) {
  try {
    await client.query('BEGIN')
    const {
      rows: [state],
    } = await client.query('SELECT active,previous,paused FROM live.state FOR UPDATE SKIP LOCKED')
    if (!state || state.paused) {
      await client.query('ROLLBACK')
      return state ? 'paused' : 'busy'
    }
    await client.query('SAVEPOINT candidate')
    const data = load()
    const digest = createHash('sha256').update(JSON.stringify(data)).digest('hex')
    if (digest !== state.active) {
      if (digest !== state.previous) await insert(client, digest, data)
      await client.query(
        'UPDATE live.state SET previous=active,active=$1,activated_at=clock_timestamp()',
        [digest],
      )
      await client.query('DELETE FROM live.releases WHERE digest NOT IN ($1,coalesce($2,$1))', [
        digest,
        state.active,
      ])
    }
    await client.query('UPDATE live.releases SET checked_at=clock_timestamp() WHERE digest=$1', [
      digest,
    ])
    await client.query('UPDATE live.state SET failed=false,attempted_at=clock_timestamp()')
    await client.query('COMMIT')
    return digest === state.active ? 'unchanged' : 'published'
  } catch (error) {
    // Retain the state lock through error recording. A stale failure cannot
    // overwrite a success from a concurrent publisher.
    try {
      await client.query('ROLLBACK TO SAVEPOINT candidate')
      await client.query('UPDATE live.state SET failed=true,attempted_at=clock_timestamp()')
      await client.query('COMMIT')
    } catch {
      // withTransaction handles rollback or discards the disconnected client.
    }
    throw error
  }
}
export async function control(pool: Database, action: 'rollback' | 'resume') {
  const result = await pool.query(
    action === 'rollback'
      ? `UPDATE live.state SET active=previous, previous=active, paused=true, activated_at=clock_timestamp()
      WHERE previous IS NOT NULL AND NOT paused`
      : 'UPDATE live.state SET paused=false WHERE paused',
  )
  if (!result.rowCount) throw Error('Transition not available')
}
