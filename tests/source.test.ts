import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
test('standalone atlas is built from source, without private services', () => {
  for (const f of [
    'apps/web/src/app/page.tsx',
    'apps/web/src/app/layout.tsx',
    'apps/web/src/features/AtlasShell.tsx',
    'apps/web/src/features/globe/GlobeLayer.tsx',
    'scripts/serve.mjs',
  ])
    assert.ok(existsSync(f), `missing ${f}`)
  for (const f of [
    '.env',
    'packages/database/data',
    'packages/database/.env',
    'packages/database/backups',
    'public/people',
    'public/covers',
    'public/earth.jpg',
    'apps/web/src/lib/history-edition.json',
  ])
    assert.ok(!existsSync(f), f)
  assert.deepEqual(readdirSync('packages/database/migrations').sort(), [
    '001-publications.sql',
    '002-feeds.sql',
    'apply.sql',
  ])
})
