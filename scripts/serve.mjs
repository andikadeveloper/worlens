// Loopback preview for the static export. No workspace files or proxying.
import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { extname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
const output = (path) => realpath(fileURLToPath(new URL(path, import.meta.url)))
const atlas = await output('../out/explore/')
const feed = await output('../out/feed/')
const directory = await output('../out/public-extra/')
const events = await output('../apps/web/out/')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.txt': 'text/plain',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
const port = Number(process.argv[2] ?? 3000)
createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname)
    const [base, relative] = path.startsWith('/feed/')
      ? [feed, path.slice('/feed/'.length)]
      : path.startsWith('/explore/')
        ? [atlas, path.slice('/explore/'.length)]
        : path.startsWith('/public-extra/')
          ? [directory, path.slice('/public-extra/'.length)]
          : [events, path]
    const file = await realpath(join(base, relative, path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(base + sep) || !Object.hasOwn(types, extname(file))) throw Error()
    const data = await readFile(file)
    res
      .writeHead(200, {
        'Content-Type': types[extname(file)],
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy':
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'none'",
      })
      .end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log(`Worlens: http://127.0.0.1:${port}`))
