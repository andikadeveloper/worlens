import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
const entry = '../apps/web/src/lib/pack.ts'
test('loads the built-in USGS selection and validates local packs', async () => {
  assert.ok(existsSync('apps/web/src/lib/pack.ts'), 'missing pack validator')
  const { parsePack, readPack } = await import(entry)
  const raw = readFileSync('apps/web/src/lib/demo.json', 'utf8')
  const pack = readPack(raw)
  assert.equal(pack.events.length, 18)
  assert.equal(pack.events[0].date, '2024-12-17')
  assert.equal(pack.events.filter((e: { code: string }) => e.code === 'IDN').length, 3)
  const ev = pack.events[0]
  assert.equal(ev.id, 'us7000nzf3')
  assert.equal(ev.magnitude, 7.3)
  const single = { ...pack, events: [ev] }
  assert.deepEqual(parsePack(single), single)
  for (const changes of [
    { url: 'javascript:alert(1)' },
    { url: 'http://example.org' },
    { url: 'https://foo@example.org/' },
    { code: 'XYZ' },
    { date: '2023-02-29' },
    { magnitude: Infinity },
    { title: '' },
    { title: 'A'.repeat(151) },
    { bogus: true },
  ])
    assert.throws(() => parsePack({ ...pack, events: [{ ...ev, ...changes }] }))
  for (const events of [[], [ev, ev], Array(501).fill(ev)])
    assert.throws(() => parsePack({ ...pack, events }))
  assert.throws(() => readPack(' '.repeat(1050000) + raw))
  assert.throws(() => readPack('{'))
  assert.throws(() => parsePack({ ...pack, version: 2 }))
})

test('accepts 500 unique events and rejects 501 before reading any event', async () => {
  const { parsePack, readPack } = await import(entry)
  const pack = readPack(readFileSync('apps/web/src/lib/demo.json', 'utf8'))
  const events = Array.from({ length: 501 }, (_, i) => ({ ...pack.events[0], id: `event-${i}` }))
  assert.equal(parsePack({ ...pack, events: events.slice(0, 500) }).events.length, 500)
  assert.throws(() => parsePack({ ...pack, events }), /Invalid pack/)

  let reads = 0
  events.forEach((event, index) => {
    Object.defineProperty(events, index, {
      get() {
        reads++
        return event
      },
    })
  })
  // Zod can skip array elements on its own. Preflight must also skip the rest of the schema.
  let nameRead = false
  const oversized = {
    ...pack,
    events,
    get name() {
      nameRead = true
      return pack.name
    },
  }
  assert.throws(() => parsePack(oversized), /Invalid pack/)
  assert.equal(reads, 0)
  assert.equal(nameRead, false, 'oversized packs should fail before schema validation')
})
