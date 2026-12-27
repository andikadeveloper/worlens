import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as d3 from 'd3-geo'
import type {
  ExploreDeps,
  ExplorePlace,
  ExploreTopic,
} from '../packages/atlas/src/explore-types.ts'

async function reader() {
  assert.ok(existsSync('packages/atlas/src/explore.ts'), 'missing typed Explore factory')
  const { createExplore } = await import('../packages/atlas/src/explore.ts')
  const place = (id: string, n: string): ExplorePlace => ({
    id,
    n,
    f: { type: 'Feature', properties: { id, n }, geometry: { type: 'Point', coordinates: [0, 0] } },
  })
  const a = place('AAA', 'Alpha'),
    zero = place('ZZZ', 'Zero'),
    missing = place('MMM', 'Missing')
  const population: ExploreTopic = {
    id: 'population',
    title: 'Population',
    group: 'People',
    unit: 'people',
    source: 'Census',
    url: 'https://example.org/',
    definition: 'Residents',
    years: ['2023', '2024'],
    additive: true,
    rows: { Alpha: { '2023': 1, '2024': 2 }, Zero: { '2024': 0 } },
    world: { '2023': 0, '2024': 8 },
  }
  const crises: ExploreTopic = {
    id: 'crises',
    title: 'Crises',
    group: 'Geopolitics',
    unit: 'records',
    source: 'Archive',
    url: 'https://example.org/',
    definition: 'Selected records',
    years: ['2024'],
    kind: 'text',
    world: {},
    rows: {
      Alpha: {
        notes: [
          {
            title: 'Event',
            text: 'Assessment',
            severity: 'High',
            source: 'Record',
            url: 'https://example.org/',
          },
        ],
      },
      Zero: { label: 'No score' },
    },
  }
  const legend = { innerHTML: '', classList: { toggle: () => false } }
  const coreApi: ExploreDeps['coreApi'] = {
    places: [a, zero, missing],
    tone: [],
    $: () => legend,
    esc: String,
    get m() {
      return selection.topic
    },
    get mode() {
      return selection.mode
    },
    period: '2024',
    a,
    passage: null,
    profile: false,
    flowDir: 'buyers',
    shading: null,
  }
  const selection: { topic: ExploreTopic; mode: 'output' | 'share' } = {
    topic: population,
    mode: 'output',
  }
  const explore = createExplore(
    {
      d3,
      profiles: {
        Alpha: {
          region: 'Region',
          profile: { insight: 'Alpha.', sources: [] },
          cities: [],
          topics: [],
          history: [],
          leaders: [],
          statistics: { indicators: [] },
        },
      },
      catalog: { population, crises },
      sample: true,
    },
    {
      coreApi,
      globeApi: {
        proj: d3.geoOrthographic(),
        ctx: {
          arc() {},
          beginPath() {},
          closePath() {},
          lineTo() {},
          moveTo() {},
          stroke() {},
          strokeStyle: '',
          lineWidth: 1,
        },
      },
      readerApi: {
        modal: { open: false, scrollTop: 0 },
        q: { value: '', placeholder: '', setAttribute() {}, focus() {} },
        content: { innerHTML: '', querySelector: () => null },
        pretty: (p) => p.n,
        normal: (s) => s.toLowerCase(),
        select: () => '',
      },
      explainApi: { fmt: String },
    },
    {
      atlasApi: {
        pickerNext: '',
        pickerEmpty: () => '',
        refreshPicker() {},
        linkedPassages: () => [],
        footer: () => '',
      },
      factsApi: { missing: (p) => `Missing: ${p.n}` },
      languageApi: { idLabel: String, languageTopic: () => '' },
      discoverApi: { placeOverview: (p) => p.n },
      timeApi: { timeBase: '', timeScale: () => [] },
    },
  )
  return { explore, a, zero, missing, crises, coreApi, selection, legend }
}

test('Explore measures keep world totals, zeroes, missing values and share denominators distinct', async () => {
  const { explore, a, zero, missing, selection, coreApi, legend } = await reader()
  explore.listed = [a, zero]
  assert.equal(explore.num(null), 8)
  assert.equal(explore.has(zero), true)
  assert.equal(explore.num(zero), 0)
  assert.equal(explore.has(missing), false)
  assert.equal(explore.num(missing), undefined)
  assert.equal(explore.nf(0.000012345), '0.0000123')
  selection.mode = 'share'
  assert.equal(explore.shares(), true)
  assert.equal(explore.shown(a), 25)
  assert.equal(explore.shown(a, '2023'), null)
  assert.equal(explore.cell(zero), '0%')
  assert.equal(explore.cell(missing), 'No data')
  explore.mapKey()
  assert.match(legend.innerHTML, /% of world · 2024/)
  assert.deepEqual(
    [missing, zero, a].map((p) => coreApi.shading?.(p)),
    [0, 1, 2],
  )
})

test('Explore switches to unranked records with distinct absent, unscored and assessed shading', async () => {
  const { explore, a, zero, missing, selection, crises, coreApi } = await reader()
  explore.listed = [a, zero]
  assert.equal(explore.canPair(), true)
  selection.topic = crises
  assert.equal(explore.canPair(), false)
  assert.equal(explore.cell(zero), 'No score')
  assert.equal(explore.contextRows(missing), 'Missing: Missing')
  assert.match(explore.contextRows(a), /Event<\/h3><p>Assessment/)
  explore.mapKey()
  assert.deepEqual(
    [missing, zero, a].map((p) => coreApi.shading?.(p)),
    [0, 1, 4],
  )
})
