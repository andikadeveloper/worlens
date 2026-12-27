import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { createChains } from '../packages/atlas/src/chains.ts'
import type { TradeProduct } from '../packages/atlas/src/trade.ts'

const product: TradeProduct = {
  id: 'wheat',
  year: '2024',
  title: 'Wheat',
  titleId: 'Gandum',
  source: 'Example',
  definition: 'Example scope',
  credit: 'Example',
  url: 'https://example.invalid/',
  terms: 'https://example.invalid/terms',
  edges: [
    ['AAA', 'XXX', 10],
    ['BBB', 'XXX', 1],
    ['BBB', 'YYY', 5],
  ],
  imports: { XXX: 100, YYY: 20 },
  exports: { AAA: 30, BBB: 12 },
}

test('typed trade restoration validates direction, alternate suppliers and canonical percentages', async () => {
  assert.ok(existsSync('packages/atlas/src/trade.ts'), 'missing typed trade factory')
  const { parseTrade } = await import('../packages/atlas/src/trade.ts')
  const chains = createChains({
    coreApi: { byID: new Set(['AAA', 'BBB']) },
    readerApi: {},
    exploreApi: {},
  })
  const parse = (code: string) =>
    parseTrade(new URLSearchParams('trade=' + code), [product], chains)
  const code = '2024.wheat.in.AAA.XXX.BBB.20.100'
  assert.deepEqual(parse(code), {
    id: 'wheat',
    direction: 'in',
    from: 'AAA',
    to: 'XXX',
    alternative: 'BBB',
    cut: '20',
    replace: '100',
  })
  assert.equal(parse(code + '&trade=' + code), null)
  assert.equal(parse(code.replace('.in.', '.up.')), null)
  assert.equal(parse(code.replace('BBB', 'AAA')), null)
  assert.equal(parse(code.replace('.20.', '.020.')), null)
  assert.equal(parse('2024.wheat.out.BBB.YYY.-.0.1'), null)
  assert.equal(parse('2024.wheat.out.BBB.YYY.-.0.0')?.direction, 'out')
})

test('typed network pools cuts in cents without replacing a missing seller with zero', async () => {
  assert.ok(existsSync('packages/atlas/src/network.ts'), 'missing typed network factory')
  const { networkRows } = await import('../packages/atlas/src/network.ts')
  const rows = networkRows(product, ['AAA', 'BBB'], [0, 1])
  assert.deepEqual(
    rows.map(({ id, cents, base, sum }) => ({ id, cents, base, sum })),
    [
      { id: 'YYY', cents: 5, base: 20, sum: 5 },
      { id: 'XXX', cents: 1, base: 100, sum: 11 },
    ],
  )
  assert.equal(0 in rows[0].values, false)
  assert.equal(rows[0].values[1], 5)
  assert.deepEqual(rows[1].values, [10, 1])
})

test('typed playback pools observed years including zero and applies country-specific estimate flags', async (t) => {
  assert.ok(existsSync('packages/atlas/src/time.ts'), 'missing typed time factory')
  const { createTime } = await import('../packages/atlas/src/time.ts')
  for (const key of ['window', 'document']) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value: new EventTarget() })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const a = { id: 'IDN', n: 'Indonesia' },
    b = { id: 'CHN', n: 'China' }
  const m = {
    id: 'nickel',
    source: 'USGS',
    title: 'Nickel',
    unit: 'tonnes',
    definition: 'Output',
    years: ['2023', '2024', '2025'],
    rows: { Indonesia: {}, China: {} },
    url: 'https://example.invalid/',
  }
  const time = createTime(
    { catalog: { nickel: m }, sample: true },
    {
      coreApi: {
        m,
        a,
        b,
        places: [a, b],
        period: '2025',
        mode: 'output',
        profile: false,
        esc: String,
        $: (): never => assert.fail('unexpected DOM query'),
      },
      readerApi: {
        reader: { insertAdjacentHTML() {} },
        modal: { open: false },
        pretty: String,
        select: String,
      },
      exploreApi: {
        has: (p, y) => p !== b || y !== '2024',
        shown: (p) => (p === a ? 0 : 7),
        num: () => undefined,
        short: String,
        join: String,
        link: String,
      },
      discoverApi: { landing: false },
      languageApi: { idLabel: String },
    },
    { atlasApi: { redraw() {} }, erasApi: {} },
  )
  assert.equal(time.timeEligible(m), true)
  assert.equal(time.timeEligible({ ...m, rankable: false }), false)
  assert.equal(time.timeEligible({ ...m, years: ['2024', '2025-Q1'] }), false)
  assert.deepEqual(time.timeScale(), [0, 7, 0, 0, 7])
  assert.equal(time.timeEstimate(a, '2024'), false)
  assert.equal(time.timeEstimate(b, '2024'), true)
  assert.equal(time.timeEstimate(null, '2025'), true)
})
