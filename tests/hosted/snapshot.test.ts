import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const files = new URL('../../out/public-extra/api/v1/', import.meta.url)
const load = (id: string) => JSON.parse(readFileSync(new URL(id + '.json', files), 'utf8'))

test('index all public numeric readings, including zero and supplied world ranges', async () => {
  const { snapshot } = await import('../../apps/worker/src/snapshot.ts')
  const data = snapshot()
  assert.equal(data.countries.length, 239)
  assert.equal(data.topics.length, load('index').topics.length)
  const readings = new Map(
    data.observations.map((o) => [`${o.topic}/${o.country}/${o.year}`, o.value]),
  )
  assert.equal(readings.size, data.observations.length)
  assert.equal(readings.get('oil/AFG/2020'), 0)
  for (const entry of load('index').topics) {
    const t = load(entry.id)
    if (t.kind === 'text') continue
    for (const [country, series] of Object.entries<Record<string, number>>({
      ...t.rows,
      WLD: t.world,
    })) {
      for (const [year, value] of Object.entries(series)) {
        const key = `${entry.id}/${country}/${year}`
        assert.equal(readings.get(key), value, key)
        readings.delete(key)
      }
    }
  }
  assert.equal(readings.size, 0)
  const deaths = load('battle-deaths')
  assert.equal(
    data.observations.find((o) => o.topic === deaths.id && o.country === 'WLD' && o.year === '2025')
      ?.low,
    deaths.worldLow['2025'],
  )
})
test('reject incomplete, mismatched and unsafe series before publication', async () => {
  const { snapshot } = await import('../../apps/worker/src/snapshot.ts')
  for (const damage of [
    (t: ReturnType<typeof load>) => {
      delete t.rows.AFG['2020']
    },
    (t: ReturnType<typeof load>) => {
      t.id = 'population'
    },
    (t: ReturnType<typeof load>) => {
      t.url = 'javascript:void(0)'
    },
    (t: ReturnType<typeof load>) => {
      t.rows.IDN['1900'] = t.rows.IDN['2025']
    },
    (t: ReturnType<typeof load>) => {
      t.rows.WLD = t.world
    },
    (t: ReturnType<typeof load>) => {
      t.world['2025'] = Infinity
    },
  ]) {
    const oil = load('oil')
    damage(oil)
    assert.throws(() => snapshot((id) => (id === 'oil' ? oil : load(id))))
  }
  const index = load('index')
  index.topics.pop()
  assert.throws(() => snapshot((id) => (id === 'index' ? index : load(id))))
})
