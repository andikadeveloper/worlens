// Only the two public projections from feeds.fresh belong here, never provider payloads.
import { day } from '../../domain/src/updates.ts'

function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid feed')
}
function fields(value: unknown, keys: string): asserts value is Record<string, unknown> {
  const expected = keys.split(' ')
  check(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === expected.length &&
      expected.every((k) => Object.hasOwn(value, k)),
  )
}
function between(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && value >= min && value <= max
}
function instant(value: unknown) {
  check(typeof value === 'string' && value.length === 24)
  const time = Date.parse(value)
  check(new Date(time).toISOString() === value)
  return time
}
// Inside jsonb, PostgreSQL emits UTC offsets and trims trailing fractional zeroes.
function eventTime(value: unknown) {
  check(typeof value === 'string')
  const match = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,3}))?(Z|[+-]\d\d:\d\d)$/.exec(value)
  check(match)
  instant(`${match[1]}.${(match[2] ?? '').padEnd(3, '0')}Z`)
  const time = Date.parse(value)
  check(Number.isFinite(time))
  return time
}
function earthquakes(items: unknown[], source: number) {
  check(items.length <= 2000)
  let previous = source
  const ids = new Set<string>()
  return items.map((row) => {
    fields(
      row,
      'id magnitude magnitudeType occurredAt updatedAt latitude longitude depthKm review url',
    )
    const { id, magnitude, magnitudeType, latitude, longitude, depthKm, review, url } = row
    const occurred = eventTime(row.occurredAt),
      updated = eventTime(row.updatedAt)
    check(
      typeof id === 'string' &&
        /^[a-zA-Z0-9_-]{1,64}$/.test(id) &&
        !ids.has(id) &&
        url === `https://earthquake.usgs.gov/earthquakes/eventpage/${id}` &&
        typeof magnitudeType === 'string' &&
        /^[a-zA-Z0-9_-]{1,16}$/.test(magnitudeType) &&
        between(magnitude, 2.5, 10) &&
        between(latitude, -90, 90) &&
        between(longitude, -180, 180) &&
        between(depthKm, -20, 1000) &&
        (review === 'automatic' || review === 'reviewed') &&
        source - day <= occurred &&
        occurred <= previous &&
        occurred <= updated &&
        updated <= source,
    )
    ids.add(id)
    previous = occurred
    return {
      id,
      magnitude,
      magnitudeType,
      occurred,
      updated,
      latitude,
      longitude,
      depthKm,
      review,
      url,
    }
  })
}

function population(items: unknown[], source: number) {
  check(items.length > 0 && items.length <= 100)
  let previous = new Date(source).getUTCFullYear() + 1
  return items.map((row) => {
    fields(row, 'country indicator unit year value observationStatus')
    const { year, value, observationStatus } = row
    check(
      row.country === 'IDN' &&
        row.indicator === 'SP.POP.TOTL' &&
        row.unit === 'people' &&
        typeof year === 'number' &&
        Number.isInteger(year) &&
        year >= 1960 &&
        year < previous &&
        typeof value === 'number' &&
        Number.isSafeInteger(value) &&
        value >= 0 &&
        (observationStatus === null ||
          (typeof observationStatus === 'string' && /^[A-Z]{1,4}$/.test(observationStatus))),
    )
    previous = year
    return { year, value, observationStatus }
  })
}

export function readFeed(key: 'earthquakes' | 'population', data: unknown, now: number) {
  fields(data, 'version status expiresAt provenance items')
  const { provenance, items } = data
  fields(provenance, 'provider url attribution sourceAt fetchedAt sha256')
  const { provider, url, attribution, sha256 } = provenance
  const source = instant(provenance.sourceAt),
    fetched = instant(provenance.fetchedAt),
    expires = instant(data.expiresAt)
  check(
    data.version === 1 &&
      data.status === 'fresh' &&
      Array.isArray(items) &&
      typeof sha256 === 'string' &&
      /^[a-f0-9]{64}$/.test(sha256) &&
      source <= fetched &&
      fetched <= now &&
      now < expires,
  )
  if (key === 'population') {
    check(
      provider === 'world-bank' &&
        url ===
          'https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&per_page=100&source=2' &&
        attribution ===
          'The World Bank: World Development Indicators: UN DESA Population Division, World Population Prospects; national statistical offices; Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.' &&
        source % day === 0 &&
        expires === source + 120 * day,
    )
    return { key, source, fetched, expires, attribution, items: population(items, source) }
  }
  check(
    provider === 'usgs' &&
      url === 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson' &&
      attribution === 'U.S. Geological Survey' &&
      expires === source + 15 * 60_000,
  )
  return { key, source, fetched, expires, attribution, items: earthquakes(items, source) }
}
export type Feed = ReturnType<typeof readFeed>
