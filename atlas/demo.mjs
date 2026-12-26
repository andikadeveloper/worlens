import { readFileSync } from 'node:fs'
import { geoCentroid } from 'd3-geo'
import { feature } from 'topojson-client'
import eras from './eras.json' with { type: 'json' }
import oil from './crude.json' with { type: 'json' }
import indicators from './wdi.json' with { type: 'json' }
import extension from './indicators.json' with { type: 'json' }
import background from './places.json' with { type: 'json' }
import flows from './flows.json' with { type: 'json' }
import resources from './resources.json' with { type: 'json' }
import conflicts from './conflict.json' with { type: 'json' }
import deaths from './battle-deaths.json' with { type: 'json' }
import events from '../src/lib/demo.json' with { type: 'json' }
const sources = [
  null,
  'https://www.eia.gov/international/data/world',
  'https://www.eia.gov/tools/faqs/faq.php?id=327&t=7',
  'https://www.nist.gov/physical-measurement-laboratory/nist-guide-si-appendix-b8',
  'https://esdm.go.id/id/media-center/arsip-berita/genjot-produksi-migas-pemerintah-berdayakan-perusahaan-nasional-',
  'https://www.eia.gov/international/content/analysis/countries_long/Indonesia/Indonesia_2025.pdf',
]
const passages = [
  {
    id: 'hormuz',
    title: 'Strait of Hormuz',
    lat: 26.55,
    lng: 56.45,
    path: [
      [26.7, 55.6],
      [26.55, 56.45],
      [25.4, 57],
    ],
    coasts: ['Oman', 'Iran'],
    fact: 'The Persian Gulf reaches the Gulf of Oman through this narrow passage.',
    impact: 'An interruption would affect tanker traffic leaving the Gulf.',
    buffer: 'Pipelines can move some oil to other ports, but cannot carry all tanker volumes.',
  },
  {
    id: 'malacca',
    title: 'Strait of Malacca',
    lat: 3.1,
    lng: 100.6,
    path: [
      [5.7, 98],
      [3.1, 100.6],
      [1.3, 103.6],
    ],
    coasts: ['Indonesia', 'Malaysia'],
    fact: 'Sumatra and the Malay Peninsula flank a shipping lane between the Indian Ocean and the Singapore Strait.',
    impact: 'A closure could lengthen journeys to East Asia.',
    buffer: 'Some ships could divert through Sunda or Lombok, depending on their size.',
  },
  {
    id: 'sunda',
    title: 'Sunda Strait',
    lat: -5.94,
    lng: 105.84,
    path: [
      [-6.6, 105.3],
      [-5.94, 105.84],
      [-5.5, 106.1],
    ],
    coasts: ['Indonesia'],
    fact: 'The islands of Sumatra and Java frame this entrance to the Java Sea.',
    impact: 'A disruption would remove one alternative to Malacca.',
    buffer: 'Ship size and water depth limit which routes can substitute for each other.',
  },
].map((r) => ({ ...r, origins: [], destinations: [], flow: [] }))
const series = (values) => Object.fromEntries(oil.years.map((year, i) => [year, values[i]]))
export function demo() {
  const topology = JSON.parse(
    readFileSync(new URL(import.meta.resolve('@cublya/world-atlas/countries-50m.json')), 'utf8'),
  )
  delete topology.objects.land
  const profiles = {},
    production = {},
    routes = {},
    quakes = {}
  for (const g of topology.objects.countries.geometries) {
    const raw = g.properties,
      n = raw.name,
      id = raw.isoA3 || raw.adm0A3
    g.properties = { n, long: raw.nameLong, id, two: raw.isoA2 || '' }
    const [lng, lat] = geoCentroid(feature(topology, g))
    const region = `${Math.abs(lat).toFixed(1)}°${lat < 0 ? 'S' : 'N'} · ${Math.abs(lng).toFixed(1)}°${lng < 0 ? 'W' : 'E'}`
    const profile = {
      insight: `${raw.nameLong || n} · ${id}. The approximate center of this map outline is ${region}. For islands and irregular borders, that point can fall offshore. It is not a capital or a population center.`,
      sources: [{ url: 'https://www.naturalearthdata.com/', label: 'Natural Earth · 50m' }],
    }
    profiles[n] = {
      name: n,
      code: id,
      region,
      profile,
      aliases: [],
      cities: [],
      history: [],
      leaders: [],
      topics: [],
      statistics: { indicators: [] },
    }
    const values = oil.values[id]
    if (values) {
      g.properties.v = values
      g.properties.note = `EIA · International Energy Statistics · ${n} · 2020–25`
      production[n] = series(values)
    }
    const ids = passages.filter((r) => r.coasts.includes(n)).map((r) => r.id)
    if (ids.length) routes[n] = { routes: ids }
    const notes = events.events
      .filter((e) => e.code === id)
      .map((e) => ({
        title: e.title,
        text: `${e.date} · magnitude ${e.magnitude}`,
        url: e.url,
        source: e.source,
      }))
    if (notes.length)
      quakes[n] = {
        text: 'Selected observations linked to this place, including nearby events. Not a hazard assessment.',
        notes,
      }
  }
  if (
    Object.keys(profiles).length !== 239 ||
    Object.keys(production).length !== 208 ||
    Object.keys(quakes).length !== 11
  )
    throw Error('Unexpected geography coverage')
  const catalog = {
    oil: {
      id: 'oil',
      title: 'Oil production',
      group: 'Energy',
      unit: 'thousand barrels per day',
      source: 'EIA',
      terms: 'https://www.eia.gov/about/copyrights_reuse.php',
      credit:
        'U.S. Energy Information Administration, International Energy Statistics, December 2026.',
      scope:
        '208 places with EIA credit. The published world series includes places outside the selection.',
      url: sources[1],
      definition: 'Average daily production of crude oil including lease condensate.',
      world: series(oil.world),
      years: oil.years,
      rows: production,
      additive: true,
      resource: 'oil',
    },
    routes: {
      id: 'routes',
      title: 'Oil & shipping routes',
      group: 'Energy',
      source: 'EIA · March 2026',
      url: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
      kind: 'text',
      definition:
        'Selected coastal links only. Lines are schematic, not sailing directions or measurements of cargo.',
      world: {},
      years: ['2026'],
      rows: routes,
      unit: 'Selected coasts',
    },
    earthquakes: {
      id: 'earthquakes',
      title: 'Selected earthquakes',
      group: 'Environment',
      source: 'USGS',
      url: 'https://earthquake.usgs.gov/earthquakes/search/',
      kind: 'text',
      definition:
        '18 selected earthquake records. The map highlights associated places, not epicenters or current risk.',
      world: {},
      years: ['2023–24'],
      rows: quakes,
      unit: 'Places in the sample',
    },
  }
  for (const pack of [indicators, resources, conflicts, deaths, extension]) {
    for (const [id, topic] of Object.entries(pack)) {
      if (
        Object.hasOwn(catalog, id) ||
        !/^[a-z0-9-]+$/.test(id) ||
        id !== topic.id ||
        !topic.years.length ||
        topic.years.some((y, i) => !/^\d{4}$/.test(y) || (i && y <= topic.years[i - 1])) ||
        ![topic.url, topic.terms].every((url) => new URL(url).protocol === 'https:') ||
        Object.keys(topic.rows).some((n) => !Object.hasOwn(profiles, n)) ||
        [topic.world, ...Object.values(topic.rows)].some((row) =>
          Object.entries(row).some(([y, v]) => !topic.years.includes(y) || !Number.isFinite(v)),
        )
      )
        throw Error('Invalid public topic: ' + id)
      catalog[id] = Object.keys(topic.rows).length === 1 ? { ...topic, rankable: false } : topic
    }
  }
  const codes = new Set(Object.values(profiles).map((p) => p.code))
  if (Object.keys(background).length !== codes.size) throw Error('Profile count mismatch')
  for (const p of Object.values(profiles)) {
    const entry = background[p.code]
    if (
      !entry?.history?.length ||
      !entry.terrain ||
      !entry.sources.length ||
      ![...entry.sources, ...entry.history, ...(entry.leaders || [])].every(
        (t) => new URL(t.url).protocol === 'https:',
      )
    )
      throw Error('Invalid public profile: ' + p.code)
    // Keep the operator-only fields empty. Project only the public archive fields below.
    const archive = {}
    for (const key of [
      'region',
      'terrain',
      'why',
      'industries',
      'resources',
      'capital',
      'government',
      'relations',
      'developments',
    ]) {
      for (const field of [key, key + 'Id'])
        if (typeof entry[field] === 'string') archive[field] = entry[field]
    }
    archive.milestones = entry.history.map(({ year, text, textId, url }) => ({
      year,
      text,
      textId,
      url,
    }))
    archive.appointments = (entry.leaders || []).map(({ date, role, name, url }) => ({
      date,
      role,
      name,
      url,
    }))
    archive.sources = entry.sources.map(({ url, label }) => ({ url, label }))
    p.archive = archive
    if (entry.capital) p.cities.push(entry.capital)
  }
  for (const f of flows) {
    const pairs = new Set()
    if (
      !/^[a-z0-9-]+$/.test(f.id) ||
      f.year !== '2024' ||
      f.unit !== 'USD' ||
      ![f.terms, f.url].every((u) => new URL(u).protocol === 'https:')
    )
      throw Error('Invalid trade source')
    for (const [from, to, v] of f.edges) {
      if (
        !codes.has(from) ||
        !codes.has(to) ||
        from === to ||
        pairs.has(from + to) ||
        !Number.isSafeInteger(v) ||
        v <= 0 ||
        !(f.imports[to] >= v && f.exports[from] >= v)
      )
        throw Error('Invalid trade pair: ' + from + ' ' + to)
      pairs.add(from + to)
    }
  }
  for (const track of Object.values(eras)) {
    if (
      !/^[A-Z0-9.-]+$/.test(track.code) ||
      track.years.some((y, i) => !Number.isInteger(y) || (i && y <= track.years[i - 1])) ||
      Object.entries(track.rows).some(
        ([code, row]) =>
          !codes.has(code) ||
          row.length !== track.years.length ||
          row.some((v) => v !== null && (!Number.isFinite(v) || v < 0)),
      )
    )
      throw Error('Invalid historical track')
  }
  return [topology, oil.world, profiles, catalog, passages, sources, flows, eras]
}
