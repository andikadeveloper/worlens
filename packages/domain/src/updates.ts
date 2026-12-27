// Executed on both sides of the hosted reader boundary. No HTML, paths or opaque
// provider objects are part of a public edition. Times are UTC instants, not labels.
export type Citation = {
  country: string
  source: string
  url: string
  terms: string
  credit: string
  expiresAt: string
}
export type Story = Citation & {
  headline: string
  publishedAt: string
  kind: 'report' | 'analysis' | 'alert'
  event: string
  priority: number
}
export type Edition<K extends string, T> = { version: 1; channel: K; checkedAt: string; items: T[] }
export type Leader = Citation & {
  verifiedAt: string
  verified: true
  role: string
  name: string
  person: string
}
export type Media = Citation & {
  verifiedAt: string
  approved: true
  caption: string
  sha256: string
  person: string | null
}
const levels = ['very-low', 'low', 'medium', 'high', 'very-high'] as const
export type Assessment = Citation & {
  assessedAt: string
  crisis: string
  severity: (typeof levels)[number] | null
}
export type Rate = Citation & { instrument: string; history: [string, number][] }
export const maxIndicatorCountries = 8
const indicatorLifetimeDays = 120
export const indicatorSeries = ['NY.GDP.MKTP.KD.ZG', 'SP.DYN.LE00.IN'] as const
export type Indicator = Citation & {
  sourceAt: string
  year: number
  value: number
  status: string | null
  indicator: (typeof indicatorSeries)[number]
}
export const channels = [
  'brief',
  'leadership',
  'media',
  'conditions',
  'rates',
  'indicators',
] as const
export type GrantedMedia = Media & { grant: string }
export type UpdateResponse = Update<GrantedMedia>
export type Update<M extends Media = Media> =
  | Edition<'brief', Story>
  | Edition<'leadership', Leader>
  | Edition<'media', M>
  | Edition<'conditions', Assessment>
  | Edition<'rates', Rate>
  | Edition<'indicators', Indicator>
export const day = 86400000
function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid update')
}
function record(value: unknown): asserts value is Record<string, unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value))
}
function exact(value: Record<string, unknown>, keys: string) {
  const fields = keys.split(' ')
  check(Object.keys(value).length === fields.length && fields.every((k) => Object.hasOwn(value, k)))
}
function text(v: unknown, limit = 300): asserts v is string {
  check(
    typeof v === 'string' &&
      v.length <= limit &&
      v.trim() &&
      !/[<>\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(v),
  )
}
function link(v: unknown) {
  text(v, 1024)
  check(/^https:\/\/[^/]/.test(v) && !/[\s\\]/.test(v) && URL.canParse(v))
  const u = new URL(v)
  check(!u.username && !u.password && u.protocol === 'https:')
  return u
}
function instant(v: unknown): number {
  check(typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v))
  const ms = Date.parse(v)
  check(Number.isFinite(ms) && new Date(ms).toISOString() === v)
  return ms
}
const common = 'country source url credit terms expiresAt '
function current(
  v: Record<string, unknown>,
  start: unknown,
  days: number,
  checked: number,
  now: number,
) {
  const first = instant(start),
    end = instant(v.expiresAt)
  check(first <= checked && first < end && end - first <= days * day)
  return now < end
}
type UpdateArgs = [channel: string, input: unknown, places: ReadonlySet<string>, now?: number]
export function readUpdate(...args: UpdateArgs): Update {
  return validateUpdate(false, ...args)
}
export function readUpdateResponse(...args: UpdateArgs): UpdateResponse {
  return validateUpdate(true, ...args) as UpdateResponse
}
function validateUpdate(
  response: boolean,
  channel: string,
  input: unknown,
  places: ReadonlySet<string>,
  now = Date.now(),
): Update {
  record(input)
  exact(input, 'version channel checkedAt items')
  const checked = instant(input.checkedAt)
  check(
    channels.some((key) => key === channel) &&
      input.version === 1 &&
      input.channel === channel &&
      checked <= now &&
      Array.isArray(input.items) &&
      input.items.length <= 1024,
  )
  let indicatorRelease: number | undefined
  const items = input.items.filter((item: unknown) => {
    record(item)
    text(item.country, 3)
    check(places.has(item.country))
    text(item.source)
    text(item.credit, 512)
    link(item.terms)
    const source = link(item.url)
    switch (channel) {
      case 'brief': {
        exact(item, common + 'headline publishedAt kind event priority')
        text(item.headline, 512)
        text(item.event, 80)
        check(
          ['report', 'analysis', 'alert'].some((k) => k === item.kind) &&
            [0, 1, 2, 3].some((n) => n === item.priority),
        )
        // This publisher is request-only, never an input to a retained bulletin.
        check(!/(^|\.)theconversation\.com\.?$/i.test(source.hostname))
        return current(item, item.publishedAt, 7, checked, now)
      }
      case 'leadership':
        exact(item, common + 'verifiedAt verified role name person')
        text(item.name)
        text(item.role)
        text(item.person, 80)
        check(typeof item.verified === 'boolean')
        return current(item, item.verifiedAt, 31, checked, now) && item.verified
      case 'media':
        exact(
          item,
          common + 'verifiedAt approved caption sha256 person' + (response ? ' grant' : ''),
        )
        if (response) check(typeof item.grant === 'string' && /^[a-f0-9]{64}$/.test(item.grant))
        text(item.caption)
        if (item.person !== null) text(item.person, 80)
        check(
          typeof item.approved === 'boolean' &&
            typeof item.sha256 === 'string' &&
            /^[a-f0-9]{64}$/.test(item.sha256),
        )
        return current(item, item.verifiedAt, 90, checked, now) && item.approved
      case 'conditions':
        exact(item, common + 'assessedAt crisis severity')
        text(item.crisis)
        check(item.severity === null || levels.some((s) => s === item.severity))
        return current(item, item.assessedAt, 90, checked, now)
      case 'rates': {
        exact(item, common + 'instrument history')
        text(item.instrument)
        check(Array.isArray(item.history) && item.history.length > 0 && item.history.length <= 366)
        let last = -Infinity
        for (const row of item.history) {
          check(
            Array.isArray(row) &&
              row.length === 2 &&
              typeof row[0] === 'string' &&
              Number.isSafeInteger(row[1]) &&
              Math.abs(row[1]) <= 10000000,
          )
          const date = instant(row[0] + 'T00:00:00.000Z')
          check(date > last && date <= checked)
          last = date
        }
        return current(item, new Date(last).toISOString(), 31, checked, now)
      }
      case 'indicators': {
        exact(item, common + 'indicator year value sourceAt status')
        const release = instant(item.sourceAt)
        indicatorRelease ??= release
        check(release === indicatorRelease)
        const year = new Date(release).getUTCFullYear()
        check(
          typeof item.year === 'number' &&
            Number.isInteger(item.year) &&
            item.year >= 1960 &&
            item.year <= year,
        )
        check(
          item.status === null ||
            (typeof item.status === 'string' && /^[A-Z]{1,4}$/.test(item.status)),
        )
        check(typeof item.value === 'number' && Number.isFinite(item.value))
        check(
          item.indicator === 'NY.GDP.MKTP.KD.ZG' ||
            (item.indicator === 'SP.DYN.LE00.IN' && item.value >= 0 && item.value <= 150),
        )
        return current(item, item.sourceAt, indicatorLifetimeDays, checked, now)
      }
      default:
        throw Error('Invalid update')
    }
  })
  // Every key of every retained item was checked above, including the discriminant.
  return { version: 1, channel, checkedAt: String(input.checkedAt), items } as Update
}
// Only files must be complete. Check them at publication time so expired rows
// still constrain the next worker refresh. Readers apply current expiry separately.
export function readIndicatorPublication(
  input: unknown,
  places: ReadonlySet<string>,
  now = Date.now(),
) {
  record(input)
  const checked = instant(input.checkedAt)
  check(checked <= now && Array.isArray(input.items))
  const count = input.items.length
  check(count > 0 && count <= maxIndicatorCountries * indicatorSeries.length)
  const data = readUpdate('indicators', input, places, checked)
  check(data.channel === 'indicators' && data.items.length === count)
  for (const row of data.items) {
    const release = Date.parse(row.sourceAt)
    check(
      release % day === 0 && Date.parse(row.expiresAt) === release + indicatorLifetimeDays * day,
    )
  }
  const countries = new Set(data.items.map((row) => row.country))
  const pairs = new Set(data.items.map((row) => `${row.country}:${row.indicator}`))
  check(pairs.size === count && count === countries.size * indicatorSeries.length)
  return data
}

// Rates are integer ten-thousandths of one percentage point. A gap does not
// identify a move date, even if an earlier observation differs.
export function lastMove({ history }: Rate) {
  for (let i = history.length - 1; i > 0; i--) {
    const [date, level] = history[i],
      [before, prior] = history[i - 1]
    if (Date.parse(date) - Date.parse(before) !== day) return null
    if (level !== prior) return { date, basisPoints: (level - prior) / 100 }
  }
  return null
}
export function brief(items: readonly Story[]) {
  const chosen: Story[] = []
  const seen = new Set<string>()
  for (const row of items.toSorted(
    (a, b) => b.priority - a.priority || b.publishedAt.localeCompare(a.publishedAt),
  )) {
    const destination = new URL(row.url)
    destination.hash = ''
    const keys = [
      row.country,
      'event:' + row.event,
      destination.href,
      'title:' + row.headline.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu, ' '),
    ]
    if (keys.some((k) => seen.has(k))) continue
    keys.forEach((k) => seen.add(k))
    chosen.push(row)
    if (chosen.length === 3) break
  }
  return chosen
}
