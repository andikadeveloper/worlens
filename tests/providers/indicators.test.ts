import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchIndicator } from '../../packages/providers/src/index.ts'

const query = { country: 'IDN', indicator: 'SP.DYN.LE00.IN' } as const

// Keep the source lexeme intact until the provider's JSON reviver sees it.
function response(token: string) {
  return new Response(
    `[{"page":1,"pages":1,"sourceid":"2","total":1,"lastupdated":"2025-01-01"},
      [{"indicator":{"id":"SP.DYN.LE00.IN"},"countryiso3code":"IDN","unit":"",
      "date":"2024","value":${token},"obs_status":"E"}]]`,
    { headers: { 'Content-Type': 'application/json' } },
  )
}

test('WDI life expectancy at birth preserves years, attribution, flags, zero and missing', async (t) => {
  let token = '73.25'
  const fetch = t.mock.method(globalThis, 'fetch', async () => response(token))
  const data = await fetchIndicator(query)
  assert.equal(
    fetch.mock.calls[0].arguments[0],
    'https://api.worldbank.org/v2/country/IDN/indicator/SP.DYN.LE00.IN?format=json&per_page=100&source=2',
  )
  assert.match(
    data.provenance.attribution,
    /World Development Indicators: UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics/,
  )
  assert.deepEqual(data.records, [
    { ...query, year: 2024, value: 73.25, unit: 'years', observationStatus: 'E' },
  ])
  for (token of ['null', '0', '150', '1.500e2', '149.99999999999999999']) {
    assert.equal((await fetchIndicator(query)).records[0].value, JSON.parse(token))
  }
})

test('WDI life expectancy bounds apply to raw decimals before rounding', async (t) => {
  let token = ''
  t.mock.method(globalThis, 'fetch', async () => response(token))
  for (token of [
    '-0.01',
    '151',
    '-1e-500',
    '1e-500',
    '150.00000000000000001',
    '15000000000000000001e-17',
    '"70"',
  ]) {
    await assert.rejects(fetchIndicator(query), { code: 'invalid-data' })
  }
})
