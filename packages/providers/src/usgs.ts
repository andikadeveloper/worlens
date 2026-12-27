import { check, measurement, plainText, rows, validate } from './validation.ts'
import { getJson } from './http.ts'
import { z } from 'zod'
import { type Provider, snapshot } from './snapshot.ts'

const source = {
  provider: 'usgs',
  attribution: 'U.S. Geological Survey',
  url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
} as const

function coordinate(min: number, max: number) {
  return measurement
    .refine((m) => m.compare(min) >= 0 && m.compare(max) <= 0)
    .transform((m) => m.value)
}

const feature = z.object({
  type: z.literal('Feature'),
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  properties: z.object({
    type: plainText,
    place: plainText.nullable(),
    // Feed selection may round to tenths; project only actual M >= 2.5.
    mag: measurement.refine((m) => m.compare(2.45) >= 0 && m.compare(10) <= 0),
    magType: z.string().regex(/^[a-zA-Z0-9_-]{1,16}$/),
    time: z.int().positive(),
    updated: z.int().positive(),
    status: z.enum(['automatic', 'reviewed']),
  }),
  geometry: z.object({
    type: z.literal('Point'),
    coordinates: z.tuple([coordinate(-180, 180), coordinate(-90, 90), coordinate(-20, 1000)]),
  }),
})
const feed = z.object({
  type: z.literal('FeatureCollection'),
  metadata: z.object({ generated: z.int().positive(), status: z.literal(200), count: z.int() }),
  features: rows(feature, 2000),
})

function project({ id, properties: p, geometry }: z.infer<typeof feature>) {
  const [longitude, latitude, depthKm] = geometry.coordinates
  return {
    id,
    magnitude: p.mag.value,
    magnitudeType: p.magType,
    place: p.place,
    occurredAt: new Date(p.time).toISOString(),
    updatedAt: new Date(p.updated).toISOString(),
    latitude,
    longitude,
    depthKm,
    review: p.status,
    url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`,
  }
}
export type Earthquake = ReturnType<typeof project>
export const fetchEarthquakes: Provider<Earthquake> = async () => {
  const { metadata, features } = validate(feed, await getJson(source.url))
  check(
    metadata.generated <= Date.now() &&
      metadata.count === features.length &&
      new Set(features.map((f) => f.id)).size === features.length,
  )
  for (const { properties: p } of features) {
    check(
      p.time >= metadata.generated - 86_400_000 &&
        p.time <= p.updated &&
        p.updated <= metadata.generated,
    )
  }
  const records = features
    .filter((f) => f.properties.type === 'earthquake' && f.properties.mag.compare(2.5) >= 0)
    .sort((a, b) => b.properties.time - a.properties.time || (a.id < b.id ? -1 : 1))
    .map(project)
  return snapshot(source, metadata.generated, 15 * 60_000, records)
}
