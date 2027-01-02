import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test, { type TestContext } from 'node:test'
import { buildAtlas, feedFirst } from '../scripts/build-atlas.mjs'

const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex')
const read = (file: string) => readFileSync(file, 'utf8')
function fixture(t: TestContext) {
  assert.ok(existsSync('scripts/release.mjs'), 'missing offline release command')
  const cwd = mkdtempSync(join(tmpdir(), 'worlens-release-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')))
  env.GIT_CONFIG_NOSYSTEM = '1'
  env.GIT_CONFIG_GLOBAL = '/dev/null'
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
  git('init', '--quiet', '--template=')
  // Copy only the explicit public inventory, even when testing a source export without .git.
  const inventory = read('scripts/check-source.mjs').match(/`([^`]+)`\.split\('\\n'\)/)?.[1]
  assert.ok(inventory, 'expected explicit source inventory')
  for (const name of inventory.split('\n')) {
    assert.equal(realpathSync(name), resolve(name), `expected unlinked source: ${name}`)
    mkdirSync(join(cwd, dirname(name)), { recursive: true })
    copyFileSync(name, join(cwd, name))
  }
  git('add', '--', ...inventory.split('\n'))
  git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '-qm',
    'Fixture',
  )
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'junction')
  symlinkSync(
    resolve('packages/atlas/node_modules'),
    join(cwd, 'packages/atlas/node_modules'),
    'junction',
  )
  const commit = git('rev-parse', 'HEAD')
  const { version } = JSON.parse(read(join(cwd, 'package.json')))
  const name = `worlens-offline-v${version}-${commit}`
  const dest = join(cwd, 'out/releases', name)
  const run = (...args: string[]) =>
    spawnSync(process.execPath, ['scripts/release.mjs', ...args], { cwd, env, encoding: 'utf8' })
  return { cwd, commit, version, name, dest, run, git }
}

test('offline ZIP is reproducible and binds only the portable reader and its credits to HEAD', (t) => {
  const { cwd, commit, version, name, dest, run } = fixture(t)
  for (const file of [
    'out/explore/index.html',
    'out/hosted/index.html',
    'packs/extra.json',
    'docs/extra.md',
  ]) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true })
    writeFileSync(join(cwd, file), 'unrelated fixture')
  }
  const file = `${name}.zip`
  const build = () => {
    const result = run()
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(readdirSync(dest).sort(), [file, file + '.sha256'])
    const zip = readFileSync(join(dest, file))
    assert.equal(read(join(dest, file + '.sha256')), `${digest(zip)}  ${file}\n`)
    return zip
  }
  const first = build()
  renameSync(dest, join(cwd, 'first'))
  assert.ok(build().equals(first))
  assert.notEqual(run().status, 0, 'must not overwrite this edition')
  assert.ok(readFileSync(join(dest, file)).equals(first))
  const folder = join(cwd, 'extracted')
  const names = [
    'LICENSE',
    'NOTICE',
    'THIRD_PARTY_NOTICES.md',
    'index.html',
    ...[
      'classroom',
      'resources',
      'wdi',
      'conflict',
      'places',
      'flows',
      'indicators',
      'eras',
      'stories',
    ].map((s) => `docs/${s}.md`),
  ]
  const archive = join(dest, file)
  const list = execFileSync(
    'python3',
    [
      '-ISB',
      '-c',
      'import sys,zipfile; print(*zipfile.ZipFile(sys.argv[1]).namelist(),sep="\\n")',
      archive,
    ],
    { encoding: 'utf8' },
  )
  assert.deepEqual(list.trim().split('\n'), [...names, 'RELEASE.json'].sort())
  execFileSync('python3', ['-ISB', '-m', 'zipfile', '-e', archive, folder])
  const hashes = Object.fromEntries(names.map((n) => [n, digest(readFileSync(join(folder, n)))]))
  assert.deepEqual(JSON.parse(read(join(folder, 'RELEASE.json'))), {
    version,
    commit,
    sha256: hashes,
  })
  assert.ok(
    read(join(folder, 'index.html')).includes('<body data-start="feed">'),
    'open on the learning dashboard',
  )
  assert.equal(hashes['index.html'], digest(Buffer.from(feedFirst(buildAtlas()))))
  for (const n of names.filter((n) => !['index.html', 'THIRD_PARTY_NOTICES.md'].includes(n)))
    assert.equal(hashes[n], digest(readFileSync(n)))
  const notices = read(join(folder, 'THIRD_PARTY_NOTICES.md'))
  assert.ok(notices.includes(`/blob/${commit}/atlas/crude.json`))
  for (const n of names.filter((n) => n.endsWith('.md'))) {
    for (const [, url] of read(join(folder, n)).matchAll(/\]\(([^)]+)\)/g)) {
      if (!url.startsWith('https:') && !url.startsWith('#'))
        assert.ok(existsSync(join(folder, dirname(n), url.split('#')[0])), url)
    }
  }
})

test('no caller overrides, dirty or unexpected tracked inputs, invalid versions or linked outputs', (t) => {
  const { cwd, git, run } = fixture(t)
  const blocked = (why: string, ...args: string[]) => {
    const result = run(...args)
    assert.notEqual(result.status, 0, why)
    assert.ok(!existsSync(join(cwd, 'out/releases')), why)
  }
  blocked('CLI override', '--snapshot', 'extra.json')
  writeFileSync(join(cwd, 'NOTICE'), 'changed')
  blocked('dirty notice')
  git('add', '--', 'NOTICE')
  blocked('staged notice')
  git('restore', '--source=HEAD', '--staged', '--worktree', 'NOTICE')
  mkdirSync(join(cwd, 'target'))
  symlinkSync(join(cwd, 'target'), join(cwd, 'out'), 'junction')
  blocked('linked output')
  rmSync(join(cwd, 'out'))
  const manifest = join(cwd, 'package.json')
  writeFileSync(manifest, JSON.stringify({ ...JSON.parse(read(manifest)), version: 'latest' }))
  const commit = (file: string) =>
    git(
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=test@example.invalid',
      'commit',
      '-qm',
      'Fixture',
      '--',
      file,
    )
  commit('package.json')
  blocked('non-version')
  copyFileSync('package.json', manifest)
  commit('package.json')
  writeFileSync(join(cwd, 'NOTICE'), '\n')
  commit('NOTICE')
  blocked('empty notice')
  copyFileSync('NOTICE', join(cwd, 'NOTICE'))
  commit('NOTICE')
  writeFileSync(join(cwd, 'docs/extra.md'), 'unlisted')
  git('add', '--', 'docs/extra.md')
  commit('docs/extra.md')
  blocked('unapproved tracked file')
})
