import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demo } from '../atlas/demo.mjs'
import type { Catalog } from '../packages/domain/src/index.ts'
import type { Place } from '../packages/atlas/src/reader-types.ts'
import { parseRoute } from '../packages/atlas/src/routes.ts'
import { watchComparison } from '../packages/atlas/src/watch-comparison.ts'

const [topology, , , topics] = demo()
const places: Place[] = topology.objects.countries.geometries.map(
  (g: { properties: Place }) => g.properties,
)
const catalog: Catalog = topics
const byID = new Map(places.map((p) => [p.id, p]))
function view(code: string) {
  const parsed = parseRoute('#topic=' + code, {
    catalog,
    byID,
    sample: true,
    modelInputs: {},
    timeEligible: () => false,
    linkedPassages: () => [],
    data: (p, t) => t.rows[p.n],
  })
  assert.ok(parsed, code)
  return parsed
}

test('one watched reading finds the closest available peer without reviving filters', () => {
  const anchor = view('population&year=2024&country=IDN&all=1&list=missing')
  const pair = watchComparison([anchor], places)
  assert.equal(pair?.route, '#topic=population&year=2024&measure=output&country=IDN&vs=PAK')
  assert.equal(pair.b, 251269164)
  assert.equal(pair.higher?.id, 'IDN')
})

test('a saved comparison suggests a different pair, including when reversed', () => {
  const pair = view('population&year=2024&country=IDN&vs=PAK')
  const other = view('population&year=2024&country=JPN&vs=IDN')
  assert.equal(
    watchComparison([pair, other], places)?.route,
    '#topic=population&year=2024&measure=output&country=JPN&vs=PAK',
  )
  const third = view('population&year=2024&country=JPN&vs=PAK')
  assert.equal(watchComparison([pair, other, third], places)?.peer.id, 'NGA')
})

test('comparisons sharing a country suggest the other two watched places in either direction', () => {
  const idnPak = view('population&year=2024&country=IDN&vs=PAK')
  const pakIdn = view('population&year=2024&country=PAK&vs=IDN')
  const idnJpn = view('population&year=2024&country=IDN&vs=JPN')
  const jpnIdn = view('population&year=2024&country=JPN&vs=IDN')
  for (const [first, second, expected] of [
    [idnPak, idnJpn, 'PAK&vs=JPN'],
    [pakIdn, idnJpn, 'PAK&vs=JPN'],
    [idnPak, jpnIdn, 'JPN&vs=PAK'],
    [pakIdn, jpnIdn, 'PAK&vs=JPN'],
  ] as const) {
    const pair = watchComparison([first, second], places)
    assert.equal(pair?.route, '#topic=population&year=2024&measure=output&country=' + expected)
    assert.equal(pair.bothSaved, true)
    assert.equal(pair.higher?.id, 'PAK')
  }
})

test('a saved world topic uses a watched country, or the two leading readings', () => {
  const world = view('population&year=2024')
  const japan = view('oil&country=JPN&profile=1')
  assert.equal(watchComparison([world, japan], places)?.x.id, 'JPN')
  assert.equal(
    watchComparison([world], places)?.route,
    '#topic=population&year=2024&measure=output&country=IND&vs=CHN',
  )
})

test('a pair of watched places takes priority over an unsaved fallback', () => {
  const newest = view('nickel&year=2025&country=IDN')
  const older = view('population&year=2024&country=JPN')
  const pair = watchComparison([newest, older], places)
  assert.equal(pair?.route, '#topic=population&year=2024&measure=output&country=JPN&vs=IDN')
  assert.equal(pair.higher?.id, 'IDN')
})
