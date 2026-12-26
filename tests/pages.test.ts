import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  symlinkSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { buildAtlas } from '../scripts/build-atlas.mjs'
import { directory } from '../scripts/publish-index.mjs'

const generated = directory()
const revision = 'a'.repeat(40)
const reader = buildAtlas()
function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'pages-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const f of ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md']) copyFileSync(f, join(root, f))
  const put = (name: string, text: string) => {
    const file = join(root, name)
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSync(file, text)
  }
  put('out/explore/index.html', reader)
  for (const [name, text] of generated) put('out/public-extra/' + name, text)
  put('out/unrelated.txt', 'excluded')
  return { root, put, read: (name: string) => readFileSync(join(root, 'pages', name), 'utf8') }
}
test('publishes the unmodified Community scripts and versioned credits only', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  assert.deepEqual(readdirSync(join(root, 'pages')).sort(), [
    '.nojekyll',
    'LICENSE',
    'NOTICE',
    'THIRD_PARTY_NOTICES.md',
    'api',
    'country',
    'index.html',
    'sitemap.xml',
    'topic',
  ])
  for (const [name, text] of generated) {
    assert.equal(read(name), text)
    if (name.endsWith('.html')) assert.match(text, /Content-Security-Policy/)
  }
  const html = read('index.html')
  assert.ok(html.includes('rel="canonical" href="https://andikadeveloper.github.io/worlens/"'))
  assert.ok(html.includes('<a href="./api/v1/">Browse countries and topics</a>'))
  assert.ok(
    !html.includes('noindex') &&
      html.includes('Content-Security-Policy') &&
      html.includes('name="description"') &&
      html.includes('rel="icon"'),
  )
  const scripts = (text: string) => text.match(/<script>[\s\S]*?<\/script>/g)
  assert.ok(JSON.stringify(scripts(html)) === JSON.stringify(scripts(reader)))
  const notices = read('THIRD_PARTY_NOTICES.md')
  assert.ok(!notices.includes('/blob/main/'))
  for (const doc of ['wdi', 'conflict', 'resources'])
    assert.ok(notices.includes(`/blob/${revision}/docs/${doc}.md`))
  for (const f of ['LICENSE', 'NOTICE']) assert.equal(read(f), readFileSync(f, 'utf8'))
  assert.equal(read('.nojekyll'), '')
})
test('requires a byte match with a fresh sample, refuses linked inputs and existing destinations', async (t) => {
  const { root, put } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const build = () => packagePages(root, revision)
  put(
    'out/explore/index.html',
    reader.replace('reportingEnabled = false', 'reportingEnabled = true'),
  )
  assert.throws(build, /sample/)
  put('out/explore/index.html', reader.replace('Community Edition · Historical data', 'fake demo'))
  assert.throws(build, /sample/)
  put('out/explore/index.html', reader)
  const file = join(root, 'NOTICE')
  rmSync(file)
  symlinkSync(join(root, 'LICENSE'), file)
  assert.throws(build, /Unsafe/)
  rmSync(file)
  copyFileSync('NOTICE', file)
  symlinkSync(join(root, 'out'), join(root, 'pages'), 'dir')
  assert.throws(build, /EEXIST/)
})
test('smoke check recomputes policy and inspects decoded data, not just edition labels', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const { checkReader, policy } = await import('../scripts/check-pages.mjs')
  packagePages(root, revision)
  const html = read('index.html')
  checkReader(html)
  assert.throws(() => checkReader(html.replace('sha256-', 'sha512-')), /policy/)
  assert.throws(() =>
    checkReader(html.replace('name="description"', 'name="robots" content="noindex"')),
  )
  const { gzipSync, gunzipSync } = await import('node:zlib')
  const encoded = html.match(/atob\('([A-Za-z0-9+/=]+)'\)/)![1]
  const data = JSON.parse(gunzipSync(Buffer.from(encoded, 'base64')).toString())
  function changed() {
    const page = html.replace(encoded, gzipSync(JSON.stringify(data)).toString('base64'))
    return page.replace(policy(html), policy(page))
  }
  data[3].another = data[3].oil
  checkReader(changed())
  const place = data[2][Object.keys(data[2])[0]]
  for (const key of ['leaders', 'history']) {
    place[key] = [{}]
    assert.throws(() => checkReader(changed()), /private/i)
    place[key] = []
  }
  place.name = 'X-Preview-Key'
  assert.throws(() => checkReader(changed()), /private/i)
})
function revParse(arg: string) {
  return execFileSync('git', ['rev-parse', arg], { encoding: 'utf8' }).trim()
}
function localCheck(root: string) {
  return spawnSync(process.execPath, [join(process.cwd(), 'scripts/check-pages.mjs')], {
    cwd: root,
    env: { ...process.env, GIT_DIR: revParse('--absolute-git-dir') },
    encoding: 'utf8',
  })
}
function rejectsStagedFiles(root: string) {
  const result = localCheck(root)
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /Staged files differ/)
  assert.equal(result.stdout, '')
}
for (const [name, extra] of [
  ['api/v1/index.html', 'topic/extra.html'],
  ['api/v1/oil.json', 'api/v1/extra.json'],
]) {
  for (const change of ['changed', 'missing', 'additional']) {
    test(`rejects ${change} ${name} before and after packaging`, async (t) => {
      const { root, put } = fixture(t)
      const { packagePages } = await import('../scripts/package-pages.mjs')
      const text = generated.get(name)
      function modify(dir: string) {
        if (change === 'changed') put(dir + name, text + '\n')
        if (change === 'missing') rmSync(join(root, dir, name))
        if (change === 'additional') put(dir + extra, text)
      }
      modify('out/public-extra/')
      assert.throws(() => packagePages(root, revision), /directory/)
      if (change === 'additional') rmSync(join(root, 'out/public-extra', extra))
      else put('out/public-extra/' + name, text)
      packagePages(root, revParse('HEAD'))
      modify('pages/')
      rejectsStagedFiles(root)
    })
  }
}
test('local check accepts the exact package but rejects a changed root', async (t) => {
  const { root, put, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const { checkSite } = await import('../scripts/check-pages.mjs')
  packagePages(root, revParse('HEAD'))
  const result = localCheck(root)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), checkSite(join(root, 'pages')))
  put('pages/index.html', read('index.html') + '\n')
  rejectsStagedFiles(root)
})
test('local check rejects internally consistent credits pinned to a different revision', async (t) => {
  const { root } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  rejectsStagedFiles(root)
})
test('rejects unsafe extra paths, link escapes, scripts and private records', async (t) => {
  const { checkExtra, extras } = await import('../scripts/check-pages.mjs')
  for (const path of [
    'api/../a.json',
    'api/%2e%2e/a.json',
    'api/\\test.json',
    'api/private.json',
    'api/.env',
    'api/v1/test.js',
    'api/v1/a.json.bak',
    'country/idn/index.txt',
    'other/index.html',
  ])
    assert.throws(() => checkExtra(path, '{}'), /path/)
  for (const text of [
    '{"leaders":[{}]}',
    '{"secret":"test"}',
    '{"x":"/session"}',
    '{"x":"/api/v1/profile?country=example"}',
    '{"x":"/api/atlas-updates"}',
    '{"x":"H4sIAAAAAAAAAAAAAAAAAAAA"}',
    '{"sample":false}',
    '{"reportingEnabled":true}',
    '{"x":"\\u002fsession"}',
    'not JSON',
  ])
    assert.throws(() => checkExtra('api/example.json', text))
  assert.throws(() =>
    checkExtra('topic/oil/index.html', '<!doctype html><title>Oil</title><script>1</script>'),
  )
  assert.throws(() =>
    checkExtra('sitemap.xml', '<urlset><url><loc>https://example.org/</loc></url></urlset>'),
  )
  const { root, put } = fixture(t)
  put('out/public-extra/api/bad.json', '{')
  assert.throws(() => extras(join(root, 'out/public-extra')), /JSON/)
  rmSync(join(root, 'out/public-extra/api'), { recursive: true })
  symlinkSync(join(root, 'out'), join(root, 'out/public-extra/api'), 'dir')
  assert.throws(() => extras(join(root, 'out/public-extra')), /Unsafe/)
})
test('monitor checks the project root, credits, release digest and representative extras without redirects', async (t) => {
  const { root, put, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const { checkLive, checkSite } = await import('../scripts/check-pages.mjs')
  packagePages(root, revision)
  const digest = checkSite(join(root, 'pages'))
  assert.match(digest, /^[0-9a-f]{64}$/)
  const visited = new Set<string>()
  let broken = ''
  const request: typeof fetch = async (url, options) => {
    assert.ok(url instanceof URL && options)
    assert.equal(options.redirect, 'error')
    assert.equal(url.origin, 'https://andikadeveloper.github.io')
    assert.ok(url.pathname.startsWith('/worlens/'))
    const name =
      url.pathname.slice('/worlens/'.length) + (url.pathname.endsWith('/') ? 'index.html' : '')
    visited.add(name)
    return new Response(name === broken ? '{}' : read(name), {
      headers: {
        'Content-Type': name.endsWith('.html')
          ? 'text/html'
          : name.endsWith('.json')
            ? 'application/json'
            : 'text/plain',
      },
    })
  }
  await checkLive(digest, request)
  const first = (prefix: string) =>
    [...generated.keys()].sort().find((name) => name.startsWith(prefix))
  assert.deepEqual([...visited].sort(), [
    'LICENSE',
    'NOTICE',
    'THIRD_PARTY_NOTICES.md',
    first('api/'),
    first('country/'),
    'index.html',
    'sitemap.xml',
    first('topic/'),
  ])
  await assert.rejects(checkLive('b'.repeat(64), request), /digest/)
  broken = 'sitemap.xml'
  await assert.rejects(checkLive('', request))
  await assert.rejects(
    checkLive('', async () => new Response('error', { status: 503 })),
    /503/,
  )
  put('pages/extra.txt', 'unexpected')
  assert.throws(() => checkSite(join(root, 'pages')), /path/)
})
test('scheduled refresh validates candidates without permission to publish', () => {
  const workflow =
    readFileSync('.github/workflows/pages.yml', 'utf8').split('\n  refresh:\n')[1] || ''
  assert.match(workflow, /schedule/)
  assert.match(workflow, /refresh-wdi.py/)
  assert.match(workflow, /refresh-conflict.py --check/)
  assert.doesNotMatch(workflow, /: write|git push|deploy-pages/)
})
test('Pages permission and provenance boundary is separate from build and scheduled probes', () => {
  const workflow = readFileSync('.github/workflows/pages.yml', 'utf8')
  assert.ok(!/pull_request|secrets\.|download-artifact|@(?:main|v\d)/.test(workflow))
  const actions = [...workflow.matchAll(/uses: (\S+)/g)]
  assert.ok(actions.length)
  for (const [, action] of actions) assert.match(action, /^actions\/[\w-]+@[0-9a-f]{40}$/)
  const [build, after] = workflow.split('\n  deploy:\n')
  const [deploy, monitor] = after.split('\n  monitor:\n')
  assert.doesNotMatch(build + monitor, /: write/)
  assert.doesNotMatch(deploy, /checkout|pnpm|node scripts/)
  assert.match(deploy, /pages: write/)
  assert.match(deploy, /id-token: write/)
  assert.match(build, /github\.event\.repository\.visibility == 'public'/)
  assert.match(build, /workflow_run\.event == 'push'/)
  assert.match(build, /workflow_run\.conclusion == 'success'/)
  assert.match(build, /workflow_run\.head_sha == github\.sha/)
  assert.match(build, /refs\/heads\/main/)
  assert.match(monitor, /schedule/)
  assert.match(monitor, /check-pages\.mjs --live/)
})
