import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import { startAccounts } from '../apps/server/src/accounts.ts'
import { mkdtemp, rm, stat, chmod } from 'node:fs/promises'
import { request, type OutgoingHttpHeaders } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { test, type TestContext } from 'node:test'
import { randomBytes } from 'node:crypto'

const origin = 'https://atlas.example.org'
async function settings(t: TestContext) {
  const dir = await mkdtemp(resolve('.acct-'))
  t.after(() => rm(dir, { recursive: true }))
  return {
    WL_ACCOUNT_SOCKET: resolve(dir, 's'),
    WL_ACCOUNT_ORIGIN: origin,
    WL_ACCOUNT_ISSUER: 'https://issuer.example.org/realms/test',
    WL_ACCOUNT_PASSWORD: randomBytes(32).toString('hex'),
    WL_ACCOUNT_PORT: '5432',
  }
}

test('account companion only binds a private Unix socket with explicit settings', async (t) => {
  const config = await settings(t)
  for (const change of [
    { WL_ACCOUNT_SOCKET: '127.0.0.1:8080' },
    { WL_ACCOUNT_SOCKET: '' },
    { WL_ACCOUNT_ORIGIN: 'http://atlas.example.org' },
    { WL_ACCOUNT_ORIGIN: origin + '/path' },
    { WL_ACCOUNT_ISSUER: '' },
    { WL_ACCOUNT_PASSWORD: '' },
    { WL_ACCOUNT_PORT: '-1' },
  ])
    await assert.rejects(startAccounts({ ...config, ...change }))
  await chmod(resolve(config.WL_ACCOUNT_SOCKET, '..'), 0o755)
  await assert.rejects(startAccounts(config))
  await chmod(resolve(config.WL_ACCOUNT_SOCKET, '..'), 0o750)
  const close = await startAccounts(config)
  t.after(close)
  const socket = await stat(config.WL_ACCOUNT_SOCKET)
  assert.ok(socket.isSocket())
  assert.equal(socket.mode & 0o777, 0o660)
  await assert.rejects(startAccounts(config))
})
const path = '/api/account/v1/profile'
const identity = 'x-worlens-subject'
const browser = {
  host: 'atlas.example.org',
  'sec-fetch-site': 'same-origin',
  [identity]: 'reader-one',
}
const write = { ...browser, origin, 'content-type': 'application/json' }
function call(
  socketPath: string,
  method = 'GET',
  headers: OutgoingHttpHeaders = browser,
  data?: unknown,
  url = path,
) {
  const body = typeof data === 'string' ? data : JSON.stringify(data)
  return new Promise<{ status: number | undefined; body: unknown; create?: string }>(
    (accept, reject) => {
      const req = request(
        {
          socketPath,
          path: url,
          method,
          agent: false,
          headers: {
            ...Object.fromEntries(Object.entries(headers).filter(([, v]) => v !== undefined)),
            ...(body === undefined ? {} : { 'content-length': Buffer.byteLength(body) }),
          },
        },
        (res) => {
          let text = ''
          res.on('error', reject)
          res.on('data', (chunk) => (text += chunk))
          res.on('end', () => {
            try {
              assert.match(res.headers['cache-control'] ?? '', /no-store/)
              assert.equal(res.headers['access-control-allow-origin'], undefined)
              assert.equal(res.headers.location, undefined)
              assert.equal(res.headers['set-cookie'], undefined)
              const reply = { status: res.statusCode, body: JSON.parse(text) }
              Object.defineProperty(reply, 'create', { value: res.headers['x-worlens-create'] })
              accept(reply)
            } catch (error) {
              reject(error)
            }
          })
        },
      )
      req.setTimeout(3000, () => req.destroy(Error('No profile response')))
      req.on('error', reject)
      req.end(body)
    },
  )
}

test('unauthenticated requests cannot use cookies, email, bearer tokens or forwarded identity', async (t) => {
  const config = await settings(t)
  t.after(await startAccounts(config))
  for (const subject of [undefined, '', 'reader one', ['one', 'two'], 'x'.repeat(256)]) {
    const result = await call(config.WL_ACCOUNT_SOCKET, 'GET', {
      ...browser,
      [identity]: subject,
      cookie: 'synthetic',
      authorization: 'synthetic',
      'x-forwarded-user': 'two',
      'x-auth-request-user': 'one',
    })
    assert.deepEqual(result, { status: 401, body: { error: 'unauthorized' } })
  }
})
test('the exact HTTPS site is required, including Origin on every change', async (t) => {
  const config = await settings(t)
  t.after(await startAccounts(config))
  const socket = config.WL_ACCOUNT_SOCKET
  for (const change of [
    { host: 'localhost' },
    { origin: 'null' },
    { origin: 'https://other.example.org' },
    { 'sec-fetch-site': 'same-site' },
    { 'sec-fetch-site': undefined },
  ]) {
    assert.equal((await call(socket, 'GET', { ...browser, ...change })).status, 403)
  }
  for (const method of ['PUT', 'DELETE']) {
    for (const change of [
      { origin: undefined },
      { origin: 'null' },
      { origin: origin + '.invalid' },
      { 'sec-fetch-site': 'cross-site' },
    ])
      assert.equal((await call(socket, method, { ...write, ...change })).status, 403)
    assert.equal(
      (await call(socket, method, { ...write, 'content-type': 'text/plain' })).status,
      415,
    )
  }
  assert.equal((await call(socket, 'OPTIONS', write)).status, 405)
  assert.equal((await call(socket, 'GET', browser, undefined, path + '?user=two')).status, 404)
})
const profile = {
  topics: ['oil'],
  countries: ['IDN'],
  regions: ['asia'],
  formats: ['explainer'],
  level: 'beginner',
  following: ['nickel', 'IDN', 'region-southeast-asia'],
  saved: ['story-123'],
  hidden: [],
}

test('only bounded profile fields and a nonnegative safe version can be written', async (t) => {
  const config = await settings(t)
  t.after(await startAccounts(config))
  const socket = config.WL_ACCOUNT_SOCKET
  for (const payload of [
    '{',
    null,
    [],
    { profile },
    { version: 0, profile, history: [] },
    ...[-1, 0.5, '1', Number.MAX_SAFE_INTEGER + 1].map((version) => ({ version, profile })),
    ...[
      { topics: undefined },
      { countries: ['idn'] },
      { regions: [2] },
      { level: 'expert' },
      { formats: [null] },
      { saved: ['story/1'] },
      { hidden: ['x'.repeat(97)] },
      { following: 'oil' },
      { following: ['IdN'] },
      { history: [] },
      { saved: ['oil', 'oil'] },
      { topics: Array.from({ length: 257 }, (_, i) => 'topic-' + i) },
    ].map((change) => ({ version: 0, profile: { ...profile, ...change } })),
  ])
    assert.equal((await call(socket, 'PUT', write, payload)).status, 400)
  assert.equal((await call(socket, 'DELETE', write, { version: 0, profile })).status, 400)
  assert.equal((await call(socket, 'PUT', write, ' '.repeat(65537))).status, 413)
})

type Pool = { query: (...args: unknown[]) => Promise<unknown> }
const { Pool }: { Pool: { prototype: Pool } } = createRequire(
  new URL('../packages/database/package.json', import.meta.url),
)('pg')

test('creation checks expire after five elapsed minutes despite wall clock changes', async (t) => {
  let wall = Date.parse('2026-01-01T00:00:00Z')
  let elapsed = 1234
  t.mock.method(Date, 'now', () => wall)
  t.mock.method(performance, 'now', () => elapsed)
  let writes = 0
  t.mock.method(Pool.prototype, 'query', async (sql: string) => {
    if (sql.startsWith('SELECT')) return { rows: [] }
    writes++
    return { rows: [{ version: '1', profile }] }
  })
  const config = await settings(t)
  t.after(await startAccounts(config))
  const socket = config.WL_ACCOUNT_SOCKET
  const check = async () => {
    const result = await call(socket)
    assert.equal(result.status, 200)
    assert.ok(result.create)
    return result.create
  }
  const create = (key: string) =>
    call(socket, 'PUT', { ...write, 'x-worlens-create': key }, { version: 0, profile })

  const first = await check()
  wall -= 3600000
  elapsed += 299999
  assert.ok((await check()) === first)
  elapsed++
  assert.deepEqual(await create(first), { status: 409, body: { error: 'conflict' } })
  // Revisit the previously valid instant with the test double to verify removal.
  elapsed--
  wall += 3600000
  assert.equal((await create(first)).status, 409)
  assert.equal(writes, 0)

  const fresh = await check()
  assert.ok(fresh !== first)
  wall += 3600000
  elapsed += 299999
  assert.ok((await check()) === fresh)
  assert.equal((await create(fresh)).status, 200)
  assert.equal((await create(fresh)).status, 409)
  assert.equal(writes, 1)
})

// Deliberate opt-in. Never use a caller's database, credentials, or remote Docker endpoint.
const integration = process.env.WL_TEST_ACCOUNTS === '1' ? test : test.skip
const image =
  'postgis/postgis@sha256:1ac10b2551ba84ae05db8e7da477afcd0a3fede99bcb7705da2ee157390cb095'
type Run = (
  command: string,
  args: string[],
  options: { env: NodeJS.ProcessEnv; input?: string; encoding: 'utf8' },
) => { status: number | null; stdout: string }
async function disposable(t: TestContext, run: Run, wait: (ms: number) => Promise<void> = sleep) {
  // Only inspection needs the caller's context. Never give it a database password.
  const inspected = run(
    'docker',
    ['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'],
    {
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
      encoding: 'utf8',
    },
  )
  if (inspected.status !== 0) throw Error('Docker context inspection failed')
  const host = inspected.stdout.replace(/\r?\n$/, '')
  const socket = host.slice('unix://'.length)
  if (
    !host.startsWith('unix://') ||
    !/^\/[A-Za-z0-9._/-]+$/.test(socket) ||
    socket.length > 107 ||
    resolve(socket) !== socket
  )
    throw Error('Expected a local Docker socket')
  // Run cleanup before settings removes our private Docker home.
  let cleanup: (() => void) | undefined = undefined
  t.after(() => cleanup?.())
  const config = await settings(t)
  const name = 'wl-accounts-' + randomBytes(12).toString('hex')
  const invoke = (args: string[], input?: string) => {
    const env: NodeJS.ProcessEnv = {
      PATH: process.env.PATH,
      HOME: dirname(config.WL_ACCOUNT_SOCKET),
    }
    if (args[0] === 'create') env.POSTGRES_PASSWORD = randomBytes(32).toString('hex')
    return run('docker', ['--host', host, ...args], { env, input, encoding: 'utf8' })
  }
  function docker(args: string[], input?: string) {
    const result = invoke(args, input)
    if (result.status !== 0) throw Error(`Docker ${args[0]} failed for ${name}`)
    return result.stdout.trim()
  }
  assert.ok(Number.parseInt(docker(['version', '--format', '{{.Server.Version}}'])) >= 28)
  const id = docker([
    'create',
    '--name',
    name,
    '--pull=never',
    '--publish',
    '127.0.0.1::5432',
    '--log-driver',
    'none',
    '--tmpfs',
    '/var/lib/postgresql/data',
    '-e',
    'POSTGRES_PASSWORD',
    '-e',
    'POSTGRES_DB=worlens_accounts',
    image,
  ])
  assert.match(id, /^[a-f0-9]{64}$/)
  cleanup = () => {
    docker(['rm', '-fv', id])
    assert.equal(docker(['ps', '-aq', '--filter', `id=${id}`]), '')
  }
  docker(['start', id])
  const endpoint = docker(['port', id, '5432/tcp'])
  assert.match(endpoint, /^127\.0\.0\.1:\d+$/)
  config.WL_ACCOUNT_PORT = endpoint.split(':')[1]
  const probe = [
    'exec',
    id,
    'pg_isready',
    '-h',
    '127.0.0.1',
    '-U',
    'postgres',
    '-d',
    'worlens_accounts',
  ]
  for (let attempt = 1; ; attempt++) {
    if (invoke(probe).status === 0) break
    if (attempt === 60) throw Error(`PostgreSQL did not become ready for ${name}`)
    await wait(250)
  }
  const sql = (input: string) =>
    docker(
      [
        'exec',
        '-i',
        id,
        'psql',
        '-XAtq',
        '-v',
        'ON_ERROR_STOP=1',
        '-U',
        'postgres',
        '-d',
        'worlens_accounts',
      ],
      input,
    )
  assert.equal(sql('SELECT current_database()'), 'worlens_accounts')
  const migration = run(process.execPath, ['apps/server/src/account-schema.ts'], {
    encoding: 'utf8',
    env: {},
  })
  assert.equal(migration.status, 0, 'standalone accounts migration must produce SQL')
  sql(migration.stdout)
  sql(`ALTER ROLE wl_account PASSWORD '${config.WL_ACCOUNT_PASSWORD}'`)
  return { config, sql }
}

const local = 'unix:///run/user/1000/docker.sock'
function dockerSpy(selected = local, readyAfter = 0) {
  const id = 'a'.repeat(64)
  const stages: string[] = []
  const targets: string[] = []
  const run: Run = (command, args, { env }) => {
    if (command === process.execPath) return { status: 0, stdout: '' }
    assert.equal(command, 'docker')
    if (args[0] === 'context') {
      assert.equal(args[1], 'inspect')
      assert.deepEqual(Object.keys(env).sort(), ['HOME', 'PATH'])
      stages.push('inspect')
      const stdout = selected + '\n'
      selected = 'ssh://other.invalid'
      return { status: 0, stdout }
    }
    const pinned = args[0] === '--host'
    const action = args[pinned ? 2 : 0]
    assert.ok(env.HOME && env.HOME !== process.env.HOME, 'isolate Docker config from the caller')
    const keys = ['HOME', 'PATH']
    if (action === 'create') {
      keys.push('POSTGRES_PASSWORD')
      const password = env.POSTGRES_PASSWORD
      assert.ok(password && !args.some((arg) => arg.includes(password)))
    }
    assert.deepEqual(Object.keys(env).sort(), keys)
    const stage = action === 'exec' ? (args.includes('pg_isready') ? 'ready' : 'sql') : action
    stages.push(stage)
    targets.push(pinned ? args[1] : (env.DOCKER_HOST ?? selected))
    if (stage === 'rm') assert.deepEqual(args.slice(-2), ['-fv', id])
    if (stage === 'ps') assert.equal(args.at(-1), `id=${id}`)
    const replies: Record<string, string> = {
      version: '28.0.0',
      create: id,
      start: '',
      port: '127.0.0.1:12345',
      ready: '',
      sql: 'worlens_accounts',
      rm: '',
      ps: '',
    }
    assert.ok(Object.hasOwn(replies, stage))
    return { status: stage === 'ready' && readyAfter-- > 0 ? 1 : 0, stdout: replies[stage] }
  }
  function checkThroughCleanup(t: TestContext, operations: string[]) {
    selected = 'tcp://another.invalid:2376'
    t.after(() => {
      const expected = ['version', 'create', 'start', 'port', ...operations, 'rm', 'ps']
      assert.deepEqual(stages, ['inspect', ...expected])
      assert.deepEqual(
        targets,
        expected.map(() => local),
      )
    })
  }
  return { run, stages, checkThroughCleanup }
}

test('disposable Docker stays on the inspected socket across context changes through cleanup', async (t) => {
  const spy = dockerSpy(local, 1)
  const { sql } = await disposable(t, spy.run, async () => {})
  sql('SELECT 1')
  spy.checkThroughCleanup(t, ['ready', 'ready', 'sql', 'sql', 'sql', 'sql'])
})

test('disposable Docker rejects ambiguous or nonlocal endpoints before any daemon call', async (t) => {
  for (const host of [
    'unix://remote.invalid/socket',
    'unix://',
    'unix:///',
    'unix:////host/socket',
    'unix:///run/../socket',
    'unix:///run/',
    'unix:///run/socket?query',
    `${local}#fragment`,
    `${local}\n${local}`,
    `${local} `,
    `${local}\0`,
    `unix:///${'x'.repeat(108)}`,
    '',
    'tcp://127.0.0.1:2376',
    'ssh://other.invalid',
  ]) {
    const spy = dockerSpy(host)
    await assert.rejects(disposable(t, spy.run), /^Error: Expected a local Docker socket$/)
    assert.deepEqual(spy.stages, ['inspect'])
  }
})

test('disposable Docker stops before SQL and verifies removal when PostgreSQL never becomes ready', async (t) => {
  const spy = dockerSpy(local, Infinity)
  await assert.rejects(
    disposable(t, spy.run, async () => {}),
    /PostgreSQL did not become ready/,
  )
  spy.checkThroughCleanup(t, Array(60).fill('ready'))
})

// Pause one real query either before PostgreSQL sees it or after it returns a snapshot.
function pauseQuery(t: TestContext, when: 'before' | 'after') {
  const query = Pool.prototype.query
  let pause!: () => void, resume!: () => void
  const paused = new Promise<void>((resolve) => (pause = resolve))
  const resumed = new Promise<void>((resolve) => (resume = resolve))
  t.mock.method(
    Pool.prototype,
    'query',
    async function (this: Pool, ...args: unknown[]) {
      const result = when === 'after' ? await query.apply(this, args) : undefined
      pause()
      await resumed
      return when === 'before' ? query.apply(this, args) : result
    },
    { times: 1 },
  )
  return { paused, resume }
}

integration('disposable PostgreSQL account companion', async (t) => {
  const { config, sql } = await disposable(t, spawnSync)
  await t.test('private schema has a dedicated restricted runtime role', () => {
    sql('CREATE ROLE outsider')
    assert.equal(sql(`SELECT count(*) FROM pg_sequences WHERE schemaname='accounts'`), '0')
    assert.equal(
      sql(`SELECT has_schema_privilege('outsider','accounts','USAGE'),
    has_table_privilege('outsider','accounts.profiles','SELECT'),
    has_schema_privilege('wl_account','accounts','CREATE'),
    has_table_privilege('wl_account','accounts.profiles','TRUNCATE'),
    has_table_privilege('wl_account','accounts.profiles','SELECT')`),
      'f|f|f|f|t',
    )
  })
  const socket = config.WL_ACCOUNT_SOCKET
  const empty = { status: 200, body: { version: 0, profile: null } }
  await t.test('reading an absent profile creates no data', async (t) => {
    t.after(await startAccounts(config))
    assert.deepEqual(await call(socket), empty)
    assert.equal(sql('SELECT count(*) FROM accounts.profiles'), '0')
  })
  await t.test(
    'ambiguous revisions and duplicate fields cannot create, replace or erase a copy',
    async (t) => {
      t.after(await startAccounts(config))
      const owner = { ...write, [identity]: 'raw-json' }
      const checked = await call(socket, 'GET', owner)
      const headers = { ...owner, 'x-worlens-create': checked.create }
      const copy = JSON.stringify(profile)
      const invalid = { status: 400, body: { error: 'invalid_request' } }
      for (const token of ['1e-999', '-0', '0.0', '0e0']) {
        assert.deepEqual(
          await call(socket, 'PUT', headers, `{"version":${token},"profile":${copy}}`),
          invalid,
        )
        assert.deepEqual(await call(socket, 'GET', owner), empty)
      }
      // Ordinary JSON whitespace, member order and escaped names remain valid.
      const saved = await call(
        socket,
        'PUT',
        headers,
        `{ "profile": ${copy}, "ver\\u0073ion" : 0 }`,
      )
      assert.equal(saved.status, 200)
      const v = (saved.body as { version: number }).version
      const changed = JSON.stringify({ ...profile, level: 'advanced' })
      for (const fields of [
        `"version":${v}.00000000000000001`,
        `"version":${v}00000000000000001e-17`,
        `"version":0,"ver\\u0073ion":${v}`,
        `"version":${v},"version":${v}`,
      ]) {
        assert.deepEqual(
          await call(socket, 'PUT', owner, `{${fields},"profile":${changed}}`),
          invalid,
        )
        assert.deepEqual(await call(socket, 'GET', owner), saved)
        assert.deepEqual(await call(socket, 'DELETE', owner, `{${fields}}`), invalid)
        assert.deepEqual(await call(socket, 'GET', owner), saved)
      }
      for (const fields of [
        `"profile":null,"profile":${changed}`,
        `"profile":{"lev\\u0065l":"",${changed.slice(1)}`,
      ]) {
        assert.deepEqual(await call(socket, 'PUT', owner, `{"version":${v},${fields}}`), invalid)
        assert.deepEqual(await call(socket, 'GET', owner), saved)
      }
      assert.deepEqual(await call(socket, 'DELETE', owner, { version: v }), empty)
    },
  )
  await t.test(
    'claim the ticket before a delayed insert can race a duplicate and erasure',
    async (t) => {
      t.after(await startAccounts(config))
      const owner = { ...write, [identity]: 'delayed-create' }
      const checked = await call(socket, 'GET', owner)
      const headers = { ...owner, 'x-worlens-create': checked.create }
      const body = { version: 0, profile }
      const gate = pauseQuery(t, 'before')
      const first = call(socket, 'PUT', headers, body)
      assert.equal(await Promise.race([gate.paused, first]), undefined)
      const during = await call(socket, 'GET', owner)
      const duplicate = await call(socket, 'PUT', headers, body)
      const erase = (reply: typeof checked) =>
        call(socket, 'DELETE', owner, { version: (reply.body as { version: number }).version })
      if (duplicate.status === 200) await erase(duplicate)
      gate.resume()
      const created = await first
      assert.equal(created.status, 200)
      if (duplicate.status !== 200) assert.deepEqual(await erase(created), empty)
      assert.deepEqual(await call(socket, 'GET', owner), empty, 'erased profile must stay absent')
      assert.equal(duplicate.status, 409)
      assert.equal(during.create, undefined)
      assert.equal((await call(socket, 'PUT', headers, body)).status, 409)
    },
  )
  await t.test(
    'an empty GET delayed across creation and erasure cannot issue a ticket',
    async (t) => {
      t.after(await startAccounts(config))
      const owner = { ...write, [identity]: 'delayed-read' }
      const checked = await call(socket, 'GET', owner)
      const gate = pauseQuery(t, 'after')
      const pending = call(socket, 'GET', owner)
      assert.equal(await Promise.race([gate.paused, pending]), undefined)
      const created = await call(
        socket,
        'PUT',
        { ...owner, 'x-worlens-create': checked.create },
        { version: 0, profile },
      )
      const erased = await call(socket, 'DELETE', owner, {
        version: (created.body as { version: number }).version,
      })
      gate.resume()
      const stale = await pending
      assert.equal(created.status, 200)
      assert.deepEqual(erased, empty)
      assert.equal(stale.status, 409)
      assert.equal(stale.create, undefined)
      const fresh = await call(socket, 'GET', owner)
      assert.ok(fresh.create && fresh.create !== checked.create)
    },
  )
  await t.test(
    'concurrent creates and replacements commit exactly once per version and owner',
    async (t) => {
      const close = await startAccounts(config)
      try {
        let version = 0
        const initial = await call(socket)
        const createHeaders = { ...write, 'x-worlens-create': initial.create }
        const body = { version, profile: { ...profile, following: ['nickel'] } }
        assert.equal(
          (await call(socket, 'PUT', write, body)).status,
          409,
          'creation requires a fresh account check',
        )
        assert.equal(
          (await call(socket, 'PUT', { ...createHeaders, [identity]: 'reader-two' }, body)).status,
          409,
          'cannot create on a different empty account',
        )
        for (const level of ['beginner', 'advanced']) {
          const body = { version, profile: { ...profile, level } }
          const results = await Promise.all([
            call(socket, 'PUT', createHeaders, body),
            call(socket, 'PUT', createHeaders, body),
          ])
          assert.deepEqual(results.map((r) => r.status).sort(), [200, 409])
          const saved = await call(socket)
          assert.deepEqual(
            results.find((r) => r.status === 200),
            saved,
          )
          assert.deepEqual(results.find((r) => r.status === 409)?.body, { error: 'conflict' })
          const next = (saved.body as { version: number }).version
          assert.ok(Number.isSafeInteger(next) && next > 0 && next !== version)
          assert.deepEqual(saved.body, { version: next, profile: body.profile })
          version = next
        }
        assert.deepEqual(await call(socket, 'GET', { ...browser, [identity]: 'reader-two' }), empty)
        assert.equal(
          (await call(socket, 'PUT', { ...write, [identity]: 'reader-two' }, { version, profile }))
            .status,
          409,
        )
        assert.equal(sql('SELECT count(*) FROM accounts.profiles'), '1')
      } finally {
        await close()
      }
      t.after(await startAccounts({ ...config, WL_ACCOUNT_ISSUER: 'https://other.example.org' }))
      assert.deepEqual(await call(socket), empty)
    },
  )
  await t.test(
    'deletion removes the row and stale writes cannot change a different live account or recreation',
    async (t) => {
      t.after(await startAccounts(config))
      const other = { ...write, [identity]: 'reader-two' }
      const create = { version: 0, profile }
      const version = (value: unknown) => {
        assert.ok(
          value &&
            typeof value === 'object' &&
            'version' in value &&
            typeof value.version === 'number' &&
            value.version > 0,
        )
        return value.version
      }
      const first = version((await call(socket)).body)
      const checked = await call(socket, 'GET', other)
      const second = await call(
        socket,
        'PUT',
        { ...other, 'x-worlens-create': checked.create },
        create,
      )
      assert.equal(second.status, 200)
      assert.notEqual(version(second.body), first)
      for (const stale of [0, first]) {
        assert.equal(
          (await call(socket, 'PUT', other, { version: stale, profile: { ...profile, level: '' } }))
            .status,
          409,
        )
        assert.equal((await call(socket, 'DELETE', other, { version: stale })).status, 409)
      }
      assert.deepEqual(await call(socket, 'GET', other), second)
      assert.deepEqual(await call(socket, 'DELETE', write, { version: first }), empty)
      assert.deepEqual(await call(socket), empty)
      assert.equal(sql('SELECT count(*) FROM accounts.profiles'), '1')
      assert.equal((await call(socket, 'PUT', write, { version: first, profile })).status, 409)
      assert.deepEqual(await call(socket, 'DELETE', write, { version: 0 }), empty)
      const recreated = await call(
        socket,
        'PUT',
        { ...write, 'x-worlens-create': (await call(socket)).create },
        create,
      )
      assert.notEqual(version(recreated.body), first)
      assert.equal((await call(socket, 'DELETE', write, { version: first })).status, 409)
      assert.equal((await call(socket, 'PUT', write, { version: first, profile })).status, 409)
      assert.deepEqual(await call(socket), recreated)
    },
  )
  await t.test(
    'standalone listener recovers from database loss without output and closes cleanly',
    async (t) => {
      const child = spawn(process.execPath, ['apps/server/src/accounts.ts'], {
        env: config,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      const finished = once(child, 'exit')
      t.after(async () => {
        if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
        await finished
      })
      let output = 0
      for (const stream of [child.stdout, child.stderr])
        stream.on('data', (data) => (output += data.length))
      for (let i = 0; i < 60 && child.exitCode === null; i++) {
        if (
          await stat(socket).then(
            (s) => (s.mode & 0o777) === 0o660,
            () => false,
          )
        )
          break
        await sleep(50)
      }
      assert.equal(child.exitCode, null, 'standalone service must stay up')
      const before = await call(socket)
      assert.equal(before.status, 200)
      sql(
        `ALTER ROLE wl_account NOLOGIN; SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename='wl_account'`,
      )
      assert.deepEqual(await call(socket), { status: 503, body: { error: 'unavailable' } })
      sql('ALTER ROLE wl_account LOGIN')
      assert.deepEqual(await call(socket), before)
      child.kill('SIGTERM')
      assert.deepEqual(await finished, [0, null])
      assert.equal(output, 0)
      await assert.rejects(stat(socket), { code: 'ENOENT' })
    },
  )
})
