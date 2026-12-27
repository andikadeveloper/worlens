import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { buildSync } from 'esbuild'

test('route codec rejects duplicate fields and unknown locations and keeps zero-year comparisons', async () => {
  const path = '../packages/atlas/src/routes.ts'
  assert.ok(existsSync(path.slice(3)), 'missing independent route codec')
  const { parseRoute, topicRoute } = await import(path)
  const places = new Map([
    ['IDN', { id: 'IDN' }],
    ['PHL', { id: 'PHL' }],
  ])
  const oil = {
    id: 'oil',
    years: ['2024', '2025'],
    additive: true,
    world: { '2024': 0, '2025': 1 },
  }
  const context = {
    catalog: { oil },
    byID: places,
    sample: true,
    modelInputs: {},
    timeEligible: () => true,
    data: () => true,
    linkedPassages: () => [],
  }
  const code = topicRoute({
    topic: 'oil',
    period: '2024',
    mode: 'output',
    country: 'IDN',
    peer: 'PHL',
    filter: 'zero',
    time: '2025',
  })
  assert.equal(code, '#topic=oil&year=2024&measure=output&country=IDN&vs=PHL&list=zero&time=2025')
  assert.equal(parseRoute(code, context).x, places.get('IDN'))
  for (const broken of [
    code + '&year=2024',
    code + '&extra=1',
    code.replace('PHL', 'IDN'),
    code.replace('IDN', 'ZZZ'),
    code.replace('output', 'share'),
    '#topic=constructor',
  ])
    assert.equal(parseRoute(broken, context), null)
})

test('the typed reader entry validates its mode before accessing browser APIs', async () => {
  const entry = '../packages/atlas/src/index.ts'
  assert.ok(existsSync(entry.slice(3)), 'missing typed entry')
  const { mount } = await import(entry)
  assert.throws(() => mount({ sample: true, reportingEnabled: true }), /mode/)
  assert.throws(() => mount({ sample: false, reportingEnabled: false }), /mode/)
})

test('the Indonesian reader has a typed entry that loads without a browser', async () => {
  const path = '../packages/atlas/src/language.ts'
  assert.ok(existsSync(path.slice(3)), 'missing typed language factory')
  const { createLanguage } = await import(path)
  assert.equal(typeof createLanguage, 'function')
})

test('formatting retains small nonzero values in both locales', async () => {
  const locale = '../packages/atlas/src/locale.ts'
  assert.ok(existsSync(locale.slice(3)), 'missing formatting module')
  const { formatNumber } = await import(locale)
  assert.equal(formatNumber(0, 'id'), '0')
  assert.equal(formatNumber(-0.00012345, 'id'), '-0,000123')
  assert.equal(formatNumber(1200.5, 'en'), '1,200.5')
})

test('the portable reader has one offline entry point, no classic fragments or server imports', () => {
  const entry = 'packages/atlas/src/index.ts'
  assert.ok(existsSync(entry), 'missing reader module')
  assert.deepEqual(
    readdirSync('atlas').filter((f) => f.endsWith('.js')),
    [],
  )
  const bundle = buildSync({
    entryPoints: [entry],
    platform: 'browser',
    define: { 'import.meta.community': 'true' },
    dropLabels: ['SELF_HOSTED'],
    write: false,
    bundle: true,
    metafile: true,
  })
  const paths = Object.keys(bundle.metafile.inputs)
  for (const path of paths) assert.match(path, /^packages\/(atlas|domain|i18n|ui|geo)\/src\//)
  assert.ok(paths.includes('packages/atlas/src/globe.js'))
  assert.ok(paths.includes('packages/atlas/src/navigation.js'))
  assert.equal(bundle.outputFiles.length, 1)
  assert.doesNotMatch(bundle.outputFiles[0].text, /\beval\(|new Function\(|\bimport\(/)
})
