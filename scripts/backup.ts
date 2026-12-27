// Host-side only. Never echo paths, Docker diagnostics, dump bytes or environment values.
import { spawnSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import {
  mkdirSync,
  rmdirSync,
  readdirSync,
  lstatSync,
  statSync,
  realpathSync,
  closeSync,
  createReadStream,
  fchmodSync,
  fsyncSync,
  linkSync,
  openSync,
  unlinkSync,
  writeSync,
} from 'node:fs'
import { join, isAbsolute } from 'node:path'

const project = process.env.COMPOSE_PROJECT_NAME ?? ''
const dir = process.env.WL_BACKUP_DIR ?? ''
const part = join(dir, `.${project}.part`)
const incomplete = join(dir, `.${project}.incomplete`)
let stage = 'configuration'

function bound(value: string, min: number, max: number) {
  if (!/^[1-9][0-9]*$/.test(value) || Number(value) < min || Number(value) > max) throw Error()
  return Number(value)
}

function requirePrivateDirectory(path: string) {
  const root = join(import.meta.dirname, '..')
  if (
    !isAbsolute(path) ||
    realpathSync(path) !== path ||
    path === root ||
    path.startsWith(root + '/')
  )
    throw Error()
  const info = statSync(path)
  if (!info.isDirectory() || info.uid !== process.geteuid?.() || (info.mode & 0o7777) !== 0o700)
    throw Error()
}

function validate() {
  if (!/^[a-z0-9][a-z0-9_-]{0,62}$/.test(project)) throw Error()
  requirePrivateDirectory(dir)
  return {
    keep: bound(process.env.WL_BACKUP_KEEP ?? '7', 2, 365),
    maxHours: bound(process.env.WL_BACKUP_MAX_HOURS ?? '30', 1, 8760),
  }
}

async function checksum(path: string) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  return hash.digest('hex')
}

function docker(
  args: string[],
  input: number | 'ignore' = 'ignore',
  output: number | 'pipe' = 'pipe',
) {
  const result = spawnSync('docker', args, {
    cwd: import.meta.dirname + '/..',
    env: { ...process.env, COMPOSE_DISABLE_ENV_FILE: '1' },
    stdio: [input, output, 'ignore'],
    timeout: 15 * 60_000,
  })
  if (result.status !== 0) throw Error()
  return result.stdout?.toString()
}

const stack = ['compose', '-f', 'compose.yaml', '-p', project]

function compose(args: string[], input: number | 'ignore', output: number | 'pipe') {
  return docker([...stack, 'exec', '-T', 'db', ...args], input, output)
}

function requireFreshProject() {
  stage = 'preflight'
  if (
    !docker(['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}']).startsWith('unix://')
  )
    throw Error()
  for (const type of ['container', 'volume', 'network']) {
    const list = [type, 'ls', ...(type === 'container' ? ['-a'] : []), '-q', '--filter']
    if (
      docker([...list, `label=com.docker.compose.project=${project}`]) ||
      docker([...list, `name=${project}`])
    )
      throw Error()
  }
  for (const service of ['server', 'worker']) {
    if (docker(['image', 'ls', '-q', `${project}-${service}:latest`])) throw Error()
  }
}

async function rehearse() {
  const { BACKUP = '', EXPECTED_SHA256 = '', TMPDIR = '' } = process.env
  if (
    !/^worlens_recovery_[a-f0-9]{24}$/.test(project) ||
    !isAbsolute(BACKUP) ||
    !/^[a-f0-9]{64}$/.test(EXPECTED_SHA256)
  )
    throw Error()
  requirePrivateDirectory(TMPDIR)
  stage = 'snapshot'
  const path = join(TMPDIR, `worlens-${randomUUID()}`)
  const fd = openSync(path, 'wx+', 0o600)
  try {
    unlinkSync(path) // No pathname for the private snapshot, even during the copy.
    const hash = createHash('sha256')
    let position = 0
    for await (const chunk of createReadStream(BACKUP)) {
      // Positioned writes leave the same descriptor at byte zero for Docker stdin.
      if (writeSync(fd, chunk, 0, chunk.length, position) !== chunk.length) throw Error()
      position += chunk.length
      hash.update(chunk)
    }
    fsyncSync(fd)
    if (!position || hash.digest('hex') !== EXPECTED_SHA256) throw Error()
    requireFreshProject()
    stage = 'recovery'
    docker([...stack, 'up', '--pull', 'never', '-d', '--wait', 'db'])
    docker([...stack, 'run', '--pull', 'never', '--rm', '--no-deps', 'migrate'])
    const count = compose(
      [
        'psql',
        '-XAt',
        '-v',
        'ON_ERROR_STOP=1',
        '-U',
        'postgres',
        '-d',
        'worlens',
        '-c',
        'SELECT count(*) FROM live.releases',
      ],
      'ignore',
      'pipe',
    )
    if (count.trim() !== '0') throw Error()
    stage = 'restore'
    compose(
      [
        'pg_restore',
        '-U',
        'postgres',
        '--single-transaction',
        '--exit-on-error',
        '--clean',
        '--if-exists',
        '-d',
        'worlens',
      ],
      fd,
      'pipe',
    )
  } finally {
    closeSync(fd)
  }
}

function archives() {
  const pattern = new RegExp(`^${project}\\.live\\.[0-9]{13}\\.[a-f0-9]{64}\\.dump$`)
  return readdirSync(dir)
    .filter((name) => pattern.test(name))
    .sort()
    .reverse()
}

function privateArchive(path: string, links: number) {
  const info = lstatSync(path)
  return (
    info.isFile() &&
    info.nlink === links &&
    info.size > 0 &&
    info.uid === process.geteuid?.() &&
    (info.mode & 0o7777) === 0o600
  )
}

async function intact(name: string) {
  const path = join(dir, name)
  return privateArchive(path, 1) && (await checksum(path)) === name.split('.')[3]
}

async function check(maxHours: number) {
  stage = 'incomplete'
  if (
    lstatSync(part, { throwIfNoEntry: false }) ||
    lstatSync(incomplete, { throwIfNoEntry: false })
  )
    throw Error()
  stage = 'missing'
  const [name] = archives()
  if (!name) throw Error()
  stage = 'integrity'
  if (!(await intact(name))) throw Error()
  const started = Number(name.split('.')[2])
  const ageSeconds = Math.floor((Date.now() - started) / 1000)
  stage = 'future'
  if (ageSeconds < 0) throw Error()
  stage = 'stale'
  if (ageSeconds > maxHours * 3600) throw Error()
  console.log(JSON.stringify({ event: 'backup_fresh', started, ageSeconds }))
}

function restore(args: string[]) {
  const input = openSync(part, 'r')
  try {
    return compose(['pg_restore', ...args], input, 'pipe')
  } finally {
    closeSync(input)
  }
}

function syncDirectory() {
  const fd = openSync(dir, 'r')
  try {
    fsyncSync(fd)
  } finally {
    closeSync(fd)
  }
}

function markIncomplete() {
  const marker = lstatSync(incomplete, { throwIfNoEntry: false })
  if (!marker) mkdirSync(incomplete, 0o700)
  else if (!marker.isDirectory()) throw Error()
}

async function run(keep: number) {
  const started = Date.now()
  stage = 'lock'
  const output = openSync(part, 'wx', 0o600)
  let markerReady = false
  try {
    stage = 'dump'
    try {
      markIncomplete()
      markerReady = true
      compose(['pg_dump', '-U', 'postgres', '-Fc', '-n', 'live', 'worlens'], 'ignore', output)
      fchmodSync(output, 0o600)
      fsyncSync(output)
    } finally {
      closeSync(output)
    }
    stage = 'verify'
    if (statSync(part).size === 0) throw Error()
    const catalog = restore(['--list'])
    for (const table of [
      'migrations',
      'state',
      'releases',
      'countries',
      'topics',
      'observations',
    ]) {
      if (!catalog.includes(` TABLE DATA live ${table} `)) throw Error()
    }
    // Read the dump's own COPY row (singleton, active, ...), not a second DB snapshot.
    const state = restore(['--data-only', '--schema=live', '--table=state', '--file=-'])
    if (!/^t\t[0-9a-f]{64}\t/m.test(state)) throw Error()
    restore(['--exit-on-error', '--file=/dev/null'])
    const digest = await checksum(part)
    stage = 'publish'
    const name = `${project}.live.${started}.${digest}.dump`
    const published = join(dir, name)
    linkSync(part, published)
    if (!privateArchive(published, 2)) throw Error() // Still linked to the .part lock.
    syncDirectory()
    stage = 'retention'
    const [latest, ...older] = archives()
    if (latest !== name) throw Error()
    let copies = 1
    for (const old of older) {
      if ((await intact(old)) && ++copies > keep) unlinkSync(join(dir, old))
    }
    rmdirSync(incomplete)
  } finally {
    // If even the marker failed, the lock is the only evidence for `check`.
    if (markerReady) unlinkSync(part)
    try {
      syncDirectory()
    } catch {
      // A failed final sync can follow successful removal of both markers.
      try {
        markIncomplete()
      } catch {
        closeSync(openSync(part, 'wx', 0o600))
      }
      throw Error()
    }
  }
  console.log(JSON.stringify({ event: 'backup_ok', started }))
}

async function withDirectoryLock(command: 'run' | 'check') {
  const { keep, maxHours } = validate()
  stage = 'lock'
  if (command === 'run' && lstatSync(part, { throwIfNoEntry: false })) throw Error()
  const fd = openSync(dir, 'r')
  try {
    // Linux flock follows the open file description shared with child fd 3.
    // Keep our descriptor open through reporting, including sync failure handling.
    const flags = command === 'run' ? ['-x', '-w', '60'] : ['-s', '-n']
    const { status } = spawnSync('/usr/bin/flock', [...flags, '-E', '75', '3'], {
      env: {},
      stdio: ['ignore', 'ignore', 'ignore', fd],
    })
    if (command === 'check' && status === 75) stage = 'incomplete'
    if (status !== 0) throw Error()
    if (command === 'run') await run(keep)
    else await check(maxHours)
  } finally {
    closeSync(fd)
  }
}

try {
  if (process.argv.length !== 3) throw Error()
  const command = process.argv[2]
  if (command === 'rehearse') await rehearse()
  else if (command === 'run' || command === 'check') await withDirectoryLock(command)
  else throw Error()
} catch {
  console.error(JSON.stringify({ event: 'backup_failed', stage }))
  process.exitCode = 1
}
