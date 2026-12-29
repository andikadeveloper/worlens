import { randomUUID } from 'node:crypto'
import { readFile, realpath } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isRoute, query } from '@worlens/contracts'
import { database } from '@worlens/database'
import { read } from './read.ts'
import { policy } from './policy.ts'
import { feedApi } from './feeds.ts'
import { loadEvidence } from './evidence.ts'
import { updateApi } from './updates.ts'

const pool = database('reader')
const feeds = feedApi(pool, process.env)
const root = await realpath(fileURLToPath(new URL('../../../out/', import.meta.url)))
const reader = await readFile(join(root, 'hosted/index.html'))
const markets = process.env.WL_ENABLE_MARKETS === '1'
const atlas =
  process.env.WL_ENABLE_GDELT === '1'
    ? Buffer.from(reader.toString('utf8').replace('<body>', '<body data-news>'))
    : reader
const atlasPolicy = policy(atlas.toString('utf8'), false, markets)
const evidence = await loadEvidence()
const updates = updateApi(evidence.places, process.env)
const prefix = '/api/live/v1/'

// Match only the atlas and the directories emitted by publish-index. No file browser.
async function asset(path: string) {
  if (['/', '/index.html', '/explore/', '/explore/index.html'].includes(path)) return atlas
  if (
    !/^\/(?:api\/v1\/(?:[a-z0-9-]+\.json|places\/[A-Z]{3}\.json|(?:index\.html)?)|(?:country|topic|read|embed)\/[A-Za-z0-9-]+\/(?:index\.html)?)$/.test(
      path,
    )
  )
    return
  const file = await realpath(
    join(root, 'public-extra', path, path.endsWith('/') ? 'index.html' : ''),
  ).catch(() => null)
  if (file?.startsWith(join(root, 'public-extra') + sep)) return readFile(file)
}
const server = createServer(
  { requestTimeout: 15000, headersTimeout: 10000, maxHeaderSize: 8192, joinDuplicateHeaders: true },
  async (req, res) => {
    const requestId = randomUUID(),
      start = Date.now()
    let route = 'other'
    res.setHeader('X-Request-Id', requestId)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
    res.on('finish', () =>
      console.log(
        JSON.stringify({
          event: 'request',
          requestId,
          route,
          status: res.statusCode,
          ms: Date.now() - start,
        }),
      ),
    )
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(body))
    }
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        const reporting = req.url?.split('?', 1)[0] === prefix + 'reporting'
        res.setHeader('Allow', reporting ? 'GET' : 'GET, HEAD')
        return send(405, { error: 'method_not_allowed' })
      }
      const raw = req.url ?? ''
      if (raw.length > 2048 || !raw.startsWith('/') || raw.includes('#'))
        return send(400, { error: 'invalid_request' })
      const path = raw.split('?')[0]
      if (path === '/healthz' || path === '/readyz') {
        route = path.slice(1)
        if (
          path === '/readyz' &&
          !(await pool.query('SELECT 1 FROM live.current_release')).rowCount
        )
          return send(503, { error: 'unavailable' })
        return send(200, { ok: true })
      }
      if (path.startsWith(prefix + 'updates/')) {
        route = 'updates'
        const result = await updates(raw)
        if (result.status === 429) res.setHeader('Retry-After', '1')
        return send(result.status, result.body)
      }
      const historical = evidence(raw)
      if (historical !== undefined) {
        route = 'evidence'
        return send(historical.status, historical.body)
      }
      if (path.startsWith(prefix)) {
        const name = path.slice(prefix.length)
        if (markets && name === 'markets') {
          route = name
          if (raw !== path) return send(400, { error: 'invalid_query' })
          return send(200, { enabled: true })
        }
        const feed = await feeds(name, req)
        if (feed) {
          route = name
          if (feed.status === 401) res.setHeader('WWW-Authenticate', 'Bearer')
          if (feed.status === 405) res.setHeader('Allow', 'GET')
          if (feed.status === 429) res.setHeader('Retry-After', name === 'reporting' ? '10' : '1')
          return send(feed.status, feed.body)
        }
        if (!isRoute(name)) return send(404, { error: 'not_found' })
        route = name
        const params = query(name, new URLSearchParams(raw.slice(path.length)))
        if (!params) return send(400, { error: 'invalid_query' })
        if (pool.waitingCount >= 32) {
          res.setHeader('Retry-After', '1')
          return send(429, { error: 'busy' })
        }
        const result = await read(pool, name, params)
        return send(result.status, result.body)
      }
      route = 'static'
      const bytes = await asset(path)
      if (!bytes) return send(404, { error: 'not_found' })
      const embed = path.startsWith('/embed/')
      res.setHeader('Content-Security-Policy', bytes === atlas ? atlasPolicy : policy(null, embed))
      res.writeHead(200, {
        'Content-Type': path.endsWith('.json')
          ? 'application/json; charset=utf-8'
          : 'text/html; charset=utf-8',
        'Content-Length': bytes.length,
      })
      res.end(req.method === 'HEAD' ? undefined : bytes)
    } catch {
      send(503, { error: 'unavailable' })
    }
  },
)
server.maxConnections = 256
server.setTimeout(30000)
server.listen(8080, process.env.HOST ?? '127.0.0.1', () =>
  console.log(JSON.stringify({ event: 'listening', port: 8080 })),
)
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => server.close(() => void pool.end()))
