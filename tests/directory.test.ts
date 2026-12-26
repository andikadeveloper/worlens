import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import resources from '../atlas/resources.json' with { type: 'json' }

test('the displayed iframe preserves quotes and markup as title text when copied', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const { title } = resources.nickel
  t.after(() => {
    resources.nickel.title = title
  })
  resources.nickel.title = 'Nickel "ore" & <metal>'
  const page = directory().get('topic/nickel/index.html')
  const code = page.match(/<code>(.*?)<\/code>/)?.[1]
  assert.match(
    code,
    /title=&quot;Worlens: Nickel &amp;quot;ore&amp;quot; &amp;amp; &amp;lt;metal&amp;gt;&quot;/,
  )
})

test('embeds without positive readings list only the visible zero and missing categories', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const topic: { rows: Record<string, Record<string, number>> } = resources.nickel
  const { rows } = topic
  t.after(() => {
    topic.rows = rows
  })
  const year = resources.nickel.years.at(-1)!
  function legend() {
    const map = directory().get('embed/nickel/index.html')
    return Array.from(map.matchAll(/<\/i>(.*?)<\/span>/g), (match: RegExpMatchArray) => match[1])
  }
  topic.rows = { Indonesia: { [year]: 0 } }
  assert.deepEqual(legend(), ['No data', '0'])
  topic.rows = {}
  assert.deepEqual(legend(), ['No data'])
  const { demo } = await import('../atlas/demo.mjs')
  topic.rows = Object.fromEntries(Object.keys(demo()[2]).map((name) => [name, { [year]: 0 }]))
  assert.deepEqual(legend(), ['0'])
})

test('a single positive nickel reading has one legend entry matching its map shade', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const topic: { rows: Record<string, Record<string, number>> } = resources.nickel
  const { rows } = topic
  t.after(() => {
    topic.rows = rows
  })
  const year = resources.nickel.years.at(-1)!
  topic.rows = { Indonesia: { [year]: 1 } }
  const map: string = directory().get('embed/nickel/index.html')
  const missing = map.match(/<title>Andorra · No data<\/title><path fill="([^"]+)"/)?.[1]
  const positive = map.match(/<title>Indonesia · 1 tonnes[^<]*<\/title><path fill="([^"]+)"/)?.[1]
  assert.notEqual(positive, missing)
  const swatches = map.matchAll(/<i style="background:([^"]+)"><\/i>(.*?)<\/span>/g)
  const legend = Array.from(swatches, ([, color, label]) => [label, color])
  assert.deepEqual(legend, [
    ['No data', missing],
    ['≥ 1', positive],
  ])
})

test('indexable country and topic pages agree with the static API', async () => {
  const entry = '../scripts/publish-index.mjs'
  assert.ok(existsSync('scripts/publish-index.mjs'), 'missing static index builder')
  const { directory } = await import(entry)
  const files = directory()
  const api = JSON.parse(files.get('api/v1/index.json'))
  assert.equal(api.places.length, 239)
  assert.equal(api.topics.length, 52)
  assert.equal(api.trade, 'trade.json')
  assert.equal(api.version, 1)
  for (const id of ['population', 'gdp', 'oil', 'nickel', 'coal', 'renewables']) {
    const topic = api.topics.find((t: { id: string }) => t.id === id)
    assert.equal(topic.embed, `../../embed/${id}/`)
    const map = files.get(`embed/${id}/index.html`)
    assert.match(map, /Content-Security-Policy/)
    assert.doesNotMatch(map, /<script|<iframe|<form|<object|NaN|undefined/)
    assert.equal((map.match(/<path /g) || []).length, 239)
    assert.match(map, /<title>Indonesia · /)
    assert.match(map, new RegExp(`#topic=${id}&amp;year=2025`))
    assert.match(files.get(`topic/${id}/index.html`), /&lt;iframe/)
  }
  assert.match(files.get('embed/nickel/index.html'), /Indonesia · 2,600,000 tonnes/)
  assert.match(files.get('embed/oil/index.html'), /Antarctica · 0 thousand barrels per day/)
  assert.match(files.get('embed/oil/index.html'), /Andorra · No data/)
  assert.match(files.get('embed/nickel/index.html'), /estimate/i)
  assert.ok(files.get('embed/oil/index.html').includes('Positive, below 9<'))
  assert.ok(files.get('embed/nickel/index.html').includes('2,600,000 tonnes (estimate)'))
  for (const p of api.places) {
    assert.equal(p.path, `places/${p.id}.json`)
    const data = JSON.parse(files.get('api/v1/' + p.path))
    assert.equal(data.id, p.id)
    assert.equal(data.version, 1)
    assert.ok(
      data.milestones.length &&
        data.milestones.every((m: { url: string }) => m.url.startsWith('https://')),
    )
    assert.match(files.get(`country/${p.id}/index.html`), /name="twitter:card"/)
    for (const [id, reading] of Object.entries(data.readings) as [
      string,
      { year: string; value: number; series: string },
    ][]) {
      assert.equal(reading.series, `../${id}.json`)
      assert.ok(Number.isFinite(reading.value))
    }
  }
  const place = (code: string) => JSON.parse(files.get(`api/v1/places/${code}.json`))
  assert.equal(place('IDN').readings.nickel.value, 2600000)
  assert.equal(place('IDN').readings.nickel.year, '2025')
  assert.equal(place('ATA').readings.oil.value, 0)
  assert.ok(!('oil' in place('AND').readings))
  assert.equal(
    api.topics.find((t: { id: string }) => t.id === 'nickel').coverage.at(-1).year,
    '2025',
  )
  assert.match(files.get('topic/nickel/index.html'), /itemtype="https:\/\/schema.org\/Dataset"/)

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
test('one reviewed HTTPS base controls reader, sitemap, embeds and live target', async () => {
  const entry = '../scripts/check-pages.mjs'
  const { base } = await import(entry)
  assert.equal(base, 'https://andikadeveloper.github.io/worlens/')
  const { readFileSync } = await import('node:fs')
  for (const name of ['publish-index', 'package-pages']) {
    const code = readFileSync(`scripts/${name}.mjs`, 'utf8')
    assert.ok(!code.includes(base))
    assert.ok(code.includes('${base}'))
  }
})
