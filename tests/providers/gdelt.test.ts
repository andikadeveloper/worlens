import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchNews } from '../../packages/providers/src/gdelt.ts'
import { headline } from '../../packages/domain/src/news.ts'

const date = '29 Dec 2026 12:00:00 +0000'
const now = Date.parse(date) + 240000
const item = (url: string, title = 'Cuba &amp; trade', time = date) =>
  `<item><link>${url}</link><title>${title}</title><pubDate>${time}</pubDate></item>`
const feed = (rows: string) =>
  `<rss><channel><lastBuildDate>${date}</lastBuildDate>${rows}</channel></rss>`
const rss = (text: string) =>
  new Response(text, {
    headers: { 'content-type': 'application/rss+xml; charset=UTF-8', etag: '"edition"' },
  })

test('GDELT uses one fixed public feed and validates, filters and deduplicates dated publisher links', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const url = 'https://www.example.org/report'
  t.mock.method(globalThis, 'fetch', async (input: string, options: RequestInit) => {
    assert.equal(input, 'https://data.gdeltproject.org/gdeltv3/gal/feed.rss')
    assert.equal(options.redirect, 'error')
    assert.equal(options.credentials, 'omit')
    return rss(
      feed(
        [
          item(url),
          item(url + '#again'),
          item('https://example.org/' + '界'.repeat(300)),
          item('javascript:alert(1)'),
          item('https://example.org/future', 'Cuba', '29 Dec 2028 12:00:00 +0000'),
          item(url + '/sports', 'Cubature'),
          item(url + '/old', 'Earthquake', '29 Dec 2026 08:59:59 +0000'),
          item('https://example.org/oil?a=1&amp;b=2', '<![CDATA[Strait of Hormuz <b>report</b>]]>'),
        ].join(''),
      ),
    )
  })
  const result = await fetchNews()
  const seenAt = '2026-12-29T12:00:00.000Z'
  assert.equal(result?.fetchedAt, seenAt)
  assert.equal(result?.etag, '"edition"')
  assert.deepEqual(result?.items, [
    { url, title: 'Cuba & trade', source: 'example.org', seenAt },
    {
      url: 'https://example.org/oil?a=1&b=2',
      title: 'Strait of Hormuz <b>report</b>',
      source: 'example.org',
      seenAt,
    },
  ])
})

test('stored links accept the publisher www host and reject lookalike domains', () => {
  const row = { title: 'Example story', source: 'example.org', seenAt: new Date(now).toISOString() }
  for (const domain of ['www.example.org', 'example.org.bad.org', 'www.other.org']) {
    const url = 'https://' + domain + '/'
    assert.equal(
      headline({ ...row, url }, now)?.url,
      domain === 'www.example.org' ? url : undefined,
    )
  }
})
test('GDELT rejects malformed, oversized, untrusted and empty inputs without retries', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const body = feed(item('https://example.org/'))
  const responses = [
    rss('<!DOCTYPE rss>' + body),
    rss(body.slice(0, -1)),
    rss(feed('')),
    rss(feed(item('http://localhost/'))),
    new Response(body),
    rss(' '.repeat(8 * 1024 * 1024 + 1)),
  ]
  const request = t.mock.method(globalThis, 'fetch', async () => responses.shift())
  for (const code of [
    'invalid-data',
    'invalid-data',
    'invalid-data',
    'invalid-data',
    'invalid-data',
    'too-large',
  ])
    await assert.rejects(fetchNews(), { code })
  assert.equal(request.mock.callCount(), 6)
})
test('GDELT handles conditional requests and honors both forms of Retry-After', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const responses = [
    new Response(null, { status: 304 }),
    ...['120', new Date(now + 120000).toUTCString()].map(
      (value) => new Response(null, { status: 429, headers: { 'retry-after': value } }),
    ),
  ]
  const request = t.mock.method(globalThis, 'fetch', async (_: string, options: RequestInit) => {
    assert.equal(new Headers(options.headers).get('if-none-match'), '"known"')
    return responses.shift()
  })
  assert.equal(await fetchNews('"known"'), undefined)
  for (let i = 0; i < 2; i++)
    await assert.rejects(fetchNews('"known"'), { code: 'http', status: 429, retryAfterMs: 120000 })
  assert.equal(request.mock.callCount(), 3)
})

test('GDELT accepts the edition date after the items and caps results newest first', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now })
  const rows = Array.from({ length: 80 }, (_, i) =>
    item(
      'https://example.org/' + i,
      'Gempa',
      new Date(Date.parse(date) - (79 - i) * 60000).toUTCString(),
    ),
  )
  t.mock.method(globalThis, 'fetch', async () =>
    rss(
      '<rss><channel>' +
        rows.join('') +
        '<lastBuildDate>' +
        date +
        '</lastBuildDate></channel></rss>',
    ),
  )
  const data = await fetchNews()
  assert.equal(data?.items.length, 75)
  assert.equal(data?.items[0].url, 'https://example.org/79')
  assert.equal(data?.items.at(-1)?.url, 'https://example.org/5')
})
