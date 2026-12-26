const reader = $('#reader'),
  modal = $('#modal'),
  q = $('#query'),
  content = $('#content'),
  normal = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim(),
  alph = (p, t) => name(p).localeCompare(name(t), 'en'),
  pretty = (p) => esc(name(p))
let filter = 'positive',
  expanded = false,
  dialogMode = '',
  origin = null,
  screenId = 0
const listFor = () =>
  filter === 'positive'
    ? producers
    : places
        .filter((p) => filter === 'all' || (filter === 'zero' ? value(p) === 0 : !p.v))
        .sort(alph)
const select = (id, opts, sel, label) =>
    `<select id="${esc(id)}" aria-label="${esc(label)}">${opts.map(([id, text]) => `<option value="${esc(id)}" ${id === sel ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>`,
  measure = () =>
    select(
      'measure',
      [
        ['output', 'Barrels/day'],
        ['share', 'World share'],
      ],
      mode,
      'Map and list measure',
    )
function row(p, idx, group = 'row', max = value(producers[0])) {
  let n = value(p)
  return `<button class="row" data-id="${p.id}" id="${group}-${p.id}"><small>${rank.get(p.id) ?? '–'}</small><span>${pretty(p)}${n > 0 ? `<span class="bar"><i style="width:${(100 * n) / max}%"></i></span>` : ''}</span><strong>${esc(show(p))}</strong><em aria-hidden="true">›</em></button>`
}
function showList() {
  const l = listFor(),
    sub = expanded ? l : l.slice(0, 8)
  return `<div class="split listTop" id="list"><h2>By country</h2>${measure()}</div><div class="searchline">${select(
    'filter',
    [
      ['positive', `Producers (${producers.length})`],
      ['all', 'All places · A–Z'],
      ['zero', `Zero output (${places.filter((p) => value(p) === 0).length})`],
      ['missing', `No data (${places.filter((p) => !p.v).length})`],
    ],
    filter,
    'Coverage filter',
  )}<span class="hint">${unit()} · ${2020 + year}</span></div><div id="rows">${sub.map((p, i) => row(p, i)).join('')}</div>${l.length > 8 ? `<button class="pill full" id="expand" aria-expanded="${expanded}">${expanded ? 'Show top rows ↑' : `Show all ${l.length} ${filter === 'positive' ? 'producers' : 'places'} ↓`}</button>` : ''}`
}
function overview() {
  let t = producers.slice(0, 3)
  return `<p class="kicker">The global picture &nbsp; / &nbsp; ${2020 + year}</p><p class="story">The ${pretty(t[0])}, ${pretty(t[1])} and ${pretty(t[2])} produced <span class="tag">${percent(
    t.reduce((sum, p) => sum + share(p), 0),
    1,
  )}</span> of the world’s crude oil.</p><button class="sug" data-id="IDN" id="story">${year ? 'Did Indonesia follow the world trend?' : 'How much oil did Indonesia produce?'} <b>→</b></button>${showList()}<div class="btns view"><button id="save" class="plain">Save view</button><button id="restore" class="plain">Open saved view</button></div><button id="notes" class="plain full">Data, coverage & credits ↗</button>`
}
const delta = (arr, i = year) => (arr[0] > 0 ? 100 * (arr[i] / arr[0] - 1) : null),
  deltaText = (d) =>
    d == null ? 'No baseline' : d === 0 ? '0%' : (d < 0 ? '−' : '+') + percent(Math.abs(d), 1),
  mark = (p) =>
    rank.has(p.id)
      ? `#${rank.get(p.id)} of ${producers.length} producers`
      : p.v
        ? 'Reported zero'
        : 'No observation'

function chart(p, peer) {
  const index = !peer,
    curves = index ? [p.v, world] : [p.v, peer.v]
  const titles = [pretty(p), peer ? pretty(peer) : 'World']
  let relative = index && p.v[0] > 0
  const ys = curves.map((h) =>
    h.map((n, i) => (relative ? delta(h, i) : index ? (h === world ? 0 : n) : n)),
  )
  if (index && !relative) {
    ys.pop()
    titles.pop()
  }
  let lo = Math.min(0, ...ys.flat()),
    hi = Math.max(0, ...ys.flat())
  if (hi === lo) hi = 1
  const x = (i) => 13 + 62 * i,
    y = (n) => 97 - ((n - lo) / (hi - lo)) * 78
  const key = titles
    .map(
      (title, i) =>
        `<button class="keyBtn" data-place="${i ? peer?.id || 'WORLD' : p.id}" data-chart="${relative ? 'change' : 'volume'}" aria-haspopup="dialog"><i></i>${title} <b>${relative ? esc(deltaText(ys[i][year])) : esc(amount(ys[i][year]))}</b></button>`,
    )
    .join('')
  const suffix = relative ? 'Change since 2020' : 'Barrels per day'
  const sg = ys
    .map(
      (ns, i) =>
        `<g stroke="${i ? '#a34121' : '#145b4e'}" fill="${i ? '#a34121' : '#145b4e'}"><polyline points="${ns.map((n, j) => `${x(j)},${y(n)}`).join(' ')}" fill="none" stroke-width="2.6" ${i ? 'stroke-dasharray="6 4"' : ''}/>${ns.map((n, j) => `<circle cx="${x(j)}" cy="${y(n)}" r="${j === year ? 5 : 3}" stroke="white" stroke-width="1"/>`).join('')}</g>`,
    )
    .reverse()
    .join('')
  return `<div class="section"><div class="split"><h3>${suffix}</h3><span class="badge">${2020 + year}</span></div><div class="chartKey">${key}</div><svg class="trend" viewBox="0 0 336 126" role="img" aria-label="${suffix}, 2020 to 2025. All values in annual figures below."><path d="M13 ${y(0)}H323" stroke="#9ab3a7"/><path d="M${x(year)} 6V102" stroke="#a0aba1" stroke-dasharray="3 3"/>${sg}${world.map((v, i) => `<text x="${x(i)}" y="119" font-size="11" fill="${year === i ? '#145b4e' : '#586763'}" font-weight="${year === i ? 700 : 400}" text-anchor="middle">${2020 + i}</text>`).join('')}${world.map((v, i) => `<rect data-point="${i}" x="${i * 56}" y="0" width="56" height="126" fill="transparent" style="cursor:pointer"><title>${i + 2020} · ${pretty(p)}: ${amount(p.v[i])} · ${titles[1] || 'World'}: ${amount(curves[1][i])} barrels/day</title></rect>`).join('')}</svg><p class="subtle">${relative ? 'Each line starts at 0% in 2020.' : index ? 'No percentage change from a zero baseline.' : 'Both lines use the same scale.'} Select a year on the chart.</p><details><summary>Annual figures · barrels per day</summary><table><thead><tr><th>Year</th><th>${pretty(p)}</th><th>${peer ? pretty(peer) : 'World'}</th></tr></thead><tbody>${world.map((v, i) => `<tr class="${year === i ? 'on' : ''}"><td>${2020 + i}</td><td>${amount(p.v[i])}</td><td>${amount(curves[1][i])}</td></tr>`).join('')}</tbody></table></details></div>`
}
function story(p) {
  if (!p.v)
    return 'There is no matching EIA series for this place in the snapshot. It is not counted as zero.'
  if (!year) return '2020 is the first year shown. Choose a later year to see what changed.'
  if (!p.v[0])
    return value(p) === 0
      ? 'Output was reported as zero in both 2020 and the selected year.'
      : 'Output rose from zero in 2020. A percentage change can’t be calculated from zero.'
  const phrase = (v) =>
    v === 0
      ? 'was unchanged'
      : `${v < 0 ? 'fell' : 'rose'} <strong>${esc(percent(Math.abs(v), 1))}</strong>`
  return `From 2020 to ${2020 + year}, output in ${pretty(p)} ${phrase(delta(p.v))}. World output ${phrase(delta(world))}.`
}
let country
function restore(s) {
  const id = ++screenId
  reader.querySelectorAll('details').forEach((t, i) => (t.open = !!s?.opened?.[i]))
  const focus = s?.id && document.getElementById(s.id)
  ;(focus || reader).focus({ preventScroll: true })
  scrollTo(0, s?.y || 0)
  requestAnimationFrame(() => {
    if (id === screenId && focus && focus !== reader) {
      const t = focus.getBoundingClientRect()
      if (t.top < 68 || t.bottom > innerHeight) focus.scrollIntoView({ block: 'center' })
    }
  })
}
function notes() {
  return `<div class="view"><p class="kicker">Oil production · Dated snapshot</p><p><strong>US Energy Information Administration</strong><br>International Energy Statistics · Annual average daily crude oil production, including lease condensate. This is not total petroleum liquids, consumption, reserves or trade.</p><p>2020–2025 · EIA thousand barrels per day × 1,000. World share uses the EIA world total for the same year. M means million. Ranks use unrounded positive output and ties share rank.</p><p>${2020 + year}: ${producers.length} producers, ${places.filter((p) => value(p) === 0).length} reported zeros and ${places.filter((p) => !p.v).length} without a matching series across ${places.length} countries and territories. Zero is not the same as missing.</p>${[
    a,
    b,
  ]
    .filter(Boolean)
    .map((p) => `<p><b>${pretty(p)}</b> · ${esc(p.note || 'No series available.')}</p>`)
    .join(
      '',
    )}<p>Snapshot: 25 Dec 2026 UTC. Historical estimates can change. Trends describe observations, not causes.</p><a target="_blank" rel="noopener noreferrer" href="https://www.eia.gov/international/data/world">Explore EIA International data ↗</a><p>Geography: Natural Earth 5.1.2 via @cublya/world-atlas (50m). Outlines are for navigation and do not imply a position on borders. Use search for small islands.</p><details><summary>Map software notices</summary>${$('#licenses').innerHTML}</details></div>`
}
