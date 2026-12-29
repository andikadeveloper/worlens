import assert from 'node:assert/strict'
import { getEventListeners } from 'node:events'
import { existsSync } from 'node:fs'
import { test, type TestContext } from 'node:test'

import { byCard } from '../packages/atlas/src/feed-deck.ts'
import { cardLinks } from '../packages/atlas/src/feed-library.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test('Today labels the same picks from current follows and saves, not survey choices', (t) => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const documentElement = { lang: 'en' }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { documentElement } })
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'document', prior)
    else Reflect.deleteProperty(globalThis, 'document')
  })
  const ids = ['hormuz-week', 'indonesia-nickel', 'india-china-population']
  const profile = {
    ...emptyProfile(),
    topics: ['population'],
    following: ['trade', 'IDN', 'south-asia'],
    saved: ['indonesia-nickel'],
  }
  const esc = (s: string) => s

  const render = () => cardLinks(ids, esc, profile)
  const nickel = byCard.get('indonesia-nickel')!
  for (const saved of [[], [nickel.id]]) {
    const clue = (following: string[]) => cardLinks([nickel.id], esc, { following, saved })
    const unfollowed = clue([])
    for (const key of ['IDN', 'region-southeast-asia'])
      assert.match(clue([key]), /Place you follow/)
    assert.equal(clue(['OMN']), unfollowed)
    assert.equal(unfollowed.includes('Saved'), saved.length > 0)
  }

  const en = render()
  assert.match(en, /Topic you follow.*#read=hormuz-week/)
  assert.match(en, /Place you follow · Saved.*#read=indonesia-nickel/)
  assert.match(en, /Global mix.*#read=india-china-population/)
  assert.match(en, /Indonesia/)
  assert.doesNotMatch(en, /Mystery country|IDN/)
  assert.doesNotMatch(cardLinks(ids, esc), /follow|Global mix|Saved/)
  documentElement.lang = 'id'
  profile.following = ['region-south-asia']
  profile.saved = []
  const id = render()
  assert.equal(id.match(/Seluruh dunia/g)?.length, 2)
  assert.match(id, /Wilayah yang kamu ikuti.*#read=india-china-population/)
  assert.doesNotMatch(id, /Tersimpan/)
  assert.equal(cardLinks([], esc, profile), '')
})

// Synthetic read projections only. No provider, database or browser service.
const now = Date.parse('2026-03-10T12:00:00Z')
const time = (ms: number) => new Date(now + ms).toISOString()
const quake = {
  id: 'test1',
  magnitude: 3.25,
  magnitudeType: 'ml',
  latitude: -8.125,
  longitude: 112.5,
  depthKm: 12.75,
  review: 'automatic',
  occurredAt: time(-600_000),
  updatedAt: time(-500_000),
  url: 'https://earthquake.usgs.gov/earthquakes/eventpage/test1',
}
const catalog = {
  version: 1,
  status: 'fresh',
  expiresAt: time(600_000),
  provenance: {
    provider: 'usgs',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
    attribution: 'U.S. Geological Survey',
    sourceAt: time(-300_000),
    fetchedAt: time(-240_000),
    sha256: 'a'.repeat(64),
  },
  items: [quake],
}
const population = {
  version: 1,
  status: 'fresh',
  expiresAt: '2026-07-08T00:00:00.000Z',
  provenance: {
    provider: 'world-bank',
    url: 'https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&per_page=100&source=2',
    attribution:
      'The World Bank: World Development Indicators: UN DESA Population Division, World Population Prospects; national statistical offices; Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.',
    sourceAt: '2026-03-10T00:00:00.000Z',
    fetchedAt: time(-240_000),
    sha256: 'b'.repeat(64),
  },
  items: [
    {
      country: 'IDN',
      indicator: 'SP.POP.TOTL',
      unit: 'people',
      year: 2025,
      value: 1234567,
      observationStatus: 'E',
    },
  ],
}

class Box extends EventTarget {
  tag: string
  children: Box[] = []
  dataset: Record<string, string> = {}
  attrs = new Map<string, string>()
  textContent = ''
  href = ''
  constructor(tag: string) {
    super()
    this.tag = tag
  }
  parent?: Box
  append(...children: Box[]) {
    for (const child of children) child.parent = this
    this.children.push(...children)
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this)
  }
  replaceChildren(...children: Box[]) {
    this.children = children
  }
  setAttribute(key: string, value: string) {
    this.attrs.set(key, value)
  }
  removeAttribute(key: string) {
    this.attrs.delete(key)
  }
  querySelector(selector: string) {
    assert.equal(selector, ':focus')
    return null
  }
  contains(node: Box) {
    return this.all().includes(node)
  }
  all(): Box[] {
    return [this, ...this.children.flatMap((n) => n.all())]
  }
  text() {
    return this.all()
      .map((n) => n.textContent)
      .join(' ')
  }
}

async function view(
  t: TestContext,
  language: 'en' | 'id',
  countries: string[],
  respond: (path: string, signal: AbortSignal) => Response | Promise<Response> = (path) =>
    Response.json(path.endsWith('earthquakes') ? catalog : population),
) {
  assert.ok(existsSync('packages/atlas/src/feed-today.ts'), 'missing hosted Today view')
  const { mountToday } = await import('../packages/atlas/src/feed-today.ts')
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now })
  const calls: { path: string; options: RequestInit }[] = []
  t.mock.method(globalThis, 'fetch', async (path: string, options: RequestInit) => {
    calls.push({ path, options })
    assert.ok(options.signal)
    return respond(path, options.signal)
  })
  for (const [key, value] of Object.entries({
    document: Object.assign(new EventTarget(), {
      createElement: (tag: string) => new Box(tag),
      documentElement: { lang: language },
    }),
    window: Object.assign(new EventTarget(), { setTimeout, clearTimeout }),
  })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const root = document.createElement('main')
  const cleanup = mountToday(root, language, countries, new Map([['IDN', 'Indonesia']]))
  assert.ok(root instanceof Box)
  const button = root.all().find((n) => n.tag === 'button')
  assert.ok(button)
  const load = () => button.dispatchEvent(new Event('click'))
  return { root, calls, load, cleanup, button }
}
const settle = () => new Promise<void>((resolve) => setImmediate(resolve))

test('Today waits for a deliberate check, sends no preferences and highlights only supported follows', async (t) => {
  const { root, calls, load, button } = await view(t, 'id', ['JPN', 'IDN'])
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(calls.length, 0)
  assert.match(button.textContent, /Periksa pembaruan/)
  load()
  load()
  await settle()
  assert.deepEqual(
    calls.map((c) => c.path),
    ['/api/live/v1/earthquakes', '/api/live/v1/indicators'],
  )
  for (const { options } of calls) {
    assert.equal(options.mode, 'same-origin')
    assert.equal(options.credentials, 'omit')
    assert.equal(options.cache, 'no-store')
    assert.equal(options.redirect, 'error')
    assert.equal(options.referrerPolicy, 'no-referrer')
    assert.equal(options.body, undefined)
  }
  const text = root.text()
  for (const phrase of [
    'Hari ini',
    'Diikuti',
    'Indonesia',
    '2025',
    '1.234.567 orang',
    'Estimasi',
    'CC BY 4.0',
    '24 jam',
    'Bukan peringatan',
    'M 3,25',
    'Otomatis',
    'U.S. Geological Survey',
    '11:55:00 UTC',
  ])
    assert.ok(text.includes(phrase), phrase)
  assert.equal(text.match(/Diikuti/g)?.length, 1)
  const links = root
    .all()
    .map((n) => n.href)
    .filter(Boolean)
  assert.ok(links.includes(quake.url))
  assert.deepEqual(
    links.filter((h) => h.startsWith('#')),
    ['#topic=population&country=IDN&profile=1'],
  )
})

const story = {
  country: 'IDN',
  headline: 'Example analysis',
  kind: 'analysis',
  event: 'example',
  priority: 1,
  publishedAt: time(-60_000),
  expiresAt: time(60_000),
  source: 'Example Press',
  credit: 'Example Author',
  url: 'https://example.org/article#section',
  terms: 'https://example.org/terms',
}

test('World Brief links only current reports to their country and rejects a malformed expired row', async (t) => {
  const past = { ...story, priority: 3, url: 'https://example.org/past', expiresAt: time(0) }
  const edition = { version: 1, channel: 'brief', checkedAt: time(0), items: [story, past] }
  const { root, calls } = await view(t, 'en', [], () => Response.json(edition))
  const check = root.all().find((node) => node.textContent === 'Check World Brief')
  assert.ok(check)
  const links = () =>
    root
      .all()
      .filter((node) => node.href)
      .map((node) => node.href)
  assert.deepEqual(links(), [])
  check.dispatchEvent(new Event('click'))
  await settle()
  assert.match(root.text(), /Analysis · 2026-03-10 11:59 UTC/)
  assert.deepEqual(links(), [story.url, story.terms, '#country=IDN&profile=1'])
  past.country = 'ZZZ'
  check.dispatchEvent(new Event('click'))
  assert.deepEqual(links(), [])
  await settle()
  assert.match(root.text(), /World Brief · Updates unavailable/)
  assert.deepEqual(links(), [])
  assert.deepEqual(
    calls.map((call) => call.path),
    Array(2).fill('/api/live/v1/updates/brief'),
  )
})

test('a valid empty catalog is not an all-clear, an expired edition or a failed check', async (t) => {
  let response = () => Response.json({ ...catalog, items: [] })
  const { root, load } = await view(t, 'en', ['JPN'], (path) =>
    path.endsWith('earthquakes') ? response() : Response.json(population),
  )
  load()
  await settle()
  assert.match(root.text(), /No qualifying earthquakes.*does not mean it is safe/)
  assert.doesNotMatch(root.text(), /Following|unavailable|expired/i)
  response = () =>
    Response.json({
      ...catalog,
      items: [quake, { ...quake, id: 'test2', url: 'https://example.org' }],
    })
  load()
  await settle()
  assert.match(root.text(), /Earthquakes · USGS.*unavailable/)
  assert.doesNotMatch(root.text(), /No qualifying|M 3.25|test1/)
  response = () => Response.json(catalog, { status: 503 })
  load()
  await settle()
  assert.match(root.text(), /unavailable/)
  assert.doesNotMatch(root.text(), /expired|M 3.25|test1/)
  response = () => Response.json(catalog)
  t.mock.timers.setTime(Date.parse(catalog.expiresAt))
  load()
  await settle()
  assert.match(root.text(), /expired/)
  assert.doesNotMatch(root.text(), /unavailable|M 3.25|test1/)
  assert.match(root.text(), /1,234,567 people/)
})
test('independent source deadlines remove results and links without polling, even across timer limits', async (t) => {
  const { root, calls, load } = await view(t, 'en', ['IDN'])
  load()
  await settle()
  assert.match(root.text(), /M 3.25/)
  t.mock.timers.tick(600_000)
  assert.match(root.text(), /expired/)
  assert.doesNotMatch(root.text(), /M 3.25|Geological Survey/)
  assert.ok(!root.all().some((n) => n.href === quake.url))
  assert.match(root.text(), /Following/)
  const left = Date.parse(population.expiresAt) - Date.now()
  for (let n = left - 1; n > 0; n -= 2_000_000_000) t.mock.timers.tick(Math.min(n, 2_000_000_000))
  assert.match(root.text(), /1,234,567 people/)
  t.mock.timers.tick(1)
  assert.doesNotMatch(root.text(), /Following|1,234,567|CC BY/)
  assert.equal(root.all().filter((n) => n.href).length, 0)
  assert.equal(calls.length, 2)
})

test('visibility and page restore recheck empty catalogs and no-longer-valid readings locally', async (t) => {
  const { root, calls, load } = await view(t, 'id', [], (path) =>
    Response.json(path.endsWith('earthquakes') ? { ...catalog, items: [] } : population),
  )
  load()
  await settle()
  assert.match(root.text(), /bukan berarti aman/)
  t.mock.timers.setTime(Date.parse(catalog.expiresAt))
  document.dispatchEvent(new Event('visibilitychange'))
  assert.doesNotMatch(root.text(), /Geological Survey|bukan berarti aman/)
  assert.match(root.text(), /sudah kedaluwarsa/)
  assert.match(root.text(), /1.234.567 orang/)
  t.mock.timers.setTime(now - 500_000)
  window.dispatchEvent(new Event('pageshow'))
  assert.doesNotMatch(root.text(), /1.234.567 orang|CC BY/)
  assert.match(root.text(), /tidak tersedia/)
  assert.equal(calls.length, 2)
})
test('a stalled request cannot hold the other result or prevent a later manual check', async (t) => {
  const { root, calls, load, cleanup } = await view(t, 'en', [], (path, signal) => {
    if (path.endsWith('indicators')) return Response.json(population)
    return new Promise<Response>((_, reject) =>
      signal.addEventListener('abort', () => reject(Error('aborted'))),
    )
  })
  load()
  await settle()
  assert.match(root.text(), /Loading/)
  assert.match(root.text(), /1,234,567 people/)
  t.mock.timers.tick(8000)
  await settle()
  assert.equal(calls.find((c) => c.path.endsWith('earthquakes'))?.options.signal?.aborted, true)
  assert.match(root.text(), /unavailable/)
  assert.equal(calls.length, 2)
  load()
  assert.equal(calls.length, 4)
  cleanup()
  await settle()
})

const quakeJson = JSON.stringify(catalog)
const peopleJson = JSON.stringify(population)
for (const [reason, quakes, people] of [
  [
    'shadowed items',
    `{"items":[null],${quakeJson.slice(1)}`,
    `{"it\\u0065ms":[null],${peopleJson.slice(1)}`,
  ],
  [
    'duplicate row members',
    quakeJson.replace('"magnitude":', '"magnit\\u0075de":0,"magnitude":'),
    peopleJson.replace('"value":', '"value":-1,"value":'),
  ],
  [
    'rounded magnitude and population',
    quakeJson.replace('3.25', '2.49999999999999999'),
    peopleJson.replace('1234567', '1234567.00000000001'),
  ],
  [
    'underflow and rounded year',
    quakeJson.replace('-8.125', '-1e-500'),
    peopleJson.replace('2025', '2025.00000000000001'),
  ],
]) {
  test(`Today rejects ${reason} and recovers only on another check`, async (t) => {
    let bad = true
    const { root, load, calls } = await view(t, 'en', [], (path) => {
      const catalogBody = bad ? quakes : quakeJson.replace('3.25', '2.500e0')
      const populationBody = bad ? people : peopleJson.replace('1234567', '1.234567e6')
      const body = path.endsWith('earthquakes') ? catalogBody : populationBody
      return new Response(body.padEnd(1048576), { headers: { 'content-type': 'application/json' } })
    })
    load()
    await settle()
    for (const channel of ['earthquakes', 'population']) {
      const section = root.all().find((node) => node.dataset.channel === channel)
      assert.equal(section?.dataset.state, 'unavailable', channel)
    }
    assert.ok(!root.all().some((node) => node.href))
    bad = false
    t.mock.timers.tick(60_000)
    assert.equal(calls.length, 2)
    load()
    await settle()
    assert.match(root.text(), /M 2\.5/)
    assert.match(root.text(), /1,234,567 people/)
    assert.equal(calls.length, 4)
  })
}

test('oversize declared or streamed bytes and non-JSON responses fail closed', async (t) => {
  let response = Response.json(catalog, { headers: { 'content-length': '1048577' } })
  const { root, load } = await view(t, 'en', [], (path) =>
    path.endsWith('earthquakes') ? response : Response.json(population),
  )
  for (const body of [
    response,
    new Response(' '.repeat(1048576) + JSON.stringify(catalog), {
      headers: { 'content-type': 'application/json' },
    }),
    new Response(JSON.stringify(catalog)),
  ]) {
    response = body
    load()
    await settle()
    assert.match(root.text(), /Updates unavailable/)
    assert.doesNotMatch(root.text(), /M 3.25/)
    assert.match(root.text(), /1,234,567 people/)
  }
})

const editions = new Map<string, unknown>([
  ['/api/live/v1/earthquakes', catalog],
  ['/api/live/v1/indicators', population],
  [
    '/api/live/v1/updates/brief',
    { version: 1, channel: 'brief', checkedAt: time(0), items: [story] },
  ],
])

function observeDisposal(root: Box) {
  const panel = root.children[0]
  const buttons = panel.all().filter((node) => node.tag === 'button')
  const check = () => buttons.forEach((button) => button.dispatchEvent(new Event('click')))
  const channels = panel.all().filter((node) => node.dataset.channel)
  // Keep the original render targets too: dropping just the panel's children is insufficient.
  const targets = channels.flatMap((channel) => channel.children)
  const retained = () => ({
    links: panel.all().filter((node) => node.href).length,
    cards: panel.all().filter((node) => node.tag === 'article').length,
    states: channels.map((node) => node.dataset.state).filter(Boolean),
    populated: targets.filter((node) => node.text().trim() || node.children.length).length,
  })
  let fired = 0
  Object.assign(window, {
    setTimeout(callback: () => void, delay: number) {
      return setTimeout(() => {
        fired++
        callback()
      }, delay)
    },
  })
  function assertInactive() {
    assert.equal(fired, 0)
    assert.equal(getEventListeners(window, 'pageshow').length, 0)
    assert.equal(getEventListeners(document, 'visibilitychange').length, 0)
    for (const button of buttons) assert.equal(getEventListeners(button, 'click').length, 0)
  }
  return { panel, channels, check, retained, assertInactive }
}

const empty = { links: 0, cards: 0, states: [], populated: 0 }

for (const language of ['en', 'id'] as const) {
  test(`${language}: retained cleanup leaves no Today readings on the detached panel`, async (t) => {
    const { root, calls, cleanup } = await view(t, language, [], (path) =>
      Response.json(editions.get(path)),
    )
    const { panel, channels, check, retained, assertInactive } = observeDisposal(root)
    assert.equal(calls.length, 0)
    check()
    await settle()
    assert.deepEqual(
      calls.map((call) => call.path),
      [...editions.keys()],
    )
    assert.deepEqual(
      channels.map((node) => node.dataset.state),
      ['ready', 'ready', 'ready'],
    )
    const readings = [
      language === 'id' ? 'M 3,25' : 'M 3.25',
      language === 'id' ? '1.234.567 orang' : '1,234,567 people',
      catalog.provenance.attribution,
      population.provenance.attribution,
      story.headline,
      story.source,
      story.credit,
    ]
    for (const phrase of readings) assert.ok(panel.text().includes(phrase), phrase)
    for (const url of [
      quake.url,
      story.url,
      story.terms,
      'https://creativecommons.org/licenses/by/4.0/',
    ])
      assert.ok(panel.all().some((node) => node.href === url))

    cleanup()
    assert.deepEqual(root.children, [])
    const immediate = retained()
    for (const expiry of [story.expiresAt, catalog.expiresAt, population.expiresAt]) {
      t.mock.timers.tick(Date.parse(expiry) - Date.now() + 1)
      window.dispatchEvent(new Event('pageshow'))
      document.dispatchEvent(new Event('visibilitychange'))
    }
    check()
    await settle()
    const expired = retained()
    cleanup()
    assertInactive()
    assert.equal(calls.length, 3)
    assert.deepEqual([immediate, expired, retained()], [empty, empty, empty])
    for (const phrase of readings) assert.ok(!panel.text().includes(phrase), phrase)
  })

  test(`${language}: cleanup cancels Today timeouts even if all reads settle late`, async (t) => {
    const replies: (() => void)[] = []
    const { root, calls, cleanup } = await view(
      t,
      language,
      [],
      (path) =>
        new Promise<Response>((resolve) =>
          replies.push(() => resolve(Response.json(editions.get(path)))),
        ),
    )
    const { check, retained, assertInactive } = observeDisposal(root)
    check()
    assert.deepEqual(
      calls.map((call) => call.path),
      [...editions.keys()],
    )
    cleanup()
    cleanup()
    assert.ok(calls.every(({ options }) => options.signal?.aborted))
    assert.deepEqual(retained(), empty)
    t.mock.timers.tick(8000)
    for (const reply of replies) reply()
    await settle()
    check()
    await settle()
    assert.equal(calls.length, 3)
    assert.deepEqual(retained(), empty)
    assertInactive()
  })
}

test('cleanup cancels both reads and removes only its panel; a late response cannot repopulate it', async (t) => {
  const { root, calls, load, cleanup } = await view(t, 'en', [])
  const panel = root.children[0]
  const sibling = document.createElement('section')
  root.append(sibling)
  load()
  cleanup()
  cleanup()
  assert.deepEqual(root.children, [sibling])
  assert.equal(calls.length, 2)
  assert.ok(calls.every((c) => c.options.signal?.aborted))
  load()
  window.dispatchEvent(new Event('pageshow'))
  await settle()
  assert.equal(calls.length, 2)
  assert.doesNotMatch(panel.text(), /M 3.25|unavailable/)
})

test('only the newest year is shown; a real zero survives, a wrong country or empty series does not', async (t) => {
  const row = population.items[0]
  let items = [
    { ...row, value: 0 },
    { ...row, year: 2024 },
  ]
  const { root, load } = await view(t, 'en', ['IDN'], (path) =>
    Response.json(path.endsWith('earthquakes') ? catalog : { ...population, items }),
  )
  load()
  await settle()
  assert.match(root.text(), /2025 0 people/)
  assert.doesNotMatch(root.text(), /2024|1,234,567/)
  for (const rows of [[{ ...row, country: 'USA' }], []]) {
    items = rows
    load()
    await settle()
    assert.match(root.text(), /Population · World Bank.*unavailable/)
    assert.doesNotMatch(root.text(), /Following|people|CC BY/)
    assert.match(root.text(), /M 3\.25/)
  }
})

test('a past deadline only counts as expired for a valid edition on each channel', async (t) => {
  const incomplete = { expiresAt: '2000-01-01T00:00:00.000Z' }
  let response = (path: string): unknown => (path.endsWith('earthquakes') ? catalog : population)
  const { root, load } = await view(t, 'en', [], (path) => Response.json(response(path)))
  t.mock.timers.setTime(Date.parse(population.expiresAt))
  load()
  await settle()
  assert.equal(root.text().match(/expired/g)?.length, 2)
  assert.doesNotMatch(root.text(), /M 3\.25|1,234,567/)
  for (const [quakes, people] of [
    [incomplete, incomplete],
    [
      { ...catalog, items: [quake, { ...quake, id: 'test2' }] },
      {
        ...population,
        items: [...population.items, { ...population.items[0], year: 2024, value: -1 }],
      },
    ],
  ]) {
    response = (path) => (path.endsWith('earthquakes') ? quakes : people)
    load()
    await settle()
    assert.match(root.text(), /Earthquakes · USGS · Updates unavailable/)
    assert.match(root.text(), /Population · World Bank · Updates unavailable/)
    assert.doesNotMatch(root.text(), /expired|M 3\.25|1,234,567/)
  }
})

test('a malformed past date is an invalid response rather than an expiry notice', async (t) => {
  const { root, load } = await view(t, 'en', [], (path) =>
    Response.json(path.endsWith('earthquakes') ? { ...catalog, expiresAt: '2000' } : population),
  )
  load()
  await settle()
  assert.match(root.text(), /Earthquakes · USGS.*unavailable/)
  assert.doesNotMatch(root.text(), /expired|M 3\.25/)
})
