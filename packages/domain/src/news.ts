export type Headline = { url: string; title: string; source: string; seenAt: string }
export type Bulletin = { fetchedAt: string; items: Headline[] }

function timestamp(value: unknown) {
  if (
    typeof value === 'string' &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  )
    return Date.parse(value)
  return NaN
}
export function headline(value: unknown, now: number): Headline | undefined {
  if (!value || typeof value !== 'object') return
  const { url, title, source, seenAt } = value as Record<string, unknown>
  if (
    typeof url !== 'string' ||
    url.length > 2048 ||
    typeof title !== 'string' ||
    !title.trim() ||
    title.length > 350 ||
    typeof source !== 'string' ||
    !/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(source) ||
    /\.(?:local|localhost|internal)$/.test(source) ||
    typeof seenAt !== 'string' ||
    !(timestamp(seenAt) <= now) ||
    timestamp(seenAt) < now - 3 * 3600000 ||
    /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(title + url)
  )
    return
  let link: URL
  try {
    link = new URL(url)
  } catch {
    return
  }
  if (
    link.protocol !== 'https:' ||
    link.username ||
    link.password ||
    link.port ||
    (link.hostname !== source && link.hostname !== 'www.' + source)
  )
    return
  link.hash = ''
  if (link.href.length > 2048) return
  return { url: link.href, title: title.trim(), source, seenAt }
}

export function readBulletin(value: unknown, now = Date.now()): Bulletin {
  if (!value || typeof value !== 'object') throw Error('Missing news edition')
  const { fetchedAt, items } = value as Record<string, unknown>
  if (
    typeof fetchedAt !== 'string' ||
    !(timestamp(fetchedAt) <= now + 60000) ||
    !Array.isArray(items) ||
    items.length > 75
  )
    throw Error('Invalid news edition')
  return {
    fetchedAt,
    items: items.map((item) => {
      const row = headline(item, timestamp(fetchedAt))
      if (!row) throw Error('Invalid news item')
      return row
    }),
  }
}
