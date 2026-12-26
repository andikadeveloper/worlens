// The public landing page and the map use the same catalog and selection code.
let landing = false
const welcome = catalog.population || catalog.oil
const today = Math.floor(Date.now() / 86400000)
function dailyPick() {
  const pool = [
    'population',
    'gdp',
    'nickel',
    'oil',
    'gold',
    'gdp-per-capita',
    'coal',
    'liquids-use',
  ]
    .map((id) => catalog[id])
    .filter(Boolean)
  const t = pool[today % pool.length],
    y = t.years.at(-1)
  const sorted = places.filter((p) => num(p, y, t) > 0).sort((p, q) => num(q, y, t) - num(p, y, t))
  if (!sorted.length) return ''
  const i = Math.floor(today / pool.length) % Math.min(10, sorted.length),
    p = sorted[i],
    v = num(p, y, t)
  const amountLabel = t.id === 'oil' ? amount(v) + ' barrels/day' : short(v) + ' ' + esc(t.unit)
  return `<button id="daily" data-view="#topic=${esc(t.id)}&amp;country=${p.id}&amp;year=${esc(y)}"><span class="kicker">Daily discovery · ${esc(y)}</span><strong>${pretty(p)} · ${esc(t.title)}</strong><span>${amountLabel} <b>→</b></span></button>`
}
let lastView = ''
function updateSuggestions() {
  const box = $('#suggestions')
  if (!box) return
  const path = studyResume(),
    k = path?.interest,
    next = path && studyPair(k, path.next % path.total)
  const saved = lastView && parse(lastView)
  box.innerHTML =
    (saved
      ? `<button id="resumeView" class="sug" data-view="${esc(lastView)}">${say('Continue', 'Lanjutkan')} · ${esc(say(saved.t.title, idLabel(saved.t.title)))} ${esc(saved.y)}${saved.x ? ' · ' + pretty(saved.x) : ''}${saved.z ? ' / ' + pretty(saved.z) : ''} →</button>`
      : '') +
    (k
      ? `<button id="resumePath" class="sug">${path.step === path.total ? say('Replay', 'Ulangi') : say('Continue learning', 'Lanjut belajar')} · ${path.label} · ${path.next}/${path.total} →</button>`
      : '') +
    (next
      ? `<button id="suggestedPair" class="sug" data-view="#topic=${k}&amp;year=${esc(next.year)}&amp;country=${next.pair[0].id}&amp;vs=${next.pair[1].id}">${say('Based on your interest in', 'Sesuai minatmu pada')} ${studyLabel(k)} · ${pretty(next.pair[0])} / ${pretty(next.pair[1])} →</button>`
      : '')
  box.hidden = !box.childElementCount
}
function surprise() {
  const pick = (pool) => pool[Math.floor(Math.random() * pool.length)]
  const series = pick(
    ['oil', 'population', 'gdp', 'coal', 'solar', 'nickel', 'cereal-yield', 'renewables']
      .map((k) => catalog[k])
      .filter((t) => t && places.some((p) => num(p, t.years.at(-1), t) > 0)),
  )
  const y = series.years.at(-1),
    place = pick(places.filter((p) => num(p, y, series) > 0))
  visit(`#topic=${series.id}&year=${y}&country=${place.id}`, 'surprise')
}
function todaysPair() {
  return [
    [
      'IND',
      'CHN',
      'Which has more people, India or China?',
      'Lebih banyak penduduk India atau Tiongkok?',
    ],
    [
      'BRA',
      'NGA',
      'Does Brazil have more people than Nigeria?',
      'Lebih banyak penduduk Brasil atau Nigeria?',
    ],
    [
      'MEX',
      'JPN',
      'Which has more people, Mexico or Japan?',
      'Lebih banyak penduduk Meksiko atau Jepang?',
    ],
    [
      'IDN',
      'PAK',
      'Where do more people live, Pakistan or Indonesia?',
      'Lebih banyak penduduk Pakistan atau Indonesia?',
    ],
    [
      'FRA',
      'GBR',
      'Which has more people, France or the UK?',
      'Lebih banyak penduduk Prancis atau Inggris Raya?',
    ],
    [
      'DEU',
      'TUR',
      'Which has more people, Germany or Türkiye?',
      'Lebih banyak penduduk Jerman atau Turki?',
    ],
    [
      'CAN',
      'ESP',
      'Which country has more people, Canada or Spain?',
      'Lebih banyak penduduk Kanada atau Spanyol?',
    ],
  ][new Date().getUTCDay()]
}
function openingPair() {
  const [left, right, en, id] = todaysPair()
  const year = catalog.population.years.at(-1)
  return `${eyebrow(say('Today’s question', 'Pertanyaan hari ini') + ' · ' + esc(year))}<button id="askPopulation" data-view="#topic=population&amp;country=${left}&amp;vs=${right}&amp;year=${esc(year)}">${say(en, id)} <b>→</b></button>`
}
function discover() {
  const box = $('#discover')
  box.hidden = !landing
  document.body.classList.toggle('landing', landing)
  if (!landing) {
    box.replaceChildren()
    return
  }
  box.innerHTML = `<div class="frontStory">${openingPair()}</div>`
}
function visit(hash, focusId) {
  if (hash !== '#home' && !parse(hash)) return
  modal.close()
  write(false, state(focusId))
  history.pushState(null, '', hash)
  load(null)
  write()
}
const storageKey = 'worlens.community.views.1'
let transient = false,
  watchlist = [],
  answers = 0,
  rightAnswers = 0
const visited = new Set()
function readViews() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
    if (Array.isArray(saved))
      watchlist = [
        ...new Set(
          saved
            .slice(0, 40)
            .filter(
              (v) => typeof v === 'string' && v.length < 400 && v.startsWith('#topic=') && parse(v),
            ),
        ),
      ]
  } catch {
    transient = true
  }
}
function storeViews() {
  try {
    if (watchlist.length) window.localStorage.setItem(storageKey, JSON.stringify(watchlist))
    else window.localStorage.removeItem(storageKey)
    transient = false
  } catch {
    transient = true
  }
}
function tools() {
  if (!sample) return
  visited.add(m.id)
  lastView = route()
}
// Optional, coarse counters. No persistence, visitor identity, event log or submission.
let usage = null
function activityPanel() {
  const counts = usage
    ? `<p>${say('Explore', 'Jelajahi')}: ${usage.explore} · ${say('Learn', 'Belajar')}: ${usage.learn} · ${say('Play', 'Main')}: ${usage.play} · ${say('Surprise me', 'Topik acak')}: ${usage.surprise}</p>`
    : ''
  return `<section id="usage" class="section">${eyebrow(say('Optional usage summary', 'Ringkasan penggunaan opsional'))}<small>${say('Count home shortcuts in this tab for manual feedback. No personal details or automatic submission. Reload to clear.', 'Hitung penggunaan pintasan beranda di tab ini untuk masukan manual. Tanpa data pribadi atau pengiriman otomatis. Muat ulang untuk menghapus.')}</small>${counts}<div><button id="countActivity" class="plain" aria-pressed="${!!usage}">${usage ? say('Stop and erase counts', 'Hentikan dan hapus hitungan') : say('Start counting', 'Mulai menghitung')}</button></div></section>`
}
function libraryBody() {
  return (
    `<p>${transient ? 'Storage unavailable. Changes last only in this tab.' : 'Views you save stay in this browser. Anyone using this browser profile can see them.'}</p>` +
    (join(
      watchlist.map((v, i) => {
        const { t, x, z, y, u } = parse(v)
        return `<div class="split"><button class="pick" data-view="${esc(v)}"><b>${x ? pretty(x) : 'World'}${z ? ' & ' + pretty(z) : ''}</b><small>${u.has('profile') ? 'Profile · ' : ''}${esc(t.title)} · ${esc(y)}${u.has('route') ? ' · ' + esc(u.get('route')) : ''}</small></button><button class="plain" aria-label="Remove view ${i + 1}" data-remove="${i}">Remove</button></div>`
      }),
    ) || '<p>Open a topic or place and choose ☆ Watch to save it here.</p>') +
    `<div class="section">${eyebrow('This tab only')}<p>${visited.size} topics opened · ${rightAnswers} correct out of ${answers} quiz answers.</p><small>These counts reset on reload. Worlens sends no activity or watchlist data to a server.</small></div><button id="forget" class="plain">Clear watchlist and activity</button>${activityPanel()}`
  )
}
function showLibrary() {
  dialog('info', 'Your watchlist', libraryBody())
}
function toggleView() {
  const v = route(),
    idx = watchlist.indexOf(v)
  if (idx >= 0) watchlist.splice(idx, 1)
  else if (watchlist.length < 40) watchlist.unshift(v)
  else return showLibraryWithLimit()
  storeViews()
  refreshTools()
  $('#watch')?.focus({ preventScroll: true })
  if (transient) showLibrary()
}
function showLibraryWithLimit() {
  showLibrary()
  content.insertAdjacentHTML(
    'afterbegin',
    '<p role="alert">40 views saved. Remove a view to add another.</p>',
  )
}
function refreshTools() {
  const watch = reader.querySelector('#watch')
  if (!watch) return
  const saved = watchlist.includes(route())
  watch.setAttribute('aria-pressed', String(saved))
  watch.textContent = saved ? '★ Saved' : '☆ Watch'
}
function shareView() {
  if (location.protocol === 'file:') return saved(true)
  dialog(
    'info',
    'Share this view',
    '<p>Open this link to see the same topic, year and selection.</p><textarea id="shareurl" rows="4" aria-label="View link" readonly></textarea><button id="copylink" class="solid">Copy link</button><p role="status" id="copyresult"></p>',
  )
  const input = $('#shareurl')
  input.value =
    location.origin + location.pathname + '?lang=' + (isIndonesian() ? 'id' : 'en') + route()
  input.select()
  $('#copylink').onclick = async () => {
    const result = $('#copyresult')
    input.select()
    try {
      await navigator.clipboard.writeText(input.value)
      result.textContent = 'Copied.'
    } catch {
      result.textContent = 'Link selected. Copy it using your browser.'
    }
  }
}
const borders = topojson.neighbors(topology.objects.countries.geometries)
function placeOverview(p, quick) {
  const c = profiles[p.n]
  const nearby = borders[places.indexOf(p)].map((i) => places[i]).sort(alph)
  const highlights = join(
    quick.map((k) => {
      const t = catalog[k]
      if (!t || t.kind) return ''
      const y = t.years.findLast((y) => has(p, y, t))
      if (!y) return ''
      const v = num(p, y, t)
      return `<button class="keyrow" data-topic="${esc(k)}" data-period="${esc(y)}"><span>${esc(t.title)}<small>${esc(y)} · ${k === 'oil' ? 'barrels/day' : esc(t.unit)}</small></span><b>${k === 'oil' ? esc(amount(v)) : short(v)} ›</b></button>`
    }),
  )
  const more = all.filter((t) => data(p, t) && !quick.includes(t.id))
  return `<div class="split"><button class="back" id="resume">← ${esc(m.title)}</button><button class="plain" id="save">Save view</button></div>${eyebrow('Place profile · ' + p.id)}<h2>${pretty(p)}</h2>${fieldbook(p)}<h3>At a glance</h3>${highlights || '<p>No headline readings in this edition. Missing data does not mean zero.</p>'}${more.length ? `<details><summary>More topics for ${pretty(p)}</summary><div class="btns">${join(more.map((t) => card(t.id)))}</div></details>` : ''}<div id="neighbors"><h3>On the map</h3><p>${esc(c.profile.insight)}</p>${nearby.length ? `<p>Shared edges on this map:</p><div class="btns">${join(nearby.map((r) => placeLink(r.n)))}</div>` : '<p>No shared land edges on this map.</p>'}<small>Generalized outlines can omit small borders or include disputed boundaries. They do not show sea borders.</small>${refs(c.profile.sources)}</div>${footer()}`
}
const modelInputs = {
  model: ['loss', 'cover'],
  perPerson: ['populationChange'],
  passages: ['distance', 'speed'],
  hormuz: ['days', 'divert'],
}
function shareAssumptions() {
  if (!sample) return
  const key = Object.keys(modelInputs).find((k) => content.querySelector('#' + modelInputs[k][0]))
  if (!key) return
  const label =
    location.protocol === 'file:'
      ? say('Get scenario code', 'Buat kode simulasi')
      : say('Share scenario', 'Bagikan simulasi')
  content.insertAdjacentHTML(
    'beforeend',
    `<button id="shareModel" class="pill">${label}</button><p role="status" id="modelNote"></p><textarea id="modelLink" readonly hidden rows="4" aria-label="${label}"></textarea>`,
  )
  const out = $('#modelLink'),
    note = $('#modelNote')
  const inputs = modelInputs[key].map((id) => $('#' + id))
  for (const field of inputs)
    field.addEventListener('input', () => {
      out.hidden = true
      out.value = note.textContent = ''
      if (location.hash.includes('&lab=')) write()
    })
  $('#shareModel').onclick = () => {
    const u = new URLSearchParams(
      key === 'hormuz'
        ? { topic: 'routes', year: catalog.routes.years.at(-1), measure: 'output', route: 'hormuz' }
        : route(false).slice(1),
    )
    u.set('lab', key)
    for (const field of inputs) {
      if (!field.validity.valid || !Number.isInteger(field.valueAsNumber)) {
        note.textContent = say('Check each input first.', 'Periksa setiap nilai terlebih dahulu.')
        field.focus()
        return
      }
      u.set(field.id, field.valueAsNumber)
    }
    note.textContent = say(
      'Copy the scenario and its assumptions.',
      'Salin simulasi beserta asumsinya.',
    )
    const local = location.protocol === 'file:'
    out.value =
      (local
        ? 'Atlas'
        : location.origin + location.pathname + '?lang=' + (isIndonesian() ? 'id' : 'en')) +
      '#' +
      u
    out.hidden = false
    out.focus()
    out.select()
  }
}
function restoreModel(u) {
  const key = u.get('lab')
  if (!Object.hasOwn(modelInputs, key) || u.getAll('lab').length !== 1) return
  if (
    key === 'hormuz'
      ? !(m.id === 'routes' && passage?.id === 'hormuz')
      : !reader.querySelector('#' + key)
  )
    return
  // Validate against the same min/max/step constraints used by the calculator.
  actions[key]()
  const inputs = modelInputs[key].map((id) => $('#' + id))
  for (const field of inputs) {
    const value = u.get(field.id)
    if (u.getAll(field.id).length !== 1 || !/^[-]?[0-9]{1,5}$/.test(value)) {
      modal.close()
      return
    }
    field.value = value
    if (!field.validity.valid) {
      modal.close()
      return
    }
  }
  inputs[0].oninput()
  history.replaceState(
    history.state,
    '',
    route(false) + '&lab=' + key + inputs.map((f) => '&' + f.id + '=' + f.value).join(''),
  )
}
