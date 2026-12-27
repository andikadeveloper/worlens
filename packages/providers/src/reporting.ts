import { z } from 'zod'
import { getJson } from './http.ts'
import { type Provider, snapshot } from './snapshot.ts'
import { check, plainText, ProviderError, rows, validate } from './validation.ts'

const source = {
  provider: 'gov-uk',
  attribution:
    'GOV.UK. Contains public sector information licensed under the Open Government Licence v3.0.',
  url: 'https://www.gov.uk/api/search.json?filter_content_store_document_type=news_story&fields=title,link,public_timestamp,content_store_document_type&order=-public_timestamp&count=10',
} as const
const intent = z.strictObject({ requested: z.literal(true) })
const result = z.object({
  start: z.literal(0),
  total: z.int().positive(),
  results: rows(
    z.object({
      content_store_document_type: z.literal('news_story'),
      title: plainText,
      public_timestamp: z.iso.datetime({ offset: true }).transform(Date.parse).pipe(z.number()),
      link: z
        .string()
        .max(512)
        .regex(/^\/government\/news\/[a-z0-9][a-z0-9-]*$/),
    }),
    10,
  ),
})

export interface Report {
  headline: string
  publisher: 'GOV.UK'
  url: string
  publicAt: string
}

export const requestReporting = (async (input) => {
  if (!intent.safeParse(input).success) throw new ProviderError('invalid-request')
  const { results, total } = validate(result, await getJson(source.url, false))
  check(
    results.length === Math.min(total, 10) &&
      new Set(results.map((r) => r.link)).size === results.length,
  )
  // ISO strings can start with a signed year after offset conversion. Sorting instants
  // makes snapshot's single retrieval-time check cover every story.
  results.sort((a, b) => b.public_timestamp - a.public_timestamp || (a.link < b.link ? -1 : 1))
  const latest = results[0]!.public_timestamp
  const records: Report[] = results.map((item) => ({
    headline: item.title,
    publisher: 'GOV.UK',
    url: `https://www.gov.uk${item.link}`,
    publicAt: new Date(item.public_timestamp).toISOString(),
  }))
  return { ...snapshot(source, latest, 7 * 86_400_000, records), cacheControl: 'no-store' as const }
}) satisfies Provider<Report, { requested: true }>
