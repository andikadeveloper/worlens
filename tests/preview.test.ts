import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const options = {
  keys: [randomBytes(32).toString('hex')],
  demo: 'DEMO',
  atlas: 'PRIVATE',
  gate: 'GATE',
}
const local = 'http://127.0.0.1:'
const dedicatedOrigin = 'http://127.0.0.1:4311'
for (const port of [1, 4312, 65535]) {
  test(`rejects non-dedicated story port ${port}`, async () => {
    const path = '../scripts/preview.mjs'
    const { preview } = await import(path)
    assert.throws(() => preview({ ...options, storyOrigin: local + port }), /local story service/)
  })
}

test('only an omitted origin or the exact dedicated story endpoint is allowed', async () => {
  const path = '../scripts/preview.mjs'
  const { preview } = await import(path)
  for (const storyOrigin of [
    local + '99999',
    local + '65536',
    local + '0',
    local + '00000',
    dedicatedOrigin + '/',
    'http://localhost:4311',
    [dedicatedOrigin],
    0,
    false,
    null,
    '',
    undefined,
  ])
    assert.throws(() => preview({ ...options, storyOrigin }), /local story service/)
  assert.doesNotThrow(() => preview(options))
  assert.doesNotThrow(() => preview({ ...options, storyOrigin: dedicatedOrigin, port: 8080 }))
})

test('listener port 4311 is reserved only when stories are enabled', async () => {
  const path = '../scripts/preview.mjs'
  const { preview, readSnapshot } = await import(path)
  const config = { ...options, port: 4311, storyOrigin: dedicatedOrigin }
  assert.doesNotThrow(() => preview({ ...options, port: 4311 }))
  assert.throws(() => readSnapshot(config), /listener port/)
  assert.throws(() => preview(config), /listener port/)
})

test('invalid configuration fails before snapshot I/O', async () => {
  const path = '../scripts/preview.mjs'
  const { readSnapshot } = await import(path)
  const config = {
    keys: options.keys,
    port: 8080,
    snapshot: '/missing-preview-snapshot.json',
    sha256: 'a'.repeat(64),
  }
  for (const snapshot of ['relative.json', null, 0, ['/file']])
    assert.throws(() => readSnapshot({ ...config, snapshot }), /absolute snapshot path/)
  for (const port of [0, 1023, 65536, '8080', 1024.5])
    assert.throws(() => readSnapshot({ ...config, port }), /loopback port/)
  assert.throws(
    () => readSnapshot({ ...config, storyOrigin: local + '99999' }),
    /local story service/,
  )
  assert.throws(() => readSnapshot({ ...config, keys: [] }), /access keys/)
  assert.throws(() => readSnapshot({ ...config, sha256: [config.sha256] }), /snapshot digest/)
  assert.throws(() => readSnapshot(config), { code: 'ENOENT' })
})

test('access page distinguishes capacity from invalid credentials', async () => {
  const html = readFileSync('atlas/access.html', 'utf8')
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]
  const status = { textContent: '' }
  let code = 429
  const unlock = runInNewContext(script + '\nunlock', {
    document: { getElementById: (id: string) => (id === 'status' ? status : {}) },
    fetch: async () => ({ ok: false, status: code }),
  })
  await unlock(options.keys[0])
  assert.match(status.textContent, /try again later/i)
  code = 403
  await unlock('wrong')
  assert.match(status.textContent, /Access not granted/)
})

test('closed preview, secure session, permitted paths and logout', async (t) => {
  const path = '../scripts/preview.mjs'
  const { preview } = await import(path)
  const key = randomBytes(32).toString('hex')
  const server = preview({ keys: [key], demo: 'DEMO', atlas: 'PRIVATE', gate: 'GATE' })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + (server.address() as AddressInfo).port
  const get = (route: string, cookie = '') => fetch(origin + route, { headers: { cookie } })
  const login = (value: string) =>
    fetch(origin + '/session', {
      method: 'POST',
      headers: { 'X-Preview-Key': value, 'Sec-Fetch-Site': 'same-origin' },
      redirect: 'manual',
    })
  assert.equal(await (await get('/')).text(), 'DEMO')
  assert.equal(await (await get('/preview/')).text(), 'GATE')
  assert.equal((await get('/api/v1/stories')).status, 401)
  assert.equal((await login('wrong')).status, 403)
  assert.equal(
    (await fetch(origin + '/session', { method: 'POST', headers: { 'X-Preview-Key': key } }))
      .status,
    403,
  )
  const result = await login(key)
  assert.equal(result.status, 204)
  const session = result.headers.get('set-cookie')!
  assert.match(session, /Secure; HttpOnly; SameSite=Strict/)
  const cookie = session.split(';')[0]
  const res = await get('/preview/', cookie)
  assert.equal(await res.text(), 'PRIVATE')
  assert.match(res.headers.get('cache-control')!, /no-store/)
  assert.match(res.headers.get('content-security-policy')!, /frame-ancestors 'none'/)
  assert.equal((await get('/.git/config', cookie)).status, 404)
  assert.equal((await get('/api/v1/stories?unexpected=1', cookie)).status, 400)
  await fetch(origin + '/session', {
    method: 'DELETE',
    headers: { cookie, 'Sec-Fetch-Site': 'same-origin' },
  })
  assert.equal(await (await get('/preview/', cookie)).text(), 'GATE')
})
