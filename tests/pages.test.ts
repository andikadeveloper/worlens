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
test('country metadata describes the actual place with a dated reading or a cited milestone', () => {
  const api = JSON.parse(generated.get('api/v1/index.json'))
  for (const { id, name, path } of api.places) {
    const { region, readings, milestones } = JSON.parse(generated.get(`api/v1/${path}`))
    const html: string = generated.get(`country/${id}/index.html`)
    const url = `https://andikadeveloper.github.io/worlens/country/${id}/`
    assert.ok(html.includes(`<link itemprop="url" href="${url}">`), id)
    // The map includes territories and non-sovereign places, not just countries.
    const place = html
      .split('itemprop="mainEntity" itemscope itemtype="https://schema.org/Place">')[1]
      ?.split('</section>')[0]
    assert.ok(place?.includes(`itemprop="name">${name}<`), id)
    assert.ok(place.includes(`itemprop="identifier">${id}<`), id)
    assert.match(place, /<p itemprop="description">[^<]+<\/p>/)
    const description = html.match(/<meta name="description" content="([^"]+)"/)![1]
    assert.ok(description.startsWith(`${name} · ${region}.`), id)
    assert.ok(html.includes(`property="og:description" content="${description}"`), id)
    assert.ok(html.includes(`<p itemprop="description">${description}</p>`), id)
    const topic = readings.population ? 'population' : 'oil'
    const reading = readings[topic]
    if (reading) {
      const series = JSON.parse(generated.get(`api/v1/${topic}.json`))
      assert.ok(description.includes(reading.year), id)
      assert.ok(
        description.includes(`${reading.value.toLocaleString('en-US')} ${reading.unit}`),
        id,
      )
      assert.ok(
        html.includes(`<a itemprop="citation" href="${series.url}">${series.source}</a>`),
        id,
      )
      if (topic === 'population') assert.match(description, /estimated midyear population/i)
      else assert.match(description, /oil production/i)
    } else {
      const event = milestones.at(-1)
      assert.ok(description.includes(`${event.year}: ${event.text}`), id)
      assert.ok(html.includes(`<a itemprop="citation" href="${event.url}">`), id)
      assert.doesNotMatch(description, /0 people|0 thousand barrels/)
    }
  }
})

test('script-free maps offer the same dated readings by region, with globe and profile links', async () => {
  const { checkExtra } = await import('../scripts/check-pages.mjs')
  const api = JSON.parse(generated.get('api/v1/index.json'))
  const places = api.places.map(({ path }: { path: string }) =>
    JSON.parse(generated.get(`api/v1/${path}`)),
  )
  for (const { id, embed, path } of api.topics) {
    if (!embed) continue
    const name = `embed/${id}/index.html`
    const html: string = generated.get(name)
    checkExtra(name, html)
    const { rows, years, unit, source, url, scope } = JSON.parse(generated.get(`api/v1/${path}`))
    const year = years.at(-1)
    assert.ok(html.includes(`href="${url}">${source}</a>`), id)
    const nav = html.match(/<nav[^>]*>(.*?)<\/nav>/s)?.[1]
    assert.ok(nav, id)
    assert.match(nav, /<summary>Browse by region/)
    assert.ok(html.indexOf('<nav') < html.indexOf('<svg'))
    assert.ok(html.includes('href="#sources"') && html.includes('id="sources"'))
    const groups = new Map(
      Array.from(
        nav.matchAll(/<details name="region"><summary>([^<]+)<\/summary>(.*?)<\/details>/gs),
        ([, region, links]) => [region, links],
      ),
    )
    assert.equal(nav.match(/href="[^"]*country\/[A-Z]{3}\/"/g)?.length, places.length)
    const labels = new Map(
      Array.from(
        html.matchAll(/country=([A-Z]{3})" [^>]+><title>([^<]+)<\/title>/g),
        ([, code, label]) => [code, label],
      ),
    )
    assert.equal(labels.size, places.length)
    for (const place of places) {
      const links = groups.get(place.region)
      assert.ok(links, place.region)
      const target = `#topic=${id}&amp;year=${year}&amp;country=${place.id}`
      assert.ok(links.includes(`href="../../${target}"`), place.id)
      assert.ok(links.includes(`lang="id" href="../../?lang=id${target}"`), place.id)
      assert.ok(links.includes(`href="../../country/${place.id}/"`), place.id)
      const value = rows[place.id]?.[year]
      const label = labels.get(place.id)
      assert.ok(label && links.includes(`${label} · ${year}`), place.id)
      if (value === undefined) assert.equal(label, `${place.name} · No data`)
      else {
        const number = value.toLocaleString('en-US', {
          maximumSignificantDigits: Number.isSafeInteger(value) ? 16 : 9,
        })
        assert.ok(label.startsWith(`${place.name} · ${number} ${unit}`), label)
      }
    }
    if (['population', 'coal', 'nickel'].includes(id)) assert.ok(nav.includes('(estimate)'), id)
    if (id === 'renewables') assert.ok(html.includes(scope), id)
    for (const [link] of nav.matchAll(/<a [^>]+>/g))
      assert.match(link, /target="_blank" rel="noopener noreferrer"/)
    const topic = generated.get(`topic/${id}/index.html`)
    assert.ok(topic.includes('sandbox=&quot;allow-popups allow-popups-to-escape-sandbox&quot;'))
  }
})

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
test('Pages keeps HTML, code and data below the crawl limit and portable builds self-contained', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  const html = read('index.html')
  for (const name of ['index.html', 'atlas.js', 'reader.js']) {
    const bytes = Buffer.byteLength(read(name))
    assert.ok(bytes < 1_900_000, `${name}: ${bytes} bytes`)
  }
  assert.ok(!html.includes('atob(') && !html.includes('readerModule.mount('))
  assert.ok(reader.includes('atob(') && reader.includes('readerModule.mount('))
  assert.ok(!reader.includes('src="./reader.js'))
})
test('case workshops ship once in the portable data, never in the reader code or private preview', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const { buildAtlas } = await import('../scripts/build-atlas.mjs')
  const { courses } = await import('../packages/atlas/src/courses.ts')
  const { gzipSync, gunzipSync } = await import('node:zlib')
  packagePages(root, revision)
  const packed = read('atlas.js').match(/const worlensAtlas = '([A-Za-z0-9+/=]+)'/)![1]
  const data = JSON.parse(gunzipSync(Buffer.from(packed, 'base64')).toString())
  assert.equal(data.length, 9)
  const cases = data[8]
  assert.deepEqual(
    Object.keys(cases).sort(),
    courses
      .slice(1)
      .map((c) => c.id)
      .sort(),
  )
  assert.ok(reader.includes(`atob('${packed}')`))
  const preview = buildAtlas(gzipSync('[]'), true)
  const script = read('reader.js')
  for (const c of courses.slice(1)) {
    assert.deepEqual(
      cases[c.id].map(([id]: [string]) => id),
      c.lessons.slice(3).map((l) => l.id),
    )
    // Cases share the original reading’s facts. Check the distinct assignments,
    // not the opening words of a historical account already in the reader.
    for (const lesson of c.lessons.slice(3)) {
      for (const assignment of lesson.sections[1].body) {
        const literal = JSON.stringify(assignment)
        assert.ok(!script.includes(literal) && !preview.includes(literal), lesson.id)
      }
    }
  }
})
test('Pages identifies the website and links to real directory pages before scripts run', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  const html = read('index.html').split('<script')[0]
  assert.ok(html.includes('itemtype="https://schema.org/WebSite"'))
  assert.ok(html.includes('itemprop="url" href="https://andikadeveloper.github.io/worlens/"'))
  assert.ok(html.includes('itemprop="name" content="Worlens"'))
  for (const key of ['og:image', 'twitter:image'])
    assert.ok(
      html.includes(`${key}" content="https://andikadeveloper.github.io/worlens/icon-512.png"`),
    )
  const intro = html.split('<section id="welcome">')[1].split('</section>')[0]
  assert.ok(!intro.includes('<noscript'))
  assert.ok(
    !html.includes('Open this file') &&
      html.includes('Enable JavaScript for the interactive globe.'),
  )
  for (const path of [
    'courses/foundations/',
    'read/nickel/',
    'country/IDN/',
    'topic/oil/',
    'api/v1/',
  ]) {
    assert.ok(intro.includes(`href="./${path}"`))
    assert.ok(generated.has(path + 'index.html'))
  }
})
test('publishes the same Community code and data with versioned credits only', async (t) => {
  const { root, read } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  assert.deepEqual(readdirSync(join(root, 'pages')).sort(), [
    '.nojekyll',
    'LICENSE',
    'NOTICE',
    'THIRD_PARTY_NOTICES.md',
    'api',
    'atlas.js',
    'country',
    'courses',
    ...([...generated.keys()].some((n) => n.startsWith('embed/')) ? ['embed'] : []),
    'icon-192.png',
    'icon-512.png',
    'index.html',
    'manifest.webmanifest',
    'read',
    'reader.js',
    'sitemap.xml',
    'sw.js',
    'topic',
  ])
  for (const [name, text] of generated) {
    assert.equal(read(name), text)
    if (name.endsWith('.html')) assert.match(text, /Content-Security-Policy/)
  }
  const html = read('index.html')
  assert.ok(reader.includes('<body>'))
  assert.ok(html.includes('<body data-start="feed">'))
  assert.ok(html.includes('rel="canonical" href="https://andikadeveloper.github.io/worlens/"'))
  assert.ok(html.includes('<a href="./api/v1/">Browse countries and topics</a>'))
  assert.ok(
    !html.includes('noindex') &&
      html.includes('Content-Security-Policy') &&
      html.includes('name="description"') &&
      html.includes('rel="icon"'),
  )
  assert.ok(html.includes('rel="manifest" href="./manifest.webmanifest"'))
  assert.ok(html.includes('rel="apple-touch-icon" href="./icon-192.png"'))
  assert.ok(html.includes("manifest-src 'self'"))
  assert.ok(html.includes("connect-src 'none'"))
  assert.ok(html.includes("worker-src 'self'"))
  assert.match(html, /script-src(?: 'sha256-[^']+'){3};/)
  assert.doesNotMatch(reader, /serviceWorker|manifest.webmanifest/)
  const worker = read('sw.js')
  assert.match(worker, /sha256-/)
  assert.doesNotMatch(worker, /api\/|country\/|topic\/|embed\//)
  const manifest = JSON.parse(read('manifest.webmanifest'))
  assert.equal(manifest.short_name, 'Worlens')
  assert.equal(manifest.display, 'standalone')
  for (const key of ['scope', 'start_url']) assert.equal(manifest[key], './')
  const manifestUrl = 'https://andikadeveloper.github.io/worlens/manifest.webmanifest'
  const start = new URL(manifest.start_url, manifestUrl)
  const identity = manifest.id === undefined ? start : new URL(manifest.id, start.origin)
  assert.equal(identity.pathname, '/worlens/')
  assert.ok(!Object.hasOwn(manifest, 'id'))
  assert.deepEqual(
    manifest.icons,
    [192, 512].map((size) => ({
      src: `./icon-${size}.png`,
      type: 'image/png',
      sizes: `${size}x${size}`,
    })),
  )
  for (const size of [192, 512]) {
    const png = readFileSync(join(root, 'pages', `icon-${size}.png`))
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
  }
  const scripts = [...reader.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  const data = scripts[1][1].match(/atob\('([A-Za-z0-9+/=]+)'\)/)![1]
  assert.ok(read('atlas.js') === `${scripts[0][1]}\n;const worlensAtlas = '${data}';`)
  assert.ok(read('reader.js').replace('atob(worlensAtlas)', `atob('${data}')`) === scripts[1][1])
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
  put('out/explore/index.html', reader.replace('<body>', '<body data-start="feed">'))
  assert.throws(build, /sample/)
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
  const { checkReader, policy, scriptTags } = await import('../scripts/check-pages.mjs')
  packagePages(root, revision)
  const html = read('index.html')
  const files = { 'index.html': html, 'atlas.js': read('atlas.js'), 'reader.js': read('reader.js') }
  const check = (page: string) => checkReader({ ...files, 'index.html': page })
  check(html)
  assert.throws(() => check(html.replace('sha256-', 'sha512-')), /policy/)
  assert.throws(() => check(html.replace('name="description"', 'name="robots" content="noindex"')))
  assert.throws(() => check(html.replace('navigator.serviceWorker', 'malicious')), /script|policy/)
  assert.throws(() => check(html.replace('</body>', '<script>1</script></body>')), /script/)
  assert.throws(() => check(html.replace('integrity=', 'data-stale=')), /script/)
  assert.throws(() => check(html.replace('./reader.js', './other.js')), /script/)
  for (const name of Object.keys(files))
    assert.throws(() => checkReader({ ...files, [name]: 'é'.repeat(950_000) }), /Crawl budget/)
  const { gzipSync, gunzipSync } = await import('node:zlib')
  const encoded = files['atlas.js'].match(/const worlensAtlas = '([A-Za-z0-9+/=]+)'/)![1]
  const data = JSON.parse(gunzipSync(Buffer.from(encoded, 'base64')).toString())
  function changed() {
    const copy = {
      ...files,
      'atlas.js': files['atlas.js'].replace(
        encoded,
        gzipSync(JSON.stringify(data)).toString('base64'),
      ),
    }
    copy['index.html'] = html
      .replace(policy(files), policy(copy))
      .replace(scriptTags(files), scriptTags(copy))
    return copy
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
  for (const name of [
    'atlas.js',
    'reader.js',
    'sw.js',
    'manifest.webmanifest',
    'icon-192.png',
    'icon-512.png',
  ]) {
    const path = join(root, 'pages', name)
    const original = readFileSync(path)
    writeFileSync(path, Buffer.concat([original, Buffer.from(' ')]))
    assert.throws(() => checkSite(join(root, 'pages')))
    writeFileSync(path, original)
    rmSync(path)
    symlinkSync(join(root, 'NOTICE'), path)
    assert.throws(() => checkSite(join(root, 'pages')), /Unsafe/)
    rmSync(path)
    writeFileSync(path, original)
  }
  put('pages/index.html', read('index.html') + '\n')
  rejectsStagedFiles(root)
})
test('local check rejects internally consistent credits pinned to a different revision', async (t) => {
  const { root } = fixture(t)
  const { packagePages } = await import('../scripts/package-pages.mjs')
  packagePages(root, revision)
  rejectsStagedFiles(root)
})
test('only static embed topic indexes pass the path and CSP gates; ungenerated embeds still fail packaging', async (t) => {
  const { checkExtra, extras } = await import('../scripts/check-pages.mjs')
  const { packagePages } = await import('../scripts/package-pages.mjs')
  const { root, put } = fixture(t)
  const candidate = generated.get('topic/oil/index.html')!
  const path = 'embed/not-generated/index.html'
  checkExtra(path, candidate)
  for (const name of [
    'embed/index.html',
    'embed/oil.html',
    'embed/oil/a.html',
    'embed/a/b/index.html',
    'embed/private/index.html',
  ])
    assert.throws(() => checkExtra(name, candidate), /path/)
  for (const text of [
    candidate.replace("default-src 'none'", 'default-src *'),
    candidate + '<script>1</script>',
    candidate + '<iframe></iframe>',
  ])
    assert.throws(() => checkExtra(path, text))
  put(`out/public-extra/${path}`, candidate)
  assert.ok(Object.hasOwn(extras(join(root, 'out/public-extra')), path))
  assert.throws(() => packagePages(root, revision), /directory/)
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
    'robots.txt',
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
  const { root, put } = fixture(t)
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
    return new Response(name === broken ? '{}' : readFileSync(join(root, 'pages', name)), {
      headers: {
        'Content-Type': name.endsWith('.html')
          ? 'text/html'
          : name.endsWith('.json')
            ? 'application/json'
            : name.endsWith('.js')
              ? 'text/javascript'
              : name.endsWith('.png')
                ? 'image/png'
                : name.endsWith('.webmanifest')
                  ? 'application/manifest+json'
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
    'atlas.js',
    first('country/'),
    first('courses/'),
    ...(first('embed/') ? [first('embed/')] : []),
    'icon-192.png',
    'icon-512.png',
    'index.html',
    'manifest.webmanifest',
    first('read/'),
    'reader.js',
    'sitemap.xml',
    'sw.js',
    first('topic/'),
  ])
  const withTypes =
    (types: Record<string, string>): typeof fetch =>
    async (url, options) => {
      const response = await request(url, options)
      assert.ok(url instanceof URL)
      const name = url.pathname.endsWith('/') ? 'index.html' : url.pathname
      const type = types[name.slice(name.lastIndexOf('.'))]
      if (type) response.headers.set('Content-Type', type)
      return response
    }
  for (const [extension, type] of [
    ['.js', 'text/javascript-invalid'],
    ['.png', 'image/png-bad'],
    ['.webmanifest', 'application/manifest+json-test'],
    ['.html', 'text/html-invalid'],
    ['.json', 'application/json-invalid'],
  ]) {
    await t.test(`rejects ${type} with valid bytes`, async () => {
      await assert.rejects(checkLive(digest, withTypes({ [extension]: type })), /Wrong media type/)
    })
  }
  await checkLive(
    digest,
    withTypes({
      '.js': 'Application/JavaScript ; charset=utf-8',
      '.png': 'Image/PNG ; version=1',
      '.webmanifest': 'Application/JSON ; charset=utf-8',
      '.html': 'Text/HTML ; charset=utf-8',
      '.json': 'Application/JSON ; charset=utf-8',
    }),
  )
  await assert.rejects(checkLive('b'.repeat(64), request), /digest/)
  for (broken of [
    'atlas.js',
    'reader.js',
    'sw.js',
    'sitemap.xml',
    'icon-192.png',
    'icon-512.png',
    'manifest.webmanifest',
  ])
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
