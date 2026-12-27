import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test, type TestContext } from 'node:test'
import type { OilPlace, Place } from '../packages/atlas/src/reader-types.ts'

function browser(t: TestContext, key: 'document' | 'location', value: object) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, key)
  Object.defineProperty(globalThis, key, { configurable: true, value })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, key, previous)
    else Reflect.deleteProperty(globalThis, key)
  })
}

async function oil(t: TestContext) {
  const names = ['calculator', 'explain', 'meaning', 'summary', 'compare']
  for (const name of names)
    assert.ok(existsSync(`packages/atlas/src/${name}.ts`), `missing typed ${name} factory`)
  const { createCalculator } = await import('../packages/atlas/src/calculator.ts')
  const { createExplain } = await import('../packages/atlas/src/explain.ts')
  const { createMeaning } = await import('../packages/atlas/src/meaning.ts')
  const { createSummary } = await import('../packages/atlas/src/summary.ts')
  const { createCompare } = await import('../packages/atlas/src/compare.ts')
  browser(t, 'document', Object.assign(new EventTarget(), { documentElement: { lang: 'en' } }))
  const world = [10, 10]
  const a = { id: 'AAA', n: 'Alpha', v: [2, 1] }
  const b = { id: 'BBB', n: 'Beta', v: [0, 4] }
  const zero = { id: 'ZZZ', n: 'Zero', v: [0, 0] }
  const producers = [b, { id: 'CCC', n: 'Gamma', v: [3, 3] }, a]
  const places = [...producers, zero, { id: 'MMM', n: 'Missing' }]
  const name = (p: { n: string }) => p.n
  function value(p: OilPlace): number
  function value(p: Place): number | undefined
  function value(p: Place): number | undefined {
    return p.v?.[coreApi.year]
  }
  const coreApi = {
    a,
    b,
    places,
    producers,
    year: 1,
    mode: 'share',
    name,
    rank: new Map(producers.map((p, i) => [p.id, i + 1])),
    byID: new Map(places.map((p) => [p.id, p])),
    $: (selector: string): never => assert.fail(`unexpected query ${selector}`),
    esc: String,
    value,
    share: (p: OilPlace, i?: number): number => p.v[i ?? coreApi.year] * 10,
    amount: (n: number) => String(n * 1000),
    percent: (n: number) => `${n}%`,
  }
  const readerApi = {
    modal: Object.assign(new EventTarget(), {
      scrollTop: 0,
      open: false,
      classList: { add() {}, remove() {}, contains: () => false },
      showModal() {},
    }),
    content: Object.assign(new EventTarget(), { innerHTML: '', querySelectorAll: () => [] }),
    q: { hidden: false },
    dialogMode: '',
    pretty: name,
    delta: (v: readonly number[]) => (v[0] ? 100 * (v[1] / v[0] - 1) : null),
    deltaText: (n: number | null) => `${n}%`,
    mark: name,
    chart: () => '',
    measure: () => '',
    story: () => '',
    country: () => '',
  }
  const data = { world, sources: [] }
  const calculatorApi = createCalculator(
    { coreApi, readerApi },
    {
      get explainApi() {
        return explainApi
      },
    },
  )
  const explainApi = createExplain(
    data,
    { coreApi, readerApi, calculatorApi },
    { exploreApi: { refs: () => '' } },
  )
  const deps = { coreApi, readerApi, explainApi }
  const meaningApi = createMeaning(data, deps)
  createSummary(data, deps)
  createCompare({ ...deps, meaningApi })
  return { a, b, zero, coreApi, readerApi, calculatorApi, meaningApi, explainApi }
}

test('1,000 daily barrels yield a range of petrol tank fills, while zero has no scenario', async (t) => {
  const { calculatorApi, a, zero } = await oil(t)
  const html = calculatorApi.volumeBody(a)
  assert.match(html, /158,987\.3 litres/)
  assert.match(html, /1,600–1,700<\/div><b>full 45-litre tanks of petrol/)
  const empty = calculatorApi.volumeBody(zero)
  assert.match(empty, /Reported zero for 2021/)
  assert.doesNotMatch(empty, /id="tank"/)
})

test('oil comparison handles an empty selection and ignores a peer without oil observations', async (t) => {
  const { coreApi, readerApi, a } = await oil(t)
  Object.assign(coreApi, { a: null, b: null })
  assert.equal(readerApi.country(), '')
  Object.assign(coreApi, { a, b: { id: 'MMM', n: 'Missing' } })
  const result = readerApi.country()
  assert.match(result, /Alpha/)
  assert.doesNotMatch(result, /Comparison|Missing|NaN/)
})

test('change and comparison distinguish zero baselines, daily gaps and percentage points', async (t) => {
  const { a, b, coreApi, readerApi, meaningApi, explainApi } = await oil(t)
  assert.equal(meaningApi.pctChange(a), '-50%')
  assert.equal(meaningApi.pctChange(b), 'From zero')
  const { change, gap, share } = explainApi.sheets
  assert.ok(change && gap && share)
  assert.match(change[1](b), /A percentage change from zero is not defined/)
  assert.match(share[1](a), /1000 ÷ 10000 × 100 ≈ 10%/)
  assert.match(gap[1](a), /Beta produced more than Alpha in 2021/)
  assert.match(
    readerApi.country(),
    /Beta produced <strong>3000 more barrels per day<\/strong> than Alpha.*30 percentage points/,
  )
  coreApi.year = 0
  assert.equal(meaningApi.pctChange(a), '2020 baseline')
})

test('registered summaries separate missing and zero and use the published world total', async (t) => {
  const { a, zero, explainApi } = await oil(t)
  const { count, leaders, rank } = explainApi.sheets
  assert.ok(count && leaders && rank)
  const coverage = count[1](explainApi.earth)
  assert.match(
    coverage,
    /5<\/b> places on the globe<br>− 1 without this series<br>− 1 reporting zero/,
  )
  assert.match(coverage, /3 with positive output/)
  assert.match(leaders[1](explainApi.earth), /8000 ÷ 10000 × 100 ≈ 80%/)
  assert.match(rank[1](a), /2 producers reported higher output in 2021/)
  assert.match(rank[1](zero), /Only positive production earns a rank/)
})

test('optional reporting hides the offline action and offers a retry on service failure', async (t) => {
  assert.ok(existsSync('packages/atlas/src/reporting.ts'), 'missing typed reporting factory')
  const { createReporting } = await import('../packages/atlas/src/reporting.ts')
  const location = new URL('file:///atlas.html')
  browser(t, 'location', location)
  const dataset: DOMStringMap = {}
  const slot = { textContent: '', innerHTML: '', isConnected: true, dataset }
  const coreApi = {
    $: () => slot,
    esc: String,
    m: { id: 'oil', title: 'Oil' },
    a: { n: 'Alpha' },
    profile: false,
  }
  const reports = createReporting({
    coreApi,
    readerApi: { normal: (s: string) => s.toLowerCase() },
    exploreApi: { war: () => false, join: (rows: string[]) => rows.join(''), link: String },
  })
  const request = t.mock.method(globalThis, 'fetch', async () => {
    throw Error('offline')
  })
  assert.equal(reports.reportButton(), '')
  assert.equal(request.mock.callCount(), 0)
  location.href = 'https://reader.invalid/'
  assert.match(reports.reportButton(), /Look for related reporting/)
  coreApi.profile = true
  assert.match(reports.reportButton(), /Recent country reporting/)
  request.mock.mockImplementationOnce(async () => Response.json({ data: [] }))
  await reports.showReports()
  assert.equal(request.mock.callCount(), 1)
  assert.equal(
    String(request.mock.calls[0].arguments[0]),
    'https://reader.invalid/api/v1/stories?limit=100&country=Alpha',
  )
  assert.equal(slot.innerHTML, 'No matching reports in the current selection.')
  assert.equal(dataset.ready, 'true')
  const retry = reports.showReports()
  assert.equal(slot.textContent, 'Checking available reports…')
  const pending = dataset.ready
  await retry
  assert.equal(slot.textContent, 'Reports unavailable. Select the button above to retry.')
  assert.deepEqual({ pending, failed: dataset.ready }, { pending: undefined, failed: undefined })
  reports.resetReports()
})
