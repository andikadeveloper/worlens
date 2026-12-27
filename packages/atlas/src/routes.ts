// URL state is a public contract shared by history, saved views and portable codes.
export interface TopicView {
  topic: string
  period: string
  mode: 'output' | 'share'
  country?: string
  peer?: string
  profile?: boolean
  expanded?: boolean
  filter: 'positive' | 'all' | 'zero' | 'missing'
  passage?: string
  direction?: 'buyers' | 'suppliers'
  time?: string
}

export function topicRoute(view: TopicView): string {
  const u = new URLSearchParams({ topic: view.topic, year: view.period, measure: view.mode })
  if (view.country) u.set('country', view.country)
  if (view.peer) u.set('vs', view.peer)
  if (view.profile) u.set('profile', '1')
  if (view.expanded) u.set('all', '1')
  if (view.filter !== 'positive') u.set('list', view.filter)
  if (view.passage) u.set('route', view.passage)
  if (view.direction) u.set('direction', view.direction)
  if (view.time) u.set('time', view.time)
  return '#' + u
}

interface Topic {
  years: readonly string[]
  additive?: boolean
  world?: Readonly<Partial<Record<string, number>>>
  rankable?: boolean
  kind?: string
}
interface RouteContext<T extends Topic, P> {
  catalog: Readonly<Record<string, T>>
  byID: ReadonlyMap<string, P>
  sample: boolean
  modelInputs: Readonly<Record<string, readonly string[]>>
  timeEligible(topic: T): boolean
  data(place: P, topic: T): unknown
  linkedPassages(place: P | undefined): readonly { id: string }[]
}
const common = new Set([
  'topic',
  'year',
  'country',
  'vs',
  'profile',
  'measure',
  'list',
  'all',
  'direction',
  'route',
  'time',
])

export function parseRoute<T extends Topic, P>(code: string, context: RouteContext<T, P>) {
  const { catalog, byID, sample, modelInputs, timeEligible, data, linkedPassages } = context
  const u = new URLSearchParams(code.slice(1))
  const k = u.get('topic') ?? 'oil'
  if (!Object.hasOwn(catalog, k)) return null
  const t = catalog[k]
  const x = byID.get(u.get('country') ?? '')
  const z = byID.get(u.get('vs') ?? '')
  const y = u.get('year') ?? t.years.at(-1)
  if (!y || !t.years.includes(y)) return null
  const lab = u.get('lab')
  const fields =
    lab !== null && sample && Object.hasOwn(modelInputs, lab) ? modelInputs[lab] : undefined
  if (lab !== null && (!fields || fields.some((id) => !/^-?[0-9]{1,5}$/.test(u.get(id) ?? ''))))
    return null
  for (const key of u.keys()) {
    if (u.getAll(key).length !== 1) return null
    if (!common.has(key) && !(fields && (key === 'lab' || fields.includes(key)))) return null
  }
  if (
    (u.has('time') &&
      (!timeEligible(t) || !t.years.includes(u.get('time') ?? '') || u.has('profile'))) ||
    (u.has('country') && !x) ||
    (u.has('vs') &&
      (!x || !z || x === z || t.rankable === false || t.kind || !data(z, t) || !data(x, t))) ||
    (u.has('profile') && (!x || u.get('profile') !== '1')) ||
    (u.has('all') && u.get('all') !== '1') ||
    (u.has('measure') && !['output', 'share'].includes(u.get('measure') ?? '')) ||
    (u.get('measure') === 'share' && !(t.additive && (t.world?.[y] ?? 0) > 0)) ||
    (u.has('list') && !['all', 'missing', 'zero'].includes(u.get('list') ?? '')) ||
    (u.get('list') === 'zero' && ['text', 'conflict'].includes(t.kind ?? '')) ||
    (u.has('route') &&
      (k !== 'routes' || !linkedPassages(x).some((r) => r.id === u.get('route')))) ||
    (u.has('direction') &&
      (!['buyers', 'suppliers'].includes(u.get('direction') ?? '') || k !== 'partners'))
  )
    return null
  return { u, t, x, z, y }
}
