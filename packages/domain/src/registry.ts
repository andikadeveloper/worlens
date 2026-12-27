const groups = [
  'Geopolitics',
  'Energy',
  'Economy',
  'Resources',
  'Food',
  'People',
  'Environment',
  'Technology',
  'Health',
  'History',
] as const

interface Topic {
  id: string
  title: string
  group: (typeof groups)[number]
  unit: string
  definition: string
  source: string
  url: string
  years: readonly string[]
  rankable?: boolean
}

type Series = Record<string, number>
const labelFields = ['title', 'unit', 'definition', 'scope'] as const
type Labels = Record<(typeof labelFields)[number], string>

export interface NumericTopic extends Topic {
  kind?: 'conflict'
  idLabels?: Labels
  terms: string
  credit: string
  scope: string
  code?: string
  additive?: boolean
  rows: Record<string, Series>
  world: Series
}

export interface Indicator extends NumericTopic {
  kind?: never
  code: string
  additive: boolean
  idLabels: Labels
}

// The demo supplies the two non-numeric topics, including their own period labels.
export interface TextTopic extends Topic {
  kind: 'text'
  rows: Record<string, unknown>
  world: Record<string, never>
}

export type Catalog = Record<string, NumericTopic | TextTopic>

function record(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === null || prototype === Object.prototype
}

function invalid(id: string, reason: string): never {
  throw Error(`Invalid public topic: ${id} (${reason})`)
}

// Reserve API filenames, special-purpose map modes and inherited object keys.
const reserved = new Set(['index', 'trade', 'partners', 'crises', 'constructor'])

// Numeric metadata must fit both the evidence projection and the hosted worker contract.
function validText(value: unknown, max = 2048): value is string {
  return (
    typeof value === 'string' && value.length > 0 && value.length <= max && value.trim() === value
  )
}

function citation(value: unknown) {
  if (!validText(value, 1024) || !/^https:\/\/[^/\\\s]/.test(value) || /[\s\\]/.test(value))
    return false
  const url = URL.parse(value)
  return url !== null && !url.username && !url.password
}

function validateNumeric(
  id: string,
  topic: unknown,
  profiles: Record<string, unknown>,
): asserts topic is NumericTopic {
  if (
    !record(topic) ||
    !validText(id, 64) ||
    topic.id !== id ||
    reserved.has(id) ||
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)
  )
    invalid(id, 'id')
  for (const field of [...labelFields, 'credit', 'source']) {
    if (!validText(topic[field])) invalid(id, field)
  }
  for (const field of ['url', 'terms']) {
    if (!citation(topic[field])) invalid(id, field)
  }
  if (!groups.some((group) => group === topic.group)) invalid(id, 'group')
  if (topic.kind !== undefined && topic.kind !== 'conflict') invalid(id, 'kind')
  for (const field of ['code', 'note']) {
    if (topic[field] !== undefined && !validText(topic[field])) invalid(id, field)
  }
  for (const field of ['rankable', 'additive']) {
    if (topic[field] !== undefined && typeof topic[field] !== 'boolean') invalid(id, field)
  }
  const { years, rows, world } = topic
  if (
    !Array.isArray(years) ||
    !years.length ||
    years.length > 256 ||
    [...years].some(
      (y, i) => typeof y !== 'string' || !/^\d{4}$/.test(y) || (i > 0 && y <= years[i - 1]),
    )
  )
    invalid(id, 'years')
  const validSeries = (row: unknown) => {
    return (
      record(row) && Object.entries(row).every(([y, v]) => years.includes(y) && Number.isFinite(v))
    )
  }
  if (!validSeries(world)) invalid(id, 'world')
  if (!record(rows)) invalid(id, 'rows')
  for (const [name, row] of Object.entries(rows)) {
    if (!Object.hasOwn(profiles, name) || !validSeries(row)) invalid(id, 'row: ' + name)
  }
}

// Only this projection belongs in an ordinary public addition. Rich legacy
// packs (e.g. conflict events) have separate, source-specific fields.
const indicatorFields = new Set([
  'id',
  'group',
  ...labelFields,
  'idLabels',
  'years',
  'source',
  'code',
  'credit',
  'url',
  'terms',
  'world',
  'rows',
  'additive',
  'rankable',
])

function validateIndicator(topic: NumericTopic, translations: Map<string, string>) {
  const { id, idLabels, rows } = topic
  for (const key of Object.keys(topic)) {
    if (!indicatorFields.has(key)) invalid(id, key)
  }
  if (!validText(topic.code)) invalid(id, 'code')
  if (typeof topic.additive !== 'boolean') invalid(id, 'additive')
  if (!Object.keys(rows).length) invalid(id, 'no local observations')
  if (Object.values(rows).some((row) => !Object.keys(row).length)) invalid(id, 'empty row')
  if (!record(idLabels) || Object.keys(idLabels).length !== labelFields.length)
    invalid(id, 'idLabels')
  // The reader translates exact text. Never let registration order decide a label.
  for (const field of labelFields) {
    const en = topic[field],
      translated = idLabels[field]
    if (!validText(translated) || (translations.has(en) && translations.get(en) !== translated)) {
      invalid(id, 'idLabels.' + field)
    }
    translations.set(en, translated)
  }
}

export function createTopicRegistry({
  profiles,
  builtins = {},
  packs = [],
  indicators = [],
}: {
  profiles: Record<string, unknown>
  builtins?: Catalog
  packs?: readonly Record<string, unknown>[]
  indicators?: readonly Indicator[]
}): Catalog {
  const catalog: Catalog = {}
  const translations = new Map<string, string>()
  function register(id: string, topic: unknown, requireLabels = false) {
    if (Object.hasOwn(catalog, id)) invalid(id, 'duplicate')
    validateNumeric(id, topic, profiles)
    if (requireLabels || Object.hasOwn(topic, 'idLabels')) validateIndicator(topic, translations)
    catalog[id] = Object.keys(topic.rows).length === 1 ? { ...topic, rankable: false } : topic
  }
  for (const [id, topic] of Object.entries(builtins)) {
    if (topic.kind === 'text') catalog[id] = topic
    else register(id, topic)
  }
  for (const pack of packs) {
    for (const [id, topic] of Object.entries(pack)) register(id, topic)
  }
  for (const topic of indicators) register(topic.id, topic, true)
  return catalog
}
