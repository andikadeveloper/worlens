import { refreshSeconds, type Query, type Route } from '@worlens/contracts'
import { withTransaction, type Database } from '@worlens/database'

// A reader can finish paging one response across a commit, never across generations.
export function read(pool: Database, route: Route, q: Query) {
  return withTransaction(pool, async (client) => {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const {
      rows: [release],
    } = await client.query(
      `SELECT digest AS generation, published_at AS "publishedAt",
      checked_at AS "checkedAt", activated_at AS "activatedAt", attempted_at AS "attemptedAt",
      failed AS "checkFailed", paused, now()-checked_at > $1 * interval '1 second' AS overdue
      FROM live.current_release`,
      [refreshSeconds * 2],
    )
    if (!release) return { status: 503, body: { error: 'unavailable' } }
    const common = { version: 1, historical: true, ...release }
    if (route === 'freshness') return { status: 200, body: common }
    const { limit = 100, offset = 0 } = q
    const bounds = [limit + 1, offset]
    let rows: Record<string, unknown>[]
    let topic
    if (route === 'observations') {
      const metadata = await client.query('SELECT metadata FROM live.current_topics WHERE id=$1', [
        q.topic,
      ])
      topic = metadata.rows[0]?.metadata
      if (!topic) return { status: 404, body: { error: 'not_found' } }
      rows = (
        await client.query(
          `SELECT country, year, value, low, high FROM live.current_observations
        WHERE topic=$3 AND ($4::text IS NULL OR country=$4) AND ($5::text IS NULL OR year=$5)
        ORDER BY country,year LIMIT $1 OFFSET $2`,
          [...bounds, q.topic, q.country, q.year],
        )
      ).rows
    } else if (route === 'countries') {
      rows = (
        await client.query(
          `SELECT id,name,ST_X(center::geometry) AS lon,ST_Y(center::geometry) AS lat,
        ST_Distance(center,ST_SetSRID(ST_Point($4,$5),4326)::geography)/1000 AS "distanceKm"
        FROM live.current_countries WHERE $3::text IS NULL OR id=$3
        ORDER BY "distanceKm",id LIMIT $1 OFFSET $2`,
          [...bounds, q.id, q.lon, q.lat],
        )
      ).rows
    } else {
      const result = await client.query(
        `SELECT metadata FROM live.current_topics
        WHERE $3::text IS NULL OR id=$3 ORDER BY id LIMIT $1 OFFSET $2`,
        [...bounds, q.id],
      )
      rows = result.rows.map(({ metadata }) => {
        const { id, source, url, credit, terms, years, code, scope, note, definition, unit } =
          metadata
        return route === 'topics'
          ? metadata
          : { id, source, url, credit, terms, years, code, scope, note, definition, unit }
      })
    }
    return {
      status: 200,
      body: {
        ...common,
        topic,
        offset,
        limit,
        hasMore: rows.length > limit,
        items: rows.slice(0, limit),
      },
    }
  })
}
