import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { names, codes } from '../apps/web/src/lib/places'
const directory = '../apps/web/src/features/globe/'
test('all atlas places have finite anchors, and the finder accepts codes and names', async () => {
  assert.ok(existsSync('apps/web/src/features/globe/labels.ts'), 'missing globe anchors')
  const { features } = await import(directory + 'geometry')
  const { anchors, pick } = await import(directory + 'labels')
  const { createFinderIndex } = await import('../apps/web/src/features/finder/' + 'find.js')
  const find = createFinderIndex(features)
  assert.equal(names.size, 239)
  assert.equal(codes.size, 239)
  assert.equal(anchors.size, 239)
  for (const [code, name] of names) {
    const { lng, lat } = anchors.get(name)
    assert.ok(Number.isFinite(lng) && Number.isFinite(lat))
    assert.ok(
      find(code).some((r: { name: string }) => r.name === name),
      code,
    )
  }
  assert.equal(find('indon')[0].name, 'Indonesia')
  assert.equal(find('日本xx').length, 0)
  assert.equal(pick([2.35, 48.86]), 'France')
  assert.equal(pick([0, 0]), undefined)
})
