import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { geoBounds } from 'd3-geo'
import { createChains } from '../packages/atlas/src/chains.ts'
import { createConnections } from '../packages/atlas/src/connections.ts'
import { createFacts } from '../packages/atlas/src/facts.ts'
import { createFieldbook } from '../packages/atlas/src/fieldbook.ts'
import type { createJourneys } from '../packages/atlas/src/journeys.ts'
import type { createLearn } from '../packages/atlas/src/learn.ts'
import type { Place } from '../packages/atlas/src/reader-types.ts'
import type { createReader } from '../packages/atlas/src/reader.ts'

// A loose parameter type would also accept malformed inputs.
type Reject<T extends false> = T
type Chains = ReturnType<typeof createChains>
export type RejectIncompleteEdge = Reject<
  [string, string][] extends Parameters<Chains['supplyList']>[0] ? true : false
>

export type RejectIncompleteArchive = Reject<
  { profiles: { Alpha: { archive: { region: string } } } } extends Parameters<
    typeof createConnections
  >[0]
    ? true
    : false
>
export type RejectMissingGeometry = Reject<
  Place extends Parameters<ReturnType<typeof createFieldbook>['fieldbook']>[0] ? true : false
>

export type RejectArchiveWithoutName = Reject<
  { id: string } extends Parameters<ReturnType<typeof createConnections>['archiveBody']>[0]
    ? true
    : false
>

type Reader = ReturnType<typeof createReader>
export type RejectChartWithoutSeries = Reject<
  typeof a extends Parameters<Reader['chart']>[0] ? true : false
>
export type RejectInvalidFilter = Reject<'other' extends Reader['filter'] ? true : false>

export type RejectIncompleteObservation = Reject<
  { id: string } extends Parameters<ReturnType<typeof createFacts>['trend']>[0] ? true : false
>

export type RejectNumericPeriod = Reject<
  number extends ReturnType<ReturnType<typeof createLearn>['commonYears']>[number] ? true : false
>

export type RejectNonProduct = Reject<
  'population' extends ReturnType<typeof createJourneys>['products'][number] ? true : false
>

function language(t: TestContext) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const documentElement = { lang: 'en' }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { documentElement } })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous)
    else Reflect.deleteProperty(globalThis, 'document')
  })
  return documentElement
}

const a = { id: 'AAA', n: 'Alpha' }
const b = { id: 'BBB', n: 'Beta' }
const c = { id: 'CCC', n: 'Gamma' }
const pretty = (p: Place) => p.n
const link = (url: string | null | undefined, label: string) => `${label} (${url})`

test('supplier substitution uses mapped alternatives and separate buyer and seller totals', (t) => {
  const locale = language(t)
  const byID = new Map([a, b, c].map((p) => [p.id, p]))
  const chains = createChains({
    coreApi: { esc: String, byID },
    readerApi: { pretty },
    exploreApi: { link },
  })
  const flows = {
    edges: [
      ['AAA', 'BBB', 80],
      ['CCC', 'BBB', 20],
      ['ZZZ', 'BBB', 30],
      ['BBB', 'CCC', 50],
    ],
    imports: { BBB: 200 },
    exports: { AAA: 160, CCC: 100 },
  } as const
  const others = chains.otherSuppliers(flows, a.id, b.id)
  assert.deepEqual(others, [['CCC', 'BBB', 20]])
  assert.match(chains.supplyList(others, b), /1\. Gamma/)
  const result = chains.showRipple(flows, a, b, 40, others[0], 25)
  assert.match(result, /25% of total exports/)
  assert.match(result, /50% of its sales to Beta, or 10% of its total exports/)
  assert.match(result, /15% of original imports/)
  locale.lang = 'id'
  assert.match(chains.supplyList([], b), /bukan berarti nol/)
})

test('country profiles localize dated history without implying a current office', (t) => {
  const locale = language(t)
  const archive = {
    region: 'Asia',
    terrain: 'Island',
    terrainId: 'Pulau',
    appointments: [],
    sources: [],
    milestones: [
      { year: '1980', text: 'Joined', textId: 'Bergabung', url: 'https://example.invalid/' },
    ],
  }
  const { archiveBody } = createConnections(
    { profiles: { Alpha: { archive } } },
    {
      coreApi: { esc: String },
      readerApi: { pretty },
      exploreApi: { link, refs: () => '', eyebrow: String },
    },
  )
  assert.match(archiveBody(a), /No dated leadership entries/)
  locale.lang = 'id'
  assert.match(archiveBody(a), /Asia · Pulau.*1980.*Bergabung/s)
})

test('fieldbook ranks positive world shares but tours use the latest available local year', (t) => {
  language(t)
  const ids = ['gold', 'copper', 'lithium', 'population', 'gdp']
  const catalog = Object.fromEntries(
    ids.map((id) => [id, { id, title: id, source: 'Test', years: ['2024', '2025'] }]),
  )
  let body = ''
  const { fieldbook, countryTrail } = createFieldbook(
    { d3: { geoBounds }, catalog },
    {
      coreApi: { esc: String, name: pretty, a },
      readerApi: { pretty },
      journeysApi: { products: [] },
      exploreApi: {
        num: (p: Place | null, _year?: string, topic?: { id: string }) =>
          !p ? 100 : topic?.id === 'gold' ? 101 : topic?.id === 'gdp' ? 15 : 0,
        has: (_p: Place, y: string) => y === '2024',
      },
    },
    {
      atlasApi: {
        dialog: (_mode: string, _title: string, html: string) => {
          body = html
        },
      },
    },
  )
  const html = fieldbook({ ...a, f: { type: 'Point', coordinates: [40, -5] } })
  assert.match(html, /south of the equator/)
  assert.match(html, /gdp · 2025.*15% of the world total/)
  countryTrail()
  assert.match(body, /topic=population&amp;country=AAA&amp;year=2024/)
  assert.match(body, /topic=gdp&amp;country=AAA&amp;year=2024/)
})

test('facts keep zero in the trend, skip gaps, and compare rates in percentage points', () => {
  const metric = {
    id: 'rate',
    title: 'Rate',
    source: 'Test',
    definition: 'Rate',
    url: 'https://example.invalid/',
    unit: '%',
    years: ['2022', '2023', '2024', '2025'],
  }
  const values: Partial<Record<string, number>> = { '2022': 0, '2024': 3, '2025': 5 }
  const num = (_p: Place | null, year = '2025') => values[year]
  const facts = createFacts(
    { catalog: { rate: metric }, sample: true },
    {
      coreApi: {
        a,
        b: null,
        m: metric,
        period: '2025',
        profile: false,
        places: [a],
        esc: String,
        name: pretty,
        $: (selector: string): never => assert.fail(selector),
      },
      readerApi: { pretty },
      exploreApi: {
        num,
        has: (p: Place | null, y?: string) => num(p, y) !== undefined,
        data: () => undefined,
        listed: [a],
        war: () => false,
        records: () => false,
        shares: () => false,
        nf: String,
        short: String,
        join: (rows: string[]) => rows.join(''),
        link,
        refs: () => '',
        card: String,
        eyebrow: String,
      },
    },
    { timeApi: { timeBase: null }, detailApi: {}, atlasApi: { dialog: () => assert.fail() } },
  )
  assert.deepEqual(facts.prior(a), ['2022', '2024'])
  assert.equal(facts.changeOf(a), '+5 percentage points')
  const html = facts.trend(a)
  assert.match(html, /2022<\/button><\/td><td>0<\/td>/)
  assert.doesNotMatch(html, /<polygon|2023/)
  assert.equal(html.match(/stroke-width="2.3"/g)?.length, 1)
})
