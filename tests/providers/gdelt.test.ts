import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchNews } from '../../packages/providers/src/gdelt.ts'
test('GDELT uses a fixed query and presents only valid deduplicated dated source links', async (t) => {
  const article = {
    url: 'https://example.org/report',
    title: 'Example bulletin',
    domain: 'example.org',
    seendate: '20261229T120000Z',
    language: 'English',
  }
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(new URL(url).origin, 'https://api.gdeltproject.org')
    return Response.json({
      articles: [
        article,
        article,
        { ...article, url: 'https://example.org/' + '界'.repeat(300) },
        { ...article, url: 'javascript:alert(1)' },
        { ...article, url: 'https://example.com/other' },
        { ...article, url: 'https://example.org/future', seendate: '20281229T130000Z' },
      ],
    })
  })
  const result = await fetchNews(() => Date.parse('2026-12-29T12:04:00Z'))
  assert.deepEqual(result.items, [
    {
      url: article.url,
      title: article.title,
      source: article.domain,
      seenAt: '2026-12-29T12:00:00.000Z',
    },
  ])
})

test('GDELT accepts the publisher www host and rejects lookalike domains', async (t) => {
  const row = { title: 'Example story', domain: 'example.org', seendate: '20261229T120000Z' }
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      articles: ['www.example.org', 'example.org.bad.org', 'www.other.org'].map((domain) => ({
        ...row,
        url: 'https://' + domain + '/',
      })),
    }),
  )
  const edition = await fetchNews(() => Date.parse('2026-12-29T12:04:00Z'))
  assert.deepEqual(
    edition.items.map((item) => item.url),
    ['https://www.example.org/'],
  )
})
