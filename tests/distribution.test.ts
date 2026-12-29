import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const entry = '../scripts/check-source.mjs'
test('distribution inventory rejects extra files, links and changes to demo bytes', async () => {
  assert.ok(existsSync('scripts/check-source.mjs'), 'missing source boundary')
  const { checkEntry } = await import(entry)
  const buf = Buffer.from('anything')
  for (const name of [
    'packages/atlas/src/fieldbook.ts',
    'atlas/journeys.css',
    'packages/atlas/src/journeys.ts',
    'docs/journeys.md',
    'docs/README.md',
    'CHANGELOG.md',
    'tests/docs.test.ts',
    'docs/nickel.svg',
    'tests/journeys.spec.ts',
    'tests/open-section.ts',
  ])
    assert.doesNotThrow(() => checkEntry(name, '100644', buf))
  assert.throws(() => checkEntry('apps/web/src/lib/demo.json', '100644', buf), /demo digest/)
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
    'apps/web/src/lib/people.json',
    '.env',
    'public/cover.jpg',
    'apps/web/src/features/t.ts',
    'tests/snapshot.sql',
    'packages/database/migrations/dump.sql',
    'packages/providers/src/feed.json',
    'apps/server/.env',
    'infrastructure/credentials.yaml',
    'packs/personal.json',
  ])
    assert.throws(() => checkEntry(name, '100644', buf), /unexpected path/)
  assert.throws(() => checkEntry('README.md', '120000', buf), /mode/)
  assert.throws(() => checkEntry('README.md', '100644', Buffer.from([0, 5])), /binary/)
  assert.doesNotThrow(() => checkEntry('README.md', '100644', buf))
})
test('Atlas, install UI, reading guides and framed maps share the night theme offline', async () => {
  const build = '../scripts/build-atlas.mjs',
    offline = '../scripts/offline.mjs',
    publish = '../scripts/publish-index.mjs'
  const { buildAtlas } = await import(build)
  const { installFiles } = await import(offline)
  const { directory } = await import(publish)
  const manifest = JSON.parse(installFiles['manifest.webmanifest'])
  assert.equal(manifest.theme_color, '#071d2c')
  assert.equal(manifest.background_color, manifest.theme_color)
  const theme = '<meta name="theme-color" content="#071d2c"'
  const atlas = buildAtlas()
  assert.ok(atlas.includes(theme))
  const pages = directory()
  for (const [name, html] of pages) {
    if (!name.endsWith('.html')) continue
    assert.ok(html.includes(theme), name)
    assert.match(html, /prefers-reduced-motion: no-preference/, name)
    if (name.startsWith('embed/')) {
      for (const [, color] of html.matchAll(/<path fill="(#[0-9a-f]+)"/g))
        assert.ok(atlas.includes(color), color)
    }
  }
})
