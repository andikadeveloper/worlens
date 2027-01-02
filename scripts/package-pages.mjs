import { execFileSync } from 'node:child_process'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { installFiles, installLinks, offlinePanel, scriptTag, serviceWorker } from './offline.mjs'
import { buildAtlas, feedFirst } from './build-atlas.mjs'
import { directory } from './publish-index.mjs'
import {
  base,
  scriptTags,
  policy,
  regularFile,
  checkReader,
  extras,
  probeTags,
} from './check-pages.mjs'

const description =
  'Learn geopolitics for free in English and Indonesian. Explore interactive maps, sourced lessons and practice quizzes offline with Worlens Community Edition.'
const welcome = `<section id="welcome">
      <strong>Worlens</strong>
      <div lang="en">
        <p>Learn geopolitics for free, without an account. Where does Indonesia’s nickel go? Compare countries on the globe and trace historical data on energy, trade and population to its sources.</p>
        <nav class="guideLinks" aria-label="Explore online">
          <a href="./courses/foundations/">Geopolitics Foundations</a>
          <a href="./read/nickel/">Nickel guide</a>
          <a href="./country/IDN/">Indonesia</a>
          <a href="./topic/oil/">Oil production</a>
          <a href="./api/v1/">Browse countries and topics</a>
        </nav>
      </div>
      <div lang="id">
        <p>Belajar geopolitik gratis tanpa akun. Ke mana nikel Indonesia dijual? Bandingkan negara di globe dan telusuri sumber data historis tentang energi, perdagangan, dan penduduk.</p>
        <nav class="guideLinks" aria-label="Jelajahi secara daring">
          <a href="./courses/foundations/">Dasar Geopolitik</a>
          <a href="./read/nickel/">Panduan nikel</a>
          <a href="./country/IDN/">Indonesia</a>
          <a href="./topic/oil/">Produksi minyak</a>
          <a href="./api/v1/">Jelajahi negara dan topik</a>
        </nav>
      </div>
    </section>`

export function currentRevision() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
}

export function expectedFiles(root, revision) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw Error('Expected Git revision')
  const read = (name) => regularFile(root, name)
  const reader = read('out/explore/index.html')
  if (reader !== buildAtlas()) throw Error('Reader differs from bundled sample')
  const extra = extras(join(root, 'out/public-extra'))
  if (!isDeepStrictEqual(extra, Object.fromEntries(directory())))
    throw Error('Public files differ from generated directory')
  const icon = readFileSync(new URL('../atlas/imprint.svg', import.meta.url)).toString('base64')
  const notices = read('THIRD_PARTY_NOTICES.md').replace(
    /\]\(([\w.-][\w./-]*)\)/g,
    `](https://github.com/andikadeveloper/worlens/blob/${revision}/$1)`,
  )
  const files = {
    ...extra,
    ...installFiles,
    LICENSE: read('LICENSE'),
    NOTICE: read('NOTICE'),
    'THIRD_PARTY_NOTICES.md': notices,
    '.nojekyll': '',
  }
  // Split only the verified portable sample. Keep the two classic scripts in order.
  const scripts = /<script>([\s\S]*?)<\/script>\s*<script>([\s\S]*?)<\/script>/
  const [, libraries, app] = reader.match(scripts)
  const [, data] = app.match(/atob\('([A-Za-z0-9+/=]+)'\)/)
  files['atlas.js'] = `${libraries}\n;const worlensAtlas = '${data}';`
  files['reader.js'] = app.replace(`'${data}'`, 'worlensAtlas')
  const interactive = feedFirst(reader)
    .replace(scripts, () => scriptTags(files))
    .replace(
      /<noscript\s*>[\s\S]*?<\/noscript\s*>/,
      '<noscript><p>Enable JavaScript for the interactive globe.<br /><span lang="id">Aktifkan JavaScript untuk menjelajahi globe interaktif.</span></p></noscript>',
    )
    .replace('<div class="edition">', `${welcome}\n    <div class="edition">`)
    .replace('</main>', `</main>\n    ${offlinePanel}`)
    .replace('</body>', `${scriptTag}\n  </body>`)
  const html = interactive
    .replace('<html lang="en">', '<html lang="en" itemscope itemtype="https://schema.org/WebSite">')
    .replace(
      '<meta name="robots" content="noindex,nofollow" />',
      `<meta name="description" content="${description}" />
    <meta itemprop="name" content="Worlens" />
    <link itemprop="url" href="${base}" />
    <meta itemprop="inLanguage" content="en" />
    <meta itemprop="inLanguage" content="id" />
    <link rel="canonical" href="${base}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${base}" />
    <meta property="og:site_name" content="Worlens" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${base}icon-512.png" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${base}icon-512.png" />
    <style>
      body:has(#stream) #welcome, body:not(:has(#stream)) > :is(header, .edition, .main, #offline) { display:none }
      #welcome { max-width:42rem; margin:auto; padding:clamp(20px,5vw,48px) 20px; font:16px/1.5 var(--sans); color:var(--ink) }
      body > noscript p { max-width:42rem; margin:auto; padding:0 20px 20px; color:var(--muted) }
      #welcome strong { font-size:2rem; letter-spacing:-.04em }
      #welcome div { margin-top:1rem; border-top:1px solid var(--line); padding-top:1rem }
      #stream .guideLinks a:focus-visible { outline-offset:2px }
      .guideLinks { display:flex; flex-wrap:wrap; gap:0 16px; margin:12px 0 }
      #welcome .guideLinks a, #stream .guideLinks a { display:inline-flex; align-items:center; min-height:44px; min-width:44px; padding:0; font-weight:650; color:var(--green); text-decoration:underline; text-underline-offset:3px; scroll-margin-block:150px }
    </style>
    ${policy(files)}
    ${installLinks}
    ${probeTags(files)}
    <link rel="icon" href="data:image/svg+xml;base64,${icon}" />`,
    )
  files['index.html'] = html
  checkReader(files)
  files['sw.js'] = serviceWorker(files)
  return files
}

export function packagePages(root, revision) {
  const files = expectedFiles(root, revision)
  const target = join(root, 'pages')
  mkdirSync(target)
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(target, name)), { recursive: true })
    writeFileSync(join(target, name), text, { flag: 'wx' })
  }
}
if (import.meta.main) packagePages(process.cwd(), currentRevision())
