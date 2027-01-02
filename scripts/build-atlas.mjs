// No directory glob or network access. The public build always uses the bundled sample.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { Script } from 'node:vm'
import { buildSync } from 'esbuild'
import { demo } from '../atlas/demo.mjs'
import { workshopCatalog } from '../packages/atlas/src/workshops/catalog.ts'
const base = fileURLToPath(new URL('../atlas/', import.meta.url))
const read = (dir, file) => readFileSync(join(dir, file), 'utf8')
const source = (file) => read(base, file)
const load = createRequire(import.meta.url)
const root = (entry) => dirname(dirname(entry))
const geo = load.resolve('d3-geo'),
  array = createRequire(geo).resolve('d3-array')
const vendors = [
  ['d3-array', root(array)],
  ['d3-geo', root(geo)],
  ['topojson-client', root(load.resolve('topojson-client'))],
]
const toolkit = createRequire(new URL('../packages/atlas/package.json', import.meta.url)).resolve(
  '@reduxjs/toolkit/package.json',
)
const reduxNotices = [
  '@reduxjs/toolkit',
  'redux',
  'redux-thunk',
  'immer',
  'reselect',
  '@standard-schema/spec',
  '@standard-schema/utils',
].map((name) => {
  let dir = dirname(createRequire(toolkit).resolve(name))
  while (!existsSync(join(dir, 'package.json')) && dir !== dirname(dir)) dir = dirname(dir)
  return [name, dir, existsSync(join(dir, 'LICENSE')) ? 'LICENSE' : 'LICENSE.md']
})
const notices = [
  ...reduxNotices,
  ...vendors,
  ['internmap', root(createRequire(array).resolve('internmap'))],
  ['@cublya/world-atlas', dirname(load.resolve('@cublya/world-atlas/countries-50m.json'))],
]
// Keep library internals in the vendor bundle with D3. Only the self-hosted
// reader needs RTK Query. The application bundle stays readable and lintable.
function stateVendor(hosted) {
  const contents =
    "export {configureStore,createAction,createSlice} from '@reduxjs/toolkit';" +
    (hosted ? "export {createApi,fakeBaseQuery} from '@reduxjs/toolkit/query';" : '')
  return buildSync({
    stdin: { contents, resolveDir: join(base, '../packages/atlas') },
    bundle: true,
    format: 'iife',
    globalName: 'WorlensRedux',
    minify: true,
    target: 'es2022',
    write: false,
  }).outputFiles[0].text
}
export const readerAliases = {
  '@reduxjs/toolkit/query': './packages/atlas/src/redux-vendor.ts',
  '@reduxjs/toolkit': './packages/atlas/src/redux-vendor.ts',
}
function readerModule(sample, selfHosted) {
  const { outputFiles } = buildSync({
    absWorkingDir: dirname(base),
    entryPoints: ['packages/atlas/src/index.ts'],
    platform: 'browser',
    target: 'es2022',
    // Drop disabled branches before resolving their imports. Keep output readable.
    dropLabels: [
      'NODE_ONLY',
      ...(sample ? [] : ['COMMUNITY']),
      ...(selfHosted ? [] : ['SELF_HOSTED']),
    ],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.community': String(sample) },
    alias: readerAliases,
    bundle: true,
    write: false,
    format: 'iife',
    charset: 'utf8',
    globalName: 'readerModule',
  })
  if (outputFiles.length !== 1) throw Error('Expected one portable reader script')
  return outputFiles[0].text
}
const escapeText = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
// A trusted operator may pass a separately reviewed, compressed snapshot in memory.
// This is a build boundary, not a file upload or a general-purpose data parser.
export function buildAtlas(trustedSnapshot, reporting = false) {
  return assemble(trustedSnapshot, reporting, false)
}
export function buildHostedAtlas() {
  return assemble(undefined, false, true)
}
// Both entry points contain the same portable reader. Only the empty route
// differs; a shared country, comparison or classroom code always wins.
export function feedFirst(reader) {
  return reader.replace('<body>', '<body data-start="feed">')
}
function assemble(trustedSnapshot, reporting, selfHosted) {
  const sample = trustedSnapshot === undefined
  const extras = sample
    ? ['stories', 'eras', 'play', 'network', 'classroom', 'detail', 'navigation']
    : []
  // Bundle the Latin variable font with the reader, including its redistribution notice.
  const face = load.resolve('@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2')
  const typography = sample
    ? `@font-face{font-family:'DM Sans';font-weight:100 1000;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(face).toString('base64')}) format('woff2')}`
    : ''
  const data = sample
    ? gzipSync(JSON.stringify([...demo(), workshopCatalog]), { level: 9 })
    : trustedSnapshot
  if (!Buffer.isBuffer(data) || data.length < 2 || data.readUInt16BE() !== 0x1f8b)
    throw Error('Expected gzip snapshot')
  const parts = {
    LIBRARIES:
      stateVendor(selfHosted) +
      ';\n' +
      vendors.map(([name, dir]) => read(dir, `dist/${name}.min.js`)).join('\n;\n'),
    NOTICES: escapeText(
      (sample ? [...notices, ['DM Sans', root(face)]] : notices)
        .map(([name, dir, license = 'LICENSE']) => name + '\n' + read(dir, license))
        .join('\n\n'),
    ),
    THEMECOLOR: sample ? '#071d2c' : '#faf8f2',
    LOGOMARK: source('imprint.svg'),
    ATLASDATA: data.toString('base64'),
    EDITION: sample ? 'Community Edition · Historical data' : 'Private preview · dated snapshot',
    EXTRASTYLES: [
      source('explain.css'),
      source('atlas.css'),
      source('discover.css'),
      source('journeys.css'),
      source('study.css'),
      source('chains.css'),
      source('language.css'),
      source('time.css'),
      ...extras.map((name) => source(name + '.css')),
      ...(sample
        ? [
            typography,
            source('../packages/ui/tokens.css'),
            source('../packages/ui/controls.css'),
            source('../packages/ui/select.css'),
            source('../packages/ui/navigation.css'),
            source('workspace.css'),
            source('stream.css'),
            source('academy.css'),
            source('review.css'),
            source('briefing.css'),
            ...(selfHosted ? [source('updates.css')] : []),
          ]
        : []),
    ].join('\n'),
    APPCODE:
      `const sample = ${sample}, reportingEnabled = ${!sample && reporting === true};\n` +
      (sample ? 'const courseWorkshops = snapshot[8];\n' : '') +
      `;(() => {\n${readerModule(sample, selfHosted)}\n` +
      'readerModule.mount({sample, reportingEnabled, topology, world, profiles, catalog, routes, sources, tradeProducts, eraData, topojson, d3});})();',
  }
  if (/<\/script/i.test(parts.LIBRARIES + parts.APPCODE))
    throw Error('Unexpected script terminator')
  const template = source('page.html')
  for (const name of Object.keys(parts))
    if (template.split(name).length !== 2) throw Error('Template marker: ' + name)
  const html = template.replace(
    new RegExp(Object.keys(parts).join('|'), 'g'),
    (name) => parts[name],
  )
  // Compile both classic scripts together with their actual wrapper; never execute build inputs.
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(match[1])
  return html
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL('../out/explore/', import.meta.url)
  mkdirSync(dir, { recursive: true })
  const reader = buildAtlas()
  writeFileSync(new URL('index.html', dir), reader)
  const feed = new URL('../out/feed/', import.meta.url)
  mkdirSync(feed, { recursive: true })
  writeFileSync(new URL('index.html', feed), feedFirst(reader))
  const hosted = new URL('../out/hosted/', import.meta.url)
  mkdirSync(hosted, { recursive: true })
  writeFileSync(new URL('index.html', hosted), buildHostedAtlas())
}
