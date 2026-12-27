// No directory glob or network access. The public build always uses the bundled sample.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { Script } from 'node:vm'
import { demo } from '../atlas/demo.mjs'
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
const notices = [
  ...vendors,
  ['internmap', root(createRequire(array).resolve('internmap'))],
  ['@cublya/world-atlas', dirname(load.resolve('@cublya/world-atlas/countries-50m.json'))],
]
const modules = [
  'core',
  'globe',
  'reader',
  'calculator',
  'explain',
  'meaning',
  'summary',
  'compare',
  'explore',
  'facts',
  'reporting',
  'learn',
  'discover',
  'study',
  'journeys',
  'fieldbook',
  'connections',
  'chains',
  'trade',
  'language',
  'time',
  'atlas',
]
const escapeText = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
// A trusted operator may pass a separately reviewed, compressed snapshot in memory.
// This is a build boundary, not a file upload or a general-purpose data parser.
export function buildAtlas(trustedSnapshot, reporting = false) {
  const sample = trustedSnapshot === undefined
  const extras = sample
    ? ['stories', 'eras', 'play', 'network', 'classroom', 'detail', 'navigation']
    : []
  // Bundle the Latin variable font with the reader, including its redistribution notice.
  const face = load.resolve('@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2')
  const typography = sample
    ? `@font-face{font-family:'DM Sans';font-weight:100 1000;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(face).toString('base64')}) format('woff2')}`
    : ''
  const data = sample ? gzipSync(JSON.stringify(demo())) : trustedSnapshot
  if (!Buffer.isBuffer(data) || data.length < 2 || data.readUInt16BE() !== 0x1f8b)
    throw Error('Expected gzip snapshot')
  const parts = {
    LIBRARIES: vendors.map(([name, dir]) => read(dir, `dist/${name}.min.js`)).join('\n;\n'),
    NOTICES: escapeText(
      (sample ? [...notices, ['DM Sans', root(face)]] : notices)
        .map(([name, dir]) => name + '\n' + read(dir, 'LICENSE'))
        .join('\n\n'),
    ),
    THEMECOLOR: sample ? '#071d2c' : '#faf8f2',
    LOGOMARK: source('imprint.svg'),
    ATLASDATA: data.toString('base64'),
    EDITION: sample ? 'Community Edition · Historical data' : 'Private preview · dated snapshot',
    EXTRASTYLES:
      source('explain.css') +
      '\n' +
      source('atlas.css') +
      '\n' +
      source('discover.css') +
      '\n' +
      source('journeys.css') +
      '\n' +
      source('study.css') +
      '\n' +
      source('chains.css') +
      '\n' +
      source('language.css') +
      '\n' +
      source('time.css') +
      extras.map((name) => '\n' + source(name + '.css')).join('') +
      (sample ? '\n' + typography + '\n' + source('workspace.css') : ''),
    APPCODE:
      `const sample = ${sample}, reportingEnabled = ${!sample && reporting === true};\n` +
      modules
        .flatMap((name) => (name === 'atlas' ? [...extras, name] : [name]))
        .map((name) => source(name + '.js'))
        .join('\n;\n'),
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
  writeFileSync(new URL('index.html', dir), buildAtlas())
}
