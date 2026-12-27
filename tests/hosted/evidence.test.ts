import assert from 'node:assert/strict'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  truncateSync,
  unlinkSync,
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { project } from '../../scripts/build-evidence.mjs'
import type { Catalog } from '../../packages/domain/src/index.ts'
import { loadEvidence } from '../../apps/server/src/evidence.ts'
import { test } from 'node:test'
import { demo } from '../../atlas/demo.mjs'

const bundle = new URL('../../out/evidence/v1.json', import.meta.url)
const [, , profiles, catalog, passages, , products, eras] = demo()
const read = await loadEvidence()

test('only the reproducible public projection is emitted, ignoring extra nested fields', (t) => {
  const json = readFileSync(bundle, 'utf8')
  assert.ok(Buffer.byteLength(json) < 4 * 1024 * 1024)
  assert.doesNotMatch(
    json,
    /"(?:leaders|statistics|aliases|media|photo|portrait|news|credentials|token|geometry|topology|origins|destinations|flow)":|data:image|file:\/\//i,
  )
  const raw = Reflect.get((catalog as Catalog)['state-conflicts'], 'events')['2025'][0]
  for (const record of [products[0], passages[0], raw]) {
    assert.ok(!Object.hasOwn(record, 'unapproved'))
    Reflect.set(record, 'unapproved', true)
    t.after(() => {
      Reflect.deleteProperty(record, 'unapproved')
    })
  }
  assert.ok(JSON.stringify(project()) + '\n' === json)
})

test('standalone loader refuses linked directories, linked files and oversize bundles', async (t) => {
  const root = mkdtempSync(fileURLToPath(new URL('probe-', bundle)))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const app = join(root, 'apps/server/src'),
    dir = join(root, 'out/evidence'),
    file = join(dir, 'v1.json')
  mkdirSync(app, { recursive: true })
  mkdirSync(join(root, 'out'))
  copyFileSync(
    new URL('../../apps/server/src/evidence.ts', import.meta.url),
    join(app, 'evidence.ts'),
  )
  const isolated = await import(join(app, 'evidence.ts'))
  symlinkSync(fileURLToPath(new URL('.', bundle)), dir)
  await assert.rejects(isolated.loadEvidence(), /Invalid evidence directory/)
  unlinkSync(dir)
  mkdirSync(dir)
  symlinkSync(fileURLToPath(bundle), file)
  await assert.rejects(isolated.loadEvidence(), { code: 'ELOOP' })
  unlinkSync(file)
  copyFileSync(bundle, file)
  assert.equal((await isolated.loadEvidence())('/api/v1/countries/IDN').status, 200)
  truncateSync(file, 4 * 1024 * 1024 + 1)
  await assert.rejects(isolated.loadEvidence(), /Invalid evidence file/)
})

test('topic discovery and country coverage distinguish omitted records from zero', () => {
  const index = body('/api/v1/evidence')
  assert.deepEqual(body('/api/v1/topics').items, index.topics)
  assert.deepEqual(
    index.topics.map((row: { id: string }) => row.id).sort(),
    Object.keys(catalog).sort(),
  )
  assert.deepEqual(
    index.products.map((row: { id: string }) => row.id),
    products.map((p: { id: string }) => p.id),
  )
  assert.equal(body('/api/v1/sources?id=oil').items[0].source, 'EIA')
  assert.equal(body('/api/v1/profile?country=IDN').available.trade, true)
  assert.equal(body('/api/v1/profile?country=ATA').available.trade, false)
  assert.equal(body('/api/v1/profile?country=IDN').available.routes, true)
  assert.equal(body('/api/v1/profile?country=ATA').available.routes, false)
  assert.equal(body('/api/v1/profile?country=ATA').available.conflicts, false)
})

test('every numeric series, world range and historical track matches demo, including omissions', (t) => {
  const topics = Object.values(catalog as Catalog).filter((topic) => topic.kind !== 'text')
  const places = body('/api/v1/countries').items
  const counts = {
    topics: topics.length,
    local: 0,
    world: 0,
    zeros: 0,
    tracks: 0,
    trackReadings: 0,
  }
  for (const source of topics) {
    const result = body('/api/live/v1/topics/' + source.id)
    const rows = Object.fromEntries(
      places
        .filter((p: { name: string }) => Object.hasOwn(source.rows, p.name))
        .map((p: { id: string; name: string }) => [p.id, source.rows[p.name]]),
    )
    assert.deepEqual(result.rows, rows, source.id)
    for (const field of [
      'title',
      'source',
      'unit',
      'definition',
      'scope',
      'code',
      'credit',
      'url',
      'terms',
      'years',
      'world',
      'worldLow',
      'worldHigh',
      'rankable',
      'note',
      'idLabels',
    ])
      assert.deepEqual(result[field], Reflect.get(source, field), source.id + '/' + field)
    counts.local += Object.values(source.rows).flatMap(Object.values).length
    counts.world += Object.keys(source.world).length
    counts.zeros += Object.values(source.rows)
      .flatMap(Object.values)
      .filter((v) => v === 0).length
    if (Object.hasOwn(eras, source.id)) {
      assert.deepEqual(result.track, Reflect.get(eras, source.id))
    } else assert.equal(result.track, undefined)
  }
  counts.tracks = Object.keys(eras).length
  for (const [id, track] of Object.entries(eras)) {
    const result = body('/api/v1/tracks/' + id)
    assert.deepEqual(result.track, track)
    counts.trackReadings += Object.values(result.track.rows).flat().filter(Number.isFinite).length
  }
  t.diagnostic(JSON.stringify(counts))
  t.diagnostic(`Catalog readings: ${counts.local + counts.world}`)
  const index = body('/api/v1/evidence')
  assert.deepEqual(index.numeric, counts)
  for (const { id, name } of places) {
    const result = body(`/api/v1/countries/${id}/indicators?attribution=full`)
    assert.deepEqual(
      result.items.map((row: { id: string }) => row.id),
      topics.filter((t) => Object.hasOwn(t.rows, name)).map((t) => t.id),
    )
    for (const item of result.items) {
      const source = (catalog as Catalog)[item.id]
      assert.deepEqual(item.values, source.rows[name])
      assert.equal(item.url, source.url)
    }
  }
  assert.equal(body('/api/v1/topics/oil').rows.ATA['2025'], 0)
  assert.equal(body('/api/v1/topics/oil').rows.AND, undefined)
  assert.equal(read('/api/v1/topics/constructor')?.status, 404)
})
function body(path: string) {
  const result = read(path)
  assert.equal(result?.status, 200, path)
  return JSON.parse(JSON.stringify(result.body))
}

test('all supplied text records retain periods and sources; coast links are not cargo', () => {
  const places = body('/api/v1/countries').items
  for (const id of ['routes', 'earthquakes']) {
    const topic = (catalog as Catalog)[id]
    const result = body('/api/live/v1/topics/' + id)
    assert.deepEqual(result.years, topic.years)
    assert.equal(result.kind, 'text')
    assert.equal(result.url, topic.url)
    for (const { id: code, name } of places) assert.deepEqual(result.rows[code], topic.rows[name])
  }
  const quakes = body('/api/v1/topics/earthquakes')
  assert.equal(Object.keys(quakes.rows).length, 11)
  assert.equal(Object.values<{ notes: unknown[] }>(quakes.rows).flatMap((r) => r.notes).length, 18)
  const routes = body('/api/v1/routes')
  assert.deepEqual(routes, body('/api/v1/topics/routes'))
  assert.deepEqual(
    routes.passages,
    passages.map(
      ({ id, title, lat, lng, path, coasts, fact, impact, buffer }: Record<string, unknown>) => ({
        id,
        title,
        lat,
        lng,
        path,
        coasts,
        fact,
        impact,
        buffer,
      }),
    ),
  )
  assert.deepEqual(
    body('/api/live/v1/routes?country=IDN').passages.map((p: { id: string }) => p.id),
    ['malacca', 'sunda'],
  )
  assert.deepEqual(body('/api/v1/countries/AND/routes').passages, [])
  assert.equal(read('/api/v1/routes?country=ZZZ')?.status, 404)
})

test('conflict-years are government-side links; only global deaths carry estimate ranges', () => {
  const all = body('/api/v1/conflicts')
  for (const id of ['wars', 'state-conflicts']) {
    const result = body('/api/v1/topics/' + id)
    assert.deepEqual(result.events, Reflect.get((catalog as Catalog)[id], 'events'))
    for (const year of result.years) {
      assert.equal(result.events[year].length, result.world[year])
      assert.deepEqual(
        result.events[year],
        all.events[year].filter((e: { war: boolean }) => id === 'state-conflicts' || e.war),
      )
    }
  }
  assert.equal(Object.values(all.events).flat().length, 293)
  assert.equal(
    Object.values<{ war: boolean }[]>(all.events)
      .flat()
      .filter((e) => e.war).length,
    46,
  )
  assert.deepEqual(all.deaths.worldLow, body('/api/v1/topics/battle-deaths').worldLow)
  assert.equal(all.deaths.worldHigh['2025'], 237196)
  const uk = body('/api/live/v1/conflicts?country=GBR&year=2025')
  assert.deepEqual(uk.events, {
    '2025': all.events['2025'].filter((e: { names: string[] }) =>
      e.names.includes('United Kingdom'),
    ),
  })
  assert.ok(uk.events['2025'].some((e: { id: number }) => e.id === 16099))
  assert.equal(uk.deaths, undefined)
  assert.deepEqual(body('/api/v1/countries/ATA/conflicts').events, {})
  assert.equal(read('/api/v1/conflicts?year=2026')?.status, 404)
  assert.equal(read('/api/v1/conflicts?year=25')?.status, 400)
})

test('2024 product edges, provisional denominators, and unmapped partners stay distinct', () => {
  const all = body('/api/v1/trade').products
  assert.deepEqual(all, products)
  const hs: string[] = [],
    sellers = new Set(),
    buyers = new Set()
  let links = 0
  for (const product of all) {
    const { id, definition, year, edges, imports, exports } = product
    assert.equal(year, '2024')
    hs.push(...definition.match(/\b\d{6}\b/g))
    assert.deepEqual(body('/api/live/v1/trade?year=2024&product=' + id).products, [product])
    const outgoing: Record<string, number> = {},
      incoming: Record<string, number> = {}
    for (const [from, to, value] of edges) {
      outgoing[from] = (outgoing[from] ?? 0) + value
      incoming[to] = (incoming[to] ?? 0) + value
      sellers.add(from)
      buyers.add(to)
      links++
    }
    for (const [key, sum] of Object.entries(outgoing)) assert.ok(exports[key] >= sum)
    for (const [key, sum] of Object.entries(incoming)) assert.ok(imports[key] >= sum)
  }
  assert.deepEqual(
    [all.length, links, hs.length, new Set(hs).size, buyers.size, sellers.size],
    [18, 20211, 31, 31, 219, 190],
  )
  const idn = body('/api/v1/countries/indonesia/trade').products
  assert.equal(idn.flatMap((p: { edges: unknown[] }) => p.edges).length, 615)
  const example = body('/api/v1/trade?country=IDN&product=ferronickel').products[0]
  assert.ok(
    example.edges.some(
      ([a, b, n]: [string, string, number]) => a === 'IDN' && b === 'CHN' && n === 13004986641,
    ),
  )
  assert.equal(example.imports.CHN, 14164072782)
  assert.equal(example.exports.IDN, 13786952641)
  assert.deepEqual(body('/api/v1/trade?country=ATA').products, [])
  assert.equal(read('/api/v1/trade?product=unknown')?.status, 404)
  assert.equal(read('/api/v1/trade?year=2025')?.status, 404)
  assert.equal(read('/api/v1/trade?product=coal&product=coal')?.status, 400)
})

test('country aliases expose the same sourced history without claiming current offices', () => {
  const seen = new Set<string>()
  let milestones = 0,
    appointments = 0,
    officials = 0
  for (const { id, slug } of body('/api/v1/countries').items) {
    const profile = body('/api/v1/profile?country=' + id + '&attribution=full')
    seen.add(id)
    assert.deepEqual(body('/api/v1/countries/' + slug), profile)
    assert.deepEqual(body('/api/live/v1/profile?country=' + id), profile)
    const history = body('/api/v1/countries/' + id + '/history')
    assert.deepEqual(body('/api/live/v1/history?country=' + id), history)
    assert.deepEqual(history.milestones, profile.archive.milestones)
    assert.deepEqual(history.sources, profile.archive.sources)
    assert.match(profile.appointmentNote, /not a current officeholder list/i)
    milestones += history.milestones.length
    appointments += profile.archive.appointments.length
    if (profile.archive.appointments.length) officials++
  }
  assert.deepEqual([seen.size, milestones, appointments, officials], [239, 315, 266, 184])
  assert.equal(body('/api/v1/countries/indonesia').id, 'IDN')
  assert.equal(body('/api/v1/countries/PSE').archive.capital, undefined)
})

test('bounded raw routes never shadow files, database queries or unknown paths', () => {
  for (const path of [
    '/api/v1/index.json',
    '/api/v1/places/IDN.json',
    '/api/live/v1/countries?id=IDN',
    '/api/live/v1/topics',
    '/api/live/v1/sources',
    '/api/live/v1/observations',
    '/api/live/v1/freshness',
    '/api/v1/countries/../IDN',
    '/api/v1/countries/%2e%2e',
    '/api/v1/countries/IDN%2farchive',
    '//api/v1/profile',
    '/api/v1/countries/IDN\\history',
    '/api/v1/news',
    '/api/v1/countries/' + 'a'.repeat(90),
  ])
    assert.equal(read(path), undefined, path)
  for (const query of [
    '',
    'country=',
    'country=IDN&country=IDN',
    'country=IDN&',
    'country=IDN%00',
    'country=IDN#',
    'country=IDN&attribution=any',
    'country=IDN&constructor=x',
    'country=IDN&__proto__=x',
    'country=' + 'x'.repeat(2048),
  ])
    assert.equal(read('/api/v1/profile?' + query)?.status, 400, query)
  assert.equal(read('/api/v1/profile?country=ZZZ')?.status, 404)
})

test('all public profiles keep their archive, history, translations and source links', (t) => {
  assert.equal(Object.keys(profiles).length, 239)
  const coverage: Record<string, number> = {}
  for (const p of Object.values(profiles) as {
    code: string
    name: string
    archive: unknown
    profile: unknown
  }[]) {
    const result = read('/api/v1/profile?country=' + p.code)
    assert.equal(result?.status, 200)
    const { archive, available } = body('/api/v1/countries/' + p.code)
    for (const key of Object.keys(archive)) {
      if (Array.isArray(archive[key])) continue
      coverage[key] = (coverage[key] ?? 0) + 1
    }
    for (const [key, value] of Object.entries(available))
      if (value) coverage[key] = (coverage[key] ?? 0) + 1
    coverage.sources = (coverage.sources ?? 0) + archive.sources.length
    assert.partialDeepStrictEqual(result?.body, {
      version: 1,
      historical: true,
      id: p.code,
      name: p.name,
      archive: JSON.parse(JSON.stringify(p.archive)),
      profile: p.profile,
    })
  }
  t.diagnostic(JSON.stringify(coverage))
  assert.partialDeepStrictEqual(coverage, {
    region: 239,
    terrain: 239,
    industries: 227,
    resources: 231,
    capital: 223,
    government: 219,
    relations: 219,
    why: 41,
    developments: 1,
    appointments: 184,
    trade: 219,
    earthquakes: 11,
  })
})
