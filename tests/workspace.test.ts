import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
const read = (file: string) => readFileSync(file, 'utf8')

test('workspace dependency rules reject cycles and browser-to-service edges', async () => {
  const path = '../scripts/boundaries.mjs'
  assert.ok(existsSync(path.slice(3)), 'missing dependency checker')
  const { validate } = await import(path)
  const one = 'packages/atlas/src/one.ts',
    two = 'packages/atlas/src/two.ts'
  assert.throws(() => validate({ [one]: [two], [two]: [one] }), /cycle/)
  for (const disallowed of [
    'packages/database/src/index.ts',
    'apps/worker/src/index.ts',
    'node:fs',
    'pg',
    '@worlens/providers',
  ])
    assert.throws(() => validate({ [one]: [disallowed] }), /boundary/)
  assert.doesNotThrow(() => validate({ [one]: ['packages/domain/src/index.ts'] }))
})

test('root typecheck rejects an invalid Next.js page export without a prior build', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'worlens-typecheck-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, 'apps/web/src/app'), { recursive: true })
  copyFileSync('pnpm-workspace.yaml', join(cwd, 'pnpm-workspace.yaml'))
  for (const dir of ['.', 'apps/web']) {
    for (const file of ['package.json', 'tsconfig.json'])
      copyFileSync(join(dir, file), join(cwd, dir, file))
    // pnpm requires a real node_modules directory for task state. Link only its inputs.
    mkdirSync(join(cwd, dir, 'node_modules'))
    const modules =
      dir === '.' ? ['.bin', 'typescript', '@types'] : ['.bin', 'next', 'react', 'react-dom']
    for (const name of modules) {
      const path = join(dir, 'node_modules', name)
      symlinkSync(resolve(path), join(cwd, path), 'junction')
    }
  }
  writeFileSync(join(cwd, 'apps/web/src/app/page.tsx'), 'export default 42')
  const result = spawnSync('pnpm', ['typecheck'], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
  })
  assert.ifError(result.error)
  assert.notEqual(result.status, 0, 'typecheck accepted a number as a page component')
  assert.match(result.stdout + result.stderr, /\.next\/types\/validator\.ts.*error TS.*app\/page/)
  assert.ok(existsSync(join(cwd, 'apps/web/next-env.d.ts')))
})

test('dev serves only the rebuilt reader on loopback', { timeout: 20000 }, async (t) => {
  const dev = JSON.parse(read('package.json')).scripts.dev
  assert.equal(dev, 'node scripts/dev.mjs')
  assert.ok(existsSync('scripts/dev.mjs'), 'missing dev server')
  const child = spawn(process.execPath, ['scripts/dev.mjs', '0'], {
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  t.after(() => {
    child.kill()
  })
  const first = await Promise.race([once(child.stdout, 'data'), once(child, 'exit')])
  const url = String(first[0]).trim()
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/$/)
  const { buildAtlas } = await import('../scripts/build-atlas.mjs')
  const reader = buildAtlas()
  for (const path of ['', 'explore/?lang=id']) {
    const response = await fetch(url + path)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.ok((await response.text()) === reader)
  }
  assert.equal((await fetch(url + 'package.json')).status, 404)
  assert.equal((await fetch(url, { method: 'POST' })).status, 405)
})

test('the workspace keeps the atlas independent of the Next.js event demo', () => {
  assert.ok(existsSync('packages/atlas/package.json'), 'missing atlas workspace')
  const pkg = JSON.parse(read('packages/atlas/package.json'))
  assert.equal(pkg.name, '@worlens/atlas')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.private, true)
  assert.ok(!('next' in (pkg.dependencies ?? {})))
  assert.equal(JSON.parse(read('apps/web/package.json')).name, '@worlens/web')
  for (const group of ['apps/*', 'packages/*'])
    assert.ok(read('pnpm-workspace.yaml').includes(group))
})
