const footer = () =>
    `<div class="btns view"><button id="restore" class="plain">Open saved view</button><button id="notes" class="plain">Sources & notes</button></div>`,
  profileButton = () =>
    `<button id="profile" class="sug">${pretty(a)} · general profile <b>→</b></button>`,
  viewTop = () =>
    `<div class="split">${a ? `<button class="back" id="back">← ${esc(m.title)}</button>` : eyebrow(m.group + ' · ' + period)}<button id="save" class="plain">Save view</button></div>`,
  different = () => m.id !== 'oil' || profile
function atlasRow(p, id = 'row') {
  let v = shown(p),
    high = Math.max(1, ...listed.map((r) => Math.abs(shown(r) || 0))),
    ranked =
      m.rankable !== false &&
      !profile &&
      !(dialogMode === 'directory' && id === 'pick') &&
      !records() &&
      !war() &&
      has(p)
  return `<button class="row" data-id="${p.id}" id="${id}-${p.id}"><small>${ranked ? listed.findIndex((r) => num(p) === num(r)) + 1 : '·'}</small><span>${pretty(p)}${ranked ? `<span class="bar"><i style="width:${(100 * Math.abs(v)) / high}%"></i></span>` : ''}</span><strong>${profile || (dialogMode === 'directory' && id === 'pick') ? esc(profiles[p.n].region) : esc(cell(p))}</strong><em>›</em></button>`
}
function countryList() {
  let rows =
    filter === 'all'
      ? [...places].sort(alph)
      : filter === 'missing'
        ? places.filter((p) => !has(p)).sort(alph)
        : filter === 'zero'
          ? listed.filter((p) => num(p) === 0)
          : listed
  return `<div class="split listTop" id="list"><h2>By country</h2>${
    shares()
      ? select(
          'measure',
          [
            ['output', 'Amount'],
            ['share', 'World share'],
          ],
          mode,
          'Measure',
        )
      : ''
  }</div><div class="searchline">${select('filter', [['positive', 'Listed · ' + listed.length], ['all', 'All places'], ['missing', 'Not listed'], ...(!records() && !war() ? [['zero', 'Zero']] : [])], filter, 'Coverage filter')}<small>${esc(units())}</small></div><div id="rows">${join((expanded ? rows : rows.slice(0, 8)).map((p) => atlasRow(p))) || '<p>No matching records.</p>'}</div>${rows.length > 8 ? `<button class="pill full" id="expand" aria-expanded="${expanded}">${expanded ? 'Show fewer' : 'Show all ' + rows.length}</button>` : ''}`
}
function globeStats() {
  const w = num(null),
    els = []
  if (Number.isFinite(w))
    els.push(
      why(
        'value',
        null,
        `<strong>${flag(null)}${short(w)}</strong>${esc(war() ? m.title : m.unit)}`,
      ),
    )
  if (Object.keys(m.rows).length)
    els.push(
      why(
        'coverage',
        null,
        `<strong>${listed.length}</strong>${war() ? 'linked places' : 'places listed'}`,
      ),
    )
  if (!records() && has(null) && prior(null).length)
    els.push(
      why('change', null, `<strong>${esc(changeOf(null))}</strong>since ${esc(prior(null)[0])}`),
    )
  return join(els.map((v) => `<div>${v}</div>`))
}
function referenceBody() {
  return (
    viewTop() +
    eyebrow('Reference · ' + m.title + ' · ' + period) +
    `<div class="measure">${why('value', null, `<span class="amount">${flag(null)}${nf(num(null))}</span><span class="subtle">${esc(m.unit)}</span>`, 'What does it mean?')}</div>` +
    `<p class="story">${esc(m.definition)}</p>` +
    (Number.isFinite(m.worldLow?.[period]) && Number.isFinite(m.worldHigh?.[period])
      ? `<p>Low to high estimates: ${nf(m.worldLow[period])}–${nf(m.worldHigh[period])}. These are sums of estimates, not a statistical confidence interval.</p>`
      : '') +
    (m.scope ? `<p class="hint">${esc(m.scope)}</p>` : '') +
    trend(null) +
    (a
      ? profileButton()
      : '<p>No country values for this reference. Select a country to explore its profile.</p>') +
    related() +
    footer()
  )
}
function detailBody() {
  const inner = war()
    ? conflictBody(a)
    : records()
      ? contextRows(a)
      : `<div class="${b ? 'pair' : 'lede'}">${reportMetric(a)}${b ? reportMetric(b) : ''}</div>${b && has(a) && has(b) ? why('gap', a, `Gap: ${nf(Math.abs(num(a) - num(b)))} ${esc(deltaUnit())}`, 'See calculation') : ''}<div class="btns">${canPair() && has(a) ? `<button id="compare" class="solid">${b ? 'Change country' : 'Compare +'}</button>` : ''}${b ? '<button class="pill" id="swap">⇄ Swap</button><button class="plain" id="unpair">End comparison</button>' : ''}</div>${trend(a, b)}<p>${esc(m.definition)}</p>`
  return (
    viewTop() +
    `<h2>${b ? 'Comparison' : pretty(a)}</h2>${eyebrow(m.title + ' · ' + period)}` +
    inner +
    profileButton() +
    contextExtras(a) +
    related() +
    footer()
  )
}
let activeStory = null,
  classMode = ''
function render() {
  if (!modal.open) content.replaceChildren()
  $('#studyRound')?.remove()
  resetReports()
  if (sample) {
    navigation()
    if (section) return
  }
  discover()
  if (activeStory || classMode) {
    pauseTime()
    document.body.classList.remove('time-active')
    $('#timeOpen')?.remove()
    $('#timePanel')?.remove()
  }
  if (activeStory) {
    document.body.classList.remove('inClass', 'classEditing')
    return drawStory()
  }
  drawReader()
  if (sample && renderClassroom()) return
  if (sample && profile) {
    $('#landscape')?.insertAdjacentHTML('afterend', archiveBody(a))
    offerStamp(a)
  }
  reader.querySelector('.lede')?.insertAdjacentHTML('beforebegin', scaleStory() || recentReading())
  renderTime()
  if (landing) return openingReader()
  tradeEntry()
  tools()
  const extra = lessonContext()
  if (extra)
    (
      reader.querySelector('.trend,#passage')?.closest('.trend,label') || reader.lastElementChild
    )?.insertAdjacentHTML('beforebegin', extra)
  if (reportingEnabled && location.protocol !== 'file:')
    reader.insertAdjacentHTML('beforeend', reportButton())
  if (sample) organizeReader()
}
function drawReader() {
  document.body.classList.toggle('detail', !!a)
  document.body.classList.toggle('profile', profile)
  $('.left .kicker').textContent = profile
    ? 'Atlas  /  Country profile'
    : `${groups[m.group]}  /  Atlas · dated readings`
  $('.title h1').textContent = profile ? name(a) : m.title
  $('#when').textContent = profile ? '' : period
  $('#years').innerHTML =
    profile || m.years.length === 1
      ? ''
      : m.years.length <= 6 && m.years.every((y) => /^\d{4}$/.test(y))
        ? join(
            m.years.map(
              (y, i) =>
                `<button id="year${y}" data-year="${i}" aria-pressed="${period === y}">${y}</button>`,
            ),
          )
        : `<button id="prev" aria-label="Previous period" ${period === m.years[0] ? 'disabled' : ''}>←</button>${select(
            'period',
            m.years.map((y) => [y, y]),
            period,
            'Observation period',
          )}<button id="next" aria-label="Next period" ${period === m.years.at(-1) ? 'disabled' : ''}>→</button>`
  listed = places
    .filter((p) => has(p))
    .sort((p, t) =>
      m.rankable === false || records() || war() ? alph(p, t) : num(t) - num(p) || alph(p, t),
    )
  if (!shares()) mode = 'output'
  $('.left .note').textContent = profile
    ? 'Present-day geography · Natural Earth'
    : oil()
      ? 'EIA · Annual average · Crude oil including lease condensate'
      : `${m.source} · ${m.scope || m.title}`
  if (!different()) {
    shading = null
    year = +period - 2020
    oilRender()
    reader.innerHTML = a
      ? country().replace(
          '<div class="section"><p class="subtle">EIA',
          profileButton() + '<div class="section"><p class="subtle">EIA',
        ) +
        contextExtras(a) +
        related()
      : overview().replace(
          '<div class="split listTop"',
          `<div class="btns layers">${card('oil-reserves', 'Reserves')}${card('liquids-use', 'Use')}${card('oil-imports', 'Imports')}<button class="plain" id="moreoil">All oil layers →</button></div><div class="split listTop"`,
        ) + related()
    return
  }
  mapKey()
  $('#stats').innerHTML = profile ? '' : globeStats()
  paint()
  if (!profile && !Object.keys(m.rows).length) {
    reader.innerHTML = referenceBody()
    return
  }
  reader.innerHTML = profile
    ? profileBody(a)
    : a
      ? detailBody()
      : viewTop() +
        (onRoutes()
          ? routesView()
          : war()
            ? conflictBody(null)
            : `<p class="story">${esc(m.definition)}</p>`) +
        (m.scope ? `<p class="hint">${esc(m.scope)}</p>` : '') +
        (!records() ? trend(null) : '') +
        countryList() +
        related() +
        footer()
}
function route(includeHome = true) {
  if (sample && section) return section === 'library' ? '#my-world' : '#' + section
  if (activeStory) return activeStory.hash
  if (classMode) return classMode
  if (landing && includeHome) return '#home'
  const u = new URLSearchParams({ topic: m.id, year: period, measure: mode })
  if (a) u.set('country', a.id)
  if (b) u.set('vs', b.id)
  if (profile) u.set('profile', '1')
  if (expanded) u.set('all', '1')
  if (filter !== 'positive') u.set('list', filter)
  if (onRoutes() && passage) u.set('route', passage.id)
  if (tradeMap()) u.set('direction', flowDir)
  if (timeBase) u.set('time', timeBase)
  return '#' + u
}
function state(id = null) {
  return {
    id,
    landing,
    ...(activeStory ? { storyChoice: activeStory.choice } : {}),
    ...(classMode ? classPosition() : {}),
    y: window.scrollY,
    lon,
    lat,
    zoom,
    origin,
    opened: [...reader.querySelectorAll('details')].map((t) => t.open),
  }
}
function write(push = false, s = state()) {
  history[push ? 'pushState' : 'replaceState'](s, '', route())
}
function parse(code) {
  const u = new URLSearchParams(code.slice(1)),
    k = u.get('topic') ?? 'oil',
    t = Object.hasOwn(catalog, k) && catalog[k],
    x = byID.get(u.get('country')),
    z = byID.get(u.get('vs')),
    y = u.get('year') ?? t?.years?.at(-1)
  if (
    !t ||
    (u.has('lab') &&
      (!sample ||
        !Object.hasOwn(modelInputs, u.get('lab')) ||
        modelInputs[u.get('lab')].some((id) => !/^-?[0-9]{1,5}$/.test(u.get(id))))) ||
    (u.has('time') && (!timeEligible(t) || !t.years.includes(u.get('time')) || u.has('profile'))) ||
    !t.years.includes(y) ||
    (u.has('country') && !x) ||
    (u.has('vs') &&
      (!x || !z || x === z || t.rankable === false || t.kind || !data(z, t) || !data(x, t))) ||
    (u.has('profile') && (!x || u.get('profile') !== '1')) ||
    (u.has('all') && u.get('all') !== '1') ||
    (u.has('measure') && !['output', 'share'].includes(u.get('measure'))) ||
    (u.get('measure') === 'share' && !(t.additive && t.world[y] > 0)) ||
    (u.has('list') && !['all', 'missing', 'zero'].includes(u.get('list'))) ||
    (u.get('list') === 'zero' && ['text', 'conflict'].includes(t.kind)) ||
    (u.has('route') &&
      (k !== 'routes' || !linkedPassages(x).some((r) => r.id === u.get('route')))) ||
    (u.has('direction') &&
      (!['buyers', 'suppliers'].includes(u.get('direction')) || k !== 'partners')) ||
    [...u.keys()].some(
      (s) =>
        ![
          'topic',
          'year',
          'country',
          'vs',
          'profile',
          'measure',
          'list',
          'all',
          ...(sample && Object.hasOwn(modelInputs, u.get('lab'))
            ? ['lab', ...modelInputs[u.get('lab')]]
            : []),
          'direction',
          'route',
          'time',
        ].includes(s) || u.getAll(s).length !== 1,
    )
  )
    return null
  return { u, t, x, z, y }
}
function locate() {
  if (activeStory) return locateStory()
  if (onRoutes() && passage && !profile) {
    lon = passage.lng
    lat = passage.lat
    zoom = 1.35
    invalidate()
  } else home()
}
function load(s) {
  if (sample) {
    section =
      location.hash === '#my-world'
        ? 'library'
        : ['#learn', '#play'].includes(location.hash)
          ? location.hash.slice(1)
          : ''
    if (section) {
      landing = false
      classMode = ''
      activeStory = null
      m = welcome
      a = b = origin = null
      profile = expanded = false
      filter = 'positive'
      mode = 'output'
      period = m.years.at(-1)
      timeBase = ''
      render()
      restoreSection(s)
      return
    }
  }
  activeStory = sample && parseStory(location.hash, s?.storyChoice)
  const challenge = sample && readChallenge(location.hash)
  landing = sample && (!location.hash || location.hash === '#home' || !!challenge)
  const view = sample && loadClassroom(s)
  const { u, t, x, z, y } =
    parse(view || (landing ? '#topic=' + welcome.id : location.hash)) || parse('')
  timeBase = u.get('time') || ''
  m = t
  a = x || null
  b = z || null
  period = y
  mode = u.get('measure') || 'output'
  profile = u.has('profile')
  passage = routes.find((t) => t.id === u.get('route'))
  alignPassage()
  flowDir = u.get('direction') || 'buyers'
  filter = u.get('list') || 'positive'
  expanded = u.has('all')
  origin = s?.origin || null
  render()
  if (s && Number.isFinite(s.lon)) {
    lon = s.lon
    lat = s.lat
    zoom = s.zoom
    invalidate()
  } else locate()
  restore(s)
  if (challenge) playRound(challenge)
  else if (sample && u.has('lab')) restoreModel(u)
  else if (sample && !classMode && !activeStory)
    restoreTrade(new URLSearchParams(location.hash.slice(1)))
}
function navigate(fn, id, ret) {
  const before = state(id)
  write(false, before)
  if (sample) section = ''
  landing = false
  activeStory = null
  classMode = ''
  fn(before)
  render()
  if (ret) {
    lon = ret.lon
    lat = ret.lat
    zoom = ret.zoom
    invalidate()
  } else locate()
  restore(ret || { id: 'reader', y: 0 })
  write(true, state(ret?.id))
}
function redraw(id) {
  if (landing) {
    landing = false
    scrollTo(0, 0)
  }
  let y = scrollY
  render()
  document.getElementById(id)?.focus({ preventScroll: true })
  scrollTo(0, y)
  write()
}
function changePeriod(y) {
  if (!m.years.includes(y)) return
  period = y
  redraw(m.years.length > 6 ? 'period' : 'year' + period)
}
function linkedPassages(place) {
  if (!place) return routes
  const ids = data(place, catalog.routes)?.routes || []
  return routes.filter((r) => ids.includes(r.id))
}
function alignPassage() {
  if (!onRoutes()) return
  const choices = linkedPassages(a)
  if (!choices.includes(passage)) passage = choices[0] || null
}
choose = (p, id) => {
  if (!p) return
  if (id === 'globe' && (classMode || studyPick(p))) return
  navigate((before) => {
    if (!a)
      origin = { ...before, origin: null, topic: m.id, routeId: onRoutes() ? passage?.id : null }
    a = p
    b = null
    if (dialogMode === 'directory') profile = true
    alignPassage()
  }, id)
}
function toWorld() {
  const ret = origin?.topic === m.id ? origin : null
  navigate(
    () => {
      profile = false
      landing =
        !!ret?.landing && m === welcome && period === welcome.years.at(-1) && mode === 'output'
      a = b = origin = null
      if (ret?.routeId) passage = routes.find((r) => r.id === ret.routeId)
      alignPassage()
    },
    null,
    ret,
  )
}
function switchTopic(k, y) {
  if (!Object.hasOwn(catalog, k)) return
  navigate(() => {
    remember[m.id] = { filter, expanded, mode, period }
    const old = m
    m = catalog[k]
    let s = remember[k]
    if (k !== old.id) {
      timeBase = ''
      filter = s?.filter || 'positive'
      expanded = !!s?.expanded
      mode = s?.mode || 'output'
      origin = null
    }
    period =
      y && m.years.includes(y)
        ? y
        : m.years.includes(period) && (a || !m.default)
          ? period
          : s?.period || m.default || m.years.at(-1)
    profile = false
    if (m.kind || m.rankable === false || !b || !data(b) || !data(a)) b = null
    alignPassage()
  })
}
function dialog(kind, title, body = '') {
  dialogMode = kind
  $('#dialogTitle').textContent = title
  q.value = ''
  q.hidden = !['find', 'pair', 'topics', 'directory'].includes(kind)
  q.placeholder =
    kind === 'topics'
      ? 'Search oil, GDP, nickel…'
      : sample
        ? 'Country name or code'
        : 'Name, city or code'
  q.setAttribute('aria-label', q.placeholder)
  content.innerHTML = body
  if (!q.hidden) search()
  else if (kind === 'info') shareAssumptions()
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  ;(q.hidden ? $('#close') : q).focus({ preventScroll: true })
}
function search() {
  if (dialogMode === 'topics') return showTopics()
  const term = normal(q.value),
    score = (p) =>
      term && [p.id, p.two, name(p)].map(normal).includes(term)
        ? 0
        : term && normal(name(p)).startsWith(term)
          ? 1
          : 2,
    rows = places
      .filter(
        (p) =>
          (dialogMode !== 'pair' || (has(p) && p !== a)) &&
          normal(
            [
              p.n,
              p.long,
              name(p),
              p.id,
              p.two,
              p.id === 'GBR' ? 'UK' : '',
              p.id === 'ARE' ? 'UAE' : '',
              ...profiles[p.n].aliases,
              ...profiles[p.n].cities,
            ].join(' '),
          ).includes(term),
      )
      .sort((s, t) => score(s) - score(t) || alph(s, t))
  content.innerHTML =
    `<div class="hint" role="status">${rows.length ? `${rows.length} places · ${profile || dialogMode === 'directory' ? 'Profiles' : esc(m.title) + ' · ' + esc(period)}` : 'No matches. Try another name or country code.'}</div>` +
    join(
      rows.map((p, i) =>
        !different() && dialogMode !== 'directory' ? row(p, i, 'pick') : atlasRow(p, 'pick'),
      ),
    )
  modal.scrollTop = 0
}
function saved(save) {
  dialog(
    'view',
    save ? 'Save this view' : 'Open a saved view',
    `<div class="view"><p>${save ? 'Keep this code and the atlas file together.' : 'Paste an Atlas or Oil view code.'}</p><textarea id="viewcode" maxlength="400" rows="4" aria-label="View code" ${save ? 'readonly' : ''}></textarea><button class="solid full" id="${save ? 'copy' : 'apply'}">${save ? 'Copy code' : 'Open view'}</button><p id="status" role="status"></p></div>`,
  )
  const field = $('#viewcode'),
    status = $('#status')
  field.focus()
  if (save) {
    field.value = 'Atlas' + route(false)
    field.select()
    $('#copy').onclick = async () => {
      field.select()
      try {
        await navigator.clipboard.writeText(field.value)
        status.textContent = 'Copied.'
      } catch {
        status.textContent = 'Code selected. Use your browser’s Copy command.'
      }
    }
  } else
    $('#apply').onclick = () => {
      const text = field.value.trim(),
        r = text.match(/^(Atlas|Oil)(#.+)$/),
        view = r && parse(r[2])
      if (!view || !view.u.has('year') || !view.u.has('measure')) {
        status.textContent = 'Invalid view code.'
        return
      }
      modal.close()
      write()
      history.pushState(null, '', r[2])
      load(null)
      if (!modal.open) write()
    }
}
const actions = {
  ...(sample
    ? {
        explore: leaveSection,
        learn: () => openSection('learn'),
        play: () => openSection('play'),
        library: () => openSection('library'),
        stories: showStories,
        eras: showEras,
        network: showNetwork,
        classroom: showClassroom,
        studyWeek,
        utilities: showUtilities,
        featured: () => classOpen('#story=nickel'),
      }
    : {}),
  surprise,
  resumePath: showStudy,
  study: showStudy,
  connections: showTrade,
  trade: showTrade,
  interval,
  quiz,
  factCard,
  trail: countryTrail,
  model: supplyModel,
  perPerson: perPersonLab,
  passages: comparePassages,
  nextquiz: quiz,
  hormuz: experiment,
  fuelTrip: () => {
    visit('#topic=oil&year=2025&country=IDN', 'fuelTrip')
    reader.querySelector('[data-explain=volume]')?.click()
  },
  watch: toggleView,
  countActivity: () => {
    usage = usage ? null : { explore: 0, learn: 0, play: 0, surprise: 0 }
    $('#usage').outerHTML = activityPanel()
    $('#countActivity').focus()
  },
  shareview: shareView,
  forget: () => {
    watchlist = []
    storeViews()
    answers = rightAnswers = 0
    if (section !== 'library') refreshTools()
    parked = null
    usage = null
    visited.clear()
    lastView = ''
    if (section === 'library') refreshLibrary()
    else showLibrary()
  },
  reporting: showReports,
  topics: () => {
    facet = ''
    dialog('topics', 'Explore topics')
  },
  moreoil: () =>
    dialog('info', 'Oil layers', `<div class="btns">${join(family[0].map((k) => card(k)))}</div>`),
  directory: () => dialog('directory', 'Country profiles'),
  find: () => dialog(profile || (sample && section) ? 'directory' : 'find', 'Find a country'),
  again: () => actions.find(),
  about: () =>
    dialog(
      'info',
      'Sources & definitions',
      profile
        ? refs(profiles[a.n].profile.sources) + guide()
        : oil()
          ? notes()
          : citation(a) + guide(),
    ),
  notes: () => actions.about(),
  alltopics: () => {
    facet = ''
    q.value = ''
    showTopics()
  },
  profile: () => navigate(() => (profile = true), 'profile'),
  resume: () => navigate(() => (profile = false)),
  expand: () => {
    expanded = !expanded
    redraw('expand')
    if (!expanded) $('#list').scrollIntoView({ block: 'start' })
    else $('#rows button:nth-child(9)')?.focus({ preventScroll: true })
  },
  back: toWorld,
  compare: () => dialog('pair', 'Compare with'),
  suggest: () => navigate(() => (b = byID.get($('#suggest').dataset.peer))),
  unpair: () => navigate(() => (b = null)),
  peer: () =>
    navigate(() => {
      a = b
      b = null
    }),
  swap: () =>
    navigate(() => {
      ;[a, b] = [b, a]
    }),
  save: () => saved(true),
  restore: () => saved(false),
  prev: () => changePeriod(m.years[m.years.indexOf(period) - 1]),
  next: () => changePeriod(m.years[m.years.indexOf(period) + 1]),
}
modal.addEventListener('close', () => {
  if (!modal.open) {
    if (sample && section === 'play' && dialogMode === 'play') {
      const focus = document.activeElement.id
      renderPlayPage(hub)
      if (focus === 'playApply') $('#playJoin summary').focus()
      else (document.getElementById(focus) || $('#hub h1')).focus({ preventScroll: true })
    }
    dialogMode = ''
    content.replaceChildren()
    if (sample && section === 'library') updateSuggestions()
    if (sample && (location.hash.includes('&lab=') || readChallenge(location.hash))) write()
  }
})
$('#years').onclick = null
$('#brand').onclick = () => {
  if (sample && !landing) return visit('#home', 'brand')
  if (a) toWorld()
  else {
    locate()
    scrollTo(0, 0)
  }
}
$('#close').onclick = () => modal.close()
q.oninput = search
q.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
    const top = $('#content [data-topic],#content [data-id]')
    if (top) {
      e.preventDefault()
      if (e.key === 'Enter') top.click()
      else top.focus()
    }
  }
}
document.addEventListener('change', (e) => {
  let v = e.target.value
  switch (e.target.id) {
    case 'filter':
      filter = v
      expanded = false
      break
    case 'period':
      return changePeriod(v)
    case 'measure':
      mode = v
      break
    case 'direction':
      flowDir = v
      break
    case 'passage':
      passage = linkedPassages(a).find((r) => r.id === v) || passage
      locate()
      break
    default:
      return
  }
  redraw(e.target.id)
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'assumption') updateScenario()
})
document.addEventListener('click', (e) => {
  let el = e.target.closest('button,[data-point],[data-period-point]')
  if (!el) return
  let d = el.dataset
  if (d.remove !== undefined) {
    watchlist.splice(Number(d.remove), 1)
    storeViews()
    if (section === 'library') return refreshLibrary()
    refreshTools()
    return showLibrary()
  }
  if (d.view) return visit(d.view, el.id)
  if (d.explain || d.chart) return
  if (d.point != null || d.year != null) return changePeriod(m.years[+(d.point ?? d.year)])
  if (d.periodPoint) return changePeriod(d.periodPoint)
  if (d.group) {
    facet = d.group
    q.value = ''
    showTopics()
    return
  }
  if (d.topic) {
    modal.close()
    return switchTopic(d.topic, d.period)
  }
  if (d.route) {
    passage = linkedPassages(a).find((r) => r.id === d.route) || passage
    locate()
    redraw()
    return
  }
  if (d.why) return explainOther(d.why, byID.get(d.for) || null)
  if (d.id) {
    const p = byID.get(d.id),
      kind = modal.open ? dialogMode : ''
    modal.close()
    if (kind === 'pair') navigate(() => (b = p))
    else {
      dialogMode = kind
      choose(p, kind ? 'find' : el.id)
      dialogMode = ''
    }
    return
  }
  if (landing && usage && Object.hasOwn(usage, el.id)) usage[el.id]++
  if (Object.hasOwn(actions, el.id)) actions[el.id]()
})
history.scrollRestoration = 'manual'
window.onpopstate = (e) => {
  modal.close()
  load(e.state)
}
$('#reset').onclick = locate
if (sample) readViews()
load(history.state)
if (!modal.open) write()
