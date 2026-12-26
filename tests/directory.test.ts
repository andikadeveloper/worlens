import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
test('indexable country and topic pages agree with the static API', async () => {
  const entry = '../scripts/publish-index.mjs'
  assert.ok(existsSync('scripts/publish-index.mjs'), 'missing static index builder')
  const { directory } = await import(entry)
  const files = directory()
  const api = JSON.parse(files.get('api/v1/index.json'))
  assert.equal(api.places.length, 239)
  assert.equal(api.topics.length, 52)
  assert.equal(api.trade, 'trade.json')
  const flows = JSON.parse(files.get('api/v1/trade.json'))
  assert.equal(flows.products.length, 18)
  assert.equal(flows.products[0].imports.CHN, 14164072782)
  assert.match(files.get('country/IDN/index.html'), /1945/)
  assert.equal(JSON.parse(files.get('api/v1/gini.json')).rankable, false)
  assert.ok(api.topics.some((t: { id: string }) => t.id === 'oil'))
  for (const { id } of api.places) {
    const text = files.get(`country/${id}/index.html`)
    assert.ok(text.includes(`country=${id}`))
    assert.match(text, /canonical/)
    assert.ok(
      text.includes(
        `property="og:url" content="https://andikadeveloper.github.io/worlens/country/${id}/"`,
      ),
    )
    assert.ok(text.includes(`?lang=id#country=${id}`))
    assert.ok(files.get('sitemap.xml').includes(`/country/${id}/`))
  }
  for (const { id } of api.topics) {
    assert.ok(files.get(`topic/${id}/index.html`).includes(`topic=${id}`))
    assert.ok(files.get(`topic/${id}/index.html`).includes('property="og:description"'))
    const t = JSON.parse(files.get(`api/v1/${id}.json`))
    assert.equal(t.id, id)
    assert.ok(t.source)
    assert.ok(files.get('sitemap.xml').includes(`/topic/${id}/`))
  }
  const oil = JSON.parse(files.get('api/v1/oil.json'))
  assert.equal(Math.round(oil.rows.IDN['2025'] * 1000), 581668)
  assert.ok(!('AND' in oil.rows))
  assert.equal(oil.rows.ATA['2025'], 0)
  assert.match(files.get('country/IDN/index.html'), /Indonesia/)
  assert.match(files.get('api/v1/index.html'), /JSON/)
})
