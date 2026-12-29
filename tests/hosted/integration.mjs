// No connection strings or Compose overrides from the caller. Never clean up an existing project.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const project = 'wl42hosted-' + randomBytes(12).toString('hex')
assert.match(project, /^wl42hosted-[0-9a-f]{24}$/, 'Use a fresh disposable project per run')
const cwd = fileURLToPath(new URL('../..', import.meta.url))
const secret = () => randomBytes(32).toString('hex')
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  COMPOSE_DISABLE_ENV_FILE: '1',
  WL_ADMIN_PASSWORD: secret(),
  WL_READER_PASSWORD: secret(),
  WL_WRITER_PASSWORD: secret(),
  WL_PORT: '0',
}
const prefix = ['compose', '-f', 'compose.yaml', '-p', project]
const passwords = [env.WL_ADMIN_PASSWORD, env.WL_READER_PASSWORD, env.WL_WRITER_PASSWORD]
function run(args, input) {
  const result = spawnSync('docker', args, { cwd, env, input, maxBuffer: 32 * 1024 * 1024 })
  if (result.error) throw Error(`Docker process failed in ${project}: ${result.error.code}`)
  for (const password of passwords) {
    assert.ok(!result.stderr.includes(password), 'Password in Docker diagnostics')
    if (args[prefix.length] !== 'config')
      assert.ok(!result.stdout.includes(password), 'Password in Docker output')
  }
  return result
}
function invoke(args, input) {
  // Never attach command arguments, expanded configuration or process output to an error.
  const result = run(args, input)
  if (result.status !== 0) {
    const operation = args[0] === 'compose' ? args[prefix.length] : args[0]
    throw Error(`Docker ${operation} failed (${result.status ?? result.signal}) in ${project}`)
  }
  return result.stdout
}
const docker = (...args) => invoke(args).toString().trim()
const compose = (...args) => docker(...prefix, ...args)
function records(lines) {
  try {
    return lines.split('\n').map((line) => JSON.parse(line))
  } catch {
    throw Error('Invalid structured application log')
  }
}
const sql = (query) =>
  compose(
    'exec',
    '-T',
    'db',
    'psql',
    '-XAt',
    '-v',
    'ON_ERROR_STOP=1',
    '-U',
    'postgres',
    '-d',
    'worlens',
    '-c',
    query,
  )
// Cover both generations, including check timestamps and data outside the sampled HTTP responses.
function fingerprint() {
  return sql(`SELECT jsonb_build_object(
    'state', (SELECT to_jsonb(s) FROM live.state s),
    'releases', (SELECT jsonb_agg(r ORDER BY digest) FROM live.releases r),
    'countries', (SELECT md5(string_agg(c::text, '' ORDER BY digest,id)) FROM live.countries c),
    'topics', (SELECT md5(string_agg(t::text, '' ORDER BY digest,id)) FROM live.topics t),
    'observations', (SELECT md5(string_agg(o::text, '' ORDER BY digest,topic,country,year)) FROM live.observations o))`)
}
function latency(samples) {
  const sorted = samples.toSorted((a, b) => a - b)
  const rank = (p) => Number(sorted[Math.ceil(sorted.length * p) - 1].toFixed(2))
  return { p50: rank(0.5), p95: rank(0.95) }
}
assert.deepEqual(latency(Array.from({ length: 20 }, (_, i) => 20 - i)), { p50: 10, p95: 19 })
async function measure(path, request, validate) {
  const concurrency = 4
  const samples = []
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      validate(await request()) // Warm up each client; never count a failed request as fast.
      for (let i = 0; i < 20; i++) {
        const start = performance.now()
        const body = await request()
        const ms = performance.now() - start
        validate(body)
        samples.push(ms)
      }
    }),
  )
  assert.equal(samples.length, concurrency * 20)
  console.log(
    JSON.stringify({
      event: 'http_smoke',
      path,
      concurrency,
      samples: samples.length,
      unit: 'ms',
      ...latency(samples),
    }),
  )
}
assert.match(docker('context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'), /^unix:\/\//)
function checkEmpty() {
  for (const type of ['container', 'volume', 'network']) {
    const args = type === 'container' ? ['-a'] : []
    if (
      docker(
        type,
        'ls',
        ...args,
        '-q',
        '--filter',
        `label=com.docker.compose.project=${project}`,
      ) ||
      docker(type, 'ls', ...args, '-q', '--filter', `name=${project}`)
    )
      throw Error(`Unexpected ${type} for ${project}`)
  }
  assert.equal(appImages().length, 0, `Unexpected image for ${project}`)
}
function appImages() {
  return ['server', 'worker']
    .map((name) => `${project}-${name}:latest`)
    .filter((tag) => docker('image', 'ls', '-q', tag))
}
checkEmpty()
const { services, volumes, networks } = JSON.parse(compose('config', '--format', 'json'))
assert.equal(volumes.atlas.name, `${project}_atlas`)
assert.ok(!volumes.atlas.external && networks.default.internal)
for (const [name, network] of Object.entries(networks))
  assert.ok(!network.external && network.name === `${project}_${name}`)
for (const [name, service] of Object.entries(services)) {
  assert.ok(!service.container_name && !service.network_mode)
  if (service.build) assert.ok(!service.image)
  if (name !== 'server') assert.ok(!service.ports)
}
assert.equal(services.server.ports.length, 1)
const [binding] = services.server.ports
assert.equal(binding.host_ip, '127.0.0.1')
assert.equal(binding.target, 8080)
assert.equal(Number(binding.published ?? 0), 0)
console.log(`Disposable project: ${project}`)
function cleanup() {
  compose('down', '--volumes', '--timeout', '10')
  for (const tag of appImages()) docker('image', 'rm', tag)
  checkEmpty()
  console.log(`Removed test project and app images: ${project}`)
}
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    cleanup()
    process.exit(1)
  })
try {
  compose('build', 'worker', 'server')
  assert.equal(appImages().length, 2)
  // Exercise explicit editions without joining any network, contacting a database
  // or reading the host's provider configuration. All inputs live on tmpfs.
  console.log(
    docker(
      'run',
      '--rm',
      '--network',
      'none',
      '--read-only',
      '--tmpfs',
      '/data/updates:uid=1000,gid=1000,mode=0700,size=4m',
      '--tmpfs',
      '/var/lib/worlens-indicators:uid=1000,gid=1000,mode=0700,size=4m',
      '-v',
      `${cwd}/tests/hosted/updates.mjs:/app/tests/hosted/updates.mjs:ro`,
      `${project}-server:latest`,
      'node',
      'tests/hosted/updates.mjs',
    ),
  )
  compose('up', '--wait', 'db')
  compose('run', '--rm', '--no-deps', 'migrate')
  compose('run', '--rm', '--no-deps', 'migrate')
  compose('up', '--no-deps', '-d', 'server')
  let address = compose('port', 'server', '8080')
  assert.match(address, /^127\.0\.0\.1:[1-9]\d{0,4}$/)
  const get = (path, method = 'GET') =>
    fetch(`http://${address}${path}`, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
  const live = '/api/live/v1/'
  async function waitFor(path, status) {
    for (let i = 0; i < 30; i++) {
      const response = await get(path).catch(() => null)
      await response?.body?.cancel()
      if (response?.status === status) return
      await sleep(250)
    }
    throw Error('Unexpected status at ' + path)
  }
  await waitFor('/healthz', 200)
  assert.equal((await get('/readyz')).status, 503)
  assert.equal((await get(live + 'topics')).status, 503)
  const compare = async (path, file) => {
    const response = await get(path)
    assert.equal(response.status, 200)
    assert.ok(
      readFileSync(`${cwd}/out/${file}`).equals(Buffer.from(await response.arrayBuffer())),
      path,
    )
  }
  await compare('/', 'hosted/index.html')
  assert.match(
    (await get('/', 'HEAD')).headers.get('content-security-policy'),
    /connect-src 'self';/,
  )
  await compare('/api/v1/oil.json', 'public-extra/api/v1/oil.json')
  await compare('/api/v1/', 'public-extra/api/v1/index.html')
  await compare('/api/v1/places/IDN.json', 'public-extra/api/v1/places/IDN.json')
  await compare('/embed/nickel/', 'public-extra/embed/nickel/index.html')
  for (const name of [
    'earthquakes',
    'news',
    'indicators',
    'reporting',
    'updates/brief',
    'updates/indicators',
    'markets',
  ]) {
    const disabled = await get(live + name)
    assert.equal(disabled.status, 404)
    assert.match(disabled.headers.get('cache-control'), /no-store/)
  }
  for (const path of ['/api/v1/profile?country=IDN', live + 'countries/indonesia']) {
    const response = await get(path)
    assert.equal(response.status, 200, path)
    const profile = await response.json()
    assert.equal(profile.historical, true)
    assert.equal(profile.id, 'IDN')
    assert.equal(await (await get(path, 'HEAD')).text(), '')
  }
  assert.equal((await get('/evidence/v1.json')).status, 404)
  assert.equal((await get('/api/v1/profile?country=IDN&country=IDN')).status, 400)
  const marker = secret()
  sql(`COMMENT ON DATABASE worlens IS '${marker}'`)
  console.log(
    compose(
      'run',
      '--rm',
      '--no-deps',
      '-T',
      '-e',
      `WL_FEED_TEST_MARKER=${marker}`,
      // The worker root is read-only. Use the container's private tmpfs for
      // the disposable news edition, keeping the production mounts unchanged.
      '-e',
      'TMPDIR=/dev/shm',
      '-e',
      'WL_READER_PASSWORD',
      '-v',
      `${cwd}/tests/hosted/feeds.test.ts:/app/tests/hosted/feeds.test.ts:ro`,
      'worker',
      'node',
      '--test',
      'tests/hosted/feeds.test.ts',
    ),
  )
  console.log(
    compose(
      'run',
      '--rm',
      '--no-deps',
      '-T',
      '-e',
      `WL_TEST_MARKER=${marker}`,
      '-e',
      'WL_READER_PASSWORD',
      '-v',
      `${cwd}/tests/hosted/publication.ts:/app/tests/hosted/publication.ts:ro`,
      'worker',
      'node',
      '--test',
      'tests/hosted/publication.ts',
    ),
  )
  await waitFor('/readyz', 200)
  const json = async (path) => {
    const response = await get(live + path)
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.ok(response.headers.has('x-request-id'))
    const body = await response.json()
    assert.equal(body.version, 1)
    assert.match(body.generation, /^[a-f0-9]{64}$/)
    return body
  }
  const before = await json('freshness')
  const baseline = fingerprint()
  for (const path of ['topics', 'sources', 'countries', 'observations?topic=oil', 'freshness']) {
    assert.equal((await json(path)).generation, before.generation)
    const head = await get(live + path, 'HEAD')
    assert.equal(head.status, 200, path)
    assert.equal(await head.text(), '')
    assert.match(head.headers.get('cache-control'), /no-store/)
  }
  const oil = JSON.parse(readFileSync(`${cwd}/out/public-extra/api/v1/oil.json`))
  const readPath = 'observations?topic=oil&country=IDN&year=2025'
  await measure(
    live + readPath,
    () => json(readPath),
    (body) => {
      assert.equal(body.generation, before.generation)
      assert.equal(body.items.length, 1)
      assert.equal(body.items[0].value, oil.rows.IDN['2025'])
      assert.equal(body.items[0].country, 'IDN')
      assert.equal(body.items[0].year, '2025')
    },
  )
  await measure(
    live + 'freshness',
    () => json('freshness'),
    (body) => assert.deepEqual(body, before),
  )
  await measure(
    '/readyz',
    async () => {
      const response = await get('/readyz')
      assert.equal(response.status, 200)
      return response.json()
    },
    (body) => assert.equal(body.ok, true),
  )
  assert.ok(fingerprint() === baseline, 'GET/HEAD changed the publication')
  console.log('Verified unchanged publication across GET/HEAD and load')

  // Stop only this project's database, with the HTTP reader and its pool still running.
  const instance = () =>
    docker('inspect', '--format', '{{.Id}} {{.State.StartedAt}}', compose('ps', '-q', 'server'))
  const original = instance()
  const logged = await get(live + 'freshness')
  assert.deepEqual(await logged.json(), before)
  compose('stop', 'db')
  assert.equal((await get('/healthz')).status, 200)
  for (const path of ['/readyz', live + readPath, live + 'freshness']) {
    const response = await get(path)
    assert.equal(response.status, 503, path)
    assert.deepEqual(await response.json(), { error: 'unavailable' })
    assert.equal((await get(path, 'HEAD')).status, 503, path)
  }
  await compare('/', 'hosted/index.html')
  assert.equal((await get('/api/v1/profile?country=IDN')).status, 200)
  await compare('/api/v1/oil.json', 'public-extra/api/v1/oil.json')
  compose('up', '--wait', 'db')
  await waitFor('/readyz', 200)
  assert.deepEqual(await json('freshness'), before)
  assert.equal((await json(readPath)).items[0].value, oil.rows.IDN['2025'])
  assert.equal(instance(), original, 'HTTP server restarted during DB outage')
  console.log('Verified database outage, static fallback and recovery without a server restart')

  // Age validation, not observations. The default interval is one hour.
  assert.equal(before.overdue, false)
  sql(
    `UPDATE live.releases SET checked_at=now()-interval '3 hours' WHERE digest=(SELECT active FROM live.state)`,
  )
  const aged = await json('freshness')
  assert.equal(aged.overdue, true)
  assert.equal(aged.generation, before.generation)
  assert.equal((await get('/readyz')).status, 200)
  compose('up', '-d', '--no-deps', 'worker')
  for (let i = 0; i < 30 && (await json('freshness')).checkedAt === aged.checkedAt; i++)
    await sleep(250)
  const fresh = await json('freshness')
  assert.notEqual(fresh.checkedAt, before.checkedAt)
  assert.ok(Date.parse(fresh.checkedAt) > Date.parse(before.checkedAt))
  assert.equal(fresh.overdue, false)
  assert.equal(fresh.generation, before.generation)
  assert.equal(fresh.publishedAt, before.publishedAt)
  assert.equal(fresh.historical, true)
  assert.equal((await json('topics?id=oil')).items[0].definition, oil.definition)
  assert.equal((await json('sources?id=oil')).items[0].credit, oil.credit)
  assert.equal((await json('countries?id=IDN')).items[0].name, 'Indonesia')
  const nearest = await json('countries?lat=-1&lon=114&limit=2')
  assert.equal(nearest.items.length, 2)
  assert.ok(nearest.items[0].distanceKm < nearest.items[1].distanceKm)
  const obs = await json(readPath)
  assert.equal(obs.items[0].value, oil.rows.IDN['2025'])
  assert.equal(obs.topic.unit, oil.unit)
  assert.equal(obs.topic.credit, oil.credit)
  assert.equal((await json('observations?topic=oil&country=AFG&year=2020')).items[0].value, 0)
  assert.deepEqual((await json('observations?topic=oil&year=1900')).items, [])
  assert.equal((await get(live + 'observations?topic=oil&topic=oil')).status, 400)
  assert.equal((await get(live + 'observations?topic=missing')).status, 404)
  assert.equal((await get(live + 'topics', 'POST')).status, 405)
  assert.equal((await get(live + 'topics', 'HEAD')).status, 200)
  for (const path of [
    '/package.json',
    '/api/v1/../../package.json',
    '/api/v1/%2e%2e%2fpackage.json',
    '/out/index.html',
  ])
    assert.equal((await get(path)).status, 404)
  compose(
    'exec',
    '-T',
    'server',
    'node',
    '--input-type=module',
    '-e',
    `
    import assert from 'node:assert/strict'; import {database} from './packages/database/src/index.ts';
    const pool=database('reader');
    await assert.rejects(pool.query('select * from live.releases'),{code:'42501'});
    await assert.rejects(pool.query('delete from live.state'),{code:'42501'});
    await assert.rejects(pool.query('create table live.forbidden(i int)'),{code:'42501'});
    await pool.end()`,
  )
  const worker = (mode, ...options) => [
    'run',
    '--rm',
    '--no-deps',
    '-T',
    ...options,
    'worker',
    'node',
    'apps/worker/src/main.ts',
    mode,
  ]
  const task = (mode) => compose(...worker(mode))
  const invalid = run([
    ...prefix,
    ...worker(
      'once',
      '-v',
      `${cwd}/out/public-extra/api/v1/index.json:/app/out/public-extra/api/v1/oil.json:ro`,
    ),
  ])
  assert.equal(invalid.status, 1)
  // Compose may write container lifecycle notices before the worker's JSON event.
  const failures = records(
    invalid.stderr
      .toString()
      .split('\n')
      .filter((line) => line.startsWith('{'))
      .join('\n'),
  )
  assert.ok(
    failures.some(
      (entry) =>
        entry.event === 'refresh_failed' && entry.category === 'validation' && entry.ms >= 0,
    ),
  )
  const failed = await json('freshness')
  assert.equal(failed.checkFailed, true)
  assert.ok(Date.parse(failed.attemptedAt) > Date.parse(fresh.attemptedAt))
  assert.equal(failed.checkedAt, fresh.checkedAt)
  assert.equal(failed.generation, fresh.generation)
  assert.equal((await get('/readyz')).status, 200)
  assert.deepEqual((await json(readPath)).items, obs.items)
  task('once')
  assert.equal((await json('freshness')).checkFailed, false)
  task('rollback')
  const previous = await json('freshness')
  assert.equal(previous.paused, true)
  assert.notEqual(previous.generation, fresh.generation)
  task('resume')
  task('once')
  assert.equal((await json('freshness')).generation, fresh.generation)
  const canary = `ignored-${randomBytes(8).toString('hex')}`
  assert.equal((await get(live + 'freshness?' + canary)).status, 400)
  const logs = (service) => {
    const lines = compose('logs', '--no-log-prefix', '--no-color', service)
    assert.ok(!lines.includes(canary), `Query string in ${service} logs`)
    return records(lines)
  }
  const requests = logs('server').filter(
    (entry) => entry.event === 'request' && entry.route === 'freshness',
  )
  assert.ok(
    requests.some(
      (entry) =>
        entry.requestId === logged.headers.get('x-request-id') &&
        entry.status === 200 &&
        entry.ms >= 0,
    ),
  )
  assert.ok(requests.some((entry) => entry.status === 503))
  assert.ok(requests.some((entry) => entry.status === 400))
  assert.ok(
    logs('worker').some(
      (entry) => entry.event === 'refresh' && entry.result === 'unchanged' && entry.ms >= 0,
    ),
  )
  console.log('Verified overdue, failed and successful refresh signals and request logs')
  console.log('Verified HTTP, background refresh, fallback, rollback and reader restrictions')

  // Keep the dump in memory and restore it to a new disposable volume, never to its source.
  const transfer = (args, input) => invoke([...prefix, 'exec', '-T', 'db', ...args], input)
  const saved = fingerprint()
  const backup = transfer(['pg_dump', '-U', 'postgres', '-Fc', '-n', 'live', 'worlens'])
  compose('down', '--volumes')
  compose('up', '--wait', 'db')
  compose('run', '--rm', '--no-deps', 'migrate')
  assert.equal(sql('SELECT count(*) FROM live.releases'), '0', 'Restore target is not empty')
  transfer(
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
    backup,
  )
  assert.ok(fingerprint() === saved, 'Restored data or publication state differs from backup')
  compose('up', '-d', '--wait', '--wait-timeout', '90')
  address = compose('port', 'server', '8080')
  assert.match(address, /^127\.0\.0\.1:[1-9]\d{0,4}$/)
  const restored = await json('freshness')
  assert.equal(restored.generation, fresh.generation)
  assert.equal(restored.publishedAt, fresh.publishedAt)
  assert.deepEqual((await json(readPath)).items, obs.items)
  console.log('Verified clean restore and Compose startup')
  if (process.argv.includes('--browser')) {
    const { chromium } = await import('@playwright/test')
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
    })
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.route('**/*', (route) =>
        new URL(route.request().url()).origin === `http://${address}`
          ? route.continue()
          : route.abort(),
      )
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [1440, 920],
      ]) {
        await page.setViewportSize({ width, height })
        for (const lang of ['en', 'id']) {
          await page.goto(`http://${address}/?lang=${lang}#daily`)
          await page.locator('#askPopulation [data-guess]').first().click()
          await page.locator('#discover[data-winner]').waitFor()
          await page.locator('#compareAnswer').click()
          await page.locator('.pair').first().waitFor()
          assert.equal(await page.locator('html').getAttribute('lang'), lang)
        }
      }
      const generation = await page.evaluate(
        async () => (await (await fetch('/api/live/v1/freshness')).json()).generation,
      )
      assert.equal(generation, restored.generation)
      for (const lang of ['en', 'id']) {
        await page.goto(`http://${address}/?lang=${lang}#topic=oil&country=IDN&year=2025`)
        await page.locator('#utilities').click()
        await page.locator('#checkEdition').click()
        await page
          .locator('#editionResult')
          .filter({ hasText: lang === 'id' ? 'sesuai' : 'matches' })
          .waitFor()
        assert.ok(
          (await page.locator('#editionResult').textContent()).includes(
            `IDN · 2025 · ${oil.rows.IDN['2025'].toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: 15 })}`,
          ),
        )
      }
      assert.deepEqual(errors, [])
      console.log('Verified bilingual atlas at three widths')
    } finally {
      await browser.close()
    }
  }
} finally {
  cleanup()
}
