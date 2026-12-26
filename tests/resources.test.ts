import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'

type Values = Record<string, number>
type Metric = {
  id: string
  title: string
  group: string
  years: string[]
  definition: string
  unit: string
  world: Values
  rows: Record<string, Values>
  source: string
  url: string
  terms: string
  credit: string
  additive: boolean
  scope: string
  resource: string
}
const pack = (): Record<string, Metric> =>
  JSON.parse(readFileSync(new URL('../atlas/resources.json', import.meta.url), 'utf8'))
const usa = 'United States of America'

test('USGS mine output, reserves, superscripts and exclusions', () => {
  const m = pack()
  assert.deepEqual(m.nickel?.world, { 2024: 3710000, 2025: 3900000 })
  assert.equal(m.nickel.rows.Indonesia['2025'], 2600000)
  assert.equal(m.nickel.rows['New Caledonia']['2024'], 116000)
  assert.deepEqual(m['nickel-reserves'].world, {})
  assert.equal(m['nickel-reserves'].rows.Australia['2025'], 25000000)
  assert.equal(m['gold-reserves'].rows.Australia['2025'], 13000)
  assert.equal(m['copper-reserves'].rows.Australia['2025'], 100000000)
  assert.equal(m.copper.rows['Dem. Rep. Congo']['2025'], 3200000)
  assert.equal(m.copper.rows.Germany['2025'], 0)
  assert.equal(m.copper.world['2025'], 23000000)
  assert.equal(m['copper-reserves'].world['2025'], 980000000)
  assert.equal(m.gold.rows.Brazil['2024'], 82)
  assert.equal(m['gold-reserves'].world['2025'], 66000)
  assert.equal(m.lithium.rows[usa], undefined)
  assert.deepEqual(m.lithium.world, { 2024: 222000, 2025: 290000 })
  assert.equal(m.lithium.rows.Argentina['2024'], 13800)
  assert.equal(m.lithium.rows.Chile['2024'], 48900)
  assert.equal(m['lithium-reserves'].rows[usa]['2025'], 4400000)
  assert.equal(m['lithium-reserves'].rows.Australia['2025'], 8400000)
})

test('international energy uses identical native units for places and world', () => {
  const m = pack()
  assert.equal(m.coal?.world['2025'], 8789794.83650433)
  assert.equal(m.coal.rows.Indonesia['2025'], 790386.1169999931)
  assert.equal(m.coal.unit, 'thousand metric tons')
  assert.equal(m['coal-exports'].rows.Indonesia['2025'], 523924.6825039935)
  assert.equal(m['coal-imports'].rows.Indonesia['2025'], undefined)
  assert.equal(m['coal-reserves'].rows.Mongolia['2025'], 2777.8212)
  assert.equal(m['coal-reserves'].unit, 'million short tons')
  assert.equal(m['liquids-use'].world['2025'], 104802.91409458597)
  assert.equal(m['liquids-use'].rows.Indonesia['2025'], undefined)
  assert.equal(m['liquids-supply'].world['2025'], 106485.10958051961)
  assert.equal(m['liquids-supply'].rows.Indonesia['2025'], 852.6888676950713)
  assert.equal(m['liquids-supply'].rows.Jamaica['2020'], -0.7)
  for (const id of ['liquids-use', 'liquids-supply']) {
    assert.equal(m[id].unit, 'thousand barrels per day')
  }
})

test('US-only crude series never act as world totals or cross-country comparisons', () => {
  const m = pack()
  for (const id of ['oil-imports', 'oil-exports', 'oil-price', 'oil-reserves']) {
    assert.ok(m[id], id)
    assert.deepEqual(m[id].world, {})
    assert.deepEqual(Object.keys(m[id].rows), [usa])
    assert.match(m[id].title, /^U\.S\./)
  }
  assert.equal(m['oil-imports'].rows[usa]['2025'], 6168)
  assert.equal(m['oil-exports'].rows[usa]['2025'], 3961)
  assert.equal(m['oil-reserves'].rows[usa]['2024'], 45951)
  assert.equal(m['oil-reserves'].rows[usa]['2025'], undefined)
  assert.match(m['oil-reserves'].definition, /lease condensate/)
  assert.equal(m['oil-price'].rows[usa]['2025'], 63.41)
  assert.equal(m['oil-price'].additive, false)
  assert.match(m['oil-price'].title, /first purchase/)
})

test('closed catalog: canonical places, finite observations, exact periods and source credits', () => {
  const expected: Record<string, number> = {
    nickel: 9,
    'nickel-reserves': 9,
    gold: 13,
    'gold-reserves': 13,
    copper: 17,
    'copper-reserves': 17,
    lithium: 9,
    'lithium-reserves': 10,
    coal: 203,
    'coal-imports': 213,
    'coal-exports': 213,
    'coal-reserves': 134,
    'liquids-use': 187,
    'liquids-supply': 210,
    'oil-reserves': 1,
    'oil-imports': 1,
    'oil-exports': 1,
    'oil-price': 1,
  }
  const atlas = JSON.parse(
    readFileSync(
      createRequire(import.meta.url).resolve('@cublya/world-atlas/countries-50m.json'),
      'utf8',
    ),
  )
  const names = new Set(
    atlas.objects.countries.geometries.map(
      (g: { properties: { name: string } }) => g.properties.name,
    ),
  )
  const catalog = pack()
  assert.deepEqual(Object.keys(catalog).sort(), Object.keys(expected).sort())
  let observations = 0
  let worldCount = 0
  for (const [id, m] of Object.entries(catalog)) {
    assert.deepEqual(
      Object.keys(m).sort(),
      'additive credit definition group id resource rows scope source terms title unit url world years'.split(
        ' ',
      ),
    )
    assert.equal(id, m.id)
    assert.equal(m.resource, id.startsWith('liquids-') ? 'oil' : id.split('-')[0])
    const usgs = ['nickel', 'copper', 'gold', 'lithium'].includes(m.resource)
    assert.equal(m.source, usgs ? 'USGS' : 'EIA')
    assert.equal(m.group, usgs ? 'Resources' : 'Energy')
    assert.equal(m.additive, id !== 'oil-price')
    for (const field of [m.credit, m.title, m.definition, m.scope, m.unit]) assert.ok(field.trim())
    assert.match(m.credit, /2026/)
    for (const link of [m.url, m.terms]) {
      const url = new URL(link)
      assert.equal(url.protocol, 'https:')
      assert.equal(url.host, usgs ? 'pubs.usgs.gov' : 'www.eia.gov')
    }
    const first = usgs
      ? id.endsWith('-reserves')
        ? 2025
        : 2024
      : id === 'oil-reserves'
        ? 2014
        : id.startsWith('liquids')
          ? 2016
          : 2020
    const last = id === 'oil-reserves' ? 2024 : 2025
    assert.deepEqual(
      m.years,
      Array.from({ length: last - first + 1 }, (_, i) => String(first + i)),
    )
    assert.deepEqual(
      Object.keys(m.world),
      id.startsWith('oil-') || id === 'nickel-reserves' ? [] : m.years,
    )
    assert.ok(Object.values(m.world).every((v) => Number.isFinite(v) && v > 0))
    worldCount += Object.keys(m.world).length
    assert.equal(Object.keys(m.rows).length, expected[id])
    for (const [name, row] of Object.entries(m.rows)) {
      assert.ok(names.has(name), name)
      assert.ok(Object.keys(row).length && Object.keys(row).every((y) => m.years.includes(y)))
      if (usgs || id.startsWith('oil-')) assert.deepEqual(Object.keys(row), m.years)
      for (const v of Object.values(row)) {
        assert.ok(Number.isFinite(v) && (id === 'liquids-supply' || v >= 0))
        observations++
      }
    }
  }
  assert.equal(observations, 6767)
  assert.equal(worldCount, 55)
})
test('international coverage after observation-level credit checks, by year', () => {
  const expected: Record<string, number[]> = {
    coal: [181, 120, 74, 108, 79, 78],
    'coal-imports': [132, 167, 183, 181, 143, 105],
    'coal-exports': [172, 146, 153, 147, 115, 84],
    'coal-reserves': [0, 133, 131, 129, 129, 129],
    'liquids-use': [176, 140, 180, 180, 183, 135, 182, 109, 96, 93],
    'liquids-supply': Array(10).fill(210),
  }
  const metrics = pack()
  for (const [id, counts] of Object.entries(expected)) {
    const { rows, years } = metrics[id]
    assert.deepEqual(
      years.map((year) => Object.values(rows).filter((row) => Object.hasOwn(row, year)).length),
      counts,
      id,
    )
  }
  const timor = metrics['coal-reserves'].rows['Timor-Leste']
  assert.equal(timor['2022'], undefined)
  assert.equal(timor['2021'], 0)
})
