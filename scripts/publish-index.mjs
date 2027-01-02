// Index only the bundled public demo. The preview server never supplies data here.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { geoPath, geoEqualEarth } from 'd3-geo'
import { feature } from 'topojson-client'
import { demo } from '../atlas/demo.mjs'
import { base } from './check-pages.mjs'
import { reading } from './reading.mjs'
import { courses, lessonKey } from '../packages/atlas/src/courses.ts'
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const format = (n) =>
  n.toLocaleString('en-US', Number.isSafeInteger(n) ? undefined : { maximumSignificantDigits: 9 })
const theme = `<meta name="theme-color" content="#071d2c">`
const shared = `
  body{margin:0 auto;color:#122f38;font:16px/1.55 "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  h1,h2,header{font-weight:650;line-height:1.16;letter-spacing:-.035em}
  h1{font-size:clamp(30px,5vw,40px);text-wrap:balance;margin:1em 0 .4em}
  h2{font-size:22px;margin:1.45em 0 .5em;letter-spacing:-.02em}header{font-size:24px}
  p{max-width:68ch}code,pre{font-size:.92em;white-space:pre-wrap}pre{padding:16px;background:#f3f7f6}
  a{text-underline-offset:4px} a:focus-visible,summary:focus-visible{outline:3px solid #e78d35}
  @media (prefers-reduced-motion: no-preference){a,path{transition:background-color 140ms,stroke 140ms}}
`
const style = `${shared}
  body{max-width:728px;padding:0 clamp(16px,5vw,48px) 48px}a{color:#006756}
  header,li{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #dce4e1;padding:10px 0}
  header{background:#071d2c;box-shadow:0 0 0 100vmax #071d2c;clip-path:inset(0 -100vmax);color:#effbf9}
  header a{color:inherit;text-decoration:none}header a:last-child{font-size:16px;color:#a7f3e5;letter-spacing:0}
  li{flex-wrap:wrap;gap:0 16px;padding:4px 0}li>a:first-child{margin-right:auto;font-weight:600}li a,header a,p a,main>a,.open,summary{display:inline-block;padding:10px 0;min-height:24px;min-width:44px}
  summary{display:list-item;cursor:pointer}ul{padding:0}small{color:#526563;font-size:14px}
  .open{margin:8px 0;padding:12px 18px;background:#006756;border-radius:9px;color:white;text-decoration:none;font-weight:600}
  .open:hover{background:#075449}
`
function page(path, title, description, content) {
  const course = path.startsWith('courses/')
  const guide = path.startsWith('read/') || course
  const article = guide && path !== 'read/api/' && !course
  const headline = `${esc(title)} | Worlens`
  const summary = esc(description)
  const preview = guide
    ? `<meta property="og:image" content="${base}icon-512.png"><meta property="og:image:alt" content="Worlens">
    <meta name="twitter:title" content="${headline}"><meta name="twitter:description" content="${summary}">
    <meta name="twitter:image" content="${base}icon-512.png"><meta name="twitter:image:alt" content="Worlens">`
    : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${theme}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${headline}</title><link rel="canonical" href="${base}${path}"><meta name="twitter:card" content="summary"><meta property="og:type" content="${article ? 'article' : 'website'}"><meta property="og:url" content="${base}${path}"><meta property="og:description" content="${summary}"><meta property="og:title" content="${headline}"><meta name="description" content="${summary}">${preview}<style>${style}</style></head><body><header><a href="../../">Worlens</a> <a href="../../api/v1/">Data &amp; API</a></header><main itemscope itemtype="https://schema.org/${course ? 'Course' : path.startsWith('topic/') ? 'Dataset' : article ? 'Article' : 'WebPage'}"><link itemprop="url" href="${base}${path}"><h1 itemprop="name">${esc(title)}</h1><p itemprop="description">${summary}</p>${content}</main><footer><p><a href="../../#home">Explore the globe</a> · <a href="https://github.com/andikadeveloper/worlens">Source code and credits</a></p><small>Community Edition · dated observations, not live data. Map outlines: Natural Earth.</small></footer></body></html>`
}
function attribution(t) {
  return `<a href="${esc(t.url)}">${esc(t.source)}</a> ${esc(t.code || '')} · ${esc(t.credit || '')}${t.terms?.startsWith('https://') ? ` <a href="${esc(t.terms)}">Terms</a>` : ''}`
}
const mapTopics = new Set(['population', 'gdp', 'oil', 'nickel', 'coal', 'renewables'])
// Compute outlines once per immutable bundled topology. No script runs in the frame.
let shapes
function mapShapes(topology) {
  if (shapes) return shapes
  const land = feature(topology, topology.objects.countries)
  const path = geoPath(
    geoEqualEarth().fitExtent(
      [
        [2, 2],
        [818, 404],
      ],
      { type: 'Sphere' },
    ),
  ).digits(1)
  shapes = land.features.map((f) => ({ ...f.properties, d: path(f) }))
  return shapes
}
const popup = 'target="_blank" rel="noopener noreferrer"'
function mapDirectory(regions, labels, target, year) {
  const groups = regions.map(([region, places]) => {
    const links = places.map(({ name, id }) => {
      const view = `${target}&amp;country=${id}`
      return `<li><a href="../../${view}" ${popup}>${labels.get(id)} · ${year}</a>
        <a lang="id" href="../../?lang=id${view}" ${popup} aria-label="Buka peta ${esc(name)} · ${year}">Peta</a>
        <a href="../../country/${id}/" ${popup} aria-label="Profile: ${esc(name)}">Profile</a></li>`
    })
    return `<details name="region"><summary>${esc(region)}</summary><ul>${links.join('')}</ul></details>`
  })
  return `<nav aria-label="Countries and territories"><details><summary>Browse by region · <b lang="id">Telusuri menurut wilayah</b></summary>
    <p>Choose a place for the dated globe or open its profile. Links open in a new tab.</p>
    <p lang="id">Pilih Peta untuk membuka globe dalam bahasa Indonesia di tab baru.</p>
    <div>${groups.join('')}</div></details></nav>`
}
function framedMap(topology, t, regions) {
  const year = t.years.at(-1),
    target = `#topic=${t.id}&amp;year=${year}`
  const values = Object.values(t.rows)
    .map((row) => row[year])
    .filter((v) => v > 0)
    .sort((a, b) => a - b)
  const cuts = (values.length ? [0.25, 0.5, 0.75] : [])
    .map((q) => Number(values[Math.floor(values.length * q)].toPrecision(3)))
    .filter((cut, i, rounded) => cut !== rounded[i - 1])
  const colors = ['#889da8', '#fcb154', '#1c7581', '#2caba1', '#6adbb6', '#c4f6b8']
  const usedShades = new Set()
  const placeLabels = new Map()
  const estimated =
    t.id === 'population' || t.id === 'coal' || (t.id === 'nickel' && year === '2025')
  const paths = mapShapes(topology)
    .map(({ n, id, d }) => {
      const v = t.rows[n]?.[year],
        has = Number.isFinite(v)
      const label = esc(
        n + ' · ' + (has ? format(v) + ' ' + t.unit + (estimated ? ' (estimate)' : '') : 'No data'),
      )
      const shade = !has ? 0 : v === 0 ? 1 : 2 + cuts.filter((c) => v >= c).length
      usedShades.add(shade)
      placeLabels.set(id, label)
      return `<a href="../../${target}&amp;country=${id}" ${popup} aria-label="${label} · ${year}"><title>${label}</title><path fill="${colors[shade]}" d="${d}"/></a>`
    })
    .join('')
  const labels = ['No data', '0']
  if (cuts.length)
    labels.push('Positive, below ' + format(cuts[0]), ...cuts.map((c) => '≥ ' + format(c)))
  const legend = labels
    .map((s, i) => `<span><i style="background:${colors[i]}"></i>${s}</span>`)
    .filter((_, i) => usedShades.has(i))
    .join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${theme}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${esc(t.title)} · ${year} | Worlens</title><link rel="canonical" href="${base}topic/${t.id}/"><style>${shared}
  body{padding:12px;max-width:740px;background:#071d2c;color:#effbf9;font-size:14px;line-height:1.35}
  a{color:#a7f3e5}body>a,footer a,summary,li a{display:inline-block;padding:13px 0;min-width:44px}
  h1{font-size:22px;margin:3px 0}p{margin:5px 0}
  nav,footer{margin-top:12px;border-top:1px solid #37525e}nav{border-bottom:1px solid #37525e}
  summary{display:list-item;cursor:pointer;font-weight:700}summary:hover,li a:hover{color:#ffcf74}
  nav div{max-height:50vh;overflow:auto;padding:3px}nav div :focus-visible{outline-offset:-3px}
  details details,li{border-top:1px solid #476575}ul{padding:0;margin:0}
  li{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center}
  .skip:not(:focus){position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
  svg{display:block;width:100%;margin:8px 0}path{stroke:#071d2c;stroke-width:.35}a:hover path,a:focus path{stroke:#ffcf74;stroke-width:2}
  span{display:inline-block;margin:0 10px 4px 0}i{display:inline-block;margin-right:4px;width:10px;height:10px;border-radius:2px}
  </style></head><body><a href="../../${target}" ${popup}>Worlens · Open interactive globe ↗</a>
  <h1>${esc(t.title)} · ${year}</h1>${esc(t.unit)} · Select a place to explore
  ${mapDirectory(regions, placeLabels, target, year)}
  <a class="skip" href="#sources">Skip map links</a>
  <svg viewBox="0 0 820 406" aria-label="World map by ${esc(t.title)}">${paths}</svg>${legend}
  <footer id="sources" tabindex="-1"><p>${esc(t.definition)} ${esc(t.scope || '')}</p>Natural Earth · <a ${popup} href="${esc(t.url)}">${esc(t.source)}</a> · <a ${popup} href="../../topic/${t.id}/">Data, sources and coverage</a></footer></body></html>`
}
function embedCode(t) {
  const url = `${base}embed/${t.id}/`
  const snippet = `<iframe src="${url}" title="Worlens: ${esc(t.title)}" width="100%" height="640" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe>`
  return `<details><summary>Embed this map</summary><p>Copy this code to your lesson or article. The linked map shows the latest listed year and may change with a release. <a href="../../embed/${t.id}/">Preview the map</a></p><pre style="white-space:pre-wrap"><code>${esc(snippet)}</code></pre></details>`
}
function placeEvidence(archive, latest, catalog) {
  const topic = latest.population ? 'population' : 'oil'
  const reading = latest[topic]
  if (reading) {
    const { source, url } = catalog[topic]
    const measure = topic === 'population' ? 'Estimated midyear population' : 'Oil production'
    return {
      text: `${measure} (${reading.year}): ${format(reading.value)} ${reading.unit}.`,
      source,
      url,
    }
  }
  const { year, text, url } = archive.milestones.at(-1)
  const source = archive.sources.find((s) => s.url === url)?.label || 'Historical record'
  return { text: `${year}: ${text}`, source, url }
}
export function directory() {
  const [topology, , profiles, catalog, routes, , products] = demo(),
    files = new Map(),
    urls = [base]
  const places = Object.values(profiles)
    .map((p) => ({ id: p.code, name: p.name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const regions = [...Map.groupBy(places, (p) => profiles[p.name].archive.region)].sort(
    ([a], [b]) => a.localeCompare(b, 'en'),
  )
  const topics = Object.values(catalog)
  const json = (path, data) => files.set('api/v1/' + path + '.json', JSON.stringify(data) + '\n')
  function add(path, title, description, content) {
    urls.push(base + path)
    files.set(path + 'index.html', page(path, title, description, content))
  }
  if (places.some((p) => !/^[A-Z]{3}$/.test(p.id)) || new Set(places.map((p) => p.id)).size !== 239)
    throw Error('Invalid place codes')
  const topicLinks = [],
    placeLinks = []
  for (const t of topics) {
    const {
      id,
      title,
      source,
      url,
      credit,
      terms,
      unit,
      definition,
      years,
      world,
      scope,
      kind,
      code,
      additive,
      note,
    } = t
    if (!/^[a-z0-9-]+$/.test(id) || catalog[id] !== t || !url.startsWith('https://'))
      throw Error('Invalid topic')
    const y = years.at(-1),
      rows = {},
      links = []
    for (const p of places) {
      const row = t.rows[p.name]
      if (!row) continue
      rows[p.id] = row
      if (kind === 'text' || Number.isFinite(row[y]))
        links.push(
          `<li><a href="../../country/${p.id}/">${esc(p.name)}</a>${kind === 'text' ? 'Linked record' : format(row[y]) + ' ' + esc(unit)}</li>`,
        )
    }
    if (mapTopics.has(id)) files.set(`embed/${id}/index.html`, framedMap(topology, t, regions))
    json(id, {
      id,
      title,
      source,
      url,
      credit,
      terms,
      unit,
      definition,
      years,
      world,
      scope,
      kind,
      code,
      additive,
      note,
      rows,
      passages: id === 'routes' ? routes : undefined,
      events: t.events,
      worldLow: t.worldLow,
      worldHigh: t.worldHigh,
      rankable: t.rankable,
    })
    topicLinks.push(
      `<li><a href="../../topic/${id}/">${esc(title)}</a> <a href="${id}.json">${id}.json</a></li>`,
    )
    add(
      `topic/${id}/`,
      title + ' · ' + y,
      definition,
      `<p>${esc(scope || '')} ${esc(note || '')}</p><a class="open" href="../../#topic=${id}">Open interactive map →</a> <a lang="id" href="../../?lang=id#topic=${id}">Buka peta</a><p>${attribution(t)}</p>${mapTopics.has(id) ? embedCode(t) : ''}${Number.isFinite(world[y]) ? `<h2>World · ${format(world[y])} ${esc(unit)}</h2>` : ''}<p><a href="../../api/v1/${id}.json">Download the series (JSON)</a></p>${links.length ? `<h2>Listed places · ${esc(y)}</h2><ul>${links.join('')}</ul>` : ''}`,
    )
  }
  for (const p of places) {
    const latest = {}
    const readings = [],
      archive = profiles[p.name].archive
    const timeline = archive.milestones
      .map((r) => `<li>${esc(r.year)} · ${esc(r.text)} <a href="${esc(r.url)}">Source</a></li>`)
      .join('')
    for (const t of topics) {
      const r = t.rows[p.name]
      if (!r) continue
      const y = t.years.findLast((y) => t.kind === 'text' || Number.isFinite(r[y]))
      if (y === undefined) continue
      if (Number.isFinite(r[y]))
        latest[t.id] = { year: y, value: r[y], unit: t.unit, series: `../${t.id}.json` }
      readings.push(
        `<li><a href="../../#topic=${t.id}&amp;country=${p.id}&amp;year=${encodeURIComponent(y)}">${esc(t.title)} · ${esc(y)}</a><b>${t.kind === 'text' ? 'Linked record' : format(r[y]) + ' ' + esc(t.unit)}</b><small><a href="../../topic/${t.id}/">Definition &amp; source · ${esc(t.source)}</a></small></li>`,
      )
    }
    json('places/' + p.id, {
      version: 1,
      ...p,
      region: archive.region,
      milestones: archive.milestones,
      readings: latest,
    })
    placeLinks.push(`<li><a href="../../country/${p.id}/">${esc(p.name)}</a> ${p.id}</li>`)
    const evidence = placeEvidence(archive, latest, catalog)
    add(
      `country/${p.id}/`,
      p.name + ' · map and figures',
      `${p.name} · ${archive.region}. ${evidence.text}`,
      `<p>Source: <a itemprop="citation" href="${esc(evidence.url)}">${esc(evidence.source)}</a></p>
      <a class="open" href="../../#country=${p.id}&amp;profile=1">Open profile →</a> <a lang="id" href="../../?lang=id#country=${p.id}&amp;profile=1">Buka profil</a> · <a href="../../api/v1/places/${p.id}.json">JSON</a>
      <section itemprop="mainEntity" itemscope itemtype="https://schema.org/Place">
      <h2>Historical snapshot · <span itemprop="name">${esc(p.name)}</span> (<span itemprop="identifier">${p.id}</span>)</h2>
      <p itemprop="description">${esc(archive.terrain)}</p></section>
      <p>${archive.sources.map((r) => `<a href="${esc(r.url)}">${esc(r.label)}</a>`).join(' · ')}</p><ul>${timeline}</ul><h2>Latest listed readings</h2><p>Dates vary by topic. A missing entry does not mean zero. See the source for estimates and coverage.</p>${readings.length ? `<ul>${readings.join('')}</ul>` : '<p>No linked records in this edition.</p>'}`,
    )
  }
  topicLinks.push(
    '<li>Trade by product · 2024 provisional · CEPII BACI. Each edge lists exporter, importer and current USD. Totals include unmapped partners. <a href="trade.json">trade.json</a></li>',
  )
  json('trade', { version: 1, products })
  json('index', {
    trade: 'trade.json',
    version: 1,
    places: places.map((p) => ({ ...p, path: `places/${p.id}.json` })),
    topics: topics.map(({ id, title, years, unit, source, rows, kind }) => ({
      coverage:
        kind === 'text'
          ? undefined
          : years.map((year) => ({
              year,
              places: places.filter((p) => Number.isFinite(rows[p.name]?.[year])).length,
            })),
      id,
      title,
      years,
      unit,
      source,
      embed: mapTopics.has(id) ? `../../embed/${id}/` : undefined,
      path: id + '.json',
    })),
  })
  for (const course of courses) {
    if (!/^[a-z][a-z0-9-]*$/.test(course.id)) throw Error('Invalid course ID')
    const outline = ['en', 'id']
      .map(
        (
          lang,
          i,
        ) => `<section lang="${lang}">${i ? `<h2>${esc(course.title[i])}</h2><p>${esc(course.summary[i])}</p>` : ''}
      <a class="open" href="../../?lang=${lang}#course=${course.id}">${i ? 'Buka kursus gratis' : 'Open free course'} →</a>
      <h2>${i ? 'Daftar pelajaran' : 'Lessons'}</h2><ul>${course.lessons.map((lesson, n) => `<li><a href="../../?lang=${lang}#lesson=${esc(lessonKey(course, n))}">${n + 1}. ${esc(lesson.title[i])}</a><small>${lesson.minutes} ${i ? 'menit' : 'min'}</small></li>`).join('')}</ul></section>`,
      )
      .join('')
    const others = courses
      .filter((c) => c !== course)
      .map((c) => `<li><a href="../${esc(c.id)}/">${esc(c.title[0])}</a></li>`)
      .join('')
    add(
      `courses/${course.id}/`,
      course.title[0],
      course.summary[0],
      `${outline}<details><summary>More courses · Kursus lain</summary><ul>${others}</ul></details>`,
    )
  }
  const guides = reading(add, catalog, attribution, esc, base)
  add(
    'api/v1/',
    'Worlens data API',
    'Free, read-only JSON files. No API key required.',
    `${guides}<p>Start with <a href="index.json">index.json</a>. Resolve each topic or place path relative to this directory. <a href="places/IDN.json">Indonesia JSON</a> includes historical milestones and each numeric series’ latest available observation, not necessarily from the same year. Resolve its series links relative to the place file. Topic coverage counts include recorded zeroes. Use the three-letter place IDs from the index, including map-specific territory codes. For example, <code>oil.json → rows.IDN["2025"]</code> gives thousands of barrels per day. Multiply by 1,000 for barrels per day.</p><p>Missing keys mean unavailable, not zero. Check the definition, period, units, scope and source of each series. Conflict links identify government sides, not fighting locations. Text records have no numeric series. Retain each provider’s credit and follow its terms.</p><ul>${topicLinks.join('')}</ul><h2>Countries and territories</h2><ul>${placeLinks.join('')}</ul>`,
  )
  files.set(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((u) => `<url><loc>${u}</loc></url>`).join('') +
      '</urlset>',
  )
  return files
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = fileURLToPath(new URL('../out/public-extra/', import.meta.url))
  for (const [name, value] of directory()) {
    const path = join(dir, name)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, value)
  }
}
