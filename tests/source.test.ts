import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
test('standalone atlas is built from source, without private services', () => {
  for (const f of [
    'src/app/page.tsx',
    'src/app/layout.tsx',
    'src/features/AtlasShell.tsx',
    'src/features/globe/GlobeLayer.tsx',
    'scripts/serve.mjs',
  ])
    assert.ok(existsSync(f), `missing ${f}`)
  for (const f of [
    '.env',
    'packages/database',
    'public/people',
    'public/covers',
    'public/earth.jpg',
    'src/lib/history-edition.json',
  ])
    assert.ok(!existsSync(f), f)
})
