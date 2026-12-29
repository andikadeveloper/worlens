import { crc32, deflateSync } from 'node:zlib'
import { createHash } from 'node:crypto'

function uint(value) {
  const bytes = Buffer.alloc(4)
  bytes.writeUInt32BE(value)
  return bytes
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([uint(data.length), body, uint(crc32(body))])
}

// Rasterize the tilted Meridian mark from atlas/imprint.svg on navy, without
// system fonts, native image dependencies or mutable binary source assets.
function icon(size) {
  const paper = [7, 29, 44],
    ink = [145, 239, 219],
    gold = [255, 207, 116]
  const row = 1 + size * 3
  const pixels = Buffer.alloc(row * size)
  function marked(x, y) {
    const dot = (x - 20) ** 2 + (y + 19) ** 2
    if (dot <= 8.5 ** 2) return dot <= 5.5 ** 2
    const u = 0.882948 * x + 0.469472 * y,
      v = Math.abs(0.882948 * y - 0.469472 * x)
    const radius = u * u + v * v
    if (radius > 29.3 ** 2) return false
    if (radius >= 25.7 ** 2 || v <= 1.8 || Math.abs(v - 13 - 4 * (u / 22) ** 2) <= 1.8) return true
    return (u / 14.3) ** 2 + (v / 29.3) ** 2 <= 1 && (u / 10.7) ** 2 + (v / 25.7) ** 2 >= 1
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const fill = (x / size - 0.75) ** 2 + (y / size - 0.2625) ** 2 < 0.09 ** 2 ? gold : ink
      let coverage = 0
      for (const dy of [0.25, 0.75])
        for (const dx of [0.25, 0.75]) {
          if (marked(((x + dx) / size - 0.5) * 80, ((y + dy) / size - 0.5) * 80)) coverage++
        }
      for (let i = 0; i < 3; i++)
        pixels[y * row + 1 + 3 * x + i] = paper[i] + ((fill[i] - paper[i]) * coverage) / 4
    }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint(size), uint(size), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
const sizes = [192, 512]
export const installFiles = {
  'manifest.webmanifest':
    JSON.stringify(
      {
        name: 'Worlens: Your Window to the World',
        short_name: 'Worlens',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#071d2c',
        theme_color: '#071d2c',
        icons: sizes.map((size) => ({
          src: `./icon-${size}.png`,
          type: 'image/png',
          sizes: `${size}x${size}`,
        })),
      },
      null,
      2,
    ) + '\n',
  ...Object.fromEntries(sizes.map((size) => [`icon-${size}.png`, icon(size)])),
}
export const installLinks = `<link rel="manifest" href="./manifest.webmanifest" />
    <link rel="apple-touch-icon" href="./icon-192.png" />
    <style>
      #offline { margin:0 auto 3rem; padding:0 1rem; max-width:42rem; color:var(--muted) }
      #offline summary { padding:12px 0; border-top:1px solid var(--line); font-weight:bold }
      #offline p { margin-bottom:.75rem }
      html:lang(en) #offline [lang=id], html:lang(id) #offline [lang=en] { display:none }
    </style>`

export const offlinePanel = `<details id="offline">
      <summary><span lang="en">Install Worlens &amp; read offline</span><span lang="id">Pasang Worlens &amp; baca luring</span></summary>
      <p role="status"></p>
      <p><button class="pill" type="button" disabled><span lang="en">Check for updates</span><span lang="id">Periksa pembaruan</span></button></p>
      <div lang="en">
        <p>Stay online until you see “Ready offline”. The globe, country comparisons and credits are saved in this browser. External links and the data directory need a connection.</p>
        <p>For a shortcut, choose Install app in the browser menu, or Share → Add to Home Screen on iPhone. Check for updates online. When an update is ready, close every Worlens window and tab, then reopen.</p>
        <p>To remove the copy, uninstall the app and clear site data in your browser. This can also erase saved views and preferences.</p>
      </div>
      <div lang="id">
        <p>Tetap terhubung sampai muncul “Siap digunakan luring”. Globe, perbandingan negara, dan kredit disimpan di peramban ini. Tautan eksternal dan direktori data memerlukan koneksi.</p>
        <p>Untuk membuat pintasan, pilih Instal aplikasi di menu peramban atau Bagikan → Tambahkan ke Layar Utama di iPhone. Periksa pembaruan saat daring. Jika pembaruan siap, tutup semua jendela dan tab Worlens, lalu buka kembali.</p>
        <p>Untuk menghapus salinan, hapus aplikasi dan bersihkan data situs di peramban. Tampilan tersimpan dan preferensi juga bisa terhapus.</p>
      </div>
      <a href="./LICENSE">LICENSE</a> · <a href="./NOTICE">NOTICE</a> · <a href="./THIRD_PARTY_NOTICES.md">THIRD_PARTY_NOTICES.md</a>
    </details>`

// Keep the two original scripts byte-identical. This third, hash-pinned script
// only exists on Pages. Don't depend on a browser-specific install prompt.
export const installScript = `(() => {
  const status = document.querySelector('#offline [role=status]')
  const unavailable = ['Offline copy unavailable. Try again online.', 'Salinan luring tidak tersedia. Coba lagi saat daring.']
  let message = unavailable
  function render() {
    status.textContent = message[document.documentElement.lang === 'id' ? 1 : 0]
  }
  function show(next) { message = next; render() }
  new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['lang'] })
  render()
  const canonical = document.querySelector('link[rel=canonical]')
  if (!isSecureContext || !('serviceWorker' in navigator) || !canonical || !['https:', 'http:'].includes(location.protocol)) return
  const target = new URL(canonical.href)
  if (new URL('./', location.href).pathname !== target.pathname || (location.protocol === 'https:' && location.origin !== target.origin)) return
  const workers = navigator.serviceWorker
  show(['Preparing offline copy…', 'Menyiapkan salinan luring…'])
  workers.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(registration => {
    const button = document.querySelector('#offline button')
    function failed() {
      if (!workers.controller) return show(unavailable)
      show(registration.waiting
        ? ['Update failed. Another update is ready. Close all tabs and reopen.', 'Pembaruan gagal. Pembaruan lain sudah siap. Tutup semua tab dan buka kembali.']
        : ['Update failed. Try again online.', 'Pembaruan gagal. Coba lagi saat daring.'])
    }
    function enable() {
      button.disabled = !navigator.onLine || !workers.controller || !!registration.installing || !!registration.waiting
    }
    addEventListener('online', enable)
    addEventListener('offline', enable)
    button.onclick = async () => {
      button.disabled = true
      show(['Checking for updates…', 'Memeriksa pembaruan…'])
      try {
        await registration.update()
        if (!registration.installing && !registration.waiting) show(['No update found.', 'Tidak ada pembaruan.'])
      } catch {
        failed()
      } finally {
        enable()
      }
    }
    function check() {
      enable()
      if (registration.waiting && workers.controller) {
        show(['Update ready. Close all tabs and reopen.', 'Pembaruan siap. Tutup semua tab dan buka kembali.'])
      } else if (workers.controller) {
        const channel = new MessageChannel()
        channel.port1.onmessage = event => {
          channel.port1.close()
          if (!registration.waiting) show(event.data === true ? ['Ready offline', 'Siap digunakan luring'] : unavailable)
        }
        workers.controller.postMessage('check', [channel.port2])
      }
    }
    function watch() {
      const worker = registration.installing
      if (!worker) return
      enable()
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant') {
          enable()
          failed()
        } else check()
      })
    }
    workers.addEventListener('controllerchange', check)
    registration.addEventListener('updatefound', watch)
    watch()
    check()
  }).catch(() => show(unavailable))
})()`
export const scriptTag = `<script id="offline-install">${installScript}</script>`

// This body and the exact bytes of all cached files determine the version.
// A failed install must never replace a working offline release.
const worker = String.raw`
const scope = self.registration.scope
const prefix = 'worlens-offline:' + scope + ':'
const key = prefix + version
const entries = new Map(assets.map(([path, integrity]) => [new URL(path, scope).href, integrity]))
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // On rollback the active worker can still own this key. addAll is atomic.
    const existed = await caches.has(key)
    const cache = await caches.open(key)
    try {
      await cache.addAll(Array.from(entries, ([url, integrity]) => new Request(url, {
        integrity, mode: 'same-origin', credentials: 'omit', cache: 'no-store',
        redirect: 'error', referrerPolicy: 'no-referrer'
      })))
    } catch (error) {
      if (!existed) await caches.delete(key)
      throw error
    }
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== key && /^[0-9a-f]{64}$/.test(name.slice(prefix.length))) {
        await caches.delete(name)
      }
    }
    await self.clients.claim()
  })())
})
self.addEventListener('message', event => {
  if (event.data !== 'check' || !event.ports[0]) return
  event.waitUntil((async () => {
    const cache = await caches.open(key)
    const urls = new Set((await cache.keys()).map(request => request.url))
    event.ports[0].postMessage(Array.from(entries.keys()).every(url => urls.has(url)))
  })().catch(() => event.ports[0].postMessage(false)))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('range') || request.headers.has('authorization')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  url.hash = ''
  let target = url.href
  if (request.mode === 'navigate' && /^\?lang=(id|en)$/.test(url.search)) url.search = ''
  if (url.href === scope || url.href === scope + 'index.html') {
    if (request.mode !== 'navigate') return
    target = scope
  }
  if (!entries.has(target)) return
  event.respondWith(caches.match(target, { cacheName: key })
    .catch(() => undefined)
    .then(hit => hit || fetch(request)))
})
`

export const readerScripts = ['atlas.js', 'reader.js']
export const scriptPath = (name, bytes) =>
  `${name}?v=${createHash('sha256').update(bytes).digest('hex')}`
export const integrity = (bytes) => 'sha256-' + createHash('sha256').update(bytes).digest('base64')

export function serviceWorker(files) {
  let length = 0
  const entries = [
    'index.html',
    ...readerScripts,
    'LICENSE',
    'NOTICE',
    'THIRD_PARTY_NOTICES.md',
    ...Object.keys(installFiles),
  ].map((name) => {
    const bytes = files[name]
    length += Buffer.byteLength(bytes)
    return [
      name === 'index.html' ? './' : readerScripts.includes(name) ? scriptPath(name, bytes) : name,
      integrity(bytes),
    ]
  })
  if (length > 8 * 1024 * 1024) throw Error('Offline bundle exceeds 8 MiB')
  const assets = JSON.stringify(entries)
  const version = createHash('sha256').update(assets).update(worker).digest('hex')
  return `const version = '${version}'\nconst assets = ${assets}\n${worker}`
}
