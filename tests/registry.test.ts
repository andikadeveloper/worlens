import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  additionalIndicators,
  createTopicRegistry,
  type Indicator,
} from '../packages/domain/src/index.ts'
import { demo } from '../atlas/demo.mjs'
import wdi from '../atlas/wdi.json' with { type: 'json' }

test('the public build fails closed on a blank unit in a bundled numeric pack', (t) => {
  const { unit } = wdi.population
  t.after(() => {
    wdi.population.unit = unit
  })
  wdi.population.unit = '  '
  assert.throws(() => demo(), /Invalid public topic: population.*unit/)
})
const density = wdi['population-density']
// Synthetic local topic only. The observations and attribution come from bundled WDI.
const example: Indicator = {
  ...density,
  id: 'local-density',
  group: 'People',
  title: 'Density (local fixture)',
  unit: 'people per square kilometre',
  definition: 'Midyear population per unit of land area, excluding inland waters.',
  scope: 'Two places only. No world series in this local test.',
  idLabels: {
    title: 'Kepadatan (uji lokal)',
    unit: 'jiwa per kilometer persegi',
    definition:
      'Jumlah penduduk pertengahan tahun per satuan luas daratan, tanpa perairan pedalaman.',
    scope: 'Hanya dua wilayah. Tidak ada seri dunia dalam uji lokal ini.',
  },
  years: ['2023', '2024'],
  world: {},
  rows: {
    Indonesia: { '2023': density.rows.Indonesia['2023'], '2024': density.rows.Indonesia['2024'] },
    Japan: { '2024': density.rows.Japan['2024'] },
  },
}

const profiles = { Indonesia: {}, Japan: {} }

const boundary: Indicator = {
  ...example,
  id: example.id.padEnd(64, 'x'),
  definition: example.definition.padEnd(2048, 'x'),
  idLabels: { ...example.idLabels, definition: example.idLabels.definition.padEnd(2048, 'y') },
  url: (example.url + '#').padEnd(1024, 'x'),
  terms: (example.terms + '#').padEnd(1024, 'x'),
  years: Array.from({ length: 256 }, (_, i) => String(2024 - 255 + i)),
}

const tooLong = 'x'.repeat(2049)
for (const [field, value] of Object.entries({
  id: boundary.id + 'x',
  url: boundary.url + 'x',
  terms: boundary.terms + 'x',
  years: [...boundary.years, '2025'],
  title: tooLong,
  unit: tooLong,
  definition: tooLong,
  scope: tooLong,
  source: tooLong,
  credit: tooLong,
  code: tooLong,
})) {
  test(`registry rejects an oversized ${field}`, () => {
    const topic = { ...example, [field]: value }
    assert.throws(
      () => createTopicRegistry({ profiles, indicators: [topic] }),
      new RegExp(`Invalid public topic: .*\\(${field}\\)`),
    )
  })
}
for (const field of Object.keys(example.idLabels)) {
  test(`registry rejects an oversized idLabels.${field}`, () => {
    const idLabels = { ...example.idLabels, [field]: tooLong }
    assert.throws(
      () => createTopicRegistry({ profiles, indicators: [{ ...example, idLabels }] }),
      /Invalid public topic: .*idLabels/,
    )
  })
}
test('registry rejects an oversized optional note in a numeric pack', () => {
  const topic = { ...density, rows: example.rows, note: tooLong }
  assert.throws(
    () => createTopicRegistry({ profiles, packs: [{ [topic.id]: topic }] }),
    /Invalid public topic: .*note/,
  )
})

test('add one bilingual indicator without mutating its input or sharing catalogs', () => {
  const build = (indicators: Indicator[]) =>
    createTopicRegistry({ profiles, packs: [], indicators })
  const topic = build([example])[example.id]
  assert.deepEqual(topic, example)
  assert.equal(topic.rankable, undefined)
  assert.ok(!Object.hasOwn(build([]), example.id))
  const single = { ...example, rows: { Indonesia: example.rows.Indonesia }, rankable: true }
  assert.equal(build([single])[single.id].rankable, false)
  assert.equal(single.rankable, true)
})

test('reject incomplete bilingual labels, provenance, unsafe ids and special topic data', () => {
  const reject = (patch: Record<string, unknown>, error: RegExp) => {
    // Deliberately malformed input models a JS caller bypassing TypeScript.
    const topic = { ...example, ...patch } as Indicator
    assert.throws(
      () => createTopicRegistry({ profiles, indicators: [topic] }),
      error,
      JSON.stringify(patch),
    )
  }
  for (const field of ['title', 'unit', 'definition', 'scope']) {
    reject({ idLabels: { ...example.idLabels, [field]: ' ' } }, /idLabels/)
    reject({ [field]: '' }, new RegExp(field))
  }
  reject({ idLabels: undefined }, /idLabels/)
  for (const field of ['code', 'source', 'credit']) reject({ [field]: ' ' }, new RegExp(field))
  for (const id of ['../test', '-test', 'index', 'trade', 'constructor', 'partners', 'crises']) {
    reject({ id }, /Invalid public topic/)
  }
  reject({ group: 'Unknown' }, /group/)
  reject({ kind: 'conflict' }, /kind/)
  reject({ additive: undefined }, /additive/)
  reject({ rankable: 'false' }, /rankable/)
  reject({ url: 'https://***@invalid.example/' }, /url/)
  reject({ terms: 'http://example.org' }, /terms/)
  reject({ url: 'https://' }, /url/)
  reject({ extra: 'unreviewed' }, /extra/)
  reject({ rows: {} }, /observations/)
  reject({ rows: { Japan: {} } }, /row/)
})

test('reject bad pack keys, dates, places and values; preserve zero, gaps and opt-outs', () => {
  const build = (patch: Record<string, unknown>) =>
    createTopicRegistry({ profiles, packs: [{ [example.id]: { ...example, ...patch } }] })[
      example.id
    ]
  for (const patch of [
    { id: 'another' },
    { years: [] },
    { years: [2023, 2024] },
    { years: ['2024', '2023'] },
    { years: ['2024', '2024'] },
    { years: ['23', '2024'] },
    { rows: { Atlantis: { '2024': 0 } } },
    { rows: { constructor: { '2024': 1 } } },
    { rows: { Japan: { '2025': 1 } } },
    { world: { '2024': NaN } },
    { rows: { Japan: { '2024': null } } },
    { rows: { Japan: { '2024': Infinity } } },
    { world: [] },
  ])
    assert.throws(() => build(patch), /Invalid public topic: local-density/)
  const rows = { Indonesia: { '2024': 0 }, Japan: { '2023': -1 } }
  const topic = build({ rows, rankable: false })
  assert.deepEqual(topic.rows, rows)
  assert.equal(topic.rankable, false)
})

test('a pack or addition cannot replace another topic or create an ambiguous translation', () => {
  const pack = { [example.id]: example }
  assert.throws(() => createTopicRegistry({ profiles, builtins: pack, packs: [pack] }), /duplicate/)
  assert.throws(
    () => createTopicRegistry({ profiles, packs: [pack], indicators: [example] }),
    /duplicate/,
  )
  assert.throws(
    () => createTopicRegistry({ profiles, indicators: [example, example] }),
    /duplicate/,
  )
  const conflict = { ...example, id: 'other', idLabels: { ...example.idLabels, unit: 'other' } }
  assert.throws(
    () => createTopicRegistry({ profiles, indicators: [example, conflict] }),
    /idLabels/,
  )
})

test('validate numeric seeds and reject malformed containers even outside TypeScript', () => {
  const builtins = { [example.id]: { ...example, url: 'http://example.org' } }
  assert.throws(() => createTopicRegistry({ profiles, builtins }), /url/)
  const sparse = [...example.years]
  delete sparse[0]
  for (const patch of [
    { years: sparse },
    { world: new Date() },
    { idLabels: {} },
    { rows: { Japan: {} } },
  ]) {
    const pack = { [example.id]: { ...example, ...patch } }
    assert.throws(() => createTopicRegistry({ profiles, packs: [pack] }), /Invalid public topic/)
  }
})

// The real builders take no data arguments. Confine the extra entry to this test
// process and restore the list even if a builder throws. No files are generated.
function withExample<T>(build: () => T, indicator = example) {
  additionalIndicators.push(indicator)
  try {
    return build()
  } finally {
    additionalIndicators.pop()
  }
}

test('boundary topic survives evidence projection and the worker reads its directory API', async () => {
  const { project } = await import('../scripts/build-evidence.mjs')
  const { directory } = await import('../scripts/publish-index.mjs')
  const { snapshot } = await import('../apps/worker/src/snapshot.ts')
  const { id, definition, years, url, terms } = boundary
  const evidence = withExample(project, boundary)
  assert.deepEqual(
    evidence.topics.find((topic) => topic.id === id),
    boundary,
  )
  const files = withExample(directory, boundary)
  assert.ok(files.get(`topic/${id}/index.html`).includes(`#topic=${id}`))
  const data = snapshot((key) => JSON.parse(files.get(`api/v1/${key}.json`)))
  assert.partialDeepStrictEqual(
    data.topics.find((topic) => topic.id === id),
    {
      id,
      definition,
      years,
      url,
      terms,
    },
  )
  assert.equal(
    data.observations.find((o) => o.topic === id && o.country === 'IDN' && o.year === '2024')
      ?.value,
    example.rows.Indonesia['2024'],
  )
})

test('synthetic local topic reaches the directory and API, not the curated embeds', async () => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const files = withExample(directory)
  const api = JSON.parse(files.get('api/v1/index.json'))
  const topic = api.topics.find((t: { id: string }) => t.id === example.id)
  assert.ok(topic, 'missing local indicator')
  assert.deepEqual(topic.coverage, [
    { year: '2023', places: 1 },
    { year: '2024', places: 2 },
  ])
  assert.equal(topic.embed, undefined)
  assert.ok(!files.has('embed/local-density/index.html'))
  const series = JSON.parse(files.get('api/v1/local-density.json'))
  assert.deepEqual(series.rows, { IDN: example.rows.Indonesia, JPN: example.rows.Japan })
  for (const field of ['title', 'unit', 'source', 'terms', 'credit', 'url', 'code'] as const) {
    assert.equal(series[field], example[field])
  }
  assert.ok(!Object.hasOwn(series, 'idLabels'))
  const place = JSON.parse(files.get('api/v1/places/IDN.json'))
  assert.equal(place.readings[example.id].value, density.rows.Indonesia['2024'])
  assert.match(files.get('topic/local-density/index.html'), /#topic=local-density/)
  assert.match(files.get('country/IDN/index.html'), /#topic=local-density&amp;country=IDN/)
  assert.ok(!Object.hasOwn(demo()[3], example.id))
})
// The fast Node suite runs before browser installation in CI.
if (process.env.WORLENS_TEST_REGISTRY_BROWSER === '1') {
  test('synthetic local topic: choose it in Indonesian and switch the assembled reader to English', async (t) => {
    const { chromium, expect } = await import('@playwright/test')
    const { buildAtlas } = await import('../scripts/build-atlas.mjs')
    const html = withExample(buildAtlas, boundary)
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
    t.after(() => browser.close())
    const page = await browser.newPage({ reducedMotion: 'reduce', hasTouch: true })
    const origin = 'http://127.0.0.1:43915/'
    // Intercept the in-memory document before any network access.
    await page.route('**/*', (route) =>
      route
        .request()
        .url()
        .startsWith(origin + '?lang=id')
        ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: html })
        : route.abort(),
    )
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1440, 920],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(origin + '?lang=id#topic=oil')
      await page.tap('#topics')
      await page.fill('#query', 'uji lokal')
      const choice = page.locator(`#content [data-topic="${boundary.id}"]`)
      await expect(choice).toContainText(boundary.idLabels.title)
      await choice.press('Enter')
      await expect(page.locator('#period')).toHaveValue('2024')
      await expect(page.locator('#period option')).toHaveCount(256)
      await page.click('#notes')
      const links = await page
        .locator('#content a')
        .evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')))
      assert.ok(links.includes(boundary.url))
      assert.ok(links.includes(boundary.terms))
      await page.keyboard.press('Escape')
      await expect(page.locator('#row-JPN small')).toHaveText('1')
      await expect(page.locator('#row-IDN small')).toHaveText('2')
      for (const labels of [boundary.idLabels, boundary]) {
        await expect(page.locator('#topics')).toContainText(labels.title)
        for (const text of [labels.unit, labels.definition, labels.scope, boundary.source]) {
          await expect(page.locator('#reader')).toContainText(text)
        }
        await page.locator('#language').press('Enter')
      }
      await expect(page.locator('#topics')).toContainText(boundary.idLabels.title)
    }
  })
}
