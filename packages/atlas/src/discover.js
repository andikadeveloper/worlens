import { say, isIndonesian, localNumber } from './locale.ts'
import { combinedShare, populationLead } from './daily-discovery.ts'
import { watchComparison } from './watch-comparison.ts'

export function createDiscover(
  { topojson, topology, profiles, catalog, sample },
  { coreApi, globeApi, readerApi, exploreApi },
  late,
) {
  const { $, esc, places, byID, name, amount, fixed } = coreApi
  const { invalidate, revealPlace, home } = globeApi
  const { reader, modal, content, alph, pretty } = readerApi
  const { all, data, num, has, short, join, refs, card, placeLink, eyebrow } = exploreApi
  // The public landing page and the map use the same catalog and selection code.
  let landing = false
  const welcome = catalog.population || catalog.oil
  function dailyPick(today) {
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
    const sorted = places
      .filter((p) => num(p, y, t) > 0)
      .sort((p, q) => num(q, y, t) - num(p, y, t))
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
    const path = late.studyApi.studyResume(),
      k = path?.interest,
      next = path && late.studyApi.studyPair(k, path.next % path.total)
    const saved = lastView && late.atlasApi.parse(lastView)
    box.innerHTML =
      (saved
        ? `<button id="resumeView" class="sug" data-view="${esc(lastView)}">${say('Continue', 'Lanjutkan')} · ${esc(say(saved.t.title, late.languageApi.idLabel(saved.t.title)))} ${esc(saved.y)}${saved.x ? ' · ' + pretty(saved.x) : ''}${saved.z ? ' / ' + pretty(saved.z) : ''} →</button>`
        : '') +
      (k
        ? `<button id="resumePath" class="sug">${path.step === path.total ? say('Replay', 'Ulangi') : say('Continue learning', 'Lanjut belajar')} · ${path.label} · ${path.next}/${path.total} →</button>`
        : '') +
      (next
        ? `<button id="suggestedPair" class="sug" data-view="#topic=${k}&amp;year=${esc(next.year)}&amp;country=${next.pair[0].id}&amp;vs=${next.pair[1].id}">${say('Based on your interest in', 'Sesuai minatmu pada')} ${late.studyApi.studyLabel(k)} · ${pretty(next.pair[0])} / ${pretty(next.pair[1])} →</button>`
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
  function todaysPair(now = Date.now()) {
    return [
      ['IND', 'CHN'],
      ['BRA', 'NGA'],
      ['MEX', 'JPN'],
      ['IDN', 'PAK'],
      ['FRA', 'GBR'],
      ['DEU', 'TUR'],
      ['CAN', 'ESP'],
    ][new Date(now).getUTCDay()]
  }
  function openingIDs() {
    return landing && $('#askPopulation') ? openingQuestion.ids : todaysPair()
  }
  function openingName(id) {
    if (id === 'FRA') return say('France', 'Prancis')
    if (id === 'GBR') return say('UK', 'Inggris Raya')
    if (id === 'TUR') return say('Türkiye', 'Turki')
    return name(byID.get(id))
  }
  function questionLine(text) {
    const year = esc(catalog.population.years.at(-1))
    return `<div class="questionLine"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7"/><path fill="currentColor" d="m17.5 6.5-3 8-8 3 3-8z"/><circle cx="12" cy="12" r="1.4" fill="white"/></svg>${text}<small>${say(year + ' estimates', 'Estimasi ' + year)}</small></div>`
  }
  function openingPair(ids) {
    const buttons = ids.map(
      (id, i) =>
        `<button data-guess="${id}"><span aria-hidden="true">${'AB'[i]}</span>${esc(openingName(id))}</button>`,
    )
    const series = catalog.population
    const year = series.years.at(-1)
    const share = combinedShare(
      ids.map((id) => num(byID.get(id), year, series)),
      num(null, year, series),
    )
    const context =
      share === undefined
        ? ''
        : say(
            `Combined: ${fixed(share)}% worldwide · World Bank`,
            `Total: ${fixed(share)}% penduduk dunia · Bank Dunia`,
          )
    return `${questionLine(say('Today’s question', 'Pertanyaan hari ini'))}
    <h2 id="populationQuestion">${say('Which country has more people?', 'Negara mana yang penduduknya lebih banyak?')}</h2>
    <div class="guess" role="group" aria-labelledby="populationQuestion">${join(buttons)}</div>${context ? `<small class="pairContext">${esc(context)}</small>` : ''}`
  }
  function discoveries(ids) {
    const links = [
      [
        'Density',
        'population-density',
        say('Which is more densely populated?', 'Mana yang lebih padat penduduknya?'),
      ],
      [
        'Growth',
        'population-growth',
        say('Which grew faster?', 'Mana yang pertumbuhan penduduknya lebih cepat?'),
      ],
    ].map(([key, topic, title]) => {
      const series = catalog[topic]
      const year = series?.years.findLast((y) => ids.every((id) => has(byID.get(id), y, series)))
      return year
        ? `<button id="discover${key}" data-view="#topic=${topic}&amp;country=${ids[0]}&amp;vs=${ids[1]}&amp;year=${esc(year)}">${title} · ${esc(year)}</button>`
        : ''
    })
    if (!links.some(Boolean)) return ''
    return `<button id="moreDiscoveries" aria-controls="openingLinks" aria-expanded="${openingQuestion.more}">${say('More', 'Lainnya')}${late.navigationApi.atlasIcon('M6 9l6 6 6-6')}</button>
   <div id="openingLinks" ${openingQuestion.more ? '' : 'hidden'}>${join(links)}</div>`
  }
  function earlierComparison(ids) {
    const series = catalog.population
    const first = series.years[0]
    if (series.years.length < 2) return ''
    const lead = populationLead(ids.map((id) => num(byID.get(id), first, series)))
    if (!lead) return ''
    const place = openingName(ids[lead.leader])
    const gap = fixed(lead.millions, 2)
    const text = say(
      `In ${first}, ${place} had ${gap} million more people. · World Bank`,
      `Pada ${first}, penduduk ${place} lebih banyak ${gap} juta jiwa. · Bank Dunia`,
    )
    return `<small class="pairContext">${esc(text)}</small>`
  }
  function showAnswer(ids, guess) {
    const year = catalog.population.years.at(-1)
    const values = ids.map((id) => num(byID.get(id), year, catalog.population))
    const top = values[0] > values[1] ? 0 : 1
    const winnerID = ids[top],
      winner = esc(openingName(winnerID))
    const gap = fixed(Math.abs(values[0] - values[1]) / 1e6, 2)
    const label =
      winnerID === guess ? say('You got it', 'Tepat sekali') : say('The answer', 'Jawabannya')
    const bars = ids.map(
      (id, i) =>
        `<div class="answerRow${i === top ? ' winner' : ''}"><span>${esc(openingName(id))}</span><div aria-hidden="true"><i class="barline" style="width:${(100 * values[i]) / values[top]}%"></i></div><strong>${esc(short(values[i]))}</strong></div>`,
    )
    $('#discover').dataset.winner = winnerID
    $('#askPopulation').innerHTML = `<div class="answerReveal">
    <div id="populationResult">${questionLine(label)}
    <h2>${say(`${winner} has ${gap} million more people.`, `Penduduk ${winner} lebih banyak ${gap} juta jiwa.`)}</h2></div>
    <div class="answerRows">${join(bars)}</div>${earlierComparison(ids)}
    <div class="answerActions"><button id="compareAnswer" aria-describedby="populationResult" data-view="#topic=population&amp;country=${ids[0]}&amp;vs=${ids[1]}&amp;year=${esc(year)}">${say('Explore the comparison', 'Jelajahi perbandingan')} <b aria-hidden="true">→</b></button>${discoveries(ids)}</div></div>`
    return winnerID
  }
  // Only the currently displayed UTC day lives in memory. Do not copy the guess
  // into a saved view, history, Play progress or the shared comparison URL.
  let openingQuestion, questionTimer
  function questionIsCurrent(now = Date.now()) {
    return openingQuestion?.day === Math.floor(now / 86400000)
  }
  function scheduleQuestion(now) {
    questionTimer = setTimeout(refreshQuestion, (openingQuestion.day + 1) * 86400000 - now)
  }
  function refreshQuestion() {
    if (!landing) return
    // The wall clock can move back while the timeout keeps counting down.
    const now = Date.now()
    if (questionIsCurrent(now)) return scheduleQuestion(now)
    const focused = $('#discover').contains(document.activeElement)
    discover(now)
    // Refresh the labels without taking the camera away from a held pointer.
    if (globeApi.drag) invalidate()
    else home()
    if (focused) $('#askPopulation [data-guess]').focus()
  }
  function discover(now = Date.now()) {
    const box = $('#discover')
    clearTimeout(questionTimer)
    delete box.dataset.winner
    box.hidden = !landing
    document.body.classList.toggle('landing', landing)
    if (!landing) {
      box.replaceChildren()
      return
    }
    const day = Math.floor(now / 86400000)
    if (openingQuestion?.day !== day)
      openingQuestion = { day, ids: todaysPair(now), guess: null, more: false }
    scheduleQuestion(now)
    box.innerHTML = '<div id="askPopulation"></div>'
    const ids = openingIDs(),
      { guess } = openingQuestion
    if (guess) showAnswer(ids, guess)
    else $('#askPopulation').innerHTML = openingPair(ids)
    box.onclick = (event) => {
      const button = event.target.closest('button')
      if (!button) return
      // A suspended tab may receive input before its midnight timer runs.
      if (!questionIsCurrent()) {
        event.stopPropagation()
        return refreshQuestion()
      }
      if (button.id === 'moreDiscoveries') {
        openingQuestion.more = !openingQuestion.more
        button.setAttribute('aria-expanded', String(openingQuestion.more))
        const links = $('#openingLinks')
        links.hidden = !openingQuestion.more
        if (openingQuestion.more) links.scrollIntoView({ block: 'nearest' })
        return
      }
      if (!button.dataset.guess) return
      openingQuestion.guess = button.dataset.guess
      const winnerID = showAnswer(ids, openingQuestion.guess)
      $('#askPopulation').classList.add('justRevealed')
      revealPlace(winnerID)
      const compare = $('#compareAnswer')
      compare.focus({ preventScroll: true })
      compare.scrollIntoView({ block: 'nearest' })
    }
  }
  function visit(hash, focusId) {
    if (hash !== '#home' && !late.atlasApi.parse(hash)) return
    modal.close()
    late.atlasApi.write(false, late.atlasApi.state(focusId))
    history.pushState(null, '', hash)
    late.atlasApi.load(null)
    late.atlasApi.write()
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
                (v) =>
                  typeof v === 'string' &&
                  v.length < 400 &&
                  v.startsWith('#topic=') &&
                  late.atlasApi.parse(v),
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
    visited.add(coreApi.m.id)
    lastView = late.atlasApi.route()
  }
  // Optional, coarse counters. No persistence, visitor identity, event log or submission.
  let usage = null
  function activityPanel() {
    const counts = usage
      ? `<p>${say('Explore', 'Jelajahi')}: ${usage.explore} · ${say('Learn', 'Belajar')}: ${usage.learn} · ${say('Play', 'Main')}: ${usage.play} · ${say('Surprise me', 'Topik acak')}: ${usage.surprise}</p>`
      : ''
    return `<section id="usage" class="section">${eyebrow(say('Optional usage summary', 'Ringkasan penggunaan opsional'))}<small>${say('Count home shortcuts in this tab for manual feedback. No personal details or automatic submission. Reload to clear.', 'Hitung penggunaan pintasan beranda di tab ini untuk masukan manual. Tanpa data pribadi atau pengiriman otomatis. Muat ulang untuk menghapus.')}</small>${counts}<div><button id="countActivity" class="plain" aria-pressed="${!!usage}">${usage ? say('Stop and erase counts', 'Hentikan dan hapus hitungan') : say('Start counting', 'Mulai menghitung')}</button></div></section>`
  }
  function comparisonCard(views) {
    const match = watchComparison(views, places)
    if (!match) return ''
    const { t, y, x, peer, a, b, higher, route, unit } = match
    const label = (text) => esc(say(text, late.languageApi.idLabel(text)))
    const reading = (v) =>
      localNumber(v, match.digits) + (unit.startsWith('%') ? '' : ' ') + label(unit)
    const finding = higher
      ? say('Higher value: ', 'Nilai lebih tinggi: ') + pretty(higher)
      : say('Equal values', 'Nilai sama')
    return `<article id="watchComparison" aria-labelledby="watchTopic">
      <span class="watchReason">${match.bothSaved ? say('Two places you watch', 'Dua tempat yang kamu pantau') : say('Closest reading', 'Nilai terdekat')}</span>
      <h3 id="watchTopic">${label(t.title)} · ${esc(y)}${match.note ? ' · ' + say(...match.note) : ''}</h3>
      <strong>${finding}</strong>
      <div>${pretty(x)}: ${reading(a)}</div>
      <div>${pretty(peer)}: ${reading(b)}</div>
      <small>${say('Source', 'Sumber')}: ${exploreApi.link(t.url, t.source)}</small>
      <button id="openWatchComparison" class="solid" data-view="${esc(route)}" aria-describedby="watchTopic">${say('Explore the comparison', 'Jelajahi perbandingan')} <span aria-hidden="true">→</span></button>
    </article>`
  }
  function libraryBody() {
    const views = watchlist.map(late.atlasApi.parse)
    return (
      `<p>${transient ? 'Storage unavailable. Changes last only in this tab.' : 'Views you save stay in this browser. Anyone using this browser profile can see them.'}</p>` +
      (late.navigationApi.section === 'library' ? comparisonCard(views) : '') +
      (join(
        watchlist.map((v, i) => {
          const { t, x, z, y, u } = views[i]
          return `<div class="split"><button class="pick" data-view="${esc(v)}"><b>${x ? pretty(x) : 'World'}${z ? ' & ' + pretty(z) : ''}</b><small>${u.has('profile') ? 'Profile · ' : ''}${esc(t.title)} · ${esc(y)}${u.has('route') ? ' · ' + esc(u.get('route')) : ''}</small></button><button class="plain" aria-label="Remove view ${i + 1}" data-remove="${i}">Remove</button></div>`
        }),
      ) || '<p>Open a topic or place and choose ☆ Watch to save it here.</p>') +
      `<div class="section">${eyebrow('This tab only')}<p>${visited.size} topics opened · ${rightAnswers} correct out of ${answers} quiz answers.</p><small>These counts reset on reload. Worlens sends no activity or watchlist data to a server.</small></div><button id="forget" class="plain">Clear watchlist and activity</button>${activityPanel()}`
    )
  }
  function showLibrary() {
    late.atlasApi.dialog('info', 'Your watchlist', libraryBody())
  }
  function toggleView() {
    const v = late.atlasApi.route(),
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
    const saved = watchlist.includes(late.atlasApi.route())
    watch.setAttribute('aria-pressed', String(saved))
    watch.textContent = saved ? '★ Saved' : '☆ Watch'
  }
  function shareView() {
    if (location.protocol === 'file:') return late.atlasApi.saved(true)
    late.atlasApi.dialog(
      'info',
      'Share this view',
      '<p>Open this link to see the same topic, year and selection.</p><textarea id="shareurl" rows="4" aria-label="View link" readonly></textarea><button id="copylink" class="solid">Copy link</button><p role="status" id="copyresult"></p>',
    )
    const input = $('#shareurl')
    input.value =
      location.origin +
      location.pathname +
      '?lang=' +
      (isIndonesian() ? 'id' : 'en') +
      late.atlasApi.route()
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
    return `<div class="split"><button class="back" id="resume">← ${esc(coreApi.m.title)}</button><button class="plain" id="save">Save view</button></div>${eyebrow('Place profile · ' + p.id)}<h2>${pretty(p)}</h2>${late.fieldbookApi.fieldbook(p)}<h3>At a glance</h3>${highlights || '<p>No headline readings in this edition. Missing data does not mean zero.</p>'}${more.length ? `<details><summary>More topics for ${pretty(p)}</summary><div class="btns">${join(more.map((t) => card(t.id)))}</div></details>` : ''}<div id="neighbors"><h3>On the map</h3><p>${esc(c.profile.insight)}</p>${nearby.length ? `<p>Shared edges on this map:</p><div class="btns">${join(nearby.map((r) => placeLink(r.n)))}</div>` : '<p>No shared land edges on this map.</p>'}<small>Generalized outlines can omit small borders or include disputed boundaries. They do not show sea borders.</small>${refs(c.profile.sources)}</div>${late.atlasApi.footer()}`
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
        if (location.hash.includes('&lab=')) late.atlasApi.write()
      })
    $('#shareModel').onclick = () => {
      const u = new URLSearchParams(
        key === 'hormuz'
          ? {
              topic: 'routes',
              year: catalog.routes.years.at(-1),
              measure: 'output',
              route: 'hormuz',
            }
          : late.atlasApi.route(false).slice(1),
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
        ? !(coreApi.m.id === 'routes' && coreApi.passage?.id === 'hormuz')
        : !reader.querySelector('#' + key)
    )
      return
    // Validate against the same min/max/step constraints used by the calculator.
    late.atlasApi.actions[key]()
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
      late.atlasApi.route(false) +
        '&lab=' +
        key +
        inputs.map((f) => '&' + f.id + '=' + f.value).join(''),
    )
  }

  return {
    get landing() {
      return landing
    },
    set landing(next) {
      landing = next
    },
    welcome,
    today: Math.floor(Date.now() / 86400000),
    dailyPick,
    get lastView() {
      return lastView
    },
    set lastView(next) {
      lastView = next
    },
    updateSuggestions,
    surprise,
    openingIDs,
    openingName,
    get openingQuestion() {
      return openingQuestion
    },
    questionIsCurrent,
    refreshQuestion,
    discover,
    visit,
    get watchlist() {
      return watchlist
    },
    set watchlist(next) {
      watchlist = next
    },
    get answers() {
      return answers
    },
    set answers(next) {
      answers = next
    },
    get rightAnswers() {
      return rightAnswers
    },
    set rightAnswers(next) {
      rightAnswers = next
    },
    visited,
    readViews,
    storeViews,
    tools,
    get usage() {
      return usage
    },
    set usage(next) {
      usage = next
    },
    activityPanel,
    libraryBody,
    showLibrary,
    toggleView,
    refreshTools,
    shareView,
    placeOverview,
    modelInputs,
    shareAssumptions,
    restoreModel,
  }
}
