import type { ExploreTopic } from './explore-types.ts'
import type { Place } from './reader-types.ts'
import { topicRoute } from './routes.ts'

type WatchSeries = Pick<
  Exclude<ExploreTopic, { kind: 'text' }>,
  'id' | 'title' | 'kind' | 'rankable' | 'rows' | 'world' | 'unit' | 'definition' | 'source' | 'url'
>

export interface SavedView {
  // Text views can supply a watched place, never a numeric reading.
  t: WatchSeries | { kind: 'text'; id: string; title: string }
  u: URLSearchParams
  y: string
  x?: Place
  z?: Place
}

// Some USGS cells are estimated even in the earlier column. Keep a
// series-level caveat where the two observations need not have the same flag.
function qualification(t: WatchSeries, year: string): [string, string] | undefined {
  if (t.source === 'USGS' && t.id.endsWith('-reserves'))
    return ['Reporting cycle · estimates', 'Siklus pelaporan · estimasi']
  if (t.definition.startsWith('Estimated ') || (t.source === 'USGS' && year === '2025'))
    return ['Estimates', 'Estimasi']
  if (t.source === 'USGS') return ['Series includes estimates', 'Seri mencakup estimasi']
  if (t.id === 'oil') return ['Annual average', 'Rata-rata tahunan']
}

// Read both observations from one series and period, even when the second
// place was saved on a different topic or in a different year.
export function watchComparison(views: readonly SavedView[], places: readonly Place[]) {
  const saved = views.flatMap(({ x, z }) => [x, z]).filter((p) => p !== undefined)
  // Keep primary anchors first. Only try the other endpoints for a watched pair.
  const anchors = views.map((view) => ({ view, secondary: false }))
  for (const view of views) {
    if (view.z) anchors.push({ view, secondary: true })
  }
  let fallback
  for (const { view, secondary } of anchors) {
    const { t, u, y } = view
    const country = secondary ? view.z : view.x
    if (t.kind || t.rankable === false || u.has('profile')) continue
    const share = u.get('measure') === 'share'
    const barrels = !share && t.id === 'oil'
    const value = (p: Place) => {
      const raw = t.rows[p.n]?.[y] ?? NaN
      if (!Number.isFinite(raw)) return NaN
      if (share) return (100 * raw) / (t.world?.[y] ?? NaN)
      return barrels ? raw * 1000 : raw
    }
    const has = (p: Place) => Number.isFinite(value(p))
    const x =
      country ?? saved.find(has) ?? places.filter(has).sort((p, q) => value(q) - value(p))[0]
    if (!x || !has(x)) continue
    const a = value(x)
    const excluded = new Set([x.id])
    for (const prior of views) {
      if (prior.t.id !== t.id || prior.y !== y || !prior.x || !prior.z) continue
      if (prior.x.id === x.id) excluded.add(prior.z.id)
      if (prior.z.id === x.id) excluded.add(prior.x.id)
    }
    const available = (p: Place) => !excluded.has(p.id) && has(p)
    const watched = saved.find(available)
    if (!watched && (secondary || fallback)) continue
    const gap = (p: Place) => Math.abs(a - value(p))
    const peer = watched ?? places.filter(available).sort((p, q) => gap(p) - gap(q))[0]
    if (!peer) continue
    const b = value(peer)
    const precision = barrels ? 0 : 3
    const match = {
      t,
      y,
      x,
      peer,
      a,
      b,
      bothSaved: !!watched,
      unit: share ? '% of world' : barrels ? 'barrels/day' : t.unit,
      note: qualification(t, y),
      // Resolve the gap instead of displaying a tie next to a named leader.
      digits:
        a === b
          ? precision
          : Math.min(20, Math.max(precision, -Math.floor(Math.log10(Math.abs(a - b))))),
      higher: a === b ? null : a > b ? x : peer,
      route: topicRoute({
        topic: t.id,
        period: y,
        mode: share ? 'share' : 'output',
        country: x.id,
        peer: peer.id,
        filter: 'positive',
      }),
    }
    if (watched) return match
    fallback = match
  }
  return fallback
}
