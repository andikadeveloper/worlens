import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import oil from '../atlas/crude.json' with { type: 'json' }
test('only EIA-credited crude series are included, separate from the published total', () => {
  assert.deepEqual(oil.years, ['2020', '2021', '2022', '2023', '2024', '2025'])
  assert.equal(oil.world.length, 6)
  assert.ok(!Object.hasOwn(oil.values, 'PNG') && !Object.hasOwn(oil.values, 'UZB'))
  assert.equal(Object.keys(oil.values).length, 208)
  for (const row of Object.values(oil.values)) {
    assert.equal(row.length, 6)
    assert.ok(row.every((v) => Number.isFinite(v) && v >= 0))
  }
  for (const [i, total] of oil.world.entries())
    assert.ok(total > Object.values(oil.values).reduce((sum, r) => sum + r[i], 0))
})
test('static demo ships a complete reader without a private data dependency', async () => {
  const path = '../scripts/build-atlas.mjs'
  const { buildAtlas } = await import(path)
  const html = buildAtlas()
  assert.match(html, /Community Edition · Historical data/)
  assert.doesNotMatch(html, /ATLASDATA|APPCODE|LOGOMARK|LIBRARIES/)
  assert.equal(html, buildAtlas())
  assert.ok(readFileSync('atlas/crude.json').length > 0)
})
