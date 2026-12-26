// Isolated preview only. TLS and rate limiting belong at the edge. Bind to loopback.
import { createServer } from 'node:http'
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildAtlas } from './build-atlas.mjs'
const ttl = 12 * 60 * 60
const storyPort = 4311
const dedicatedOrigin = `http://127.0.0.1:${storyPort}`
const keyFormat = /^[a-f0-9]{64}$/
function page(html) {
  const hashes = Array.from(
    html.matchAll(/<script>([\s\S]*?)<\/script>/g),
    (m) => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64')}'`,
  )
  return {
    html,
    csp: `default-src 'none'; script-src ${hashes.join(' ')}; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
  }
}
function validateAccess(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config))
    throw Error('Invalid preview configuration')
  const { keys, storyOrigin } = config
  if (
    !Array.isArray(keys) ||
    !keys.length ||
    keys.some((k) => typeof k !== 'string' || !keyFormat.test(k))
  )
    throw Error('Missing or invalid access keys')
  if ('storyOrigin' in config) {
    if (storyOrigin !== dedicatedOrigin)
      throw Error(`Expected local story service at ${dedicatedOrigin}`)
    if (config.port === storyPort) throw Error('Preview listener port conflicts with story service')
  }
}
export function preview(config) {
  validateAccess(config)
  const { keys, demo, atlas, gate, storyOrigin } = config
  const publicPage = page(demo),
    privatePage = page(atlas),
    login = page(gate)
  const sessions = new Map()
  const cookie = (value, seconds) =>
    `__Host-worlens=${value}; Path=/; Max-Age=${seconds}; Secure; HttpOnly; SameSite=Strict`
  return createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store, no-transform')
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Frame-Options', 'DENY')
    const end = (code) => res.writeHead(code).end()
    const send = (doc) =>
      res
        .writeHead(200, {
          'Content-Security-Policy': doc.csp,
          'Content-Type': 'text/html; charset=utf-8',
        })
        .end(req.method === 'HEAD' ? undefined : doc.html)
    try {
      const id = /(?:^|;\s*)__Host-worlens=([0-9a-f]{64})(?:;|$)/.exec(
        req.headers.cookie || '',
      )?.[1]
      const now = Date.now()
      const active = sessions.get(id) > now
      if (req.url === '/session') {
        if (req.headers['sec-fetch-site'] !== 'same-origin') return end(403)
        if (req.method === 'DELETE') {
          sessions.delete(id)
          res.setHeader('Set-Cookie', cookie('', 0))
          return end(204)
        }
        if (req.method !== 'POST') return end(405)
        const key = req.headers['x-preview-key']
        if (
          !keyFormat.test(key) ||
          !keys.some((k) => timingSafeEqual(Buffer.from(key), Buffer.from(k)))
        )
          return end(403)
        for (const [sid, expires] of sessions) if (expires <= now) sessions.delete(sid)
        sessions.delete(id)
        if (sessions.size >= 128) return end(429)
        const sid = randomBytes(32).toString('hex')
        sessions.set(sid, now + ttl * 1000)
        res.setHeader('Set-Cookie', cookie(sid, ttl))
        return end(204)
      }
      if (!['GET', 'HEAD'].includes(req.method)) return end(405)
      if (req.url === '/readyz') return end(204)
      if (req.url === '/') return send(publicPage)
      if (req.url === '/preview/') return send(active ? privatePage : login)
      if (!/^\/api\/v1\/stories(?:\?|$)/.test(req.url)) return end(404)
      if (!active) return end(401)
      const params = new URLSearchParams(req.url.split('?').slice(1).join('?'))
      const country = params.get('country')
      if (
        [...params.keys()].some(
          (k) => !['country', 'limit'].includes(k) || params.getAll(k).length !== 1,
        ) ||
        params.get('limit') !== '100' ||
        (country !== null && (!country.trim() || country.length > 100))
      )
        return end(400)
      if (!storyOrigin) return end(404)
      const target = new URL('/api/v1/stories', storyOrigin)
      target.searchParams.set('limit', '100')
      if (country) target.searchParams.set('country', country)
      const upstream = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(7000) })
      if (!upstream.ok) return end(upstream.status === 429 ? 429 : 502)
      const { data } = await upstream.json()
      if (!Array.isArray(data) || data.length > 100) return end(502)
      const rows = data.map(
        ({
          country,
          title,
          publisher,
          publishedAt,
          expiresAt,
          topic,
          author,
          kind,
          license,
          licenseUrl,
          url,
        }) => ({
          country,
          title,
          publisher,
          publishedAt,
          expiresAt,
          topic,
          author,
          kind,
          license,
          licenseUrl,
          url,
        }),
      )
      return res
        .writeHead(200, { 'Content-Type': 'application/json' })
        .end(JSON.stringify({ data: rows }))
    } catch {
      if (!res.headersSent) end(502)
      else res.destroy()
    }
  })
}
function requireAbsolute(path, label) {
  if (typeof path !== 'string' || !isAbsolute(path) || path.includes('\0'))
    throw Error(`Expected absolute ${label} path`)
}
export function readSnapshot(config) {
  validateAccess(config)
  const { snapshot, sha256, port } = config
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid loopback port')
  requireAbsolute(snapshot, 'snapshot')
  if (typeof sha256 !== 'string' || !keyFormat.test(sha256)) throw Error('Invalid snapshot digest')
  const data = readFileSync(snapshot)
  if (createHash('sha256').update(data).digest('hex') !== sha256)
    throw Error('Unapproved snapshot bytes')
  return data
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  requireAbsolute(process.argv[2], 'configuration')
  const config = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const data = readSnapshot(config)
  const demo = buildAtlas().replace(
    'Community Edition · Historical data',
    'Community Edition · Historical data · <a style="color:inherit" href="/preview/">Open private preview →</a>',
  )
  const atlas = buildAtlas(data, !!config.storyOrigin)
    .replace(
      'Private preview · dated snapshot',
      'Private preview · dated snapshot · <button style="color:inherit;font:inherit" id="signout">Sign out</button>',
    )
    .replace(
      '</body>',
      `<script>document.getElementById('signout').onclick=async()=>{const r=await fetch('/session',{method:'DELETE'});if(r.ok)location.replace('/')}</script></body>`,
    )
  const gate = readFileSync(new URL('../atlas/access.html', import.meta.url), 'utf8')
  preview({ ...config, demo, atlas, gate }).listen(config.port, '127.0.0.1')
}
