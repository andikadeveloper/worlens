import { bounded } from './updates.ts'
import { readBulletin } from '../../../packages/domain/src/news.ts'
import { timingSafeEqual } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import { requestReporting } from '@worlens/providers'

type Edition = {
  provider: string
  url: string
  attribution: string
  source_at: Date
  fetched_at: Date
  expires_at: Date
  sha256: string
  items: unknown[]
}
type Reader = {
  waitingCount: number
  query(sql: string, values: string[]): Promise<{ rows: Edition[] }>
}
type Request = Pick<IncomingMessage, 'method' | 'url' | 'headers'>
const unavailable = { status: 503, body: { error: 'unavailable' } }
const disabled = { status: 404, body: { error: 'not_found' } }
const invalid = { status: 400, body: { error: 'invalid_query' } }

function reporting(env: NodeJS.ProcessEnv, clock: () => number) {
  const token = env.WL_REPORTING_TOKEN
  let next = 0
  return async (req: Request) => {
    if (env.WL_ENABLE_REPORTING !== '1' || !token || !/^[a-f0-9]{64}$/.test(token)) return disabled
    if (req.method !== 'GET') return { status: 405, body: { error: 'method_not_allowed' } }
    if (req.url?.includes('?')) return invalid
    const auth = req.headers.authorization
    if (
      !auth ||
      !/^Bearer [a-f0-9]{64}$/.test(auth) ||
      !timingSafeEqual(Buffer.from(auth.slice(7)), Buffer.from(token))
    )
      return { status: 401, body: { error: 'unauthorized' } }
    if (
      req.headers['x-worlens-request'] !== 'reporting' ||
      req.headers.purpose ||
      req.headers['sec-purpose']
    )
      return { status: 400, body: { error: 'explicit_request_required' } }
    // Reserve before awaiting: concurrent requests and failures consume the same budget.
    const start = clock()
    if (start < next) return { status: 429, body: { error: 'busy' } }
    next = start + 10_000
    try {
      const { status, expiresAt, provenance, records } = await requestReporting({ requested: true })
      const now = Date.now()
      if (status !== 'fresh' || !(now < Date.parse(expiresAt))) return unavailable
      const items = records.filter((record) => now < Date.parse(record.publicAt) + 7 * 86_400_000)
      return { status: 200, body: { version: 1, status, expiresAt, provenance, items } }
    } catch {
      return unavailable
    }
  }
}

export function feedApi(
  pool: Reader,
  env: NodeJS.ProcessEnv,
  clock = () => performance.now(),
  directory = '/var/lib/worlens-indicators',
) {
  const reports = reporting(env, clock)
  return async (name: string, req: Request) => {
    if (name === 'news') {
      if (env.WL_ENABLE_GDELT !== '1') return disabled
      if (req.url?.includes('?')) return invalid
      if (req.method !== 'GET' && req.method !== 'HEAD')
        return { status: 405, body: { error: 'method_not_allowed' } }
      try {
        const data = readBulletin(
          JSON.parse((await bounded(directory, 'news.json')).toString('utf8')),
        )
        if (Date.now() - Date.parse(data.fetchedAt) > 86400000) return unavailable
        return { status: 200, body: data }
      } catch {
        return unavailable
      }
    }
    if (name === 'reporting') return reports(req)
    if (name !== 'earthquakes' && name !== 'indicators') return
    const usgs = name === 'earthquakes'
    if ((usgs ? env.WL_ENABLE_USGS : env.WL_ENABLE_WDI) !== '1') return disabled
    if (req.url?.includes('?')) return invalid
    if (pool.waitingCount >= 32) return { status: 429, body: { error: 'busy' } }
    const provider = usgs ? 'usgs' : 'world-bank'
    const {
      rows: [edition],
    } = await pool.query('SELECT * FROM feeds.fresh WHERE provider=$1', [provider])
    const now = Date.now()
    if (
      !edition ||
      edition.provider !== provider ||
      !(edition.source_at.getTime() <= now && now < edition.expires_at.getTime())
    )
      return unavailable
    const { url, attribution, source_at, fetched_at, expires_at, sha256, items } = edition
    return {
      status: 200,
      body: {
        version: 1,
        status: 'fresh',
        expiresAt: expires_at,
        provenance: {
          provider,
          url,
          attribution,
          sourceAt: source_at,
          fetchedAt: fetched_at,
          sha256,
        },
        items,
      },
    }
  }
}
