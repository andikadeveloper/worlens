// Index only the bundled public demo. The preview server never supplies data here.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { demo } from '../atlas/demo.mjs'
const base = 'https://andikadeveloper.github.io/worlens/'
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const format = (n) => n.toLocaleString('en-US', { maximumSignificantDigits: 9 })
const style = `body{max-width:760px;margin:0 auto;padding:24px 6%;background:#faf8f2;color:#183735;font:17px/1.5 Arial,sans-serif;overflow-wrap:anywhere}h1,h2,header{font:normal 32px/1.16 Georgia,serif;letter-spacing:-.03em}h2,header{font-size:24px}a{color:#145b4e;text-underline-offset:4px}header a{text-decoration:none}header,li{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #cbd6cc;padding:12px 0}li{flex-wrap:wrap}li a,header a{padding:10px 0}ul{padding:0}small{color:#4b6162}p a{display:inline-block;padding:10px 0}.open{display:inline-block;margin:8px 0;padding:12px 18px;background:#145b4e;border-radius:28px;color:white;text-decoration:none}`
function page(path, title, description, content) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${esc(title)} | Worlens</title><link rel="canonical" href="${base}${path}"><meta property="og:type" content="website"><meta property="og:url" content="${base}${path}"><meta property="og:description" content="${esc(description)}"><meta property="og:title" content="${esc(title)} | Worlens"><meta name="description" content="${esc(description)}"><style>${style}</style></head><body><header><a href="../../">Worlens</a> <a href="../../api/v1/">Data &amp; API</a></header><main><h1>${esc(title)}</h1><p>${esc(description)}</p>${content}</main><footer><p><a href="../../">Explore the globe</a> · <a href="https://github.com/andikadeveloper/worlens">Source code and credits</a></p><small>Community Edition · dated observations, not live data. Map outlines: Natural Earth.</small></footer></body></html>`
}
function attribution(t) {
  return `<a href="${esc(t.url)}">${esc(t.source)}</a> ${esc(t.code || '')} · ${esc(t.credit || '')}${t.terms?.startsWith('https://') ? ` <a href="${esc(t.terms)}">Terms</a>` : ''}`
}
export function directory() {
  const [, , profiles, catalog, routes, , products] = demo(),
    files = new Map(),
    urls = [base]
  const places = Object.values(profiles)
    .map((p) => ({ id: p.code, name: p.name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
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
      `<p>${esc(scope || '')} ${esc(note || '')}</p><a class="open" href="../../#topic=${id}">Open interactive map →</a> <a lang="id" href="../../?lang=id#topic=${id}">Buka peta</a><p>${attribution(t)}</p>${Number.isFinite(world[y]) ? `<h2>World · ${format(world[y])} ${esc(unit)}</h2>` : ''}<p><a href="../../api/v1/${id}.json">Download the series (JSON)</a></p>${links.length ? `<h2>Listed places · ${esc(y)}</h2><ul>${links.join('')}</ul>` : ''}`,
    )
  }
  for (const p of places) {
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
      readings.push(
        `<li><a href="../../#topic=${t.id}&amp;country=${p.id}&amp;year=${encodeURIComponent(y)}">${esc(t.title)} · ${esc(y)}</a><b>${t.kind === 'text' ? 'Linked record' : format(r[y]) + ' ' + esc(t.unit)}</b><small><a href="../../topic/${t.id}/">Definition &amp; source · ${esc(t.source)}</a></small></li>`,
      )
    }
    placeLinks.push(`<li><a href="../../country/${p.id}/">${esc(p.name)}</a> ${p.id}</li>`)
    add(
      `country/${p.id}/`,
      p.name + ' · map and figures',
      `${p.name} · ${archive.region}. Explore its geography, historical milestones and dated statistics.`,
      `<a class="open" href="../../#country=${p.id}&amp;profile=1">Open profile →</a> <a lang="id" href="../../?lang=id#country=${p.id}&amp;profile=1">Buka profil</a><h2>Historical snapshot</h2><p>${esc(archive.terrain)}</p><p>${archive.sources.map((r) => `<a href="${esc(r.url)}">${esc(r.label)}</a>`).join(' · ')}</p><ul>${timeline}</ul><h2>Latest listed readings</h2><p>Dates vary by topic. A missing entry does not mean zero. See the source for estimates and coverage.</p>${readings.length ? `<ul>${readings.join('')}</ul>` : '<p>No linked records in this edition.</p>'}`,
    )
  }
  topicLinks.push(
    '<li>Trade by product · 2024 provisional · CEPII BACI. Each edge lists exporter, importer and current USD. Totals include unmapped partners. <a href="trade.json">trade.json</a></li>',
  )
  json('trade', { version: 1, products })
  json('index', {
    trade: 'trade.json',
    version: 1,
    places,
    topics: topics.map(({ id, title, years, unit, source }) => ({
      id,
      title,
      years,
      unit,
      source,
      path: id + '.json',
    })),
  })
  add(
    'api/v1/',
    'Worlens data API',
    'Free, read-only JSON files. No API key required.',
    `<p>Start with <a href="index.json">index.json</a>. Resolve each topic path relative to this directory. Use the three-letter place IDs from the index, including map-specific territory codes. For example, <code>oil.json → rows.IDN["2025"]</code> gives thousands of barrels per day. Multiply by 1,000 for barrels per day.</p><p>Missing keys mean unavailable, not zero. Check the definition, period, units, scope and source of each series. Conflict links identify government sides, not fighting locations. Text records have no numeric series. Retain each provider’s credit and follow its terms.</p><ul>${topicLinks.join('')}</ul><h2>Countries and territories</h2><ul>${placeLinks.join('')}</ul>`,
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
