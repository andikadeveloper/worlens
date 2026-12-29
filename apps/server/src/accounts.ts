import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { chmod, realpath, stat } from 'node:fs/promises'
import { createServer, type IncomingMessage } from 'node:http'
import { z } from 'zod'
import { accountStore } from './account-db.ts'
import { dirname, resolve } from 'node:path'

const ids = (pattern: RegExp) =>
  z
    .array(z.string().regex(pattern))
    .max(256)
    .refine((a) => new Set(a).size === a.length)
const keys = ids(/^[a-z0-9][a-z0-9-]{0,95}$/)
const profile = z.strictObject({
  topics: keys,
  countries: ids(/^[A-Z]{3}$/),
  regions: keys,
  formats: keys,
  level: z.enum(['', 'beginner', 'intermediate', 'advanced']),
  following: ids(/^(?:[A-Z]{3}|[a-z0-9][a-z0-9-]{0,95})$/),
  saved: keys,
  hidden: keys,
})
const remove = z.strictObject({ version: z.int().nonnegative() })
const replace = remove.extend({ profile })

// After schema validation, compare the wire structure with the parsed object's
// round trip. Ignore whitespace and string spelling (including escaped keys),
// but keep every member separator and the sole numeric token, version. A
// duplicate member disappears on parse; a rounded revision changes spelling.
const structure = (json: string) => json.replace(/"(?:[^"\\]|\\.)*"|\s+/g, '')

async function change(req: IncomingMessage) {
  const chunks: Buffer[] = []
  let length = 0
  try {
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      length += chunk.length
      if (length > 65536) return 413
      chunks.push(chunk)
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))
    const body: unknown = JSON.parse(text)
    const parsed = (req.method === 'PUT' ? replace : remove).safeParse(body)
    if (!parsed.success || structure(text) !== structure(JSON.stringify(body))) return 400
    return parsed.data
  } catch {
    return 400
  }
}

export async function startAccounts(env: NodeJS.ProcessEnv) {
  const {
    WL_ACCOUNT_SOCKET: path,
    WL_ACCOUNT_ORIGIN: origin,
    WL_ACCOUNT_ISSUER: issuer,
    WL_ACCOUNT_PORT: port,
    WL_ACCOUNT_PASSWORD: password,
  } = env
  if (
    !path ||
    resolve(path) !== path ||
    path.includes('\0') ||
    Buffer.byteLength(path) > 103 ||
    !origin ||
    new URL(origin).origin !== origin ||
    !origin.startsWith('https://') ||
    !issuer ||
    !issuer.startsWith('https://') ||
    new URL(issuer).username ||
    new URL(issuer).password ||
    /[?#]/.test(issuer) ||
    !port ||
    !/^[1-9]\d{0,4}$/.test(port) ||
    Number(port) > 65535 ||
    !password
  )
    throw Error('Invalid account settings')
  const dir = dirname(path)
  const info = await stat(dir)
  if (
    (await realpath(dir)) !== dir ||
    info.uid !== process.getuid?.() ||
    info.gid !== process.getgid?.() ||
    info.mode & 0o027
  )
    throw Error('Unsafe socket directory')

  const store = accountStore(Number(port), password, issuer)
  // Version zero cannot distinguish two accounts with no saved row. Bind
  // creation to the checked identity without exposing it to the browser.
  const checks = new Map<string, { key: string; expires: number }>()
  // Reads share a marker until a write replaces it. A late empty snapshot
  // must not mint another ticket, even if the new row has since been erased.
  const active = new Map<string, { readers: number } | 'writing'>()
  const server = createServer({
    requestTimeout: 15000,
    headersTimeout: 10000,
    maxHeaderSize: 8192,
    joinDuplicateHeaders: true,
  })
  server.on('request', async (req, res) => {
    const send = (status: number, body: unknown) => {
      res.writeHead(status, {
        'Cache-Control': 'private, no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
      })
      res.end(JSON.stringify(body))
    }
    const subject = req.headers['x-worlens-subject']
    if (typeof subject !== 'string' || !/^[a-zA-Z0-9._:@|-]{1,255}$/.test(subject))
      return send(401, { error: 'unauthorized' })
    if (req.url !== '/api/account/v1/profile') return send(404, { error: 'not_found' })
    const { method, headers } = req
    if (method !== 'GET' && method !== 'PUT' && method !== 'DELETE') {
      res.setHeader('Allow', 'GET, PUT, DELETE')
      return send(405, { error: 'method_not_allowed' })
    }
    const site = headers['sec-fetch-site']
    if (
      headers.host !== new URL(origin).host ||
      (site !== undefined && site !== 'same-origin') ||
      (headers.origin !== origin &&
        !(method === 'GET' && headers.origin === undefined && site === 'same-origin'))
    )
      return send(403, { error: 'forbidden' })
    if (
      method !== 'GET' &&
      (headers['content-encoding'] ||
        !/^application\/json(?:;\s*charset=utf-8)?$/i.test(headers['content-type'] ?? ''))
    )
      return send(415, { error: 'expected_json' })
    const action = method === 'GET' ? undefined : await change(req)
    if (typeof action === 'number') return send(action, { error: 'invalid_request' })
    const current = active.get(subject)
    if (current === 'writing') return send(409, { error: 'conflict' })
    if (!current && active.size >= 1024) return send(503, { error: 'unavailable' })
    if (action && 'profile' in action && action.version === 0) {
      const checked = checks.get(subject)
      if (checked && checked.expires <= performance.now()) {
        checks.delete(subject)
        return send(409, { error: 'conflict' })
      }
      if (!checked || headers['x-worlens-create'] !== checked.key)
        return send(409, { error: 'conflict' })
      checks.delete(subject) // Claim once, before the database await, even on failure.
    }
    const marker = action ? 'writing' : (current ?? { readers: 0 })
    if (marker !== 'writing') marker.readers++
    active.set(subject, marker)
    try {
      const result = await store.sync(subject, action)
      if (active.get(subject) !== marker) return send(409, { error: 'conflict' })
      if (result && action) checks.delete(subject)
      if (result?.version === 0 && !action) {
        const now = performance.now()
        for (const [id, item] of checks) if (item.expires <= now) checks.delete(id)
        if (!checks.has(subject) && checks.size >= 1024) return send(503, { error: 'unavailable' })
        const ticket = checks.get(subject) ?? {
          key: randomBytes(24).toString('hex'),
          expires: now + 300000,
        }
        checks.set(subject, ticket)
        res.setHeader('X-Worlens-Create', ticket.key)
      }
      return result ? send(200, result) : send(409, { error: 'conflict' })
    } catch {
      return send(503, { error: 'unavailable' })
    } finally {
      if (active.get(subject) === marker && (marker === 'writing' || --marker.readers === 0))
        active.delete(subject)
    }
  })
  server.listen({ path })
  await once(server, 'listening')
  const close = async () => {
    server.close()
    await once(server, 'close')
    await store.close()
  }
  try {
    await chmod(path, 0o660)
  } catch (error) {
    await close()
    throw error
  }
  return close
}

if (import.meta.main) {
  process.umask(0o077)
  try {
    const close = await startAccounts(process.env)
    const stop = () => {
      process.off('SIGINT', stop)
      process.off('SIGTERM', stop)
      close().catch(() => {
        process.exitCode = 1
      })
    }
    process.on('SIGINT', stop)
    process.on('SIGTERM', stop)
  } catch {
    process.exitCode = 1
  }
}
