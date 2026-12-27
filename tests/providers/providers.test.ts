// Synthetic unit inputs only. Never fetch or replay a provider response here.
import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import * as providers from '../../packages/providers/src/index.ts'

const now = Date.parse('2025-01-02T00:00:00Z')
function offline(t: TestContext, response: () => Response) {
  t.mock.timers.enable({ apis: ['Date'], now })
  return t.mock.method(globalThis, 'fetch', async () => response())
}
// Keep the original number tokens: Response.json would round them before the adapter runs.
function rawJson(body: string) {
  return new Response(body, { headers: { 'Content-Type': 'application/json' } })
}
function event(id: string) {
  return {
    type: 'Feature',
    id,
    properties: {
      mag: 3,
      magType: 'ml',
      time: now - 60000,
      updated: now - 30000,
      type: 'earthquake',
      status: 'automatic',
      place: 'Synthetic region',
      url: 'https://other.invalid/',
      title: '<script>ignored</script>',
    },
    geometry: { type: 'Point', coordinates: [-11, 22, 0] },
  }
}
function collection(...features: ReturnType<typeof event>[]) {
  return {
    type: 'FeatureCollection',
    metadata: { generated: now, status: 200, count: features.length },
    features,
  }
}

test('USGS returns a deterministic, attributed, latest-first projection, not raw features', async (t) => {
  const data = collection(event('synthetic2'), event('synthetic1'), event('synthetic3'))
  data.features[2]!.properties.type = 'quarry blast'
  const fetch = offline(t, () => Response.json(data))
  const snapshot = await providers.fetchEarthquakes()
  const url = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
  assert.equal(fetch.mock.calls[0]!.arguments[0], url)
  assert.equal(snapshot.provenance.url, url)
  assert.equal(snapshot.provenance.provider, 'usgs')
  assert.equal(snapshot.provenance.attribution, 'U.S. Geological Survey')
  assert.equal(snapshot.provenance.sourceAt, '2025-01-02T00:00:00.000Z')
  assert.equal(snapshot.provenance.fetchedAt, snapshot.provenance.sourceAt)
  assert.match(snapshot.provenance.sha256, /^[0-9a-f]{64}$/)
  assert.equal(snapshot.status, 'fresh')
  assert.equal(snapshot.records.length, 2)
  assert.deepEqual(snapshot.records[0], {
    id: 'synthetic1',
    magnitude: 3,
    magnitudeType: 'ml',
    place: 'Synthetic region',
    occurredAt: '2025-01-01T23:59:00.000Z',
    updatedAt: '2025-01-01T23:59:30.000Z',
    latitude: 22,
    longitude: -11,
    depthKm: 0,
    review: 'automatic',
    url: 'https://earthquake.usgs.gov/earthquakes/eventpage/synthetic1',
  })
  data.features.reverse()
  t.mock.timers.tick(1500)
  assert.equal((await providers.fetchEarthquakes()).provenance.sha256, snapshot.provenance.sha256)
  data.features[1]!.properties.mag = 4
  assert.notEqual(
    (await providers.fetchEarthquakes()).provenance.sha256,
    snapshot.provenance.sha256,
  )
})
test('USGS rejects a malformed or partial snapshot, not just individual bad rows', async (t) => {
  const row = event('synthetic')
  const data = collection(row)
  let input: unknown
  offline(t, () => Response.json(input))
  for (input of [
    { ...data, type: 'Feature' },
    { ...data, metadata: { ...data.metadata, count: 2 } },
    { ...data, metadata: { ...data.metadata, status: 503 } },
    collection(row, row),
    collection({ ...row, id: '../foo' }),
    collection({ ...row, geometry: { type: 'Point', coordinates: [181, 22, 10] } }),
    collection({ ...row, geometry: { type: 'Point', coordinates: [0, -91, 10] } }),
    collection({ ...row, geometry: { type: 'Polygon', coordinates: [0, 0, 10] } }),
    ...[
      { time: now + 1 },
      { time: now - 86400001 },
      { updated: now + 1 },
      { updated: 0 },
      { mag: 1 },
      { place: '<img src=x>' },
      { magType: '<script>' },
      { status: 'deleted' },
    ].map((p) => collection({ ...row, properties: { ...row.properties, ...p } })),
    { ...data, metadata: { ...data.metadata, generated: now + 1 }, features: [row] },
  ]) {
    await assert.rejects(providers.fetchEarthquakes(), {
      name: 'ProviderError',
      code: 'invalid-data',
    })
  }
})

test('USGS ages from feed generation, not retrieval, and accepts a verified empty collection', async (t) => {
  offline(t, () => Response.json(collection()))
  t.mock.timers.tick(15 * 60_000)
  const result = await providers.fetchEarthquakes()
  assert.deepEqual(result.records, [])
  assert.equal(result.expiresAt, '2025-01-02T00:15:00.000Z')
  assert.equal(result.status, 'stale')
})
test('USGS requests use the fixed HTTPS source with no credentials, caching or redirects', async (t) => {
  const fetch = offline(t, () => Response.json(collection()))
  await providers.fetchEarthquakes()
  const init = fetch.mock.calls[0]!.arguments[1]
  assert.equal(init?.redirect, 'error')
  assert.equal(init?.credentials, 'omit')
  assert.equal(init?.cache, 'no-store')
  assert.ok(init?.signal instanceof AbortSignal)
})

test('oversize headers or streamed decoded bytes stop the read, including without Content-Length', async (t) => {
  let cancelled = 0
  let response = new Response('{}', {
    headers: { 'Content-Length': '1048577', 'Content-Type': 'application/json' },
  })
  offline(t, () => response)
  await assert.rejects(providers.fetchEarthquakes(), { code: 'too-large' })
  response = new Response(
    new ReadableStream({
      start(c) {
        c.enqueue(new Uint8Array(1024 * 1024))
        c.enqueue(new Uint8Array(1))
      },
      cancel() {
        cancelled++
      },
    }),
    { headers: { 'Content-Type': 'application/json' } },
  )
  await assert.rejects(providers.fetchEarthquakes(), { code: 'too-large' })
  assert.equal(cancelled, 1)
})

test('network and format failures never expose response text, URLs or causes', async (t) => {
  const fetch = offline(t, () => {
    throw new Error('sensitive')
  })
  await assert.rejects(
    providers.fetchEarthquakes(),
    (e: unknown) =>
      e instanceof providers.ProviderError &&
      e.code === 'network' &&
      !e.cause &&
      !String(e).includes('sensitive'),
  )
  for (const response of [
    new Response(JSON.stringify(collection())),
    new Response('{sensitive', { headers: { 'Content-Type': 'application/json' } }),
    new Response(new Uint8Array([0xff]), { headers: { 'Content-Type': 'application/json' } }),
  ]) {
    fetch.mock.mockImplementation(async () => response)
    await assert.rejects(providers.fetchEarthquakes(), {
      code: 'invalid-data',
      message: 'invalid-data',
    })
  }
  assert.equal(fetch.mock.callCount(), 4)
})

test('retry one temporary gateway failure; no retry on redirects, partial, limits, Retry-After or bad requests', async (t) => {
  let status = 503
  let headers: Record<string, string> = {}
  const fetch = offline(t, () => new Response('sensitive', { status, headers }))
  await assert.rejects(providers.fetchEarthquakes(), { code: 'http', status: 503, message: 'http' })
  assert.equal(fetch.mock.callCount(), 2)
  for (status of [206, 301, 400, 429, 500, 503]) {
    if (status === 503) headers = { 'Retry-After': '60' }
    await assert.rejects(providers.fetchEarthquakes(), { code: 'http', status })
  }
  assert.equal(fetch.mock.callCount(), 8)
})
test('eight-second budget includes a stalled response body', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let finish!: () => void
  const fetch = t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(
        new ReadableStream({
          start(c) {
            finish = () => c.close()
          },
          cancel() {
            finish = () => {}
          },
        }),
        { headers: { 'Content-Type': 'application/json' } },
      ),
  )
  const pending = assert.rejects(providers.fetchEarthquakes(), { code: 'timeout' })
  await new Promise((resolve) => setImmediate(resolve))
  t.mock.timers.tick(8000)
  await new Promise((resolve) => setImmediate(resolve))
  finish()
  await pending
  assert.ok(fetch.mock.calls[0]!.arguments[1]?.signal?.aborted)
})
const query = { country: 'ZZZ', indicator: 'NY.GDP.MKTP.KD.ZG' } as const
const header = { page: 1, pages: 1, total: 3, sourceid: '2', lastupdated: '2024-12-01' }
function observation(year: string, value: number | null) {
  return {
    indicator: { id: query.indicator },
    countryiso3code: query.country,
    date: year,
    value,
    unit: '',
    obs_status: '',
  }
}
const series = [observation('2024', null), observation('2023', 0), observation('2022', -2)]

test('WDI validates one economy/series and preserves missing, zero, signed values and release date', async (t) => {
  const fetch = offline(t, () => Response.json([header, series]))
  const result = await providers.fetchIndicator(query)
  assert.equal(
    fetch.mock.calls[0]!.arguments[0],
    'https://api.worldbank.org/v2/country/ZZZ/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=100&source=2',
  )
  assert.equal(result.provenance.sourceAt, '2024-12-01T00:00:00.000Z')
  assert.equal(result.status, 'fresh')
  assert.deepEqual(
    result.records,
    [2024, 2023, 2022].map((year, i) => ({
      ...query,
      year,
      value: [null, 0, -2][i],
      unit: 'annual %',
      observationStatus: null,
    })),
  )
  t.mock.timers.tick(120 * 86400000)
  assert.equal((await providers.fetchIndicator(query)).status, 'stale')
})

test('WDI rejects URL input, unknown indicators and bulk queries before fetch', async (t) => {
  const fetch = offline(t, () => Response.json(null))
  for (const params of [
    { country: 'ZZZ;WLD' },
    { country: 'ALL' },
    { country: 'ABC/../' },
    { indicator: 'constructor' },
    { url: 'https://other.invalid' },
  ]) {
    await assert.rejects(providers.fetchIndicator({ ...query, ...params } as typeof query), {
      code: 'invalid-request',
    })
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('WDI fails closed for missing pages, inconsistent vintages, geography, series, unit, dates or value', async (t) => {
  let data: unknown
  offline(t, () => Response.json(data))
  for (data of [
    [header, null],
    [header, series.slice(1)],
    [{ ...header, total: 0 }, []],
    ...[
      { page: 2 },
      { pages: 2 },
      { sourceid: '1' },
      { lastupdated: '2024-02-31' },
      { lastupdated: '2025-01-03' },
    ].map((meta) => [{ ...header, ...meta }, series]),
    ...[
      { date: '2023' },
      { date: '2026' },
      { countryiso3code: 'ZZY' },
      { unit: 'USD' },
      { indicator: { id: 'SP.POP.TOTL' } },
      { value: '0' },
      { obs_status: '<img>' },
    ].map((change) => [header, [{ ...series[0], ...change }, ...series.slice(1)]]),
  ])
    await assert.rejects(providers.fetchIndicator(query), { code: 'invalid-data' })
})
test('USGS applies the exact magnitude cutoff to the rounded feed selection', async (t) => {
  const below = event('synthetic-below')
  below.properties.mag = 2.49
  const at = event('synthetic-at')
  at.properties.mag = 2.5
  offline(t, () => Response.json(collection(below, at)))
  assert.deepEqual(
    (await providers.fetchEarthquakes()).records.map((row) => row.magnitude),
    [2.5],
  )
})

test('USGS applies the magnitude cutoff before JSON rounding', async (t) => {
  const body = JSON.stringify(collection(event('synthetic')))
  let token: string
  offline(t, () => rawJson(body.replace('"mag":3', `"m\\u0061g":${token}`)))
  for (token of ['2.4999999999999999', '24999999999999999e-16', '2.4500']) {
    assert.deepEqual((await providers.fetchEarthquakes()).records, [])
  }
  for (token of ['2.5000', '25e-1', '0.250E+1', '2.5000000000000001']) {
    assert.equal((await providers.fetchEarthquakes()).records[0]?.magnitude, 2.5)
  }
  token = '9.99999999999999999'
  assert.equal((await providers.fetchEarthquakes()).records[0]?.magnitude, 10)
  for (token of ['2.44999999999999999', '10.0000000000000001', '2.5' + '0'.repeat(5000) + '1']) {
    await assert.rejects(providers.fetchEarthquakes(), { code: 'invalid-data' })
  }
})

test('USGS accepts precise coordinates and ignores unrelated numeric metadata', async (t) => {
  const body = JSON.stringify(collection(event('synthetic')))
    .replace('"metadata":{', '"metadata":{"mag":1e999,"unused":{"time":1.00000000000000001},')
    .replace('"count":1', '"count":1.00e0')
    .replace('[-11,22,0]', '[-122.12345678901234567,89.99999999999999999,0.12345678901234567]')
  let input = body
  offline(t, () => rawJson(input))
  const [record] = (await providers.fetchEarthquakes()).records
  assert.equal(record?.longitude, Number('-122.12345678901234567'))
  assert.equal(record?.latitude, 90)
  assert.equal(record?.depthKm, Number('0.12345678901234567'))
  for (input of [
    body.replace('-122.12345678901234567', '-180.000000000000001'),
    body.replace('89.99999999999999999', '90.000000000000001'),
    body.replace('1.00e0', '1.00000000000000001'),
    body.replace(String(now), `${now}.00001`),
  ]) {
    await assert.rejects(providers.fetchEarthquakes(), { code: 'invalid-data' })
  }
})

const story = {
  content_store_document_type: 'news_story',
  link: '/government/news/synthetic',
  title: 'Synthetic headline',
  public_timestamp: '2025-01-01T10:00:00Z',
  description: '<script>ignored</script>',
}
const requested = { requested: true } as const

test('GOV.UK metadata is request-only; never fetch if intent is missing or a URL supplied', async (t) => {
  const fetch = offline(t, () => Response.json(null))
  for (const input of [
    undefined,
    {},
    { requested: false },
    { ...requested, url: 'https://other.invalid' },
  ]) {
    await assert.rejects(providers.requestReporting(input as typeof requested), {
      code: 'invalid-request',
    })
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('reporting returns only no-store, attributed headlines on the reviewed origin', async (t) => {
  const fetch = offline(t, () => Response.json({ start: 0, total: 1, results: [story] }))
  const result = await providers.requestReporting(requested)
  assert.equal(fetch.mock.calls[0]!.arguments[1]?.cache, 'no-store')
  assert.equal(
    fetch.mock.calls[0]!.arguments[0],
    'https://www.gov.uk/api/search.json?filter_content_store_document_type=news_story&fields=title,link,public_timestamp,content_store_document_type&order=-public_timestamp&count=10',
  )
  assert.equal(result.cacheControl, 'no-store')
  assert.match(result.provenance.attribution, /Open Government Licence v3.0/)
  assert.equal(result.provenance.sourceAt, '2025-01-01T10:00:00.000Z')
  assert.equal(result.status, 'fresh')
  assert.deepEqual(result.records, [
    {
      headline: 'Synthetic headline',
      publisher: 'GOV.UK',
      url: 'https://www.gov.uk/government/news/synthetic',
      publicAt: '2025-01-01T10:00:00.000Z',
    },
  ])
  t.mock.timers.tick(7 * 86400000)
  assert.equal((await providers.requestReporting(requested)).status, 'stale')
  assert.equal(fetch.mock.callCount(), 2)
})

test('reporting rejects a future story that crosses into UTC year 10000 alongside a recent story', async (t) => {
  const future = {
    ...story,
    link: '/government/news/future',
    public_timestamp: '9999-12-31T23:30:00-01:00',
  }
  offline(t, () => Response.json({ start: 0, total: 2, results: [story, future] }))
  await assert.rejects(providers.requestReporting(requested), {
    name: 'ProviderError',
    code: 'invalid-data',
    message: 'invalid-data',
  })
})

test('reporting orders year-crossing offsets by instant and breaks ties by link', async (t) => {
  const results = [
    { ...story, public_timestamp: '2025-01-01T00:30:00+01:00' },
    { ...story, link: '/government/news/b', public_timestamp: '2024-12-31T23:30:00-01:00' },
    { ...story, link: '/government/news/a', public_timestamp: '2025-01-01T00:30:00Z' },
  ]
  offline(t, () => Response.json({ start: 0, total: results.length, results }))
  const result = await providers.requestReporting(requested)
  assert.equal(result.provenance.sourceAt, '2025-01-01T00:30:00.000Z')
  assert.deepEqual(
    result.records.map(({ url, publicAt }) => [url, publicAt]),
    [
      ['https://www.gov.uk/government/news/a', '2025-01-01T00:30:00.000Z'],
      ['https://www.gov.uk/government/news/b', '2025-01-01T00:30:00.000Z'],
      ['https://www.gov.uk/government/news/synthetic', '2024-12-31T23:30:00.000Z'],
    ],
  )
  results.reverse()
  assert.equal(
    (await providers.requestReporting(requested)).provenance.sha256,
    result.provenance.sha256,
  )
})

test('reporting rejects active markup, foreign or indirect links, bad dates, duplicates and partial results', async (t) => {
  let input: unknown
  offline(t, () => Response.json(input))
  for (input of [
    { start: 0, total: 2, results: [story] },
    { start: 0, total: 2, results: [story, story] },
    { start: 0, total: 0, results: [] },
    ...[
      { title: '<img src=x>' },
      { title: 'synthetic\u202e' },
      { link: '//other.invalid/' },
      { link: '/government/news/../assets' },
      { link: '/government/news/a?next=other' },
      { public_timestamp: '2025-01-03T00:00:00Z' },
      { public_timestamp: '2024-02-31T10:00:00Z' },
      { content_store_document_type: 'other' },
    ].map((change) => ({ start: 0, total: 1, results: [{ ...story, ...change }] })),
  ])
    await assert.rejects(providers.requestReporting(requested), { code: 'invalid-data' })
})

test('reporting never retries', async (t) => {
  const fetch = offline(t, () => new Response(null, { status: 503 }))
  await assert.rejects(providers.requestReporting(requested), { code: 'http', status: 503 })
  assert.equal(fetch.mock.callCount(), 1)
})
test('USGS rejects out-of-range generation times before attempting date conversion', async (t) => {
  const data = collection(event('synthetic'))
  const generated = Number.MAX_SAFE_INTEGER
  data.metadata.generated = generated
  Object.assign(data.features[0]!.properties, { time: generated, updated: generated })
  offline(t, () => Response.json(data))
  await assert.rejects(providers.fetchEarthquakes(), {
    name: 'ProviderError',
    code: 'invalid-data',
  })
})

test('WDI checks population integers before JSON rounding', async (t) => {
  const population = { ...query, indicator: 'SP.POP.TOTL' } as const
  const row = { ...observation('2024', 0), indicator: { id: population.indicator } }
  const body = JSON.stringify([{ ...header, total: 1 }, [row]])
  let token: string
  offline(t, () => rawJson(body.replace('"value":0', `"value":${token}`)))
  for (token of ['280000000.00000001', '27999999999999999e-8', '-1e-999999', '1e-400']) {
    await assert.rejects(providers.fetchIndicator(population), { code: 'invalid-data' })
  }
  for (token of ['280000000.00', '2.800E+8', '28000000000e-2']) {
    assert.equal((await providers.fetchIndicator(population)).records[0]?.value, 280000000)
  }
})

test('WDI keeps precise growth rates but not fractional page counts or underflow', async (t) => {
  const body = JSON.stringify([header, series]).replace(
    '"value":-2',
    '"value":-2.12345678901234567',
  )
  let input = body
  offline(t, () => rawJson(input))
  const result = await providers.fetchIndicator(query)
  assert.equal(result.records[2]?.value, Number('-2.12345678901234567'))
  for (input of [
    body.replace('"pages":1', '"pages":1.00000000000000001'),
    body.replace('"value":0', '"value":1e-999'),
  ]) {
    await assert.rejects(providers.fetchIndicator(query), { code: 'invalid-data' })
  }
})

test('WDI people and current dollars retain native units; reject impossible counts', async (t) => {
  const row = { ...observation('2024', 0), indicator: { id: 'SP.POP.TOTL' }, obs_status: 'E' }
  offline(t, () => Response.json([{ ...header, total: 1 }, [row]]))
  const population = await providers.fetchIndicator({ ...query, indicator: 'SP.POP.TOTL' })
  assert.match(population.provenance.attribution, /World Population Prospects/)
  assert.equal(population.records[0]?.unit, 'people')
  assert.equal(population.records[0]?.observationStatus, 'E')
  row.value = 1.5
  await assert.rejects(providers.fetchIndicator({ ...query, indicator: 'SP.POP.TOTL' }), {
    code: 'invalid-data',
  })
  row.indicator.id = 'NY.GDP.MKTP.CD'
  const gdp = await providers.fetchIndicator({ ...query, indicator: 'NY.GDP.MKTP.CD' })
  assert.match(gdp.provenance.attribution, /OECD/)
  assert.equal(gdp.records[0]?.unit, 'current US$')
  assert.equal(gdp.records[0]?.value, 1.5)
  row.value = -1
  await assert.rejects(providers.fetchIndicator({ ...query, indicator: 'NY.GDP.MKTP.CD' }), {
    code: 'invalid-data',
  })
})
