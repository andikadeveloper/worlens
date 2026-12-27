// Mounted only in the disposable worker container by integration.mjs.
import assert from 'node:assert/strict'
import test from 'node:test'
import { database, publish } from '../../packages/database/src/index.ts'
import { read } from '../../apps/server/src/read.ts'
import { snapshot } from '../../apps/worker/src/snapshot.ts'

async function isolated(pool: ReturnType<typeof database>) {
  const marker = process.env.WL_TEST_MARKER
  assert.ok(marker && /^[0-9a-f]{64}$/.test(marker))
  const result = await pool.query(
    `select shobj_description(oid,'pg_database') as marker from pg_database where datname=current_database()`,
  )
  assert.equal(result.rows[0].marker, marker)
}
test('direct writer inserts require matching JSON string ids and finite bounds', async (t) => {
  assert.equal(process.env.PGHOST, 'db')
  const pool = database('writer')
  t.after(() => pool.end())
  await isolated(pool)
  const digest = 'a'.repeat(64)
  await pool.query('insert into live.releases(digest) values ($1)', [digest])
  try {
    const topic = (id: string, metadata: object) =>
      pool.query('insert into live.topics(digest,id,metadata) values ($1,$2,$3)', [
        digest,
        id,
        metadata,
      ])
    for (const [id, metadata] of [
      ['missing', {}],
      ['null', { id: null }],
      ['wrong', { id: 'other' }],
      ['42', { id: 42 }],
      ['true', { id: true }],
      ['array', { id: ['array'] }],
      ['object', { id: {} }],
    ] as const) {
      await t.test(`reject ${JSON.stringify(metadata)} for ${id}`, async () => {
        await assert.rejects(topic(id, metadata), { code: '23514' })
      })
    }
    await topic('0', { id: '0' })
    const observation = (year: number, low: number | null, high: number | null) =>
      pool.query(
        `insert into live.observations(digest,topic,country,year,value,low,high)
         values ($1,'0','IDN',$2,0,$3,$4)`,
        [digest, year, low, high],
      )
    await observation(2000, null, null)
    await observation(2001, 0, 0)
    await observation(2002, -1, 1)
    const invalid = [
      [-Infinity, 1],
      [Infinity, 1],
      [NaN, 1],
      [-1, -Infinity],
      [-1, Infinity],
      [-1, NaN],
      [null, 1],
      [-1, null],
      [1, 2],
      [-2, -1],
    ]
    for (const [index, [low, high]] of invalid.entries()) {
      await t.test(`reject [${low}, ${high}] for zero`, async () => {
        await assert.rejects(observation(2010 + index, low, high), { code: '23514' })
      })
    }
  } finally {
    await pool.query('delete from live.releases where digest=$1', [digest])
  }
})
test('publish the actual public edition to PostGIS and recheck idempotently', async (t) => {
  assert.equal(process.env.PGHOST, 'db')
  const pool = database('writer')
  t.after(() => pool.end())
  await isolated(pool)
  const count = async () =>
    (await pool.query('select count(*)::int as n from live.observations')).rows[0].n
  assert.equal(await count(), 0)
  const data = snapshot()
  assert.equal(await publish(pool, () => data), 'published')
  assert.equal(await count(), data.observations.length)
  assert.equal(await publish(pool, () => data), 'unchanged')
  assert.equal(await count(), data.observations.length)
  assert.equal(
    (
      await pool.query(
        'select count(*)::int as n from live.countries where ST_SRID(center::geometry)=4326',
      )
    ).rows[0].n,
    239,
  )
})

test('a concurrent or failed refresh cannot replace verified data; rollback persists until resume', async (t) => {
  assert.equal(process.env.PGHOST, 'db')
  const pool = database('writer')
  t.after(() => pool.end())
  await isolated(pool)
  const state = async () => (await pool.query('select * from live.state')).rows[0]
  const initial = await state()
  assert.ok(initial.active)
  const lock = await pool.connect()
  try {
    await lock.query('begin')
    await lock.query('select * from live.state for update')
    assert.equal(await publish(pool, () => assert.fail('second publisher ran')), 'busy')
  } finally {
    await lock.query('rollback')
    lock.release()
  }
  const data = snapshot()
  // Duplicate a real observation to force a late SQL primary-key error.
  await assert.rejects(
    publish(pool, () => ({ ...data, observations: [...data.observations, data.observations[0]] })),
    { code: '23505' },
  )
  assert.equal((await state()).active, initial.active)
  assert.equal((await state()).failed, true)
  assert.equal((await pool.query('select count(*)::int as n from live.releases')).rows[0].n, 1)
  // Different ordering of the same public source gives a second revision without inventing values.
  assert.equal(
    await publish(pool, () => ({ ...data, topics: data.topics.toReversed() })),
    'published',
  )
  assert.notEqual((await state()).active, initial.active)
  assert.equal((await state()).failed, false)
  const { control } = await import('../../packages/database/src/index.ts')
  await control(pool, 'rollback')
  assert.equal((await state()).active, initial.active)
  assert.equal(await publish(pool, () => assert.fail('rollback overwritten')), 'paused')
  await control(pool, 'resume')
  assert.equal(await publish(pool, () => data), 'unchanged')
})

for (const role of ['reader', 'writer'] as const) {
  test(`in-flight ${role} disconnect rejects without losing the publication or process`, async (t) => {
    assert.equal(process.env.PGHOST, 'db')
    const writer = database('writer')
    t.after(() => writer.end())
    await isolated(writer)
    assert.ok(process.env.WL_READER_PASSWORD)
    const password = process.env.PGPASSWORD
    process.env.PGPASSWORD = process.env.WL_READER_PASSWORD
    const reader = database('reader')
    process.env.PGPASSWORD = password
    t.after(() => reader.end())
    await isolated(reader)
    const pool = role === 'reader' ? reader : writer
    const state = async () =>
      (
        await writer.query(`SELECT to_jsonb(s) AS state,
        (SELECT jsonb_agg(r ORDER BY digest) FROM live.releases r) AS releases FROM live.state s`)
      ).rows[0]
    const before = await state()
    assert.ok(before.state.active)
    const data = snapshot()
    const candidate = { ...data, countries: data.countries.toReversed() }
    // Cut the real socket after dispatch, not between requests. The writer has already
    // inserted a candidate and changed the active pointer inside its transaction.
    const client = await pool.connect()
    const listeners = client.listenerCount('error')
    const query = client.query
    const target = role === 'reader' ? 'SELECT digest' : 'DELETE FROM live.releases'
    let interrupted = false
    t.mock.method(client, 'query', (sql: string, ...args: unknown[]) => {
      const pending = Reflect.apply(query, client, [sql, ...args])
      if (sql.startsWith(target)) {
        interrupted = true
        client.connection.stream.destroy()
      }
      return pending
    })
    client.release()
    await assert.rejects(
      role === 'reader' ? read(reader, 'freshness', {}) : publish(writer, () => candidate),
      /Connection terminated unexpectedly/,
    )
    assert.ok(interrupted)
    assert.equal(pool.idleCount, 0)
    // The backend may still be pruning when the socket closes. Wait for its
    // transaction to release the row, or SKIP LOCKED could correctly return busy.
    if (role === 'writer') await writer.query('SELECT active FROM live.state FOR UPDATE')
    assert.deepEqual(await state(), before)
    const recovered = await read(reader, 'freshness', {})
    assert.equal(recovered.status, 200)
    assert.equal(recovered.body.generation, before.state.active)
    if (role === 'writer') {
      assert.equal(await publish(writer, () => candidate), 'published')
      assert.notEqual((await state()).state.active, before.state.active)
      assert.equal(await publish(writer, () => data), 'published')
    }
    const reused = await pool.connect()
    try {
      assert.ok(reused !== client, 'pool reused the disconnected client')
      assert.equal(reused.listenerCount('error'), listeners)
    } finally {
      reused.release()
    }
  })
}
