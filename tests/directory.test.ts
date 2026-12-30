import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import resources from '../atlas/resources.json' with { type: 'json' }

test('the displayed iframe preserves quotes and markup as title text when copied', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const { title } = resources.nickel
  t.after(() => {
    resources.nickel.title = title
  })
  resources.nickel.title = 'Nickel "ore" & <metal>'
  const page = directory().get('topic/nickel/index.html')
  const code = page.match(/<code>(.*?)<\/code>/)?.[1]
  assert.match(
    code,
    /title=&quot;Worlens: Nickel &amp;quot;ore&amp;quot; &amp;amp; &amp;lt;metal&amp;gt;&quot;/,
  )
})

test('embeds without positive readings list only the visible zero and missing categories', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const topic: { rows: Record<string, Record<string, number>> } = resources.nickel
  const { rows } = topic
  t.after(() => {
    topic.rows = rows
  })
  const year = resources.nickel.years.at(-1)!
  function legend() {
    const map = directory().get('embed/nickel/index.html')
    return Array.from(map.matchAll(/<\/i>(.*?)<\/span>/g), (match: RegExpMatchArray) => match[1])
  }
  topic.rows = { Indonesia: { [year]: 0 } }
  assert.deepEqual(legend(), ['No data', '0'])
  topic.rows = {}
  assert.deepEqual(legend(), ['No data'])
  const { demo } = await import('../atlas/demo.mjs')
  topic.rows = Object.fromEntries(Object.keys(demo()[2]).map((name) => [name, { [year]: 0 }]))
  assert.deepEqual(legend(), ['0'])
})

test('a single positive nickel reading has one legend entry matching its map shade', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const topic: { rows: Record<string, Record<string, number>> } = resources.nickel
  const { rows } = topic
  t.after(() => {
    topic.rows = rows
  })
  const year = resources.nickel.years.at(-1)!
  topic.rows = { Indonesia: { [year]: 1 } }
  const map: string = directory().get('embed/nickel/index.html')
  const missing = map.match(/<title>Andorra · No data<\/title><path fill="([^"]+)"/)?.[1]
  const positive = map.match(/<title>Indonesia · 1 tonnes[^<]*<\/title><path fill="([^"]+)"/)?.[1]
  assert.notEqual(positive, missing)
  const swatches = map.matchAll(/<i style="background:([^"]+)"><\/i>(.*?)<\/span>/g)
  const legend = Array.from(swatches, ([, color, label]) => [label, color])
  assert.deepEqual(legend, [
    ['No data', missing],
    ['≥ 1', positive],
  ])
})

test('indexable country and topic pages agree with the static API', async () => {
  const entry = '../scripts/publish-index.mjs'
  assert.ok(existsSync('scripts/publish-index.mjs'), 'missing static index builder')
  const { directory } = await import(entry)
  const files = directory()
  const api = JSON.parse(files.get('api/v1/index.json'))
  assert.equal(api.places.length, 239)
  assert.equal(api.topics.length, 52)
  assert.equal(api.trade, 'trade.json')
  assert.equal(api.version, 1)
  for (const id of ['population', 'gdp', 'oil', 'nickel', 'coal', 'renewables']) {
    const topic = api.topics.find((t: { id: string }) => t.id === id)
    assert.equal(topic.embed, `../../embed/${id}/`)
    const map = files.get(`embed/${id}/index.html`)
    assert.match(map, /Content-Security-Policy/)
    assert.doesNotMatch(map, /<script|<iframe|<form|<object|NaN|undefined/)
    assert.equal((map.match(/<path /g) || []).length, 239)
    assert.match(map, /<title>Indonesia · /)
    assert.match(map, new RegExp(`#topic=${id}&amp;year=2025`))
    assert.match(files.get(`topic/${id}/index.html`), /&lt;iframe/)
  }
  assert.match(files.get('embed/nickel/index.html'), /Indonesia · 2,600,000 tonnes/)
  assert.match(files.get('embed/oil/index.html'), /Antarctica · 0 thousand barrels per day/)
  assert.match(files.get('embed/oil/index.html'), /Andorra · No data/)
  assert.match(files.get('embed/nickel/index.html'), /estimate/i)
  assert.ok(files.get('embed/oil/index.html').includes('Positive, below 9<'))
  assert.ok(files.get('embed/nickel/index.html').includes('2,600,000 tonnes (estimate)'))
  for (const p of api.places) {
    assert.equal(p.path, `places/${p.id}.json`)
    const data = JSON.parse(files.get('api/v1/' + p.path))
    assert.equal(data.id, p.id)
    assert.equal(data.version, 1)
    assert.ok(
      data.milestones.length &&
        data.milestones.every((m: { url: string }) => m.url.startsWith('https://')),
    )
    assert.match(files.get(`country/${p.id}/index.html`), /name="twitter:card"/)
    for (const [id, reading] of Object.entries(data.readings) as [
      string,
      { year: string; value: number; series: string },
    ][]) {
      assert.equal(reading.series, `../${id}.json`)
      assert.ok(Number.isFinite(reading.value))
    }
  }
  const place = (code: string) => JSON.parse(files.get(`api/v1/places/${code}.json`))
  assert.equal(place('IDN').readings.nickel.value, 2600000)
  assert.equal(place('IDN').readings.nickel.year, '2025')
  assert.equal(place('ATA').readings.oil.value, 0)
  assert.ok(!('oil' in place('AND').readings))
  assert.equal(
    api.topics.find((t: { id: string }) => t.id === 'nickel').coverage.at(-1).year,
    '2025',
  )
  assert.match(files.get('topic/nickel/index.html'), /itemtype="https:\/\/schema.org\/Dataset"/)

  const flows = JSON.parse(files.get('api/v1/trade.json'))
  assert.equal(flows.products.length, 18)
  assert.equal(flows.products[0].imports.CHN, 14164072782)
  assert.match(files.get('country/IDN/index.html'), /1945/)
  assert.equal(JSON.parse(files.get('api/v1/gini.json')).rankable, false)
  assert.ok(api.topics.some((t: { id: string }) => t.id === 'oil'))
  for (const { id } of api.places) {
    const text = files.get(`country/${id}/index.html`)
    assert.ok(text.includes(`country=${id}`))
    assert.match(text, /canonical/)
    assert.ok(
      text.includes(
        `property="og:url" content="https://andikadeveloper.github.io/worlens/country/${id}/"`,
      ),
    )
    assert.ok(text.includes(`?lang=id#country=${id}`))
    assert.ok(files.get('sitemap.xml').includes(`/country/${id}/`))
  }
  for (const { id } of api.topics) {
    assert.ok(files.get(`topic/${id}/index.html`).includes(`topic=${id}`))
    assert.ok(files.get(`topic/${id}/index.html`).includes('property="og:description"'))
    const t = JSON.parse(files.get(`api/v1/${id}.json`))
    assert.equal(t.id, id)
    assert.ok(t.source)
    assert.ok(files.get('sitemap.xml').includes(`/topic/${id}/`))
  }
  const oil = JSON.parse(files.get('api/v1/oil.json'))
  assert.equal(Math.round(oil.rows.IDN['2025'] * 1000), 581668)
  assert.ok(!('AND' in oil.rows))
  assert.equal(oil.rows.ATA['2025'], 0)
  assert.match(files.get('country/IDN/index.html'), /Indonesia/)
  assert.match(files.get('api/v1/index.html'), /JSON/)
})
test('one reviewed HTTPS base controls reader, sitemap, embeds and live target', async () => {
  const entry = '../scripts/check-pages.mjs'
  const { base } = await import(entry)
  assert.equal(base, 'https://andikadeveloper.github.io/worlens/')
  const { readFileSync } = await import('node:fs')
  for (const name of ['publish-index', 'package-pages']) {
    const code = readFileSync(`scripts/${name}.mjs`, 'utf8')
    assert.ok(!code.includes(base))
    assert.ok(code.includes('${base}'))
  }
})
test('each reading guide previews its own title, lead and public URL exactly once', async () => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const { base } = await import('../scripts/check-pages.mjs')
  const { installFiles } = await import('../scripts/offline.mjs')
  const files = directory()
  assert.ok(Object.hasOwn(installFiles, 'icon-512.png'))
  const leads = {
    nickel: /estimated 2\.6 million tonnes of nickel in 2025/,
    hormuz: /20\.9 million barrels a day in the first half of 2025/,
    china: /manufacturing value added.*current US dollars between 2016 and 2025/,
    income: /high-income group for fiscal year 2027.*oil production in 2025/,
    population: /midyear population estimates for India and China in 2020 and 2021/,
    api: /Static JSON, no login or API key/,
  }
  const titles = new Set<string>()
  for (const [slug, evidence] of Object.entries(leads)) {
    const url = `${base}read/${slug}/`
    const [head, body] = files.get(`read/${slug}/index.html`).split('</head>') as string[]
    const title = body.match(/<h1 itemprop="name">([^<]+)<\/h1>/)![1] + ' | Worlens'
    const lead = body.match(/<p itemprop="description">([^<]+)<\/p>/)![1]
    assert.match(lead, evidence, slug)
    assert.ok(!titles.has(title), title)
    titles.add(title)
    assert.deepEqual(head.match(/<link rel="canonical"[^>]*>/g), [
      `<link rel="canonical" href="${url}">`,
    ])
    const tags = Array.from(head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g))
    for (const [key, value] of Object.entries({
      description: lead,
      'og:url': url,
      'og:title': title,
      'og:description': lead,
      'og:type': slug === 'api' ? 'website' : 'article',
      'og:image': `${base}icon-512.png`,
      'twitter:card': 'summary',
      'twitter:title': title,
      'twitter:description': lead,
      'twitter:image': `${base}icon-512.png`,
    })) {
      assert.deepEqual(
        tags.filter((tag) => tag[1] === key).map((tag) => tag[2]),
        [value],
        `${slug}: ${key}`,
      )
    }
  }
})

test('guides expose copyable public links in each reading language without reader state', async () => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const { base } = await import('../scripts/check-pages.mjs')
  const files = directory()
  for (const slug of ['nickel', 'hormuz', 'china', 'income', 'population', 'api']) {
    const path = `read/${slug}/`
    const html: string = files.get(`${path}index.html`)
    const [en, id] = html.split('<section lang="id" id="id">')
    const share = (section: string, label: string, url: string) => {
      const details = section.split(`<summary>${label}</summary>`)[1]?.split('</details>')[0]
      assert.ok(details?.includes(`<a href="${url}">${url}</a>`), `${slug}: ${label}`)
    }
    share(en, 'Share this guide', base + path)
    if (slug === 'api') continue
    share(id.split('</section>')[0], 'Bagikan panduan ini', base + path + '#id')
    for (const [lang, section] of [
      ['en', en],
      ['id', id],
    ]) {
      const target = section.match(/<a class="open" href="([^"]+)"/)![1]
      assert.equal(new URL(target, base + path).href, `${base}?lang=${lang}#story=${slug}`)
    }
  }
})

test('Explore the globe opens the globe from every guide, country, topic and API page', async () => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const { base } = await import('../scripts/check-pages.mjs')
  for (const [path, html] of directory()) {
    if (!/^(read|country|topic|api)\/.*index\.html$/.test(path)) continue
    const target = html.match(/<a href="([^"]+)">Explore the globe<\/a>/)[1]
    assert.equal(new URL(target, base + path).href, base + '#home', path)
  }
})

test('both article languages teach the comparisons available in the linked stories', async (t) => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const files = directory()
  function article(slug: string, unrelated: RegExp) {
    const html: string = files.get(`read/${slug}/index.html`)
    const [opening, rest] = html.split('<section lang="id"')
    const en = opening.split('<h1')[1].split('<a class="open"')[0].replace('Bahasa Indonesia', '')
    const id = rest.split('<a class="open"')[0]
    assert.doesNotMatch(html, unrelated, `${slug} still mentions ${html.match(unrelated)?.[0]}`)
    return { en, id }
  }
  await t.test('nickel: compare production across years, then compare reserves', () => {
    const { en, id } = article('nickel', /20%|a fifth|seperlima|520[.,]000|260[.,]000/i)
    assert.match(en, /Next.*Philippines.*Australia.*button.*2024.*2025.*reserves/s)
    assert.match(id, /Lanjut.*tombol.*Filipina.*Australia.*2024.*2025.*cadangan/s)
  })
  await t.test('China: current-dollar value added and the falling share of GDP', () => {
    const { en, id } = article('china', /export|ekspor/i)
    assert.match(en, /manufacturing value added/i)
    assert.match(en, /current US dollars/i)
    assert.match(en, /GDP.*27\.5%.*24\.7%/s)
    assert.match(id, /nilai tambah manufaktur/i)
    assert.match(id, /PDB.*27,5%.*24,7%/s)
  })
  await t.test('income: classification, GDP per person and reported zero crude output', () => {
    const { en, id } = article('income', /export|ekspor|178%|5[.,]060/i)
    for (const text of [en, id]) {
      assert.doesNotMatch(text, /Indonesia/)
      assert.match(text, /2027/)
      assert.match(text, /2025/)
    }
    assert.match(
      en,
      /Norway.*Singapore.*GNI.*GDP per (person|capita).*crude oil.*Singapore reported zero/s,
    )
    assert.match(
      id,
      /Norwegia.*Singapura.*pendapatan nasional bruto.*PDB per kapita.*minyak mentah.*nol/s,
    )
  })
  await t.test('population: consecutive midyear estimates and India’s world share', () => {
    const { en, id } = article('population', /Nigeria|Japan|Jepang|one year at a time|tiap tahun/i)
    assert.match(en, /2020.*China still leads.*2021.*India.*share.*world population/s)
    assert.match(
      id,
      /2020.*Tiongkok masih lebih banyak.*2021.*India.*(pangsa|proporsi).*penduduk dunia/s,
    )
    for (const text of [en, id]) assert.match(text, /2016.*2025/s)
  })
})

test('dated bilingual explainers and API guide are linked, canonical, script free and monitored', async () => {
  const { directory } = await import('../scripts/publish-index.mjs')
  const entry = '../scripts/check-pages.mjs'
  const { base, checkExtra, probeTags } = await import(entry)
  const files = directory()
  const topics = {
    nickel: ['nickel', 'nickel-reserves'],
    hormuz: ['routes'],
    china: ['gdp'],
    income: ['gdp-per-capita', 'oil'],
    population: ['population'],
    api: [],
  }
  for (const [slug, series] of Object.entries(topics)) {
    const path = `read/${slug}/`,
      name = path + 'index.html',
      html = files.get(name)
    assert.ok(html, name)
    checkExtra(name, html)
    assert.ok(files.get('api/v1/index.html').includes('../../' + path))
    assert.ok(files.get('sitemap.xml').includes('<loc>' + base + path + '</loc>'))
    assert.ok(html.includes('rel="canonical" href="' + base + path + '"'))
    assert.doesNotMatch(html, /<script/)
    if (slug !== 'api') {
      assert.match(html, /schema.org\/Article/)
      assert.match(html, /<section lang="id"/)
      assert.ok(html.includes('?lang=id#story=' + slug))
      assert.ok(html.includes('../../?lang=en#story=' + slug))
      assert.match(html, /20[12]\d/)
      const sources: string | undefined = html.match(
        /<h2>Sources · Sumber<\/h2>(.*?)<\/main>/s,
      )?.[1]
      assert.ok(sources, name)
      assert.deepEqual(
        Array.from(sources.matchAll(/href="\.\.\/\.\.\/topic\/([^/]+)\/"/g), (m) => m[1]),
        series,
        name,
      )
      for (const topic of series) {
        const { url, source, terms } = JSON.parse(files.get(`api/v1/${topic}.json`))
        assert.match(
          url,
          /^https:\/\/(?:pubs\.usgs\.gov|www\.eia\.gov|(?:api|data)\.worldbank\.org)\//,
        )
        assert.ok(sources.includes(`<a href="${url}">${source}</a>`), `${name}: ${topic} source`)
        if (terms) assert.ok(sources.includes(`href="${terms}"`), `${name}: ${topic} terms`)
      }
      if (slug === 'china' || slug === 'income' || slug === 'population') {
        assert.ok(sources.includes('href="https://creativecommons.org/licenses/by/4.0/"'))
        assert.ok(
          sources.includes(
            'href="https://www.worldbank.org/ext/en/legal/terms-conditions/datasets"',
          ),
        )
      }
      if (slug === 'china') {
        assert.ok(
          sources.includes(
            'href="https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&amp;per_page=100"',
          ),
        )
        assert.ok(
          sources.includes(
            'href="https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.CD/metadata?format=json"',
          ),
        )
        assert.match(
          sources,
          /national statistical offices, central banks and World Bank staff estimates/i,
        )
        assert.match(sources, /Worlens.*calculated/i)
      }
      if (slug === 'income') {
        assert.ok(
          sources.includes(
            'href="https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups"',
          ),
        )
        assert.match(sources, /FY2027/)
      }
      if (slug === 'hormuz') {
        const [english, indonesian] = html.split('<main')[1].split('<section lang="id"')
        assert.match(
          english,
          /20\.9 million barrels a day.*seven days.*146\.3 million barrels.*10%.*131\.67 million barrels/s,
        )
        assert.match(
          indonesian.split('</section>')[0],
          /20,9 juta barel minyak per hari.*tujuh hari.*146,3 juta barel.*10%.*131,67 juta barel/s,
        )
        assert.doesNotMatch(html, /three[- ]days?|tiga hari|62[.,]7/i)
      }
    } else {
      assert.match(html, /fetch\(/)
      assert.match(html, /places\/IDN.json/)
    }
  }
  assert.match(
    probeTags({
      ...Object.fromEntries(files),
      ...Object.fromEntries(
        ['NOTICE', 'LICENSE', 'THIRD_PARTY_NOTICES.md'].map((name) => [
          name,
          readFileSync(name, 'utf8'),
        ]),
      ),
    }),
    /content="read\/api\/index.html/,
  )
  for (const bad of ['read/x/index.html', 'read/china/other.html', 'read/china/sub/index.html'])
    assert.throws(
      () => checkExtra(bad, files.get('read/china/index.html')),
      /Unexpected public path/,
    )
})
test('an owned HTTPS root can be rehearsed without accepting runtime host overrides', async () => {
  const entry = '../scripts/check-pages.mjs'
  const { siteRoot, base } = await import(entry)
  assert.equal(typeof siteRoot, 'function')
  assert.equal(siteRoot('atlas.example.org'), 'https://atlas.example.org/')
  assert.equal(siteRoot(''), base)
  for (const bad of [
    'attacker.test/a',
    'user@example.org',
    '127.0.0.1',
    'host:8000',
    'http://example.org',
    'a..org',
    '*.example.org',
    'a-.-b.co',
    'x.co?x=y',
    'x.org\n',
  ])
    assert.throws(() => siteRoot(bad), /Invalid custom hostname/)
  const offline = '../scripts/offline.mjs'
  const { installScript } = await import(offline)
  assert.match(installScript, /canonical/)
  assert.ok(!installScript.includes('/worlens/'))
  assert.ok(
    !readFileSync('packages/atlas/src/discover.ts', 'utf8').includes("pathname === '/worlens/'"),
  )
})
