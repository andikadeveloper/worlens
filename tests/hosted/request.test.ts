import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync } from 'node:fs'

test('hosted policy pins the two inline scripts, never arbitrary inline JavaScript', async () => {
  const file = '../../apps/server/src/policy.ts'
  assert.ok(existsSync(new URL(file, import.meta.url)), 'missing hosted CSP policy')
  const { policy } = await import(file)
  const page = '<script>one</script><script>two</script>'
  assert.match(policy(page), /script-src 'sha256-[^']+' 'sha256-[^']+';/)
  assert.notEqual(policy(page), policy(page.replace('one', 'three')))
  assert.throws(() => policy(page + '<script src="/test"></script>'))
  assert.match(policy(null), /script-src 'none';/)
  assert.match(policy(null), /frame-ancestors 'none'/)
  assert.doesNotMatch(policy(null, true), /frame-ancestors/)
})

test('only the enabled generated reader allows TradingView frames, never external scripts or fetches', async () => {
  const { policy } = await import('../../apps/server/src/policy.ts')
  const page = '<script>one</script><script>two</script>'
  const directive = 'frame-src https://www.tradingview-widget.com'
  const enabled = policy(page, false, true).split('; ')
  assert.ok(enabled.includes(directive))
  assert.equal(enabled.filter((rule) => rule !== directive).join('; '), policy(page))
  for (const other of [
    policy(page),
    policy(page, false, false),
    policy(null, false, true),
    policy(null, true, true),
  ]) {
    assert.match(other, /default-src 'none'/)
    assert.doesNotMatch(other, /frame-src|tradingview/)
  }
})

test('bound live query cost and reject ambiguous or partial filters', async () => {
  const { query } = await import('../../packages/contracts/src/index.ts')
  const parse = (route: string, params = '') => query(route, new URLSearchParams(params))
  assert.deepEqual(parse('observations', 'topic=oil&country=IDN&year=2025&limit=1'), {
    topic: 'oil',
    country: 'IDN',
    year: '2025',
    offset: 0,
    limit: 1,
  })
  for (const params of [
    '',
    'topic=oil&topic=oil',
    'topic=..',
    'topic=oil&limit=0',
    'topic=oil&limit=251',
    'topic=oil&country=idn',
    'topic=oil&year=1e03',
    'topic=oil&other=q',
    'topic=oil&offset=-1',
  ]) {
    assert.equal(parse('observations', params), null, params)
  }
  assert.equal(parse('countries', 'lon=0'), null)
  assert.equal(parse('countries', 'lon=180&lat=91'), null)
  assert.equal(parse('freshness', 'limit=20'), null)
  assert.deepEqual(parse('countries', 'lon=-122.1&lat=0'), {
    lon: -122.1,
    lat: 0,
    offset: 0,
    limit: 100,
  })
})
