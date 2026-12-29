import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readerAliases } from '../scripts/build-atlas.mjs'
import { buildSync } from 'esbuild'
import * as topojson from 'topojson-client'
import { createCore, oilValue } from '../packages/atlas/src/core.ts'

const producer = { id: 'A', n: 'A', v: [0, 3] }

test('typed core keeps zero production separate from an absent oil series', () => {
  const zero: number = oilValue(producer, 0)
  assert.equal(zero, 0)
  assert.equal(oilValue(producer, 1), 3)
  assert.equal(oilValue({ id: 'B', n: 'B' }, 0), undefined)
})

for (const index of [-1, 0.5, producer.v.length, NaN, Infinity]) {
  test(`typed core rejects oil year index ${index}`, () => {
    assert.throws(() => oilValue(producer, index), RangeError)
  })
}

test('typed core rejects gaps and non-finite observations in a present oil series', () => {
  for (const v of [new Array<number>(1), [NaN], [Infinity], [-Infinity]])
    assert.throws(() => oilValue({ ...producer, v }, 0), TypeError)
})

function createOilCore(t: TestContext, world: readonly number[]) {
  // The core wires the year control during setup, before any render.
  assert.ok(!Object.hasOwn(globalThis, 'document'))
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { querySelector: () => ({}) },
  })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'document')
  })
  return createCore(
    {
      topojson,
      topology: {
        type: 'Topology',
        objects: { countries: { type: 'GeometryCollection', geometries: [] } },
        arcs: [],
      },
      world,
      profiles: {},
      catalog: {},
      routes: [],
      sample: false,
    },
    { atlasApi: { render() {} } },
  )
}

test('oil share requires both a place observation and a world total at the same index', (t) => {
  const core = createOilCore(t, [10])
  assert.equal(core.share(producer, 0), 0)
  assert.equal(core.share({ ...producer, v: [3] }, 0), 30)
  // Exercise an untyped caller without changing the OilPlace contract.
  assert.throws(() => Reflect.apply(core.share, undefined, [{ id: 'B', n: 'B' }, 0]), TypeError)
  assert.throws(() => core.share(producer, 1), RangeError)
})

for (const total of [0, -10]) {
  for (const [index, output] of producer.v.entries()) {
    test(`oil share rejects world total ${total} for country output ${output}`, (t) => {
      const core = createOilCore(t, [total, total])
      assert.throws(() => core.share(producer, index), RangeError)
    })
  }
}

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
    alias: readerAliases,
    platform: 'browser',
    define: { 'import.meta.community': 'true' },
    dropLabels: ['SELF_HOSTED'],
    write: false,
    bundle: true,
    metafile: true,
  })
  const paths = Object.keys(bundle.metafile.inputs)
  for (const path of paths) assert.match(path, /^packages\/(atlas|domain|i18n|ui|geo)\/src\//)
  for (const path of paths.filter((p) => p.startsWith('packages/atlas/src/')))
    assert.match(path, /\.ts$/, 'reader modules must be covered by strict TypeScript')
  assert.ok(paths.includes('packages/atlas/src/globe.ts'))
  assert.ok(paths.includes('packages/atlas/src/navigation.ts'))
  assert.equal(bundle.outputFiles.length, 1)
  assert.doesNotMatch(bundle.outputFiles[0].text, /\beval\(|new Function\(|\bimport\(/)
})
