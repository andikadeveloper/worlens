import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const entry = '../scripts/check-source.mjs'
test('distribution inventory rejects extra files, links and changes to demo bytes', async () => {
  assert.ok(existsSync('scripts/check-source.mjs'), 'missing source boundary')
  const { checkEntry } = await import(entry)
  const buf = Buffer.from('anything')
  for (const name of [
    'atlas/fieldbook.js',
    'atlas/journeys.css',
    'atlas/journeys.js',
    'docs/journeys.md',
    'docs/README.md',
    'docs/nickel.svg',
    'tests/journeys.spec.ts',
  ])
    assert.doesNotThrow(() => checkEntry(name, '100644', buf))
  assert.throws(() => checkEntry('src/lib/demo.json', '100644', buf), /demo digest/)
  assert.throws(() => checkEntry('atlas/crude.json', '100644', buf), /Oil demo digest/)
  for (const pack of [
    'wdi',
    'resources',
    'conflict',
    'battle-deaths',
    'flows',
    'places',
    'indicators',
  ]) {
    assert.throws(() => checkEntry(`atlas/${pack}.json`, '100644', buf), /public pack digest/)
  }
  for (const name of [
    'atlas/snapshot.gz',
    'atlas/private.json',
    'private/notes.md',
    'src/lib/people.json',
    '.env',
    'public/cover.jpg',
    'src/features/t.ts',
    'tests/snapshot.sql',
    'packs/personal.json',
  ])
    assert.throws(() => checkEntry(name, '100644', buf), /unexpected path/)
  assert.throws(() => checkEntry('README.md', '120000', buf), /mode/)
  assert.throws(() => checkEntry('README.md', '100644', Buffer.from([0, 5])), /binary/)
  assert.doesNotThrow(() => checkEntry('README.md', '100644', buf))
})
