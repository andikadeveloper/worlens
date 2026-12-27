import { readFileSync, statSync } from 'node:fs'
import { geoCentroid } from 'd3-geo'
import { feature } from 'topojson-client'
import { z } from 'zod'
import { placeId, topic, year, type Snapshot } from '@worlens/contracts'

const files = new URL('../../../out/public-extra/api/v1/', import.meta.url)
function read(id: string): unknown {
  const file = new URL(id + '.json', files)
  if (statSync(file).size > 512 * 1024) throw Error('Oversize series')
  return JSON.parse(readFileSync(file, 'utf8'))
}

const summary = topic
  .pick({ id: true, title: true, unit: true, source: true, years: true })
  .extend({
    coverage: z
      .array(z.object({ year, places: z.int().min(0).max(239) }))
      .max(256)
      .optional(),
  })
const index = z.object({
  version: z.literal(1),
  places: z.array(z.object({ id: placeId, name: z.string().min(1).max(128) })).length(239),
  topics: z.array(summary).min(52).max(256),
})
const values = z.record(year, z.number())
const numeric = z.object({
  rows: z.record(placeId, values),
  world: values,
  worldLow: values.optional(),
  worldHigh: values.optional(),
})

// Match demo()'s Natural Earth outline centroids, not capitals or event locations.
function countries(places: { id: string; name: string }[]) {
  const topology = JSON.parse(
    readFileSync(new URL(import.meta.resolve('@cublya/world-atlas/countries-50m.json')), 'utf8'),
  )
  const centers = new Map<string, { name: string; lon: number; lat: number }>()
  for (const geometry of topology.objects.countries.geometries) {
    const { name, isoA3, adm0A3 } = geometry.properties
    const [lon, lat] = geoCentroid(feature(topology, geometry))
    centers.set(isoA3 || adm0A3, { name, lon, lat })
  }
  return places.map((place) => {
    const center = centers.get(place.id)
    if (
      !center ||
      center.name !== place.name ||
      !(Math.abs(center.lat) <= 90 && Math.abs(center.lon) <= 180)
    )
      throw Error('Unmatched geography')
    return { id: place.id, ...center }
  })
}

export function snapshot(load: (id: string) => unknown = read): Snapshot {
  const directory = index.parse(load('index'))
  const data: Snapshot = { countries: countries(directory.places), topics: [], observations: [] }
  const places = new Set(data.countries.map((c) => c.id))
  if (
    places.size !== directory.places.length ||
    new Set(directory.topics.map((t) => t.id)).size !== directory.topics.length
  )
    throw Error('Duplicate identity')
  for (const entry of directory.topics) {
    const raw = load(entry.id)
    const meta = topic.parse(raw)
    if (
      meta.id !== entry.id ||
      meta.title !== entry.title ||
      meta.unit !== entry.unit ||
      meta.source !== entry.source ||
      meta.years.join() !== entry.years.join() ||
      meta.years.some((y, i) => i > 0 && y <= meta.years[i - 1]) ||
      (meta.kind === 'text') !== !entry.coverage
    )
      throw Error('Index mismatch')
    data.topics.push(meta)
    if (meta.kind === 'text') continue
    const { rows, world, worldLow, worldHigh } = numeric.parse(raw)
    if (
      Object.keys(rows).some((id) => !places.has(id)) ||
      entry.coverage?.length !== meta.years.length ||
      entry.coverage.some(
        ({ year, places }, i) =>
          year !== meta.years[i] ||
          Object.values(rows).filter((r) => Object.hasOwn(r, year)).length !== places,
      )
    )
      throw Error('Coverage mismatch')
    if (
      [worldLow, worldHigh].some(
        (series) => series && Object.keys(series).some((y) => !Object.hasOwn(world, y)),
      )
    )
      throw Error('Unmatched range')
    for (const [country, series] of Object.entries({ ...rows, WLD: world })) {
      for (const [year, value] of Object.entries(series)) {
        const range = country === 'WLD' ? { low: worldLow?.[year], high: worldHigh?.[year] } : {}
        if (
          !meta.years.includes(year) ||
          data.observations.length >= 250000 ||
          ((range.low !== undefined || range.high !== undefined) &&
            !(
              range.low !== undefined &&
              range.low <= value &&
              range.high !== undefined &&
              range.high >= value
            ))
        )
          throw Error('Invalid observation')
        data.observations.push({ topic: meta.id, country, year, value, ...range })
      }
    }
  }
  return data
}
