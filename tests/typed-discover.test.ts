import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test, type TestContext } from 'node:test'
import type { Place } from '../packages/atlas/src/reader-types.ts'
import type { ExploreTopic } from '../packages/atlas/src/explore-types.ts'
import { watchComparison } from '../packages/atlas/src/watch-comparison.ts'
import type { NumericTopic } from '../packages/domain/src/index.ts'
import { parseRoute } from '../packages/atlas/src/routes.ts'

function browser(t: TestContext, key: 'window' | 'document', value: object) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, key)
  Object.defineProperty(globalThis, key, { configurable: true, value })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, key, previous)
    else Reflect.deleteProperty(globalThis, key)
  })
}

async function reader(t: TestContext, sample = true) {
  assert.ok(existsSync('packages/atlas/src/discover.ts'), 'missing typed discover factory')
  assert.ok(!existsSync('packages/atlas/src/discover.js'))
  const { createDiscover } = await import('../packages/atlas/src/discover.ts')
  const places: Place[] = [
    { id: 'IND', n: 'India' },
    { id: 'CHN', n: 'China' },
    { id: 'JPN', n: 'Japan' },
  ]
  const byID = new Map(places.map((p) => [p.id, p]))
  const population: NumericTopic = {
    id: 'population',
    title: 'Population',
    group: 'People',
    unit: 'people',
    definition: 'Fixture',
    source: 'Fixture',
    url: '',
    terms: '',
    credit: '',
    scope: '',
    years: ['2024', '2025'],
    additive: true,
    rows: { India: { 2024: 0, 2025: 3_000_000 }, China: { 2024: 0, 2025: 2_000_000 } },
    world: { 2024: 10_000_000, 2025: 20_000_000 },
  }
  const catalog: Record<string, NumericTopic> = { population }
  if (!sample) catalog['population-density'] = { ...population, id: 'population-density' }
  const data = (p: Place) => population.rows[p.n]
  const num = (p: Place | null, year: string) => (p ? data(p) : population.world)?.[year]
  const name = (p: Place) => p.n
  class Choice {
    dataset = { guess: 'IND' }
    closest() {
      return this
    }
  }
  const store = new Map<string, string>()
  browser(t, 'window', {
    Element: Choice,
    localStorage: {
      getItem: (key: string) => store.get(key),
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  })
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.parse('2026-01-04T12:00Z') })
  const box: { dataset: { winner?: string }; onclick?: (event: { target: Choice }) => void } = {
    dataset: {},
  }
  const ask = { innerHTML: '', classList: { add() {} } }
  const compare = { focus() {}, scrollIntoView() {} }
  const elements = new Map<string, object>([
    ['discover', box],
    ['askPopulation', ask],
    ['compareAnswer', compare],
  ])
  browser(t, 'document', {
    documentElement: { lang: 'en' },
    body: { classList: { toggle() {} } },
    getElementById: (id: string) => elements.get(id) ?? null,
  })
  const api = createDiscover(
    {
      sample,
      catalog,
      profiles: {},
      topojson: { neighbors: () => [] },
      topology: { objects: { countries: { geometries: [] } } },
    },
    {
      coreApi: {
        m: population,
        passage: undefined,
        places,
        byID,
        name,
        amount: String,
        esc: String,
        fixed: (n, digits = 1) => n.toFixed(digits),
        $: (q) => document.getElementById(q.slice(1)),
      },
      globeApi: { drag: null, invalidate() {}, home() {}, revealPlace() {} },
      readerApi: {
        reader: { querySelector: () => null },
        modal: { close() {} },
        content: { querySelector: () => null, insertAdjacentHTML() {} },
        pretty: name,
        alph: (a, b) => a.n.localeCompare(b.n),
      },
      exploreApi: {
        all: [population],
        data,
        num,
        has: (p, y) => Number.isFinite(num(p, y)),
        short: String,
        join: (rows) => rows.join(''),
        link: String,
        refs: String,
        card: String,
        placeLink: String,
        eyebrow: String,
      },
    },
    {
      atlasApi: {
        parse: (hash) =>
          parseRoute(hash, {
            catalog,
            byID,
            data,
            sample,
            timeEligible: () => true,
            linkedPassages: () => [],
            modelInputs: {},
          }),
        route: () => '#topic=population',
        state: (id = null) => ({
          id,
          landing: true,
          lon: 0,
          lat: 0,
          zoom: 1,
          y: 0,
          origin: null,
          opened: [],
        }),
        write() {},
        load() {},
        dialog() {},
        saved() {},
        footer: () => '',
        actions: { model() {}, perPerson() {}, passages() {}, hormuz() {} },
      },
      navigationApi: sample ? { section: 'library' } : undefined,
      languageApi: { idLabel: String },
      fieldbookApi: { fieldbook: () => '' },
      studyApi: { studyResume: () => null, studyPair: () => null, studyLabel: String },
    },
  )
  api.landing = true
  api.daily = true
  function guess() {
    assert.ok(box.onclick)
    box.onclick({ target: new Choice() })
  }
  return { api, store, population, places, box, ask, guess }
}

test('preview keeps saved selections without Community comparison controls', async (t) => {
  const { api } = await reader(t, false)
  api.watchlist = ['#topic=population&year=2025&country=IND']
  const html = api.libraryBody()
  assert.match(html, /India/)
  assert.doesNotMatch(html, /watchComparison/)
})

test('follow-up links can render without Community navigation icons', async (t) => {
  const { api, ask, guess } = await reader(t, false)
  api.discover()
  guess()
  assert.match(ask.innerHTML, /id="moreDiscoveries"/)
  assert.match(ask.innerHTML, /#topic=population-density&amp;country=IND&amp;vs=CHN&amp;year=2025/)
  assert.doesNotMatch(ask.innerHTML, /undefined/)
})

test('daily discovery uses the published world total and omits a tied earlier lead', async (t) => {
  const { api, ask, box, guess } = await reader(t)
  api.discover()
  assert.match(ask.innerHTML, /Combined: 25\.0% worldwide/)
  guess()
  assert.equal(box.dataset.winner, 'IND')
  assert.match(ask.innerHTML, /India has 1\.00 million more people/)
  assert.doesNotMatch(ask.innerHTML, /In 2024/)
  assert.match(ask.innerHTML, /#topic=population&amp;country=IND&amp;vs=CHN&amp;year=2025/)
  assert.doesNotMatch(ask.innerHTML, /guess=/)
})

test('missing or inconsistent world totals suppress only the share', async (t) => {
  const { api, population, ask, guess, box } = await reader(t)
  const totals: NumericTopic['world'][] = [{}, { 2025: 0 }, { 2025: 4_000_000 }]
  for (const world of totals) {
    population.world = world
    api.discover()
    assert.match(ask.innerHTML, /data-guess="IND"/)
    assert.doesNotMatch(ask.innerHTML, /Combined:|NaN|Infinity/)
  }
  guess()
  assert.equal(box.dataset.winner, 'IND')
})

test('no winner for a missing reading or a tie; Learn picks only positive observations', async (t) => {
  const { api, population, box, ask, guess } = await reader(t)
  delete population.rows.India['2025']
  api.discover()
  assert.doesNotMatch(ask.innerHTML, /Combined:/)
  guess()
  assert.equal(box.dataset.winner, undefined)
  assert.match(api.dailyPick(0), /country=CHN&amp;year=2025/)
  population.rows.India['2025'] = population.rows.China['2025'] = 0
  api.discover()
  assert.match(ask.innerHTML, /Combined: 0\.0%/)
  guess()
  assert.equal(box.dataset.winner, undefined)
  assert.equal(api.dailyPick(0), '')
})

const key = 'worlens.community.views.1'
test('saved views retain valid routes and order within the first 40 stored entries', async (t) => {
  const { api, store } = await reader(t)
  const missing = '#topic=population&year=2025&country=JPN'
  const profile = '#topic=population&year=2025&country=IND&profile=1'
  const pair = '#topic=population&year=2025&country=IND&vs=CHN&time=2024'
  const items = [
    null,
    1,
    {},
    '#home',
    '#topic=unknown',
    missing,
    missing,
    profile,
    pair + '&year=2024',
    pair + '&guess=IND',
    pair.replace('CHN', 'ZZZ'),
  ]
  items.length = 39
  items.push(pair, '#topic=population')
  store.set(key, JSON.stringify(items))
  api.readViews()
  assert.deepEqual(api.watchlist, [missing, profile, pair])
  api.storeViews()
  assert.equal(store.get(key), JSON.stringify([missing, profile, pair]))
  api.watchlist = [missing]
  assert.match(api.libraryBody(), /Japan/)
  assert.doesNotMatch(api.libraryBody(), /watchComparison/)
})

test('watched numeric rows without a world series support output but not shares', async (t) => {
  const { population, places } = await reader(t)
  const series: ExploreTopic = { ...population, url: null, world: undefined }
  const view = { t: series, u: new URLSearchParams(), y: '2025', x: places[0] }
  const pair = watchComparison([view], places)
  assert.equal(pair?.a, 3_000_000)
  assert.equal(pair.b, 2_000_000)
  view.u.set('measure', 'share')
  assert.equal(watchComparison([view], places), undefined)
})

test('watch comparisons keep a pair of reported zeros and share only the dated selection', async (t) => {
  const { api } = await reader(t)
  api.watchlist = ['#topic=population&year=2024&country=IND&list=zero&all=1']
  const tie = api.libraryBody()
  assert.match(tie, /Equal values/)
  assert.match(tie, /India: 0 people/)
  assert.match(tie, /China: 0 people/)
  assert.match(tie, /data-view="#topic=population&year=2024&measure=output&country=IND&vs=CHN"/)
  api.watchlist = ['#topic=population&year=2025&country=CHN&measure=share&time=2024']
  const share = api.libraryBody()
  assert.match(share, /Higher value: India/)
  assert.match(share, /China: 10% of world/)
  assert.match(share, /India: 15% of world/)
  assert.match(share, /data-view="#topic=population&year=2025&measure=share&country=CHN&vs=IND"/)
})
