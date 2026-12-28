import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { closeSync, existsSync, openSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import { isDeepStrictEqual } from 'node:util'

import { demo } from '../atlas/demo.mjs'
import indicators from '../atlas/wdi.json' with { type: 'json' }
import type { FeedCard } from '../packages/atlas/src/feed-catalog.ts'
import { parseRoute } from '../packages/atlas/src/routes.ts'
import type { Catalog } from '../packages/domain/src/index.ts'
import { draft, review } from '../scripts/feed-edition.ts'

test('a cached observation cannot borrow the digest of the reviewed WDI file', async (t) => {
  // Give only this module graph a stale JSON copy. File reads still see the pinned bytes.
  const stale = structuredClone(indicators)
  stale.population.rows.Indonesia['2025'] += 1
  const edition = new URL('../scripts/feed-edition.ts?stale', import.meta.url).href
  const registry = new URL('../atlas/demo.mjs?stale', import.meta.url).href
  const pack = new URL('../atlas/wdi.json?stale', import.meta.url).href
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const resolved = next(specifier, context)
      if (context.parentURL !== edition && context.parentURL !== registry) return resolved
      const url = resolved.url + '?stale'
      return url === registry || url === pack ? { ...resolved, url } : resolved
    },
    load(url, context, next) {
      if (url !== pack) return next(url, context)
      return { format: 'json', source: JSON.stringify(stale), shortCircuit: true }
    },
  })
  t.after(() => hooks.deregister())
  await assert.rejects(import(edition), /Unreviewed WDI pack/)
})

test('a historical population question preserves the two WDI estimates and their licence', () => {
  const result = draft('population', 'IDN', '2025')
  assert.equal(result.status, 'pending')
  const { evidence, copy, id } = result
  assert.equal(id, 'population-idn-2025')
  assert.equal(evidence.code, 'SP.POP.TOTL')
  assert.equal(evidence.unit, 'people')
  assert.equal(evidence.place, 'Indonesia')
  assert.equal(evidence.url, 'https://data.worldbank.org/indicator/SP.POP.TOTL')
  assert.match(evidence.credit, /CC BY 4.0/)
  assert.match(evidence.terms, /worldbank.org\/ext\/en\/legal/)
  assert.match(evidence.scope, /2026-12-16/)
  assert.deepEqual(evidence.observations, [
    ['2024', 283487931],
    ['2025', 285721236],
  ])
  assert.equal(copy.format, 'history')
  assert.match(copy.title[0], /Indonesia.*2025/)
  assert.match(copy.title[1], /Indonesia.*2025/)
  assert.match(copy.insight[0], /estimated.*2024.*283\.5 million.*2025.*285\.7 million/i)
  assert.match(copy.insight[1], /estimasi.*2024.*283,5 juta.*2025.*285,7 juta/i)
  assert.ok(!('addition' in result))
  assert.deepEqual(draft('population', 'IDN', '2025'), result)
})

test('changes use local direction, names, precision and the right unit', () => {
  const down = draft('population', 'JPN', '2025')
  assert.equal(down.status, 'pending')
  assert.match(down.copy.insight[0], /Japan.*fell.*124\.0 million.*123\.4 million/)
  assert.match(down.copy.insight[1], /Jepang.*turun.*124,0 juta.*123,4 juta/)
  const growth = draft('gdp-growth', 'IDN', '2021')
  assert.equal(growth.status, 'pending')
  assert.equal(growth.evidence.code, 'NY.GDP.MKTP.KD.ZG')
  assert.equal(growth.evidence.unit, '%')
  assert.deepEqual(growth.evidence.observations, [
    ['2020', -2.06551182934165],
    ['2021', 3.70288562827751],
  ])
  assert.match(
    growth.copy.insight[0],
    /real GDP growth.*rose.*2020.*-2\.1%.*2021.*3\.7%.*constant prices/i,
  )
  assert.match(
    growth.copy.insight[1],
    /pertumbuhan PDB riil.*naik.*2020.*-2,1%.*2021.*3,7%.*harga konstan/i,
  )
  assert.deepEqual(growth.copy.topics, ['economy', 'history'])
  const slower = draft('gdp-growth', 'PHL', '2025')
  assert.equal(slower.status, 'pending')
  assert.match(slower.copy.insight[1], /Filipina.*turun.*5,7%.*4,4%/)
})

test('missing, small and ineligible comparisons never become stories', () => {
  for (const [topic, country, year, reason] of [
    ['gdp-growth', 'SYR', '2025', 'insufficient'],
    ['population', 'IDN', '2016', 'insufficient'],
    ['population', 'JPN', '2019', 'minor'],
    ['gdp-growth', 'IDN', '2025', 'minor'],
  ])
    assert.deepEqual(draft(topic, country, year), { status: 'held', reason })
  for (const [topic, country, year] of [
    ['population', 'IDN', '2025 '],
    ['population', 'IDN', '2026'],
    ['population', 'IDN', '2e3'],
    ['population', 'idn', '2025'],
    ['population', 'WLD', '2025'],
    ['population', 'XYZ', '2025'],
    ['gdp', 'IDN', '2025'],
    ['__proto__', 'IDN', '2025'],
    ['wars', 'IDN', '2025'],
  ])
    assert.throws(() => draft(topic, country, year))
})

test('already-covered routes and staged IDs are held even under different story names', () => {
  assert.deepEqual(draft('gdp-growth', 'ARG', '2025'), { status: 'held', reason: 'duplicate' })
  const seed = draft('population', 'IDN', '2025')
  assert.equal(seed.status, 'pending')
  assert.deepEqual(draft('population', 'IDN', '2025', [seed.id]), {
    status: 'held',
    reason: 'duplicate',
  })
  assert.equal(draft('population', 'IDN', '2024', [seed.id]).status, 'pending')
})

function sample() {
  const item = draft('gdp-growth', 'DEU', '2024')
  assert.equal(item.status, 'pending')
  return item
}

const editor = 'test-desk'
const day = '2026-12-26'

test('an explicit decision on the exact draft yields one usable card and its earlier-year check', () => {
  const item = sample()
  const result = review(item, ['--approve', item.sha256, editor, day])
  const card: FeedCard = result.addition
  assert.deepEqual(result.earlier, { 'gdp-growth-deu-2024': '2023' })
  assert.deepEqual(result.review, { sha256: item.sha256, editor, day })
  assert.equal(card.id, 'gdp-growth-deu-2024')
  assert.equal(card.year, '2024')
  assert.deepEqual(card.countries, ['DEU'])
  assert.deepEqual(card.regions, ['europe'])
  assert.equal(card.hash, '#topic=gdp-growth&year=2024&country=DEU')
  assert.match(card.insight[0], /Germany.*-1\.0%.*0\.0%/)
  assert.match(card.insight[1], /Jerman.*-1,0%.*0,0%/)
  const [, , profiles, catalog] = demo()
  const topics: Catalog = catalog
  const places: Record<string, { code: string }> = profiles
  const route = parseRoute(card.hash, {
    catalog: topics,
    byID: new Map(Object.entries(places).map(([name, p]) => [p.code, name])),
    sample: true,
    modelInputs: {},
    timeEligible: () => false,
    data: (name, t) => t.rows[name],
    linkedPassages: () => [],
  })
  assert.ok(route)
  assert.equal(route.x, 'Germany')
  assert.equal(route.y, card.year)
  assert.equal(route.t.url, card.url)
  assert.equal(route.t.source, card.source)
})

test('a stale, absent, malformed or misdated decision cannot approve a draft', () => {
  const item = sample()
  const ok = ['--approve', item.sha256, editor, day]
  for (const args of [
    [],
    ['--approve'],
    ['--reject', ...ok.slice(1)],
    ['--approve', '0'.repeat(64), editor, day],
    ['--approve', item.sha256, ' ', day],
    ...['2026-12-25', '2026-02-29', '2099-12-31', '26/12/2026'].map((d) => [
      '--approve',
      item.sha256,
      editor,
      d,
    ]),
    [...ok, 'extra'],
  ])
    assert.throws(() => review(item, args))
  assert.throws(() => review(item, ok, [item.id]))
  assert.throws(() => review(draft('population', 'IDN', '2016'), ok))
})

test('even rehashed edits cannot add or change a fact, translation, source or destination', () => {
  const item = sample()
  const base = {
    status: item.status,
    id: item.id,
    topic: item.topic,
    country: item.country,
    year: item.year,
    hash: item.hash,
    evidence: item.evidence,
    copy: item.copy,
  }
  for (const edits of [
    { status: 'approved' },
    { country: 'JPN' },
    { hash: '#topic=oil' },
    { year: '2025' },
    { story: '#story=nickel' },
    { copy: { ...item.copy, insight: [item.copy.insight[0], 'PDB naik 4%'] } },
    { copy: { ...item.copy, format: 'scenario' } },
    ...[
      {
        observations: [
          ['2023', 1],
          ['2024', 0],
        ],
      },
      { url: 'https://example.org/' },
      { credit: '' },
      { unit: 'USD' },
      { place: 'Japan' },
      { scope: 'live' },
    ].map((change) => ({ evidence: { ...item.evidence, ...change } })),
  ]) {
    const forged = { ...base, ...edits }
    const sha256 = createHash('sha256').update(JSON.stringify(forged)).digest('hex')
    assert.throws(() => review({ ...forged, sha256 }, ['--approve', sha256, editor, day]))
  }
})

const command = ['--permission', '--allow-fs-read=*', 'scripts/feed-edition.ts']
function cli(input: string, ...args: string[]) {
  return spawnSync(process.execPath, [...command, ...args], {
    input,
    encoding: 'utf8',
  })
}

for (const mode of ['scan', 'draft', 'patch', 'held draft'] as const) {
  const item = sample()
  const args = {
    scan: ['scan', '2025'],
    draft: ['draft', item.topic, item.country, item.year],
    patch: ['patch', '--approve', item.sha256, editor, day],
    'held draft': ['draft', item.topic, item.country, item.year, '--queued', item.id],
  }[mode]
  const input = mode === 'patch' ? JSON.stringify(item) : ''

  // Substitute only in the child loader; the reviewed files stay untouched.
  for (const [failure, file, source] of [
    ['missing WDI', 'wdi.json', null],
    ['malformed WDI', 'wdi.json', '{private'],
    ['stale WDI', 'wdi.json', '{}'],
    ['missing registry input', 'places.json', null],
    ['registry error', 'demo.mjs', 'export function demo() { throw Error("private") }'],
  ] as const) {
    test(`${mode} refuses ${failure} without disclosing input or paths`, () => {
      const hook = `import { registerHooks } from 'node:module'
        registerHooks({ load(url, context, next) {
          if (!url.endsWith('/atlas/${file}')) return next(url, context)
          const source = ${JSON.stringify(source)}
          if (source === null) return next(new URL('missing.json', url).href, context)
          return { format: url.endsWith('.json') ? 'json' : 'module', source, shortCircuit: true }
        } })`
      const preload = `data:text/javascript,${encodeURIComponent(hook)}`
      const result = spawnSync(process.execPath, ['--import', preload, ...command, ...args], {
        input,
        encoding: 'utf8',
      })
      assert.equal(result.status, 2)
      assert.equal(result.stdout, '')
      assert.equal(result.stderr, 'Feed edition refused. See docs/feed-edition.md.\n')
    })
  }

  test(`${mode} refuses failed stdout`, { skip: !existsSync('/dev/full') }, (t) => {
    const ok = cli(input, ...args)
    assert.equal(ok.status, mode === 'held draft' ? 1 : 0, ok.stderr)
    assert.equal(ok.stdout, JSON.stringify(JSON.parse(ok.stdout), null, 2) + '\n')

    const full = openSync('/dev/full', 'r+')
    t.after(() => closeSync(full))
    const failed = spawnSync(process.execPath, [...command, ...args], {
      input,
      encoding: 'utf8',
      stdio: ['pipe', full, 'pipe'],
    })
    assert.equal(failed.status, 2)
    assert.equal(failed.stderr, 'Feed edition refused. See docs/feed-edition.md.\n')
  })
}

test('CLI replays the reviewed selection and holds a staged repeat', () => {
  const item = sample()
  const args = ['draft', 'gdp-growth', 'DEU', '2024']
  const pending = cli('', ...args)
  assert.equal(pending.status, 0, pending.stderr)
  assert.deepEqual(JSON.parse(pending.stdout), item)
  const approval = ['--approve', item.sha256, editor, day]
  const patch = cli(pending.stdout, 'patch', ...approval)
  assert.equal(patch.status, 0, patch.stderr)
  assert.deepEqual(JSON.parse(patch.stdout), review(item, approval))
  const repeat = cli('', ...args, '--queued', item.id)
  assert.equal(repeat.status, 1)
  assert.deepEqual(JSON.parse(repeat.stdout), { status: 'held', reason: 'duplicate' })
})

test('CLI fails closed without echoing ambiguous, oversized or unapproved input', () => {
  const item = sample()
  const raw = JSON.stringify(item)
  const ok = ['patch', '--approve', item.sha256, editor, day]
  for (const [input, ...args] of [
    [raw, 'patch'],
    [raw, ...ok, '--queued', item.id],
    [raw.replace('{', '{"status":"rejected",'), ...ok],
    [raw.replace('2024\",0]', '2024\",0.0]'), ...ok],
    [' '.repeat(16384) + raw, ...ok],
    ['', 'draft', 'population', 'IDN', '2025', '--queued'],
  ]) {
    const result = cli(input, ...args)
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
    assert.equal(result.stderr, 'Feed edition refused. See docs/feed-edition.md.\n')
  }
})

test('scan finds only new changes and reports why the rest were withheld', () => {
  const result = cli('', 'scan', '2025', '--queued', 'population-idn-2025')
  assert.equal(result.status, 0, result.stderr)
  const report: unknown = JSON.parse(result.stdout)
  assert.ok(Array.isArray(report))
  assert.equal(report.length, 16)
  for (const [topic, country, status] of [
    ['population', 'JPN', 'pending'],
    ['population', 'IDN', 'duplicate'],
    ['gdp-growth', 'ARG', 'duplicate'],
    ['gdp-growth', 'SYR', 'insufficient'],
    ['gdp-growth', 'IDN', 'minor'],
    ['gdp-growth', 'PHL', 'pending'],
  ])
    assert.ok(
      report.some((entry: unknown) =>
        isDeepStrictEqual(entry, { topic, country, year: '2025', status }),
      ),
    )
  assert.doesNotMatch(result.stdout, /addition|insight|sha256/)
})
