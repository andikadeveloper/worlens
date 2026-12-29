// Only run inside the isolated networkless test container.
import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { writeFile, unlink } from 'node:fs/promises'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { setTimeout as wait } from 'node:timers/promises'

import { feedJobs } from '../../apps/worker/src/feeds.ts'

assert.equal(process.cwd(), '/app')
const server = spawn(process.execPath, ['apps/server/src/main.ts'], {
  env: {
    PGHOST: '/nonexistent',
    PGDATABASE: 'worlens',
    PGPASSWORD: randomBytes(32).toString('hex'),
    WL_ENABLE_UPDATES: '1',
    WL_ENABLE_GDELT: '1',
    WL_INDICATOR_COUNTRIES: 'IDN',
  },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const exit = once(server, 'exit')
const lines = createInterface({ input: server.stdout })
const read = (name) =>
  fetch('http://127.0.0.1:8080/api/live/v1/updates/' + name, { signal: AbortSignal.timeout(3000) })
try {
  const clock = new AbortController()
  const ready = await Promise.race([
    once(lines, 'line'),
    exit,
    wait(10000, null, { signal: clock.signal, ref: false }),
  ])
  clock.abort()
  assert.equal(JSON.parse(ready[0]).event, 'listening')
  const newsUrl = 'http://127.0.0.1:8080/api/live/v1/news'
  assert.equal((await fetch(newsUrl)).status, 503)
  const [news] = feedJobs({ WL_ENABLE_GDELT: '1' })
  const original = globalThis.fetch
  const date = new Date().toUTCString()
  try {
    globalThis.fetch = async () =>
      new Response(
        `<rss><channel><lastBuildDate>${date}</lastBuildDate><item><link>https://example.org/report</link><title>Hormuz &amp; trade</title><pubDate>${date}</pubDate></item></channel></rss>`,
        { headers: { 'Content-Type': 'application/rss+xml' } },
      )
    assert.equal(await news.run(), 'published')
  } finally {
    globalThis.fetch = original
  }
  const response = await fetch(newsUrl)
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.equal((await response.json()).items[0].title, 'Hormuz & trade')
  assert.ok((await (await fetch('http://127.0.0.1:8080/')).text()).includes('<body data-news>'))
  const time = (hours) => new Date(Date.now() + hours * 3600000).toISOString()
  const base = {
    source: 'Example',
    country: 'IDN',
    credit: 'Example byline',
    terms: 'https://example.org/license',
    url: 'https://example.org/story',
    expiresAt: time(3),
  }
  const story = {
    ...base,
    publishedAt: time(-3),
    headline: 'Example bulletin',
    priority: 2,
    event: 'test',
    kind: 'report',
  }
  const pack = (channel, items) =>
    JSON.stringify({ version: 1, channel, checkedAt: time(-1), items })
  const file = '/data/updates/brief.json'
  await writeFile(file, pack('brief', [story]))
  const res = await read('brief')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('cache-control'), /no-store/)
  assert.deepEqual((await res.json()).items, [story])
  await writeFile(file, pack('brief', [{ ...story, privateNotes: 'private' }]))
  assert.equal((await read('brief')).status, 503)
  await unlink(file)
  assert.equal((await read('brief')).status, 404)
  const jpeg = Buffer.from([255, 216, 255, 224, 1, 2, 255, 217])
  const sha256 = createHash('sha256').update(jpeg).digest('hex')
  const roles = ['IDN', 'JPN'].map((country) => ({
    ...base,
    country,
    person: 'one',
    name: 'Example Person',
    role: 'Example Office',
    verified: true,
    verifiedAt: time(-3),
  }))
  const portraits = roles.map(({ country, person, verifiedAt }) => ({
    ...base,
    country,
    person,
    verifiedAt,
    approved: true,
    caption: 'Example portrait',
    sha256,
  }))
  await writeFile(`/data/updates/${sha256}.jpg`, jpeg)
  await writeFile('/data/updates/leadership.json', pack('leadership', roles))
  await writeFile('/data/updates/media.json', pack('media', portraits))
  const { items } = await (await read('media')).json()
  assert.deepEqual(
    items.map((row) => row.country),
    ['IDN', 'JPN'],
  )
  const [idn, jpn] = items.map((row) => 'media/' + row.grant)
  assert.equal((await read('media/' + sha256)).status, 404)
  assert.equal((await read(idn)).status, 200)
  await writeFile('/data/updates/leadership.json', pack('leadership', roles.slice(1)))
  assert.equal((await read(idn)).status, 404)
  assert.deepEqual(await (await read(jpn)).json(), {
    jpeg: jpeg.toString('base64'),
    expiresAt: base.expiresAt,
  })
  const release = new Date(time(-24)).setUTCHours(0, 0, 0, 0)
  const gdp = {
    ...base,
    sourceAt: new Date(release).toISOString(),
    expiresAt: new Date(release + 120 * 86_400_000).toISOString(),
    year: 2020,
    value: 0,
    indicator: 'NY.GDP.MKTP.KD.ZG',
    status: null,
  }
  await writeFile(
    '/var/lib/worlens-indicators/indicators.json',
    pack('indicators', [gdp, { ...gdp, country: 'PHL' }]),
  )
  assert.equal((await read('indicators')).status, 503)
  const life = { ...gdp, indicator: 'SP.DYN.LE00.IN', value: 72.4 }
  const rows = [gdp, life]
  await writeFile(
    '/var/lib/worlens-indicators/indicators.json',
    pack('indicators', [...rows, ...rows.map((row) => ({ ...row, country: 'PHL' }))]),
  )
  const selected = await read('indicators')
  assert.equal(selected.status, 200)
  assert.deepEqual((await selected.json()).items, rows)
  console.log('Verified networkless optional updates, withdrawal and indicator scope')
} finally {
  server.kill('SIGTERM')
  await exit
  lines.close()
}
