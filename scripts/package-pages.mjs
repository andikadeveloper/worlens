import { base } from './check-pages.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { installFiles, installLinks, offlinePanel, scriptTag, serviceWorker } from './offline.mjs'
import { buildAtlas, feedFirst } from './build-atlas.mjs'
import { directory } from './publish-index.mjs'
import { policy, regularFile, checkReader, extras, probeTags } from './check-pages.mjs'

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
  const interactive = feedFirst(reader)
    .replace('</main>', `</main>\n    ${offlinePanel}`)
    .replace('</body>', `${scriptTag}\n  </body>`)
  const html = interactive
    .replace(/<\/noscript\s*>/, ' <a href="./api/v1/">Browse countries and topics</a></noscript>')
    .replace(
      '<meta name="robots" content="noindex,nofollow" />',
      `<meta name="description" content="Explore the Worlens Community Edition globe, compare countries and trace dated topic data to its sources." />
    <link rel="canonical" href="${base}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${base}" />
    <meta property="og:description" content="Explore country profiles, follow supply chains and compare historical data on the interactive globe." />
    ${policy(interactive)}
    ${installLinks}
    ${probeTags(files)}
    <link rel="icon" href="data:image/svg+xml;base64,${icon}" />`,
    )
  checkReader(html)
  files['index.html'] = html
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
