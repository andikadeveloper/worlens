import { SaxesParser } from 'saxes'
import { headline, type Bulletin, type Headline } from '../../domain/src/news.ts'
import { boundedText } from './http.ts'
import { check, ProviderError } from './validation.ts'

const url = 'https://data.gdeltproject.org/gdeltv3/gal/feed.rss'
const topics =
  /\b(conflicts?|earthquakes?|sanctions?|invasion|cease[ -]?fire|air[ -]?strikes?|hurricanes?|blockade|military attack|hormuz|cuba|cuban|konflik|gempa|sanksi|invasi|gencatan senjata|serangan (udara|militer)|badai|blokade|kuba)\b/i

function parse(text: string): Bulletin {
  const xml = new SaxesParser()
  const path: string[] = []
  let build = NaN
  let row = { title: '', link: '', pubDate: '' }
  let field = ''
  const rows: (typeof row)[] = []
  xml.on('doctype', () => {
    throw new ProviderError('invalid-data')
  })
  xml.on('opentag', ({ name }) => {
    check(path.length < 12 && name.length <= 128)
    path.push(name)
    field = ''
    if (path.join('/') === 'rss/channel/item') row = { title: '', link: '', pubDate: '' }
  })
  const append = (part: string) => {
    if (field.length < 4096) field += part
  }
  xml.on('text', append)
  xml.on('cdata', append)
  xml.on('closetag', ({ name }) => {
    const key = path.join('/')
    path.pop()
    if (key === 'rss/channel/lastBuildDate') {
      check(!Number.isFinite(build))
      build = Date.parse(field)
      check(build <= Date.now() + 60000 && build > Date.now() - 86400000)
    }
    if (
      path.join('/') === 'rss/channel/item' &&
      (name === 'title' || name === 'link' || name === 'pubDate')
    )
      row[name] = field.trim()
    if (key === 'rss/channel/item' && row.title && row.link && row.pubDate) rows.push(row)
  })
  try {
    xml.write(text).close()
  } catch {
    throw new ProviderError('invalid-data')
  }
  // RSS channel metadata can follow the items it describes.
  const items = new Map<string, Headline>()
  let valid = 0
  for (const row of rows) {
    const time = Date.parse(row.pubDate)
    if (!Number.isFinite(time) || !URL.canParse(row.link)) continue
    const source = new URL(row.link).hostname.replace(/^www\./, '')
    const report = headline(
      { url: row.link, title: row.title, source, seenAt: new Date(time).toISOString() },
      build,
    )
    if (!report) continue
    valid++
    if (topics.test(report.title) && !items.has(report.url)) items.set(report.url, report)
  }
  check(valid > 0)
  // Keep the existing wire format. A cached RSS response must never renew an edition.
  return {
    fetchedAt: new Date(build).toISOString(),
    items: [...items.values()].sort((a, b) => b.seenAt.localeCompare(a.seenAt)).slice(0, 75),
  }
}

function retryAfter(value: string | null) {
  if (!value) return
  const delay = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now()
  if (delay > 0) return Math.min(delay, 2147483647)
}

export async function fetchNews(
  etag?: string,
): Promise<(Bulletin & { etag?: string }) | undefined> {
  const signal = AbortSignal.timeout(30000)
  try {
    const response = await fetch(url, {
      redirect: 'error',
      cache: 'no-store',
      credentials: 'omit',
      signal,
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
        ...(etag ? { 'If-None-Match': etag } : {}),
      },
    })
    if (response.status === 304 && etag) return
    if (response.status !== 200) {
      void response.body?.cancel().catch(() => {})
      throw new ProviderError(
        'http',
        response.status,
        retryAfter(response.headers.get('retry-after')),
      )
    }
    const text = await boundedText(response, signal, 8 * 1024 * 1024, [
      'application/rss+xml',
      'application/xml',
      'text/xml',
    ])
    const tag = response.headers.get('etag')
    return { ...parse(text), etag: tag && /^(?:W\/)?"[!#-~]{1,128}"$/.test(tag) ? tag : undefined }
  } catch (error) {
    if (signal.aborted) throw new ProviderError('timeout')
    if (error instanceof ProviderError) throw error
    throw new ProviderError('network')
  }
}
