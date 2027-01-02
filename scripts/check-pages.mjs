import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import {
  installFiles,
  installLinks,
  offlinePanel,
  scriptTag,
  serviceWorker,
  installScript,
  readerScripts,
  scriptPath,
  integrity,
} from './offline.mjs'

function regularBytes(root, name) {
  const parts = name.split('/')
  let path = root
  for (const part of parts.slice(0, -1)) {
    if (!/^[a-zA-Z0-9_-]+$/.test(part)) throw Error('Unsafe path')
    path = join(path, part)
    if (!lstatSync(path).isDirectory()) throw Error('Unsafe directory')
  }
  if (!/^[\w.-]+$/.test(parts.at(-1))) throw Error('Unsafe filename')
  const file = join(root, name)
  const info = lstatSync(file)
  if (!info.isFile() || info.nlink !== 1 || info.size > 32 * 1024 * 1024) throw Error('Unsafe file')
  return readFileSync(file)
}
const decode = (bytes) => new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
export function regularFile(root, name) {
  return decode(regularBytes(root, name))
}

export function scriptTags(files) {
  return readerScripts
    .map(
      (name) =>
        `<script src="./${scriptPath(name, files[name])}" integrity="${integrity(files[name])}"></script>`,
    )
    .join('\n    ')
}
export function policy(files) {
  const hashes = [
    ...readerScripts.map((name) => files[name]),
    installScript.replace(/\r\n?/g, '\n'),
  ].map((js) => `'${integrity(js)}'`)
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hashes.join(' ')}; style-src 'unsafe-inline'; font-src data:; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'" />`
}
function publicText(text) {
  if (
    !text.trim() ||
    text.includes('\0') ||
    /private preview|\/home\/|trycloudflare\.com|\blocalhost\b|127\.0\.0\.1|\[::1\]|x-preview-key|__Host-worlens|file:\/\/|\/session\b|config-4588|snapshot\.gz|-----BEGIN [\w ]*PRIVATE KEY|\b(?:ghp_|github_pat_)|\bBearer\s+\S+|[?&](?:key|token|api_key)=/i.test(
      text,
    )
  )
    throw Error('Empty, binary or private content')
}
function publicData(value) {
  if (typeof value === 'string' && value.trim()) {
    publicText(value)
    if (
      /^H4sI[A-Za-z0-9+/=]{15,}$/.test(value) ||
      /\/api\/(?:atlas-updates|v1\/(?:profile|stories|status))(?:$|[?#/])/i.test(value)
    )
      throw Error('Unexpected private payload or endpoint')
  }
  if (!value || typeof value !== 'object') return
  for (const [key, item] of Object.entries(value)) {
    if (/^(?:history|histories|leaders)$/i.test(key) && !(Array.isArray(item) && item.length === 0))
      throw Error('Unexpected private records')
    if (/^(?:api[_-]?key|token|secret|password|authorization|snapshot|preview[_-]?key)$/i.test(key))
      throw Error('Unexpected private field')
    if ((key === 'sample' && item !== true) || (key === 'reportingEnabled' && item !== false))
      throw Error('Unexpected private edition')
    publicData(item)
  }
}
function parse(text) {
  try {
    return JSON.parse(text)
  } catch {
    throw Error('Invalid public JSON')
  }
}
export function checkReader(files) {
  const html = files['index.html']
  for (const name of ['index.html', ...readerScripts]) {
    if (Buffer.byteLength(files[name]) >= 1_900_000) throw Error(`Crawl budget exceeded: ${name}`)
    publicText(files[name])
  }
  if (
    html.match(/<script\b/gi)?.length !== 3 ||
    !html.includes(scriptTags(files)) ||
    !html.includes(scriptTag)
  )
    throw Error('Unexpected reader scripts')
  const source = [html, ...readerScripts.map((name) => files[name])].join('\n')
  if (/\/api\/(?:atlas-updates|v1\/(?:profile|status))\b/i.test(source))
    throw Error('Unexpected private endpoint')
  const head = html.split('</head>')[0]
  if (!head.includes(policy(files))) throw Error('Invalid reader script policy')
  if (
    !head.includes('<title>Worlens: Your Window to the World</title>') ||
    !head.includes('name="description"') ||
    !head.includes(`<link rel="canonical" href="${base}" />`) ||
    !head.includes('rel="icon"') ||
    !head.includes(installLinks) ||
    !html.includes(offlinePanel) ||
    /noindex/i.test(head) ||
    !html.includes('Community Edition · Historical data') ||
    !files['reader.js'].includes('const sample = true, reportingEnabled = false;')
  )
    throw Error('Not the indexable Community reader')
  const payloads = [...source.matchAll(/const worlensAtlas = '([A-Za-z0-9+/=]+)';/g)]
  if (payloads.length !== 1) throw Error('Expected one atlas payload')
  const bytes = Buffer.from(payloads[0][1], 'base64')
  if (bytes.toString('base64') !== payloads[0][1]) throw Error('Invalid atlas encoding')
  const raw = new TextDecoder('utf-8', { fatal: true }).decode(
    gunzipSync(bytes, { maxOutputLength: 64 * 1024 * 1024 }),
  )
  publicText(raw)
  const data = parse(raw)
  publicData(data)
  const [globe, , places, topics] = data
  if (
    !Object.keys(places).length ||
    Object.keys(places).length !== globe.objects.countries.geometries.length ||
    !['oil', 'routes', 'earthquakes'].every((key) => Object.keys(topics[key]?.rows ?? {}).length)
  )
    throw Error('Missing core atlas data')
}
// Source-controlled only. Never infer a publishing host from the environment or request.
export function siteRoot(host) {
  if (host === '') return 'https://andikadeveloper.github.io/worlens/'
  if (
    typeof host !== 'string' ||
    host.length > 253 ||
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)
  )
    throw Error('Invalid custom hostname')
  const url = new URL(`https://${host}/`)
  if (url.hostname !== host) throw Error('Invalid custom hostname')
  return url.href
}
export const base = siteRoot('')
const api = /^api\/(?:[A-Za-z0-9][\w-]*\/){0,6}[A-Za-z0-9][\w-]*\.json$/
const embed = /^embed\/[a-z0-9][a-z0-9-]*\/index\.html$/
const seo =
  /^(?:courses\/[a-z][a-z0-9-]*\/index|read\/(?:nickel|hormuz|china|income|population|api)\/index|api\/v1\/index|(?:country|topic)\/(?:[A-Za-z0-9][\w-]*\/)?[A-Za-z0-9][\w-]*)\.html$/
function allowed(name) {
  return (
    !/(?:^|[\/_-])(?:private|secret|snapshot|session|preview|leaders|history)(?:[\/._-]|$)/i.test(
      name,
    ) &&
    (api.test(name) || seo.test(name) || embed.test(name) || name === 'sitemap.xml')
  )
}
export function checkExtra(name, text) {
  if (!allowed(name)) throw Error('Unexpected public path')
  publicText(text)
  if (api.test(name)) {
    const data = parse(text)
    if (!data || typeof data !== 'object' || !Object.keys(data).length)
      throw Error('Empty API data')
    publicData(data)
    return
  }
  if (
    /<\s*(?:script|iframe|object|embed|base|form|!entity)\b|\son\w+\s*=|javascript:|http-equiv\s*=\s*["']?refresh|noindex/i.test(
      text,
    )
  )
    throw Error('Unexpected active content')
  if (seo.test(name) || embed.test(name)) {
    if (
      embed.test(name) &&
      !text
        .split('</head>')[0]
        .includes(
          `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`,
        )
    )
      throw Error('Invalid embed policy')
    if (!/^\s*<!doctype html>/i.test(text) || !/<title>[^<]+<\/title>/i.test(text))
      throw Error('Invalid landing page')
  } else {
    const locations = [...text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
    if (
      !text.includes('<urlset') ||
      !text.includes('</urlset>') ||
      !locations.length ||
      locations.some(([, url]) => !url.startsWith(base) || !new URL(url).href.startsWith(base))
    )
      throw Error('Invalid sitemap')
  }
}

const required = [
  'index.html',
  ...readerScripts,
  'LICENSE',
  'NOTICE',
  'THIRD_PARTY_NOTICES.md',
  '.nojekyll',
  'sw.js',
  ...Object.keys(installFiles),
]
export function extras(root, site = false) {
  const files = {}
  if (!site && !lstatSync(root, { throwIfNoEntry: false })) return files
  if (!lstatSync(root).isDirectory()) throw Error('Unsafe public directory')
  function visit(prefix) {
    const entries = readdirSync(join(root, prefix), { withFileTypes: true })
    if (!entries.length) throw Error('Empty public directory')
    for (const entry of entries) {
      const name = prefix + entry.name
      if (site && required.includes(name)) continue
      if (entry.isDirectory()) {
        if (
          !/^(?:api|country|topic)(?:\/[A-Za-z0-9][\w-]*){0,6}$/.test(name) &&
          !/^read(?:\/(?:nickel|hormuz|china|income|population|api))?$/.test(name) &&
          !/^(?:courses|embed)(?:\/[a-z0-9][a-z0-9-]*)?$/.test(name)
        )
          throw Error('Unexpected directory path')
        visit(name + '/')
      } else {
        if (!entry.isFile() || !allowed(name)) throw Error('Unsafe public path')
        const text = regularFile(root, name)
        checkExtra(name, text)
        files[name] = text
      }
    }
  }
  visit('')
  return files
}
const digest = (text) => createHash('sha256').update(text).digest('hex')
const credits = {
  LICENSE: 'Apache License',
  NOTICE: 'Worlens',
  'THIRD_PARTY_NOTICES.md': '/andikadeveloper/worlens/blob/',
}
// Bind one sample of each generated family to the root.
const families = ['api/', 'country/', 'courses/', 'topic/', 'embed/', 'read/', 'sitemap.xml']
export function probeTags(files) {
  const names = Object.keys(files).sort()
  const sample = families
    .map((prefix) => names.find((name) => name.startsWith(prefix)))
    .filter(Boolean)
  return [...Object.keys(credits), ...sample]
    .map((name) => `<meta name="worlens-check" content="${name} ${digest(files[name])}" />`)
    .join('\n    ')
}
function checkFile(name, text) {
  if (Object.hasOwn(credits, name)) {
    publicText(text)
    if (!text.includes(credits[name])) throw Error(`Missing credit: ${name}`)
  } else checkExtra(name, text)
}
export function checkSite(root, expected) {
  const files = extras(root, true)
  const html = regularFile(root, 'index.html')
  files['index.html'] = html
  for (const name of readerScripts) files[name] = regularFile(root, name)
  checkReader(files)
  files['.nojekyll'] = regularFile(root, '.nojekyll')
  if (files['.nojekyll'] !== '') throw Error('Expected empty .nojekyll')
  for (const name of Object.keys(credits)) {
    files[name] = regularFile(root, name)
    checkFile(name, files[name])
  }
  for (const [name, expectedBytes] of Object.entries(installFiles)) {
    const bytes = regularBytes(root, name)
    if (!bytes.equals(Buffer.from(expectedBytes))) throw Error(`Invalid install asset: ${name}`)
    files[name] = expectedBytes
  }
  if (!html.includes(probeTags(files))) throw Error('Probe digest mismatch')
  files['sw.js'] = regularFile(root, 'sw.js')
  if (expected !== undefined && !isDeepStrictEqual(files, expected))
    throw Error('Staged files differ from expected Pages output')
  if (files['sw.js'] !== serviceWorker(files)) throw Error('Invalid offline worker')
  return digest(html)
}

async function get(name, request) {
  const url = new URL(name === 'index.html' ? '' : name.replace(/\/index\.html$/, '/'), base)
  url.searchParams.set('check', Date.now().toString())
  const response = await request(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
    credentials: 'omit',
  })
  if (response.status !== 200) throw Error(`${name}: HTTP ${response.status}`)
  const type = (response.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase()
  if (
    (name.endsWith('.js') && !['text/javascript', 'application/javascript'].includes(type)) ||
    (name.endsWith('.png') && type !== 'image/png') ||
    (name.endsWith('.webmanifest') &&
      !['application/manifest+json', 'application/json'].includes(type)) ||
    (name.endsWith('.html') && type !== 'text/html') ||
    (name.endsWith('.json') && type !== 'application/json')
  )
    throw Error(`Wrong media type: ${name}`)
  const chunks = []
  let length = 0
  for await (const chunk of response.body) {
    length += chunk.length
    if (length > 32 * 1024 * 1024) throw Error('Oversized response')
    chunks.push(chunk)
  }
  return name.endsWith('.png') ? Buffer.concat(chunks) : decode(Buffer.concat(chunks))
}
export async function checkLive(expected = '', request = fetch) {
  const html = await get('index.html', request)
  if (expected && digest(html) !== expected) throw Error('Live reader digest differs from release')
  const offline = { 'index.html': html, ...installFiles }
  await Promise.all(
    readerScripts.map(async (name) => {
      offline[name] = await get(name, request)
    }),
  )
  checkReader(offline)
  const checks = new Map(Object.keys(credits).map((name) => [name, null]))
  const seen = new Set()
  for (const [, name, hash] of html.matchAll(
    /<meta name="worlens-check" content="([^" ]+) ([a-f0-9]{64})" \/>/g,
  )) {
    if (!Object.hasOwn(credits, name) && !allowed(name)) throw Error('Invalid probe path')
    const family = families.find((prefix) => name.startsWith(prefix)) ?? name
    if (seen.has(family)) throw Error('Too many probes')
    seen.add(family)
    checks.set(name, hash)
  }
  for (const [name, value] of Object.entries(installFiles)) checks.set(name, digest(value))
  await Promise.all(
    [...checks].map(async ([name, hash]) => {
      const text = await get(name, request)
      if (hash && digest(text) !== hash) throw Error(`Live digest differs: ${name}`)
      if (!Object.hasOwn(installFiles, name)) checkFile(name, text)
      if (Object.hasOwn(credits, name)) offline[name] = text
    }),
  )
  if ((await get('sw.js', request)) !== serviceWorker(offline))
    throw Error('Invalid live offline worker')
  return digest(html)
}
async function main() {
  const [mode, expected] = process.argv.slice(2)
  if (mode && mode !== '--live')
    throw Error('Usage: node scripts/check-pages.mjs [--live [sha256]]')
  if (mode) return checkLive(expected)
  // The live monitor runs without the build dependencies installed.
  const { currentRevision, expectedFiles } = await import('./package-pages.mjs')
  return checkSite('pages', expectedFiles(process.cwd(), currentRevision()))
}
if (import.meta.main)
  main().then(console.log, (error) => {
    console.error(error)
    process.exitCode = 1
  })
