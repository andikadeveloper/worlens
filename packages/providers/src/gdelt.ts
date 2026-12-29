import { headline, type Bulletin, type Headline } from '../../domain/src/news.ts'
import { getJson } from './http.ts'
import { check } from './validation.ts'

const params = new URLSearchParams({
  query:
    '(conflict OR earthquake OR sanctions OR invasion OR ceasefire OR airstrike OR hurricane OR blockade OR "military attack" OR "Strait of Hormuz" OR Cuba) sourcelang:english',
  mode: 'artlist',
  format: 'json',
  maxrecords: '75',
  sort: 'datedesc',
  timespan: '3h',
})
export async function fetchNews(clock = Date.now): Promise<Bulletin> {
  const result = await getJson(
    'https://api.gdeltproject.org/api/v2/doc/doc?' + params,
    false,
    30000,
  )
  check(
    result &&
      typeof result === 'object' &&
      'articles' in result &&
      Array.isArray(result.articles) &&
      result.articles.length <= 75,
  )
  const now = clock()
  const items = new Map<string, Headline>()
  for (const article of result.articles) {
    if (!article || typeof article.seendate !== 'string' || typeof article.domain !== 'string')
      continue
    const seenAt = article.seendate.replace(
      /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/,
      '$1-$2-$3T$4:$5:$6.000Z',
    )
    const row = headline(
      { url: article.url, title: article.title, source: article.domain.toLowerCase(), seenAt },
      now,
    )
    if (row && !items.has(row.url)) items.set(row.url, row)
  }
  check(!result.articles.length || items.size > 0)
  return {
    fetchedAt: new Date(now).toISOString(),
    items: [...items.values()].sort((a, b) => b.seenAt.localeCompare(a.seenAt)),
  }
}
