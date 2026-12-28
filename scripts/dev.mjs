// Serve only the portable reader. A fresh worker sees changed modules and JSON on reload.
import { createServer } from 'node:http'
import { Worker, isMainThread, parentPort } from 'node:worker_threads'
import { feedFirst } from './build-atlas.mjs'

function compile() {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url))
    worker.once('message', resolve)
    worker.once('error', reject)
    worker.once('exit', () => reject(Error('Reader exited without output')))
  })
}

if (!isMainThread) {
  const { buildAtlas } = await import('./build-atlas.mjs')
  parentPort.postMessage(buildAtlas())
} else {
  let pending
  const server = createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    const path = req.url.split('?')[0]
    if (!['/', '/explore/', '/feed/'].includes(path)) return res.writeHead(404).end()
    try {
      pending ??= compile().finally(() => {
        pending = undefined
      })
      const reader = await pending
      res
        .writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer',
          'Content-Security-Policy':
            "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        })
        .end(req.method === 'HEAD' ? undefined : path === '/feed/' ? feedFirst(reader) : reader)
    } catch (error) {
      console.error(error)
      res.writeHead(500).end('Atlas build failed. See your terminal.')
    }
  })
  server.listen(Number(process.argv[2] ?? 3000), '127.0.0.1', () =>
    console.log(`http://127.0.0.1:${server.address().port}/`),
  )
}
