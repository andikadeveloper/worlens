import { constants } from 'node:fs'
import { lstat, open } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { project } from '../../../scripts/build-evidence.mjs'

type Bundle = ReturnType<typeof project>
type Result = { status: number; body: unknown }
type Route =
  | 'countries'
  | 'profile'
  | 'history'
  | 'indicators'
  | 'evidence'
  | 'topic'
  | 'track'
  | 'routes'
  | 'conflicts'
  | 'trade'
  | 'topics'
  | 'sources'
type Request = { route: Route; country?: string; topic?: string; year?: string; product?: string }

// undefined delegates to the existing server; null is a recognized route with bad filters.
export function parseEvidence(raw: string): Request | null | undefined {
  if (raw.length > 2048) return null
  const [path, query, ...extra] = raw.split('?')
  const match = /^\/api\/(?:live\/)?v1\/(.*)$/.exec(path)
  if (!match) return
  const key = match[1]
  const detail =
    /^countries\/([A-Z]{3}|[a-z0-9-]{1,80})(?:\/(history|indicators|routes|conflicts|trade))?$/.exec(
      key,
    )
  let topic = /^(?:topics|tracks)\/([a-z][a-z0-9-]{0,63})$/.exec(key)?.[1]
  let route: Route
  if (topic) route = key.startsWith('tracks/') ? 'track' : 'topic'
  else if (detail) route = (detail[2] ?? 'profile') as Route
  else if (path === '/api/v1/countries') route = 'countries'
  else if (path === '/api/v1/topics' || path === '/api/v1/sources')
    route = key === 'topics' ? 'topics' : 'sources'
  else if (
    key === 'profile' ||
    key === 'history' ||
    key === 'evidence' ||
    key === 'routes' ||
    key === 'conflicts' ||
    key === 'trade'
  )
    route = key
  else return
  if (
    extra.length ||
    (query !== undefined && !/^[a-z]+=[A-Za-z0-9-]+(?:&[a-z]+=[A-Za-z0-9-]+)*$/.test(query))
  )
    return null
  const params = new URLSearchParams(query)
  if (params.size !== new Set(params.keys()).size) return null
  if ((route === 'topics' || route === 'sources') && params.has('id')) {
    topic = params.get('id') ?? ''
    if (!/^[a-z][a-z0-9-]{0,63}$/.test(topic)) return null
    params.delete('id')
  }
  if ((route === 'profile' || route === 'indicators') && params.get('attribution') === 'full')
    params.delete('attribution')
  let country = detail?.[1]
  if (
    !country &&
    (route === 'profile' ||
      route === 'history' ||
      ((route === 'routes' || route === 'conflicts' || route === 'trade') && params.has('country')))
  ) {
    country = params.get('country') ?? ''
    if (!/^(?:[A-Z]{3}|[a-z0-9-]{1,80})$/.test(country)) return null
    params.delete('country')
  }
  const year = params.get('year') ?? undefined
  if ((route === 'conflicts' || route === 'trade') && year && /^\d{4}$/.test(year))
    params.delete('year')
  const product = params.get('product') ?? undefined
  if (route === 'trade' && product && /^[a-z][a-z0-9-]{0,63}$/.test(product))
    params.delete('product')
  return params.size ? null : { route, country, topic, year, product }
}

function catalog(data: Bundle) {
  const codes = new Map(data.places.map((p) => [p.name, p.code]))
  const numeric = {
    topics: data.topics.length,
    local: 0,
    world: 0,
    zeros: 0,
    tracks: 0,
    trackReadings: 0,
  }
  const topics = data.topics.map(({ rows, world, worldLow, worldHigh, events, ...meta }) => {
    const coded = byCode(rows)
    for (const series of Object.values(rows)) {
      for (const value of Object.values(series)) {
        numeric.local++
        if (value === 0) numeric.zeros++
      }
    }
    numeric.world += Object.keys(world).length
    for (const year of new Set([...Object.keys(worldLow ?? {}), ...Object.keys(worldHigh ?? {})])) {
      if (
        !worldLow ||
        !worldHigh ||
        !(worldLow[year] <= world[year] && world[year] <= worldHigh[year])
      )
        throw Error('Invalid world range')
    }
    const track = Object.hasOwn(data.tracks, meta.id) ? data.tracks[meta.id] : undefined
    return { meta, detail: { ...meta, rows: coded, world, worldLow, worldHigh, track, events } }
  })
  for (const track of Object.values(data.tracks)) {
    numeric.tracks++
    for (const row of Object.values(track.rows))
      numeric.trackReadings += row.filter(Number.isFinite).length
  }
  function byCode<T>(rows: Record<string, T>) {
    return Object.fromEntries(
      Object.entries(rows).map(([name, value]) => {
        const code = codes.get(name)
        if (!code) throw Error('Unknown linked place')
        return [code, value]
      }),
    )
  }
  const { rows: coasts, ...routes } = data.routes
  const { rows: notes, ...earthquakes } = data.earthquakes
  return { topics, numeric, routes, earthquakes, coasts: byCode(coasts), notes: byCode(notes) }
}

function reader(data: Bundle) {
  const { topics, numeric, routes, earthquakes, coasts, notes } = catalog(data)
  const conflicts = topics.find((t) => t.meta.id === 'state-conflicts')
  const deaths = topics.find((t) => t.meta.id === 'battle-deaths')?.detail
  const events = conflicts?.detail.events
  if (!conflicts || !events || !deaths) throw Error('Missing conflict context')
  const summaries = [...topics.map((t) => t.meta), routes, earthquakes]
  const parties = new Set(
    Object.values(events)
      .flat()
      .flatMap((e) => e.names),
  )
  const items = data.places.map(({ code: id, name }) => ({
    id,
    name,
    slug: name
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
  }))
  const places = new Map<string, Bundle['places'][number]>()
  for (const [i, { id, slug }] of items.entries()) {
    if (!slug || places.has(id) || places.has(slug)) throw Error('Invalid place identity')
    places.set(id, data.places[i])
    places.set(slug, data.places[i])
  }
  const ok = (body: object) => ({ status: 200, body: { version: 1, historical: true, ...body } })
  const missing = { status: 404, body: { error: 'not_found' } }
  return (raw: string): Result | undefined => {
    const request = parseEvidence(raw)
    if (request === undefined) return
    if (!request) return { status: 400, body: { error: 'invalid_query' } }
    const { route, country, year } = request
    const place = country ? places.get(country) : undefined
    if (country && !place) return missing
    if (route === 'evidence')
      return ok({
        numeric,
        topics: summaries,
        tracks: Object.keys(data.tracks),
        products: data.products.map(({ id, title, year }) => ({ id, title, year })),
      })
    if (route === 'topics' || route === 'sources')
      return ok({ items: summaries.filter((t) => !request.topic || request.topic === t.id) })
    if (route === 'trade') {
      const selected = data.products.filter(
        (p) => (!request.product || request.product === p.id) && (!year || year === p.year),
      )
      if (!selected.length) return missing
      // Only filter edges. All-partner denominators must include unmapped partners.
      const products = place
        ? selected
            .filter((p) => p.imports[place.code] || p.exports[place.code])
            .map((p) => ({
              ...p,
              edges: p.edges.filter(([a, b]) => a === place.code || b === place.code),
            }))
        : selected
      return ok({ country: place?.code, year: selected[0].year, products })
    }
    if (route === 'track') {
      const id = request.topic
      return id && Object.hasOwn(data.tracks, id)
        ? ok({ id, track: data.tracks[id], sourceGuide: 'docs/eras.md' })
        : missing
    }
    if (route === 'routes' || request.topic === 'routes') {
      const row = place && coasts[place.code]
      const rows = place ? (row ? { [place.code]: row } : {}) : coasts
      const passages = place
        ? data.passages.filter((p) => row?.routes.includes(p.id))
        : data.passages
      return ok({ ...routes, country: place?.code, rows, passages })
    }
    if (route === 'conflicts') {
      if (year && !Object.hasOwn(events, year)) return missing
      const selected = Object.fromEntries(
        Object.entries(events).flatMap(([period, list]) => {
          if (year && year !== period) return []
          const linked = place ? list.filter((e) => e.names.includes(place.name)) : list
          return linked.length ? [[period, linked]] : []
        }),
      )
      return ok({
        ...conflicts.meta,
        country: place?.code,
        year,
        events: selected,
        deaths: place ? undefined : deaths,
      })
    }
    if (route === 'topic') {
      if (request.topic === 'earthquakes') return ok({ ...earthquakes, rows: notes })
      const topic = topics.find((t) => t.meta.id === request.topic)
      return topic ? ok(topic.detail) : missing
    }
    if (route === 'countries') return ok({ items })
    if (!place) return missing
    const { code: id, name, profile, archive } = place
    if (route === 'indicators')
      return ok({
        id,
        name,
        items: topics.flatMap(({ meta, detail }) =>
          detail.rows[id] ? [{ ...meta, values: detail.rows[id] }] : [],
        ),
      })
    if (route === 'history')
      return ok({ id, name, milestones: archive.milestones, sources: archive.sources })
    const available = {
      appointments: archive.appointments.length > 0,
      trade: data.products.some((p) => p.imports[id] || p.exports[id]),
      routes: Object.hasOwn(coasts, id),
      earthquakes: Object.hasOwn(notes, id),
      conflicts: parties.has(name),
      indicators: topics.some((t) => Object.hasOwn(t.detail.rows, id)),
    }
    return ok({
      id,
      name,
      profile,
      archive,
      available,
      appointmentNote: 'Reported start date · not a current officeholder list',
    })
  }
}

// Load once from the read-only application tree. No request determines a filename.
export async function loadEvidence() {
  // lstat follows a directory symlink when the path ends in a slash.
  const out = fileURLToPath(new URL('../../../out', import.meta.url))
  const dir = join(out, 'evidence')
  if (!(await lstat(out)).isDirectory() || !(await lstat(dir)).isDirectory())
    throw Error('Invalid evidence directory')
  const file = await open(
    join(dir, 'v1.json'),
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  )
  let data: Bundle
  try {
    const info = await file.stat()
    if (!info.isFile() || info.size > 4 * 1024 * 1024) throw Error('Invalid evidence file')
    data = JSON.parse(await file.readFile('utf8'))
    if (data.version !== 1 || data.historical !== true || data.places.length !== 239)
      throw Error('Invalid edition')
  } finally {
    await file.close()
  }
  return Object.assign(reader(data), { places: new Set(data.places.map((place) => place.code)) })
}
