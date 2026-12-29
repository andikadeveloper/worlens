import { createHash, randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
import type { Database } from '@worlens/database'

// Resolve the workspace's pinned driver from its declaring package. Never use
// the reader/writer pool or its environment for the independent account DB.
const { Pool }: { Pool: new (options: Record<string, unknown>) => Database } = createRequire(
  import.meta.resolve('@worlens/database'),
)('pg')

// A live revision is opaque, not a per-user counter that could be replayed
// after deletion or a session change. No tombstone survives erasure.
function revision(previous: number) {
  let value: number
  do {
    value = Number(randomBytes(8).readBigUInt64BE() & BigInt(Number.MAX_SAFE_INTEGER))
  } while (value === 0 || value === previous)
  return value
}

const empty = { version: 0, profile: null }
export function accountStore(port: number, password: string, issuer: string) {
  const pool = new Pool({
    host: '127.0.0.1',
    port,
    user: 'wl_account',
    database: 'worlens_accounts',
    password,
    max: 6,
    connectionTimeoutMillis: 2000,
    statement_timeout: 2500,
    query_timeout: 4000,
    idleTimeoutMillis: 15000,
    options: '-c search_path=pg_catalog',
  })
  // Idle connection errors must not terminate the listener or disclose details.
  pool.on('error', () => {})
  return {
    close: () => pool.end(),
    async sync(subject: string, action?: { version: number; profile?: unknown }) {
      if (pool.waitingCount >= 24) throw Error('Busy')
      const owner = createHash('sha256')
        .update(JSON.stringify([issuer, subject]))
        .digest()
      type Row = { version: string; profile: unknown }
      if (!action) {
        const { rows } = await pool.query<Row>(
          'SELECT version, profile FROM accounts.profiles WHERE owner=$1',
          [owner],
        )
        return rows.length ? { version: Number(rows[0].version), profile: rows[0].profile } : empty
      }
      if (action.profile === undefined) {
        if (action.version === 0) {
          const { rowCount } = await pool.query('SELECT 1 FROM accounts.profiles WHERE owner=$1', [
            owner,
          ])
          return rowCount ? null : empty
        }
        const { rowCount } = await pool.query(
          'DELETE FROM accounts.profiles WHERE owner=$1 AND version=$2',
          [owner, action.version],
        )
        return rowCount ? empty : null
      }
      const next = revision(action.version)
      const { rows } =
        action.version === 0
          ? await pool.query<Row>(
              `INSERT INTO accounts.profiles(owner,profile,version) VALUES ($1,$2,$3)
         ON CONFLICT (owner) DO NOTHING RETURNING version,profile`,
              [owner, action.profile, next],
            )
          : await pool.query<Row>(
              `UPDATE accounts.profiles SET profile=$2, version=$4
         WHERE owner=$1 AND version=$3 RETURNING version,profile`,
              [owner, action.profile, action.version, next],
            )
      return rows.length ? { version: Number(rows[0].version), profile: rows[0].profile } : null
    },
  }
}
