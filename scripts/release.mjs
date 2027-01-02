// Local candidate only. No path, URL, snapshot, version or revision supplied by the caller.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = dirname(import.meta.dirname)
const env = {
  ...process.env,
  GIT_NO_REPLACE_OBJECTS: '1',
  GIT_NO_LAZY_FETCH: '1',
  GIT_OPTIONAL_LOCKS: '0',
}
const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' })
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const guides = [
  'classroom',
  'resources',
  'wdi',
  'conflict',
  'places',
  'flows',
  'indicators',
  'eras',
  'stories',
]

// Keep the archive independent of the filesystem's timestamps, modes and directory order.
function archive(files) {
  const zip = `
import json, sys, zipfile, io
files = json.load(sys.stdin.buffer)
buffer = io.BytesIO()
with zipfile.ZipFile(buffer, 'w') as archive:
    for name in sorted(files):
        entry = zipfile.ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, files[name].encode('utf-8'), zipfile.ZIP_DEFLATED)
sys.stdout.buffer.write(buffer.getvalue())
`
  return execFileSync('python3', ['-ISB', '-c', zip], {
    input: JSON.stringify(files),
    maxBuffer: 16 * 1024 * 1024,
  })
}

async function candidate(stage, commit) {
  git('diff', '--cached', '--quiet', commit, '--')
  git('diff', '--quiet', commit, '--')
  execFileSync(process.execPath, ['scripts/check-source.mjs'], { cwd: root, env })
  // Build out of tree. Even ignored local module overrides and old out/ files stay behind.
  for (const entry of git('ls-tree', '-rz', '--full-tree', commit).split('\0')) {
    if (!entry) continue
    const [meta, name] = entry.split('\t')
    const [mode, type, oid] = meta.split(' ')
    if (mode !== '100644' || type !== 'blob') throw Error('Expected regular source files')
    const file = join(stage, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(
      file,
      execFileSync('git', ['cat-file', 'blob', oid], {
        cwd: root,
        env,
        maxBuffer: 16 * 1024 * 1024,
      }),
      { flag: 'wx' },
    )
  }
  symlinkSync(join(root, 'node_modules'), join(stage, 'node_modules'), 'junction')
  symlinkSync(
    join(root, 'packages/atlas/node_modules'),
    join(stage, 'packages/atlas/node_modules'),
    'junction',
  )
  const read = (name) => {
    const text = readFileSync(join(stage, name), 'utf8')
    if (!text.trim()) throw Error(`Missing release content: ${name}`)
    return text
  }
  const { version } = JSON.parse(read('package.json'))
  if (
    typeof version !== 'string' ||
    !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(version)
  )
    throw Error('Expected a stable package version')
  const { buildAtlas, feedFirst } = await import(
    pathToFileURL(join(stage, 'scripts/build-atlas.mjs'))
  )
  const files = {
    'index.html': feedFirst(buildAtlas()),
    LICENSE: read('LICENSE'),
    NOTICE: read('NOTICE'),
  }
  for (const guide of guides) {
    const name = `docs/${guide}.md`
    files[name] = read(name)
  }
  files['THIRD_PARTY_NOTICES.md'] = read('THIRD_PARTY_NOTICES.md').replace(
    /\]\(([\w.-][\w./-]*)(#[^)]*)?\)/g,
    (link, name, anchor = '') =>
      Object.hasOwn(files, name)
        ? link
        : `](https://github.com/andikadeveloper/worlens/blob/${commit}/${name}${anchor})`,
  )
  const hashes = Object.fromEntries(
    Object.entries(files).map(([name, text]) => [name, sha256(text)]),
  )
  files['RELEASE.json'] = JSON.stringify({ version, commit, sha256: hashes }, null, 2) + '\n'
  return { version, bytes: archive(files) }
}

async function release() {
  if (process.argv.length !== 2) throw Error('The offline release takes no arguments')
  if (git('rev-parse', '--show-toplevel').trim() !== root) throw Error('Run from a Git checkout')
  const commit = git('rev-parse', '--verify', 'HEAD^{commit}').trim()
  const stage = mkdtempSync(join(tmpdir(), 'worlens-offline-'))
  try {
    const { version, bytes } = await candidate(stage, commit)
    const name = `worlens-offline-v${version}-${commit}`
    const file = name + '.zip'
    const output = join(root, 'out/releases', name)
    for (const dir of [join(root, 'out'), dirname(output)]) {
      const existing = lstatSync(dir, { throwIfNoEntry: false })
      if (!existing) mkdirSync(dir)
      else if (!existing.isDirectory()) throw Error('Unsafe release directory')
    }
    mkdirSync(output)
    const checksum = `${sha256(bytes)}  ${file}\n`
    writeFileSync(join(output, file), bytes, { flag: 'wx' })
    writeFileSync(join(output, file + '.sha256'), checksum, { flag: 'wx' })
    console.log(`out/releases/${name}/\n${checksum}`)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}
if (import.meta.main) await release()
