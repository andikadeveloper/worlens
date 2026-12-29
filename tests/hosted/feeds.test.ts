import assert from 'node:assert/strict'
import { test } from 'node:test'
import { watchFeeds, feedJobs } from '../../apps/worker/src/feeds.ts'
import { feedApi } from '../../apps/server/src/feeds.ts'
import { database } from '../../packages/database/src/index.ts'

const request = { method: 'GET', url: '/api/live/v1/earthquakes', headers: {} }
const enabled = { WL_ENABLE_USGS: '1', WL_ENABLE_WDI: '1' }
const now = Date.parse('2026-03-01T12:00:00Z')

// Only in a marked disposable database. Do not infer permission from PG* settings.
if (process.env.WL_FEED_TEST_MARKER)
  test('PostGIS enforces publication order, atomicity and reader isolation', async (t) => {
    const marker = process.env.WL_FEED_TEST_MARKER!
    assert.match(marker, /^[0-9a-f]{64}$/)
    assert.equal(process.env.PGHOST, 'db')
    const writer = database('writer')
    t.after(() => writer.end())
    const proof = await writer.query(
      `SELECT shobj_description(oid,'pg_database') AS marker FROM pg_database WHERE datname=current_database()`,
    )
    assert.equal(proof.rows[0].marker, marker)
    assert.equal((await writer.query('SELECT 1 FROM live.releases')).rowCount, 0)
    assert.ok(process.env.WL_READER_PASSWORD)
    const original = process.env.PGPASSWORD
    process.env.PGPASSWORD = process.env.WL_READER_PASSWORD!
    const reader = database('reader')
    process.env.PGPASSWORD = original
    t.after(() => reader.end())
    const api = feedApi(reader, enabled)
    const get = async (name: string) => {
      const result = await api(name, request)
      assert.equal(result?.status, 200)
      return JSON.parse(JSON.stringify(result.body))
    }
    const [usgs, wdi] = feedJobs(enabled)
    const at = Date.now() - 60000
    let input: unknown = earthquakes(at)
    t.mock.method(globalThis, 'fetch', async () => Response.json(input))
    assert.equal((await api('earthquakes', request))?.status, 503)
    assert.equal(await usgs.run(writer), 'published')
    const before = await get('earthquakes')
    assert.equal(before.items[0].url, 'https://earthquake.usgs.gov/earthquakes/eventpage/example')
    assert.equal(before.items[0].depthKm, 0)
    assert.equal(before.provenance.sourceAt, new Date(at).toISOString())
    assert.equal(before.expiresAt, new Date(at + 900000).toISOString())
    assert.equal(await usgs.run(writer), 'unchanged')
    const changed = earthquakes(at)
    changed.features[0].properties.mag = 4
    input = changed
    assert.equal(await usgs.run(writer), 'retained')
    input = earthquakes(at - 1)
    assert.equal(await usgs.run(writer), 'retained')
    input = earthquakes(at + 1)
    // Force a late primary-key violation after the candidate won the race.
    assert.equal(
      await usgs.run({
        query: (sql, params) => {
          const rows = JSON.parse(params.at(-1)!)
          params[params.length - 1] = JSON.stringify([...rows, ...rows])
          return writer.query(sql, params)
        },
      }),
      'failed',
    )
    assert.deepEqual(await get('earthquakes'), before)
    assert.equal(await usgs.run(writer), 'published')
    assert.equal((await get('earthquakes')).provenance.sourceAt, new Date(at + 1).toISOString())
    input = earthquakes(at + 2)
    const earlier = usgs.run(writer)
    input = earthquakes(at + 3)
    const later = usgs.run(writer)
    assert.ok(['published', 'retained'].includes(await earlier))
    assert.equal(await later, 'published')
    assert.equal((await get('earthquakes')).provenance.sourceAt, new Date(at + 3).toISOString())
    const day = 86_400_000
    const today = Date.parse(new Date(at).toISOString().slice(0, 10))
    const date = new Date(today - 3 * day).toISOString().slice(0, 10)
    input = population(0, date)
    assert.equal(await wdi.run(writer), 'published')
    input = population(null, date)
    assert.equal(await wdi.run(writer), 'failed')
    const series = await get('indicators')
    assert.deepEqual(series.items, [
      {
        year: 2025,
        value: 0,
        observationStatus: 'E',
        country: 'IDN',
        indicator: 'SP.POP.TOTL',
        unit: 'people',
      },
    ])
    assert.match(series.provenance.attribution, /World Bank/)
    // Pass raw JSON to Postgres: a JS number may already round to the boundary.
    type Feed = 'earthquakes' | 'indicators'
    const publish = (name: Feed, source: number, raw: string, omit = '') => {
      const { provenance: p, items } = name === 'earthquakes' ? before : series
      return writer.query(
        `SELECT feeds.publish($1, $2, $3, $4::timestamptz, $4, $4 + $5::interval,
          repeat('a', 64), jsonb_build_array(($6::jsonb - $7::text) || $8::jsonb)) AS outcome`,
        [
          p.provider,
          p.url,
          p.attribution,
          new Date(source),
          name === 'earthquakes' ? '15 minutes' : '120 days',
          JSON.stringify(items[0]),
          omit,
          raw,
        ],
      )
    }
    const wrongTypes = ['true', '{}', '[]', 'null', undefined]
    const reject = async (
      name: Feed,
      source: number,
      message: string,
      cases: Record<string, (string | undefined)[]>,
      code = '23514',
    ) => {
      await t.test(`direct writer retains ${name} on ${message}`, async () => {
        const accepted = await get(name)
        for (const [field, values] of Object.entries(cases)) {
          for (const raw of values) {
            const patch = raw === undefined ? '{}' : `{"${field}":${raw}}`
            await assert.rejects(
              publish(name, source, patch, field),
              { code, message },
              `${field}: ${raw}`,
            )
            assert.deepEqual(await get(name), accepted)
          }
        }
      })
    }
    for (const [index, raw] of [
      '{"magnitude":2.5,"latitude":-90,"longitude":-180,"depthKm":-20}',
      '{"magnitude":10,"latitude":90,"longitude":180,"depthKm":1000}',
      '{"magnitude":2.5000000000000001,"latitude":89.999999999999999,"longitude":-179.999999999999999,"depthKm":0.1234567890123456789}',
    ].entries()) {
      const result = await publish('earthquakes', at + 4 + index, raw)
      assert.equal(result.rows[0].outcome, 'published')
      assert.partialDeepStrictEqual((await get('earthquakes')).items[0], JSON.parse(raw))
    }
    await reject('earthquakes', at + 7, 'Invalid earthquake', {
      latitude: ['90.000000000000001', '-90.000000000000001', '"10"', ...wrongTypes],
      longitude: ['180.000000000000001', '-180.000000000000001', '"20"', ...wrongTypes],
      depthKm: ['-20.000000000000001', '1000.00000000000001', '"0"', ...wrongTypes],
      magnitude: ['2.4999999999999999', '10.0000000000000001', '"3"', ...wrongTypes],
      id: ['123'],
      magnitudeType: ['true'],
      review: ['false'],
      occurredAt: ['123'],
      updatedAt: ['123'],
    })
    await reject(
      'earthquakes',
      at + 8,
      'Invalid event time',
      {
        occurredAt: [JSON.stringify(new Date(at + 7 - day))],
        updatedAt: [JSON.stringify(new Date(at + 9))],
      },
      'P0001',
    )

    const release = today - 2 * day
    const year = new Date(release).getUTCFullYear()
    await reject('indicators', release, 'Invalid population', {
      value: [
        '"123"',
        '-0.0000000000000001',
        '123.0000000000000001',
        '9007199254740991.1',
        '9007199254740992',
        '1e100',
        ...wrongTypes,
      ],
      year: [
        '"2025"',
        '1959.9999999999999999',
        '1960.0000000000000001',
        `${year}.0000000000000001`,
        `${year + 1}`,
        '1e100',
        ...wrongTypes,
      ],
      observationStatus: ['true'],
    })
    for (const [source, raw] of [
      [today - day, '{"year":1960.0,"value":0.00,"observationStatus":null}'],
      [today, `{"year":${new Date(today).getUTCFullYear()}.00,"value":9007199254740991.0}`],
    ] as const) {
      const result = await publish('indicators', source, raw)
      assert.equal(result.rows[0].outcome, 'published')
      assert.partialDeepStrictEqual((await get('indicators')).items[0], JSON.parse(raw))
    }
    assert.equal((await writer.query('SELECT 1 FROM live.releases')).rowCount, 0)
    for (const pool of [reader, writer]) {
      await assert.rejects(pool.query('SELECT * FROM feeds.editions'), { code: '42501' })
      await assert.rejects(pool.query('DELETE FROM feeds.earthquakes'), { code: '42501' })
    }
    await assert.rejects(
      reader.query('SELECT feeds.publish(NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL)'),
      { code: '42501' },
    )
  })
test('reporting is an authenticated GET with explicit intent, no reuse, one request per window even on failure', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const token = 'c'.repeat(64)
  const env = { WL_ENABLE_REPORTING: '1', WL_REPORTING_TOKEN: token }
  const req = {
    method: 'GET',
    url: '/api/live/v1/reporting',
    headers: { authorization: `Bearer ${token}`, 'x-worlens-request': 'reporting' },
  }
  const db = {
    waitingCount: 0,
    query: t.mock.fn(async () => {
      throw Error('unexpected database')
    }),
  }
  let time = 0
  let title = 'Official briefing'
  const old = '2026-02-22T12:00:00Z'
  let timestamp = '2026-03-01T10:00:00Z'
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      start: 0,
      total: 2,
      results: [timestamp, old].map((public_timestamp, i) => ({
        title,
        public_timestamp,
        content_store_document_type: 'news_story',
        link: `/government/news/example-${i}`,
        body: 'not public',
      })),
    }),
  )
  for (const settings of [
    {},
    { WL_REPORTING_TOKEN: token },
    { ...env, WL_REPORTING_TOKEN: 'weak' },
  ])
    assert.equal((await feedApi(db, settings)('reporting', req))?.status, 404)
  const api = feedApi(db, env, () => time)
  const call = (overrides = {}) => api('reporting', { ...req, ...overrides })
  assert.equal((await call({ method: 'HEAD' }))?.status, 405)
  assert.equal((await call({ url: req.url + '?requested=true' }))?.status, 400)
  assert.equal((await call({ headers: {} }))?.status, 401)
  assert.equal(
    (await call({ headers: { ...req.headers, authorization: `Bearer ${'b'.repeat(64)}` } }))
      ?.status,
    401,
  )
  assert.equal((await call({ headers: { authorization: req.headers.authorization } }))?.status, 400)
  assert.equal((await call({ headers: { ...req.headers, purpose: 'prefetch' } }))?.status, 400)
  assert.equal(fetch.mock.callCount(), 0)
  const pending = call()
  assert.equal((await call())?.status, 429)
  const first = await pending
  assert.equal(first?.status, 200)
  const body = JSON.parse(JSON.stringify(first?.body))
  assert.deepEqual(body.items, [
    {
      publisher: 'GOV.UK',
      headline: title,
      url: 'https://www.gov.uk/government/news/example-0',
      publicAt: '2026-03-01T10:00:00.000Z',
    },
  ])
  assert.match(body.provenance.attribution, /Open Government Licence/)
  assert.doesNotMatch(JSON.stringify(fetch.mock.calls[0].arguments), new RegExp(token))
  assert.equal((await call())?.status, 429)
  time += 10000
  title = '<script>'
  assert.deepEqual(await call(), { status: 503, body: { error: 'unavailable' } })
  assert.equal((await call())?.status, 429)
  time += 10000
  title = 'Old'
  timestamp = old
  assert.deepEqual(await call(), { status: 503, body: { error: 'unavailable' } })
  assert.equal(fetch.mock.callCount(), 3)
  assert.equal(db.query.mock.callCount(), 0)
})
test('reads require per-feed opt-in, exact queries and a fresh edition even after a slow read', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const fetch = t.mock.method(globalThis, 'fetch', () => {
    throw Error('unexpected network')
  })
  const calls: string[] = []
  const row = {
    provider: 'usgs',
    attribution: 'U.S. Geological Survey',
    url: 'https://earthquake.usgs.gov/',
    source_at: new Date(now),
    fetched_at: new Date(now),
    expires_at: new Date(now + 100),
    sha256: 'a'.repeat(64),
    items: [],
    extra: 'unsafe',
  }
  const db = {
    waitingCount: 0,
    query: async (_sql: string, params: string[]) => {
      calls.push(...params)
      return { rows: params[0] === 'usgs' ? [row] : [] }
    },
  }
  const api = feedApi(db, enabled)
  for (const name of ['earthquakes', 'indicators']) {
    assert.equal((await feedApi(db, {})(name, request))?.status, 404)
    assert.equal((await api(name, { ...request, url: request.url + '?url=anything' }))?.status, 400)
  }
  db.waitingCount = 32
  assert.equal((await api('earthquakes', request))?.status, 429)
  db.waitingCount = 0
  assert.deepEqual(calls, [])
  assert.equal(await api('observations', request), undefined)
  assert.equal((await api('indicators', request))?.status, 503)
  const result = await api('earthquakes', request)
  assert.equal(result?.status, 200)
  assert.deepEqual(JSON.parse(JSON.stringify(result?.body)), {
    version: 1,
    status: 'fresh',
    expiresAt: row.expires_at.toISOString(),
    items: [],
    provenance: {
      provider: 'usgs',
      url: row.url,
      attribution: row.attribution,
      sha256: row.sha256,
      sourceAt: row.source_at.toISOString(),
      fetchedAt: row.fetched_at.toISOString(),
    },
  })
  t.mock.timers.tick(100)
  assert.equal((await api('earthquakes', request))?.status, 503)
  assert.deepEqual(calls, ['world-bank', 'usgs', 'usgs'])
  assert.equal(fetch.mock.callCount(), 0)
})

test('bad, expired and all-null inputs and storage failures do not replace data or escape the job', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  let input: unknown
  t.mock.method(globalThis, 'fetch', async () => Response.json(input))
  const [usgs, wdi] = feedJobs({ WL_ENABLE_USGS: '1', WL_ENABLE_WDI: '1' })
  let writes = 0
  const db = {
    query: async () => {
      writes++
      throw Error('internal')
    },
  }
  for (input of [population(null), population(3, '2025-01-01'), {}, population(-2)]) {
    assert.equal(await wdi.run(db), 'failed')
  }
  input = earthquakes(now - 900_000)
  assert.equal(await usgs.run(db), 'failed')
  assert.equal(writes, 0)
  input = earthquakes(now)
  assert.equal(await usgs.run(db), 'failed')
  assert.equal(writes, 1)
})

test(
  'watch starts each opted-in job independently and shuts down without retries or raw logs',
  { timeout: 3000 },
  async (t) => {
    const stop = new AbortController()
    t.mock.timers.enable({ apis: ['Date'], now })
    const fetch = t.mock.method(globalThis, 'fetch', async (url: string) => {
      if (!url.includes('worldbank')) throw Error('internal')
      return Response.json(population(4))
    })
    const logs = t.mock.method(console, 'log', () => {})
    const jobs = feedJobs({ WL_ENABLE_USGS: '1', WL_ENABLE_WDI: '1' })
    assert.deepEqual(
      jobs.map((j) => j.interval),
      [300000, 86400000],
    )
    await watchFeeds(
      {
        query: async () => {
          stop.abort()
          return { rows: [{ outcome: 'published' }] }
        },
      },
      jobs,
      stop.signal,
    )
    assert.equal(fetch.mock.callCount(), 2)
    assert.deepEqual(
      logs.mock.calls
        .map((c) => JSON.parse(c.arguments[0]))
        .sort((a, b) => a.provider.localeCompare(b.provider)),
      [
        { event: 'feed', provider: 'usgs', result: 'failed' },
        { event: 'feed', provider: 'world-bank', result: 'published' },
      ],
    )
  },
)
function population(value: number | null, date = '2026-03-01') {
  return [
    { page: 1, pages: 1, total: 2, sourceid: '2', lastupdated: date },
    [value, null].map((v, i) => ({
      indicator: { id: 'SP.POP.TOTL' },
      countryiso3code: 'IDN',
      date: String(2025 - i),
      value: v,
      obs_status: 'E',
      unit: '',
      raw: '<not-for-storage>',
    })),
  ]
}
function earthquakes(at: number) {
  return {
    type: 'FeatureCollection',
    metadata: { generated: at, count: 1, status: 200 },
    features: [
      {
        type: 'Feature',
        id: 'example',
        geometry: { type: 'Point', coordinates: [20, 10, 0] },
        properties: {
          type: 'earthquake',
          status: 'automatic',
          mag: 3,
          magType: 'ml',
          place: 'Not for storage',
          time: at - 60000,
          updated: at,
          url: 'https://other.invalid/',
        },
      },
    ],
  }
}

test('only explicitly enabled fixed numeric jobs publish projections, never raw metadata or null observations', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const fetch = t.mock.method(globalThis, 'fetch', async (url: string) =>
    Response.json(url.includes('worldbank') ? population(0) : earthquakes(now)),
  )
  assert.deepEqual(feedJobs({}), [])
  assert.deepEqual(
    feedJobs({ WL_ENABLE_USGS: 'true', WL_ENABLE_WDI: '0', WL_ENABLE_REPORTING: '1' }),
    [],
  )
  const jobs = feedJobs({ WL_ENABLE_USGS: '1', WL_ENABLE_WDI: '1' })
  assert.deepEqual(
    jobs.map((j) => j.name),
    ['usgs', 'world-bank'],
  )
  assert.equal(fetch.mock.callCount(), 0)
  const writes: unknown[][] = []
  for (const job of jobs) {
    assert.equal(
      await job.run({
        query: async (_sql, params) => {
          writes.push(params)
          return { rows: [{ outcome: 'published' }] }
        },
      }),
      'published',
    )
  }
  assert.deepEqual(
    fetch.mock.calls.map((c) => c.arguments[0]),
    [
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
      'https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&per_page=100&source=2',
    ],
  )
  assert.equal(writes.length, 2)
  assert.doesNotMatch(JSON.stringify(writes), /other.invalid|storage|features|place/)
  assert.deepEqual(JSON.parse(String(writes[1].at(-1))), [
    { year: 2025, value: 0, observationStatus: 'E' },
  ])
  assert.deepEqual(JSON.parse(String(writes[0].at(-1))), [
    {
      id: 'example',
      magnitude: 3,
      magnitudeType: 'ml',
      occurredAt: '2026-03-01T11:59:00.000Z',
      updatedAt: '2026-03-01T12:00:00.000Z',
      latitude: 10,
      longitude: 20,
      depthKm: 0,
      review: 'automatic',
    },
  ])
})

test('news is opt-in, read only and preserves the last edition on rate limits', async (t) => {
  const fs = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = await fs.mkdtemp(join(tmpdir(), 'wl-feed-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const pool = {
    waitingCount: 0,
    query: async () => {
      throw Error('unexpected database query')
    },
  }
  const env = { WL_ENABLE_GDELT: '1' }
  const api = feedApi(pool, env, undefined, dir)
  const read = () => api('news', { ...request, url: '/api/live/v1/news' })
  assert.equal((await feedApi(pool, {})('news', request))?.status, 404)
  assert.equal((await read())?.status, 503)
  assert.equal((await api('news', { ...request, url: '/?query=test' }))?.status, 400)
  const [job] = feedJobs(env, dir)
  const start = Date.now()
  t.mock.timers.enable({ apis: ['Date'], now: start })
  assert.equal(job.interval, 60000)
  let status = 200
  let version = 1
  const tags: (string | null)[] = []
  t.mock.method(globalThis, 'fetch', async (_: string, options: RequestInit) => {
    tags.push(new Headers(options.headers).get('if-none-match'))
    const date = new Date(start + version * 60000 - 60000).toUTCString()
    const xml = `<rss><channel><lastBuildDate>${date}</lastBuildDate><item><title>Earthquake ${version}</title><link>https://example.org/story${version}</link><pubDate>${date}</pubDate></item></channel></rss>`
    return new Response(status === 200 ? xml : null, {
      status,
      headers: {
        'content-type': 'application/rss+xml',
        'retry-after': '90',
        etag: '"v' + version + '"',
      },
    })
  })
  assert.equal(await job.run(pool), 'published')
  const result = await read()
  assert.equal(result?.status, 200)
  status = 429
  assert.equal(await job.run(pool), 'failed')
  assert.equal(job.interval, 90000)
  assert.equal(await job.run(pool), 'failed')
  assert.equal(job.interval, 120000)
  assert.deepEqual(await read(), result)
  status = 304
  assert.equal(await job.run(pool), 'unchanged')
  assert.equal(job.interval, 60000)
  assert.deepEqual(await read(), result)
  assert.deepEqual(tags, [null, '"v1"', '"v1"', '"v1"'])
  status = 200
  version = 2
  t.mock.timers.tick(60000)
  const restarted = feedJobs(env, dir)[0]
  assert.equal(await restarted.run(pool), 'published')
  const next = await read()
  const titles = async () =>
    JSON.parse(JSON.stringify((await read())?.body)).items.map(
      (row: { title: string }) => row.title,
    )
  assert.deepEqual(await titles(), ['Earthquake 2', 'Earthquake 1'])
  version = 1
  assert.equal(await restarted.run(pool), 'failed')
  assert.deepEqual(await read(), next)
  version = 185
  t.mock.timers.tick(183 * 60000)
  assert.equal(await restarted.run(pool), 'published')
  assert.deepEqual(await titles(), ['Earthquake 185'])
  await fs.writeFile(join(dir, 'news.json'), '{}')
  assert.equal((await read())?.status, 503)
})
