import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  renameSync,
  chmodSync,
  symlinkSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test, { type TestContext } from 'node:test'

// Exercise the CLI and filesystem with synthetic Docker output. No host configuration or socket.
function setup(t: TestContext) {
  const base = mkdtempSync(join(realpathSync(tmpdir()), 'wl-backup-'))
  t.after(() => rmSync(base, { recursive: true, force: true }))
  const dir = mkdtempSync(join(realpathSync(tmpdir()), 'private destination-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(
    join(base, 'docker'),
    `#!/bin/sh
printf '%s\\n' "$*" >> "$LOG"
case "$*" in
  *pg_dump*)
    if [ "$FAULT" = empty ]; then exit 0; fi
    printf 'PGDMP-synthetic'
    if [ "$FAULT" = dump ]; then printf 'do-not-log-this' >&2; exit 1; fi ;;
  *--list*)
    if [ "$FAULT" = catalog ]; then exit 0; fi
    for table in migrations state releases topics countries observations; do printf '1; 0 0 TABLE DATA live %s postgres\\n' "$table"; done ;;
  *--table=state*--file=-*)
    if [ "$FAULT" = unpublished ]; then exit 0; fi
    printf 't\\t%064d\\tother fields\\n' 0 ;;
  *pg_restore*) if [ "$FAULT" = verify ]; then printf 'do-not-log-this' >&2; exit 1; fi; [ "$(/bin/cat)" = 'PGDMP-synthetic' ] || exit 1 ;;
  *) exit 2 ;;
esac\n`,
    { mode: 0o700 },
  )
  mkdirSync(join(base, 'scripts'))
  const script = join(base, 'scripts/backup.ts')
  const lock = process.platform === 'darwin' ? join(base, 'flock') : '/usr/bin/flock'
  if (process.platform === 'darwin') {
    // macOS has flock(2) but no util-linux executable. Use the same inherited
    // descriptor and real kernel locks in the disposable CLI copy, including
    // the nonblocking contention probe. Linux exercises the original CLI.
    writeFileSync(
      lock,
      `#!/usr/bin/python3 -I
import fcntl, signal, sys
args = sys.argv[1:]
if args == ['-x', '-w', '60', '-E', '75', '3']:
    signal.alarm(60)
    mode = fcntl.LOCK_EX
elif args == ['-s', '-n', '-E', '75', '3']:
    mode = fcntl.LOCK_SH | fcntl.LOCK_NB
elif args == ['-xn', '3']:
    mode = fcntl.LOCK_EX | fcntl.LOCK_NB
else:
    sys.exit(2)
try:
    fcntl.flock(3, mode)
except BlockingIOError:
    sys.exit(1 if args[0] == '-xn' else 75)
`,
      { mode: 0o700 },
    )
    writeFileSync(
      script,
      readFileSync('scripts/backup.ts', 'utf8').replace("'/usr/bin/flock'", () =>
        JSON.stringify(lock),
      ),
    )
  } else copyFileSync('scripts/backup.ts', script)
  const cli = (command: string, env: NodeJS.ProcessEnv = {}) =>
    spawnSync(process.execPath, [join(base, 'scripts/backup.ts'), command], {
      env: {
        PATH: base,
        COMPOSE_PROJECT_NAME: 'drill',
        WL_BACKUP_DIR: dir,
        LOG: join(base, 'calls'),
        ...env,
      },
      encoding: 'utf8',
    })
  const preload = (code: string) => {
    const path = join(base, 'inject.cjs')
    writeFileSync(
      path,
      `const fs = require('node:fs')\n${code}\nrequire('node:module').syncBuiltinESMExports()`,
    )
    return { NODE_OPTIONS: `--require="${path}"` }
  }
  return { base, dir, cli, preload, lock }
}

test('publishes a private, content-checked live dump after a full archive read', (t) => {
  const { base, dir, cli } = setup(t)
  const result = cli('run')
  assert.equal(result.status, 0, result.stderr)
  const digest = createHash('sha256').update('PGDMP-synthetic').digest('hex')
  const [name] = readdirSync(dir)
  assert.deepEqual(readdirSync(dir), [name])
  assert.match(name, new RegExp(`^drill\\.live\\.[0-9]{13}\\.${digest}\\.dump$`))
  assert.equal(statSync(join(dir, name)).mode & 0o777, 0o600)
  assert.equal(readFileSync(join(dir, name), 'utf8'), 'PGDMP-synthetic')
  const calls = readFileSync(join(base, 'calls'), 'utf8')
  assert.match(
    calls,
    /compose -f compose.yaml -p drill exec -T db pg_dump -U postgres -Fc -n live worlens/,
  )
  assert.match(calls, /exec -T db pg_restore --exit-on-error --file=\/dev\/null/)
  assert.match(result.stdout, /backup_ok/)
})
test('retention never replaces a usable copy with a dump restricted by umask 0277', (t) => {
  const { preload, dir, cli } = setup(t)
  assert.equal(cli('run').status, 0)
  assert.equal(cli('run').status, 0)
  const result = cli('run', { ...preload('process.umask(0o277)'), WL_BACKUP_KEEP: '2' })
  assert.equal(result.status, 0, result.stderr)
  const names = readdirSync(dir)
  assert.equal(names.length, 2)
  for (const name of names) assert.equal(statSync(join(dir, name)).mode & 0o777, 0o600)
  assert.equal(cli('check').status, 0)
})
test('refuses retention if the published archive has the wrong mode', (t) => {
  const { preload, dir, cli } = setup(t)
  assert.equal(cli('run').status, 0)
  assert.equal(cli('run').status, 0)
  const before = readdirSync(dir)
  const result = cli('run', {
    WL_BACKUP_KEEP: '2',
    ...preload(`const link = fs.linkSync
      fs.linkSync = (src, dst) => { link(src, dst); fs.chmodSync(dst, 0o400) }`),
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /publish/)
  assert.ok(before.every((name) => readdirSync(dir).includes(name)))
  assert.match(cli('check').stderr, /incomplete/)
})
test('syncs the backup directory before pruning and again after cleanup', (t) => {
  const { base, dir, cli, preload } = setup(t)
  assert.equal(cli('run').status, 0)
  assert.equal(cli('run').status, 0)
  const before = readdirSync(dir)
  const result = cli('run', {
    WL_BACKUP_KEEP: '2',
    ...preload(`const sync = fs.fsyncSync
      fs.fsyncSync = (fd) => {
        sync(fd)
        const dir = process.env.WL_BACKUP_DIR
        if (fs.fstatSync(fd).ino === fs.statSync(dir).ino)
          fs.appendFileSync(process.env.LOG + '.sync', JSON.stringify(fs.readdirSync(dir)) + '\\n')
      }`),
  })
  assert.equal(result.status, 0, result.stderr)
  const after = readdirSync(dir)
  const published = [...before, after.at(-1), '.drill.part', '.drill.incomplete'].sort()
  assert.ok(readdirSync(base).includes('calls.sync'), 'missing directory fsync')
  const syncs = readFileSync(join(base, 'calls.sync'), 'utf8').trim().split('\n')
  assert.ok(syncs.includes(JSON.stringify(published)), 'publication must precede pruning')
  assert.equal(syncs.at(-1), JSON.stringify(after))
})
test('initial lock and staging open failures require job monitoring even with a fresh archive', (t) => {
  const { dir, cli, preload, lock } = setup(t)
  assert.equal(cli('run').status, 0)
  const before = readdirSync(dir)
  const unavailable = preload(`const cp = require('node:child_process')
    const spawn = cp.spawnSync
    cp.spawnSync = (file, ...args) => file === ${JSON.stringify(lock)} ? { status: null } : spawn(file, ...args)`)
  for (const command of ['check', 'run']) {
    const result = cli(command, unavailable)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /lock/)
    assert.equal(result.stdout, '')
  }
  const result = cli(
    'run',
    preload(`const open = fs.openSync
    fs.openSync = (path, flags, mode) => {
      if (flags === 'wx') throw Error('EROFS')
      return open(path, flags, mode)
    }`),
  )
  assert.equal(result.status, 1)
  assert.match(result.stderr, /lock/)
  assert.deepEqual(readdirSync(dir), before)
  assert.equal(cli('check').status, 0)
})

test('check excludes a scheduled run throughout checksum and reporting, then the run succeeds', (t) => {
  const { cli, preload, lock } = setup(t)
  assert.equal(cli('run').status, 0)
  // Hold the stream until the writer encounters contention or incorrectly finishes first.
  const result = cli(
    'check',
    preload(`
    const cp = require('node:child_process')
    if (process.argv[2] === 'check') {
      const read = fs.createReadStream
      fs.createReadStream = async function* (path) {
        for await (const chunk of read(path)) {
          yield chunk
          const writer = cp.spawn(process.execPath, [process.argv[1], 'run'], {
            stdio: ['ignore', 'inherit', 'inherit', 'ipc'], timeout: 10000,
          })
          await new Promise(resolve => {
            writer.once('message', resolve)
            writer.once('exit', resolve)
          })
        }
      }
    } else {
      const spawn = cp.spawnSync
      cp.spawnSync = (file, args, options) => {
        if (file === ${JSON.stringify(lock)}) {
          const probe = spawn(file, ['-xn', '3'], options)
          if (probe.status === 1) process.send('waiting')
        }
        return spawn(file, args, options)
      }
    }`),
  )
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(
    result.stdout
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line).event),
    ['backup_fresh', 'backup_ok'],
  )
})

test('check cannot report fresh inside the final directory sync before it fails', (t) => {
  const { base, cli, preload } = setup(t)
  const result = cli(
    'run',
    preload(`const sync = fs.fsyncSync
    fs.fsyncSync = (fd) => {
      if (fs.fstatSync(fd).isDirectory() && !fs.existsSync(process.env.WL_BACKUP_DIR + '/.drill.part')) {
        const check = require('node:child_process').spawnSync(process.execPath, [process.argv[1], 'check'], {
          env: { ...process.env, NODE_OPTIONS: '' }, encoding: 'utf8', timeout: 5000,
        })
        fs.writeFileSync(process.env.LOG + '.check', JSON.stringify([check.status, check.stdout, check.stderr]))
        throw Error('EIO')
      }
      sync(fd)
    }`),
  )
  assert.equal(result.status, 1)
  const [status, stdout, stderr] = JSON.parse(readFileSync(join(base, 'calls.check'), 'utf8'))
  assert.equal(status, 1)
  assert.equal(stdout, '')
  assert.match(stderr, /incomplete/)
  assert.match(cli('check').stderr, /incomplete/)
})

test('a failed directory sync after cleanup does not leave a false fresh signal', (t) => {
  const { cli, preload } = setup(t)
  const result = cli(
    'run',
    preload(`const sync = fs.fsyncSync
    fs.fsyncSync = (fd) => {
      if (fs.fstatSync(fd).isDirectory() && !fs.existsSync(process.env.WL_BACKUP_DIR + '/.drill.part')) throw Error('EIO')
      sync(fd)
    }`),
  )
  assert.equal(result.status, 1)
  assert.match(cli('check').stderr, /incomplete/)
  assert.equal(cli('run').status, 0)
  assert.equal(cli('check').status, 0)
})
test('falls back to an exclusive lock if cleanup sync and marker recreation both fail', (t) => {
  const { dir, cli, preload } = setup(t)
  const result = cli(
    'run',
    preload(`const sync = fs.fsyncSync
    fs.fsyncSync = (fd) => {
      if (fs.fstatSync(fd).isDirectory() && !fs.existsSync(process.env.WL_BACKUP_DIR + '/.drill.part')) {
        fs.mkdirSync = () => { throw Error('ENOSPC') }
        require('node:module').syncBuiltinESMExports()
        throw Error('EIO')
      }
      sync(fd)
    }`),
  )
  assert.equal(result.status, 1)
  assert.match(cli('check').stderr, /incomplete/)
  assert.equal(statSync(join(dir, '.drill.part')).size, 0)
})
test('keeps the lock visible over a fresh copy when the failure marker cannot be created', (t) => {
  const { dir, cli, preload } = setup(t)
  assert.equal(cli('run').status, 0)
  const result = cli('run', preload(`fs.mkdirSync = () => { throw Error('ENOSPC') }`))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /dump/)
  assert.match(cli('check').stderr, /incomplete/)
  assert.equal(statSync(join(dir, '.drill.part')).size, 0)
  assert.match(cli('run').stderr, /lock/)
})
test('requires explicit project, private real directory outside the checkout and strict bounds before Docker', (t) => {
  const { base, cli } = setup(t)
  const open = mkdtempSync(join(realpathSync(tmpdir()), 'unprotected-'))
  t.after(() => rmSync(open, { recursive: true, force: true }))
  chmodSync(open, 0o755)
  const alias = join(base, 'alias')
  symlinkSync(base, alias)
  for (const env of [
    { COMPOSE_PROJECT_NAME: '' },
    { COMPOSE_PROJECT_NAME: 'invalid/project' },
    { WL_BACKUP_DIR: '' },
    { WL_BACKUP_DIR: 'relative' },
    { WL_BACKUP_DIR: base },
    { WL_BACKUP_DIR: alias },
    { WL_BACKUP_DIR: open },
    { WL_BACKUP_KEEP: '1' },
    { WL_BACKUP_KEEP: '2.5' },
    { WL_BACKUP_MAX_HOURS: '0' },
  ]) {
    const result = cli('run', env)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /configuration/)
  }
  assert.ok(!readdirSync(base).includes('calls'))
})
test('offline check distinguishes missing, stale, future and corrupt backups from a fresh dump', (t) => {
  const { base, dir, cli } = setup(t)
  const check = (reason: string) => {
    const result = cli('check', { WL_BACKUP_MAX_HOURS: '1' })
    assert.equal(result.status, 1)
    assert.equal(JSON.parse(result.stderr).stage, reason)
  }
  check('missing')
  assert.equal(cli('run').status, 0)
  rmSync(join(base, 'docker'))
  assert.equal(cli('check').status, 0)
  const [name] = readdirSync(dir)
  const original = join(dir, name)
  for (const [delta, reason] of [
    [-7200000, 'stale'],
    [7200000, 'future'],
  ] as const) {
    const moved = join(dir, name.replace(/[0-9]{13}/, String(Date.now() + delta)))
    renameSync(original, moved)
    check(reason)
    renameSync(moved, original)
  }
  writeFileSync(original, 'PGDMP-corrupted')
  check('integrity')
})
test('a failed attempt is visible even with fresh copies; retry clears it without leaking diagnostics', (t) => {
  const { dir, cli } = setup(t)
  for (const fault of ['unpublished', 'catalog', 'empty', 'dump', 'verify']) {
    assert.equal(cli('run').status, 0)
    const before = readdirSync(dir)
    const result = cli('run', { FAULT: fault, WL_BACKUP_KEEP: '2' })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /backup_failed/)
    assert.doesNotMatch(
      result.stdout + result.stderr,
      /do-not-log-this|synthetic|private destination/,
    )
    assert.deepEqual(
      readdirSync(dir).filter((name) => name !== '.drill.incomplete'),
      before,
    )
    const check = cli('check')
    assert.equal(check.status, 1)
    assert.match(check.stderr, /incomplete/)
  }
  assert.equal(cli('run').status, 0)
  assert.equal(cli('check').status, 0)
  const lock = join(dir, '.drill.part')
  writeFileSync(lock, 'busy')
  assert.equal(cli('run').status, 1)
  assert.equal(cli('check').status, 1)
  assert.equal(readFileSync(lock, 'utf8'), 'busy')
})
test('retention counts and removes only intact private copies for this project after success', (t) => {
  const { dir, cli } = setup(t)
  assert.equal(cli('run').status, 0)
  const [first] = readdirSync(dir)
  const next = (n: number) => join(dir, first.replace(/[0-9]{13}/, String(1000000000000 + n)))
  const source = join(dir, first)
  const other = join(dir, first.replace('drill', 'other'))
  copyFileSync(source, other)
  symlinkSync(source, next(1))
  mkdirSync(next(2))
  copyFileSync(source, next(3))
  chmodSync(next(3), 0o644)
  copyFileSync(source, next(4))
  writeFileSync(next(4), 'damaged')
  copyFileSync(source, next(5))
  const before = readdirSync(dir)
  assert.equal(cli('run', { WL_BACKUP_KEEP: '2', FAULT: 'verify' }).status, 1)
  assert.deepEqual(
    readdirSync(dir).filter((name) => name !== '.drill.incomplete'),
    before,
  )
  assert.equal(cli('run', { WL_BACKUP_KEEP: '2' }).status, 0)
  const after = readdirSync(dir)
  assert.deepEqual(
    before.filter((name) => !after.includes(name)).map((name) => join(dir, name)),
    [next(5)],
  )
  assert.equal(after.length, before.length)
  assert.equal(cli('check').status, 0)
})

// Execute the documented shell block with an isolated PATH and no Docker socket.
function rehearsal(t: TestContext) {
  const { base, dir, cli, preload } = setup(t)
  const block = readFileSync('docs/self-hosting.md', 'utf8')
    .split('### Rehearse recovery')[1]
    .split('```sh\n')[1]
    .split('```')[0]
  const backup = join(dir, 'trusted dump')
  const log = join(base, 'calls')
  writeFileSync(backup, 'verified')
  symlinkSync(process.execPath, join(base, 'node'))
  writeFileSync(
    join(base, 'openssl'),
    `#!/bin/sh
printf '%024d\\n' 1
if [ "$FAULT" = random ]; then exit 1; fi\n`,
    { mode: 0o700 },
  )
  writeFileSync(
    join(base, 'docker'),
    `#!/bin/sh
printf '%s\\n' "$*" >> "$LOG"
case "$*" in
  'context inspect'*) printf 'unix:///synthetic.sock\\n' ;;
  *' ls '*)
    if [ "$FAULT" = unavailable ]; then exit 1; fi
    case "$*" in
      *label=com.docker.compose.project=*) kind=label ;;
      *name=worlens_recovery_*) kind=name ;;
      *worlens_recovery_*-server*) kind=server ;;
      *worlens_recovery_*-worker*) kind=worker ;;
    esac
    if [ "$FAULT" = "$1-$kind" ]; then printf 'already-exists\\n'; fi ;;
  *' up '*) printf 'replaced' > "$BACKUP" ;;
  *'SELECT count(*) FROM live.releases'*)
    if [ "$FAULT" = nonempty ]; then printf '1\\n'; else printf '0\\n'; fi ;;
  *pg_restore*) /bin/cat > "$LOG.restored" ;;
esac\n`,
  )
  const run = (fault: string) =>
    spawnSync('/bin/sh', ['-c', block], {
      cwd: base,
      env: {
        PATH: base,
        TMPDIR: dir,
        LOG: log,
        FAULT: fault,
        BACKUP: backup,
        EXPECTED_SHA256: createHash('sha256').update('verified').digest('hex'),
      },
      encoding: 'utf8',
    })
  return { base, dir, run, log, backup, cli, preload }
}

test('recovery requires an explicit private canonical TMPDIR outside the checkout before opening a snapshot', (t) => {
  const { base, dir, cli, backup, preload } = rehearsal(t)
  const alias = join(base, 'alias')
  symlinkSync(dir, alias)
  const guard = preload(`const open = fs.openSync
    fs.openSync = (path, flags, mode) => {
      if (flags === 'wx+') throw Error('unexpected snapshot')
      return open(path, flags, mode)
    }
    if (process.env.FAULT === 'owner') process.geteuid = () => -1`)
  const refuses = (TMPDIR?: string, FAULT = '') => {
    const result = cli('rehearse', {
      ...guard,
      TMPDIR,
      FAULT,
      COMPOSE_PROJECT_NAME: 'worlens_recovery_000000000000000000000001',
      BACKUP: backup,
      EXPECTED_SHA256: createHash('sha256').update('verified').digest('hex'),
    })
    assert.equal(result.status, 1)
    assert.equal(JSON.parse(result.stderr).stage, 'configuration')
  }
  for (const path of [undefined, '', '.', base, alias, `${dir}/`, `${dir}/.`, backup]) refuses(path)
  refuses(dir, 'owner')
  for (const mode of [0o755, 0o750, 0o1700]) {
    chmodSync(dir, mode)
    refuses(dir)
  }
  assert.ok(!readdirSync(base).includes('calls'))
})

test('recovery refuses a nonempty migrated database before pg_restore', (t) => {
  const { run, log } = rehearsal(t)
  const result = run('nonempty')
  const calls = readFileSync(log, 'utf8')
  assert.match(calls, /SELECT count\(\*\) FROM live\.releases/)
  assert.doesNotMatch(calls, /pg_restore/)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /recovery/)
})

test('recovery stops before Docker when openssl emits output but fails', (t) => {
  const { base, run } = rehearsal(t)
  assert.notEqual(run('random').status, 0)
  assert.ok(!readdirSync(base).includes('calls'))
})

test('recovery restores only the verified snapshot even if startup rewrites the source', (t) => {
  const { dir, run, log, backup } = rehearsal(t)
  const result = run('')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(backup, 'utf8'), 'replaced')
  assert.equal(readFileSync(`${log}.restored`, 'utf8'), 'verified')
  assert.deepEqual(readdirSync(dir), ['trusted dump'])
  const calls = readFileSync(log, 'utf8')
  writeFileSync(backup, 'untrusted')
  assert.match(run('').stderr, /snapshot/)
  assert.equal(readFileSync(log, 'utf8'), calls)
})

for (const fault of [
  'container-label',
  'container-name',
  'volume-label',
  'volume-name',
  'network-label',
  'network-name',
  'image-server',
  'image-worker',
  'unavailable',
]) {
  test(`recovery refuses a non-fresh or unverifiable project: ${fault}`, (t) => {
    const { run, log } = rehearsal(t)
    const result = run(fault)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /preflight/)
    assert.doesNotMatch(readFileSync(log, 'utf8'), /compose -f| up | migrate|pg_restore/)
  })
}
