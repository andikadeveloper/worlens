import assert from 'node:assert/strict'
import { link, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { updateApi } from '../apps/server/src/updates.ts'
import * as worker from '../apps/worker/src/indicators.ts'
import { readUpdate, readUpdateResponse } from '../packages/domain/src/updates.ts'

const growth = 'NY.GDP.MKTP.KD.ZG',
  life = 'SP.DYN.LE00.IN'
const now = '2025-03-01T10:00:00.000Z'
const enabled = { WL_INDICATOR_COUNTRIES: 'IDN,JPN' }

function series(url: string, lastupdated = '2025-02-01') {
  const [, country, indicator] = new URL(url).pathname.match(
    /^\/v2\/country\/([A-Z]{3})\/indicator\/(.+)$/,
  )!
  const rows = [null, indicator === life ? 78.25 : country === 'IDN' ? 0 : -1.5, 1].map(
    (value, i) => ({
      indicator: { id: indicator },
      countryiso3code: country,
      unit: '',
      date: String(2024 - i),
      value,
      obs_status: i === 1 ? 'E' : '',
    }),
  )
  const meta = { page: 1, pages: 1, sourceid: '2', lastupdated, total: rows.length }
  return [meta, rows] as const
}

async function setup(t: TestContext) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(now) })
  const directory = await mkdtemp(join(tmpdir(), 'indicators-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const evidence = join(directory, 'v1.json'),
    file = join(directory, 'indicators.json')
  const codes = [
    'IDN',
    'JPN',
    ...Array.from(
      { length: 237 },
      (_, i) => 'A' + String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26)),
    ),
  ]
  await writeFile(
    evidence,
    JSON.stringify({ version: 1, historical: true, places: codes.map((code) => ({ code })) }),
  )
  const fetch = t.mock.method(globalThis, 'fetch', async (url: string) =>
    Response.json(series(url)),
  )
  const logs: string[] = []
  t.mock.method(console, 'log', (line: string) => logs.push(line))
  async function run(
    env: NodeJS.ProcessEnv = enabled,
    mode = 'watch',
    stop = new AbortController(),
  ) {
    await worker.watchIndicators(mode, env, stop.signal, { directory, evidence }, async (ms) => {
      assert.equal(ms, 86_400_000)
      stop.abort()
    })
  }
  const get = (env: NodeJS.ProcessEnv = enabled) =>
    updateApi(new Set(codes), env, directory, directory)('/api/live/v1/updates/indicators')
  return { run, logs, fetch, directory, file, evidence, get }
}

test('only watch with an explicit bounded set of distinct evidence codes may contact WDI', async (t) => {
  const { run, logs, fetch } = await setup(t)
  for (const mode of ['once', 'resume', 'rollback']) await run(enabled, mode)
  await run({ WL_ENABLE_WDI: '1' })
  await run({ WL_INDICATOR_COUNTRIES: '' })
  assert.deepEqual(logs, [])
  for (const value of [
    'ALL',
    'WLD',
    'IDN,ZZZ',
    'IDN,IDN',
    'idn',
    'IDN,',
    'IDN,JPN,AAA,AAB,AAC,AAD,AAE,AAF,AAG',
  ]) {
    await run({ WL_INDICATOR_COUNTRIES: value })
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('one daily edition contains exactly the latest non-null result per country and series', async (t) => {
  const { run, fetch, file, logs } = await setup(t)
  await run()
  assert.equal(fetch.mock.callCount(), 4)
  assert.deepEqual(JSON.parse(logs[0]), { event: 'indicators', result: 'published' })
  const raw = await readFile(file)
  const data = readUpdate('indicators', JSON.parse(raw.toString()), new Set(['IDN', 'JPN']))
  assert.ok(data.channel === 'indicators')
  assert.equal(data.checkedAt, now)
  assert.deepEqual(
    data.items.map((r) => [r.country, r.indicator, r.value]),
    [
      ['IDN', growth, 0],
      ['IDN', life, 78.25],
      ['JPN', growth, -1.5],
      ['JPN', life, 78.25],
    ],
  )
  for (const row of data.items) {
    assert.equal(row.year, 2023)
    assert.equal(row.status, 'E')
    assert.equal(row.sourceAt, '2025-02-01T00:00:00.000Z')
    assert.equal(row.expiresAt, '2025-06-01T00:00:00.000Z')
    assert.equal(
      row.url,
      `https://api.worldbank.org/v2/country/${row.country}/indicator/${row.indicator}?format=json&per_page=100&source=2`,
    )
    assert.equal(row.terms, 'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets')
    assert.match(row.credit, /CC BY 4.0/)
    assert.match(row.credit, row.indicator === life ? /UN Population Division/ : /OECD/)
    assert.match(row.source, /World Bank/)
  }
})

test('GET scopes an intact edition without losing zero or extending freshness', async (t) => {
  const { run, get, file } = await setup(t)
  await run()
  const edition = JSON.parse(await readFile(file, 'utf8'))
  const [gdp, years] = edition.items
  assert.equal(gdp.value, 0)
  const idn = { WL_INDICATOR_COUNTRIES: 'IDN' }
  assert.deepEqual(await get(idn), { status: 200, body: { ...edition, items: [gdp, years] } })
  const empty = { status: 200, body: { ...edition, items: [] } }
  assert.deepEqual(await get({ WL_INDICATOR_COUNTRIES: 'AAA' }), empty)
  assert.equal((await get({ WL_ENABLE_UPDATES: '1', WL_ENABLE_WDI: '1' })).status, 404)
  assert.equal((await get({ WL_INDICATOR_COUNTRIES: '' })).status, 404)
  t.mock.timers.setTime(Date.parse(gdp.expiresAt))
  assert.deepEqual(await get(idn), empty)
})

test('bad, missing, stale or regressing results cannot renew or replace the last valid bytes', async (t) => {
  const { run, file, logs, fetch } = await setup(t)
  await run()
  const before = await readFile(file)
  t.mock.timers.tick(1000)
  for (const fault of [
    'network',
    'all-null',
    'incomplete',
    'stale',
    'older vintage',
    'older year',
    'revision',
    'mixed',
  ]) {
    fetch.mock.mockImplementation(async (url: string) => {
      const last = url.includes('JPN/indicator/SP.DYN.LE00.IN')
      const release =
        fault === 'older vintage'
          ? '2025-01-31'
          : fault === 'stale'
            ? '2024-09-01'
            : fault === 'older year' || (fault === 'mixed' && last)
              ? '2025-02-02'
              : '2025-02-01'
      const page = series(url, release)
      if (last) {
        if (fault === 'network') throw Error('private data')
        if (fault === 'incomplete') page[0].pages = 2
        if (fault === 'all-null') for (const row of page[1]) row.value = null
        if (fault === 'older year') page[1][1].value = null
        if (fault === 'revision') page[1][1].value = 81
      }
      return Response.json(page)
    })
    await run()
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' }, fault)
    assert.deepEqual(await readFile(file), before, fault)
  }
})

test('expired entries remain a year floor; newer releases replace the file, never mutate its inode', async (t) => {
  const { run, fetch, directory, file } = await setup(t)
  await run()
  const before = await readFile(file)
  const copy = join(directory, 'saved')
  await link(file, copy)
  t.mock.timers.setTime(Date.parse('2025-06-02T00:00:00Z'))
  let regress = true
  fetch.mock.mockImplementation(async (url: string) => {
    const page = series(url, '2025-06-01')
    if (regress) page[1][1].value = null
    return Response.json(page)
  })
  await run()
  assert.deepEqual(await readFile(file), before)
  regress = false
  await run()
  assert.equal(
    JSON.parse(await readFile(file, 'utf8')).items[0].sourceAt,
    '2025-06-01T00:00:00.000Z',
  )
  assert.deepEqual(await readFile(copy), before)
})

test('worker and GET reject malformed or incomplete publications, even outside the requested scope', async (t) => {
  const { run, file, logs, get, fetch } = await setup(t)
  await run()
  const raw = await readFile(file, 'utf8')
  const edition = JSON.parse(raw)
  const [gdp, years, other] = edition.items
  const pack = (items: unknown[]) => JSON.stringify({ ...edition, items })
  const tooMany = 'IDN,JPN,AAA,AAB,AAC,AAD,AAE,AAF,AAG'.split(',').flatMap((country) => [
    { ...gdp, country },
    { ...years, country },
  ])
  fetch.mock.resetCalls()
  for (const bytes of [
    '{',
    raw.padEnd(1024 * 1024 + 1),
    raw.replace('2025-03-01', '2025-03-02'),
    pack([]),
    pack([gdp, years, other]),
    pack([gdp, years, other, other]),
    pack([gdp, { ...years, expiresAt: now }]),
    pack(tooMany),
  ]) {
    await writeFile(file, bytes)
    await run()
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
    assert.equal(fetch.mock.callCount(), 0)
    assert.equal(await readFile(file, 'utf8'), bytes)
    assert.deepEqual(await get({ WL_INDICATOR_COUNTRIES: 'IDN' }), {
      status: 503,
      body: { error: 'unavailable' },
    })
  }
})

for (const year of ['2023.00000000000000001', '2022,"y\\u0065ar":2023']) {
  test(`invalid previous year field (${year}) blocks refresh before fetching`, async (t) => {
    const { run, file, logs, fetch } = await setup(t)
    await run()
    const raw = await readFile(file, 'utf8')
    const invalid = raw.replace('"year":2023', `"year":${year}`)
    assert.notEqual(invalid, raw)
    await writeFile(file, invalid)
    fetch.mock.resetCalls()
    await run()
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
    assert.equal(fetch.mock.callCount(), 0)
    assert.equal(await readFile(file, 'utf8'), invalid)
  })
}

test('worker and GET reject mixed releases before country selection or expiry can hide a row', async (t) => {
  const { run, file, logs, fetch, get } = await setup(t)
  await run()
  const edition = JSON.parse(await readFile(file, 'utf8'))
  edition.items[0].sourceAt = '2025-01-31T00:00:00.000Z'
  edition.items[0].expiresAt = '2025-05-31T00:00:00.000Z'
  const mixed = JSON.stringify(edition)
  await writeFile(file, mixed)
  fetch.mock.resetCalls()
  await run()
  assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(await readFile(file, 'utf8'), mixed)
  const unavailable = { status: 503, body: { error: 'unavailable' } }
  const scoped = await get({ WL_INDICATOR_COUNTRIES: 'JPN' })
  const all = await get()
  t.mock.timers.setTime(Date.parse(edition.items[0].expiresAt))
  const expired = await get()
  assert.deepEqual([scoped, all, expired], [unavailable, unavailable, unavailable])
})

for (const fault of [
  'shared non-midnight release',
  'differing deadlines',
  'shared early deadline',
]) {
  test(`worker and GET reject a publication with ${fault} before filtering`, async (t) => {
    const { run, file, logs, fetch, get } = await setup(t)
    await run()
    const edition = JSON.parse(await readFile(file, 'utf8'))
    for (const row of edition.items) {
      if (fault === 'shared non-midnight release') {
        row.sourceAt = '2025-01-31T12:00:00.000Z'
        row.expiresAt = '2025-05-31T12:00:00.000Z'
      } else if (fault === 'shared early deadline' || row === edition.items.at(-1)) {
        row.expiresAt = '2025-05-31T00:00:00.000Z'
      }
    }
    assert.deepEqual(readUpdateResponse('indicators', edition, new Set(['IDN', 'JPN'])), edition)
    const bytes = Buffer.from(JSON.stringify(edition))
    await writeFile(file, bytes)
    const scoped = await get({ WL_INDICATOR_COUNTRIES: 'IDN' })
    t.mock.timers.setTime(Date.parse(edition.items.at(-1).expiresAt))
    const expired = await get()
    fetch.mock.resetCalls()
    await run()
    assert.deepEqual([scoped.status, expired.status, fetch.mock.callCount()], [503, 503, 0])
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
    assert.deepEqual(await readFile(file), bytes)
  })
}

test('a duplicate key or series in the staged file blocks rename and leaves no temporary file', async (t) => {
  const { run, file, directory, logs } = await setup(t)
  await run()
  const before = await readFile(file)
  const stringify = JSON.stringify
  // Corrupt the serialization, not the file read or the publication check.
  for (const [from, to] of [
    ['"value":0', '"value":99,"value":0'],
    [`"indicator":"${life}"`, `"indicator":"${growth}"`],
  ]) {
    const mock = t.mock.method(JSON, 'stringify', (input: unknown) => {
      const raw = stringify(input)
      return raw.includes('"channel":"indicators"') ? raw.replace(from, to) : raw
    })
    await run()
    mock.mock.restore()
    assert.deepEqual(JSON.parse(logs.pop()!), { event: 'indicators', result: 'failed' })
    assert.deepEqual(await readFile(file), before)
    assert.deepEqual((await readdir(directory)).sort(), ['indicators.json', 'v1.json'])
  }
})

test('a real rename failure leaves no staging file and logs no filesystem details', async (t) => {
  const { run, fetch, directory, file, logs } = await setup(t)
  fetch.mock.mockImplementationOnce(async (url: string) => {
    await mkdir(file)
    return Response.json(series(url))
  })
  await run()
  assert.equal(fetch.mock.callCount(), 4)
  assert.deepEqual((await readdir(directory)).sort(), ['indicators.json', 'v1.json'])
  assert.deepEqual(logs, [JSON.stringify({ event: 'indicators', result: 'failed' })])
})

test('shutdown during the last request cancels publication and during the first stops the batch', async (t) => {
  const { run, fetch, file, logs } = await setup(t)
  for (const at of [1, 4]) {
    const stop = new AbortController()
    let calls = 0
    fetch.mock.mockImplementation(async (url: string) => {
      if (++calls === at) stop.abort()
      return Response.json(series(url))
    })
    await run(enabled, 'watch', stop)
    assert.equal(calls, at)
    await assert.rejects(readFile(file), { code: 'ENOENT' })
    assert.deepEqual(logs, [])
  }
})

test('a successful recheck advances checkedAt, not the source, years or expiry', async (t) => {
  const { run, file, fetch, logs } = await setup(t)
  await run()
  const before = JSON.parse(await readFile(file, 'utf8'))
  t.mock.timers.tick(86_400_000)
  await run()
  const after = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(after.checkedAt, '2025-03-02T10:00:00.000Z')
  assert.deepEqual(after.items, before.items)
  assert.equal(fetch.mock.callCount(), 8)
  assert.deepEqual(
    logs.map((line) => JSON.parse(line).result),
    ['published', 'published'],
  )
})
