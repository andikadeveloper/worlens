import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

for (const name of ['classroom', 'stories', 'eras']) {
  test(`the reader mounts the typed ${name} factory without a JavaScript twin`, () => {
    const src = 'packages/atlas/src/'
    assert.ok(existsSync(`${src}${name}.ts`), `missing typed ${name} factory`)
    assert.equal(existsSync(`${src}${name}.js`), false)
    assert.ok(readFileSync(src + 'index.ts', 'utf8').includes(`from './${name}.ts'`))
  })
}

test('snapshot ranks use original values, tie alphabetically and keep zero distinct from gaps', async () => {
  assert.ok(existsSync('packages/atlas/src/eras.ts'), 'missing typed eras factory')
  const { rankSnapshot } = await import('../packages/atlas/src/eras.ts')
  const places = ['D', 'C', 'B', 'A', 'E', 'F'].map((id) => ({ id }))
  const rows = { A: [1], B: [1], C: [1.00001], D: [0], E: [null] }
  const ranked = rankSnapshot(places, rows, 0, (a, b) => a.id.localeCompare(b.id))
  assert.deepEqual(
    ranked.map(({ place, value, rank }) => [place.id, value, rank]),
    [
      ['C', 1.00001, 1],
      ['A', 1, 2],
      ['B', 1, 2],
      ['D', 0, 4],
    ],
  )
  assert.equal(ranked[3].place, places[0])
  assert.deepEqual(
    rankSnapshot(places, rows, 1, () => 0),
    [],
  )
})
