import { parseRoute, topicRoute } from './routes.ts'
import { say } from './locale.ts'
import { ignoreAtlasKey } from './globe-engine.ts'

export function createAtlas(
  { d3, profiles, catalog, routes, sample, reportingEnabled },
  {
    coreApi,
    globeApi,
    readerApi,
    exploreApi,
    factsApi,
    reportingApi,
    learnApi,
    discoverApi,
    studyApi,
    journeysApi,
    fieldbookApi,
    connectionsApi,
    tradeApi,
    timeApi,
    storiesApi,
    erasApi,
    playApi,
    networkApi,
    classroomApi,
    detailApi,
    navigationApi,
  },
) {
  const { $, esc, places, byID, name, show, unit, oilRender } = coreApi
  const { globePosition, stopGlobeFlight, moveGlobe, home } = globeApi
  const { reader, modal, q, content, normal, alph, pretty, select, row, overview, restore, notes } =
    readerApi
  const {
    groups,
    oil,
    records,
    war,
    onRoutes,
    tradeMap,
    data,
    num,
    has,
    shares,
    canPair,
    shown,
    units,
    nf,
    short,
    cell,
    join,
    refs,
    card,
    eyebrow,
    family,
    related,
    showTopics,
    mapKey,
    routesView,
    contextRows,
    contextExtras,
    profileBody,
  } = exploreApi
  const {
    flag,
    deltaUnit,
    prior,
    why,
    guide,
    citation,
    changeOf,
    trend,
    updateScenario,
    explainOther,
    reportMetric,
    conflictBody,
  } = factsApi
  const { reportButton, resetReports, showReports } = reportingApi
  const { experiment, lessonContext, quiz, interval } = learnApi
  const {
    welcome,
    updateSuggestions,
    surprise,
    discover,
    visit,
    visited,
    readViews,
    storeViews,
    tools,
    activityPanel,
    showLibrary,
    toggleView,
    refreshTools,
    shareView,
    modelInputs,
    shareAssumptions,
    restoreModel,
  } = discoverApi
  const { showStudy, studyPick, studyWeek } = studyApi
  const { scaleStory, supplyModel, comparePassages, perPersonLab, factCard, recentReading } =
    journeysApi
  const { countryTrail } = fieldbookApi
  const { archiveBody } = connectionsApi
  const { tradeEntry, restoreTrade, showTrade } = tradeApi
  const { timeEligible, pauseTime, renderTime } = timeApi
  const { showStories, parseStory, locateStory, drawStory } = storiesApi
  const { showEras } = erasApi
  const { readChallenge, renderPlayPage, playRound, offerStamp } = playApi
  const { showNetwork } = networkApi
  const { classPosition, loadClassroom, classOpen, showClassroom, renderClassroom } = classroomApi
  const { organizeReader } = detailApi
  const {
    hub,
    atlasIcon,
    mapHeading,
    navigation,
    openSection,
    restoreSection,
    leaveSection,
    refreshLibrary,
    showUtilities,
    mapScale,
    openingReader,
  } = navigationApi
  const footer = () =>
      `<div class="btns view"><button id="restore" class="plain">Open saved view</button><button id="notes" class="plain">Sources & notes</button></div>`,
    profileButton = () =>
      `<button id="profile" class="sug">${pretty(coreApi.a)} · general profile <b>→</b></button>`,
    viewTop = () =>
      `<div class="split">${coreApi.a ? `<button class="back" id="back">← ${esc(coreApi.m.title)}</button>` : eyebrow(coreApi.m.group + ' · ' + coreApi.period)}<button id="save" class="plain">Save view</button></div>`,
    different = () => coreApi.m.id !== 'oil' || coreApi.profile
  function atlasRow(p, id = 'row') {
    let v = shown(p),
      high = Math.max(1, ...exploreApi.listed.map((r) => Math.abs(shown(r) || 0))),
      ranked =
        coreApi.m.rankable !== false &&
        !coreApi.profile &&
        !(readerApi.dialogMode === 'directory' && id === 'pick') &&
        !records() &&
        !war() &&
        has(p)
    return `<button class="row" data-id="${p.id}" id="${id}-${p.id}"><small>${ranked ? exploreApi.listed.findIndex((r) => num(p) === num(r)) + 1 : '·'}</small><span>${pretty(p)}${ranked ? `<span class="bar"><i style="width:${(100 * Math.abs(v)) / high}%"></i></span>` : ''}</span><strong>${coreApi.profile || (readerApi.dialogMode === 'directory' && id === 'pick') ? esc(profiles[p.n].region) : esc(cell(p))}</strong><em>›</em></button>`
  }
  function countryList() {
    let rows =
      readerApi.filter === 'all'
        ? [...places].sort(alph)
        : readerApi.filter === 'missing'
          ? places.filter((p) => !has(p)).sort(alph)
          : readerApi.filter === 'zero'
            ? exploreApi.listed.filter((p) => num(p) === 0)
            : exploreApi.listed
    return `<div class="split listTop" id="list"><h2>By country</h2>${
      shares()
        ? select(
            'measure',
            [
              ['output', 'Amount'],
              ['share', 'World share'],
            ],
            coreApi.mode,
            'Measure',
          )
        : ''
    }</div><div class="searchline">${select('filter', [['positive', 'Listed · ' + exploreApi.listed.length], ['all', 'All places'], ['missing', 'Not listed'], ...(!records() && !war() ? [['zero', 'Zero']] : [])], readerApi.filter, 'Coverage filter')}<small>${esc(units())}</small></div><div id="rows">${join((readerApi.expanded ? rows : rows.slice(0, 8)).map((p) => atlasRow(p))) || '<p>No matching records.</p>'}</div>${rows.length > 8 ? `<button class="pill full" id="expand" aria-expanded="${readerApi.expanded}">${readerApi.expanded ? 'Show fewer' : 'Show all ' + rows.length}</button>` : ''}`
  }
  function globeStats() {
    const w = num(null),
      els = []
    if (Number.isFinite(w))
      els.push(
        why(
          'value',
          null,
          `<strong>${flag(null)}${short(w)}</strong> ${esc(!sample && war() ? coreApi.m.title : coreApi.m.unit)}`,
        ),
      )
    if (Object.keys(coreApi.m.rows).length)
      els.push(
        why(
          'coverage',
          null,
          `<strong>${exploreApi.listed.length}</strong> ${war() ? 'linked places' : 'places listed'}`,
        ),
      )
    if (!records() && has(null) && prior(null).length)
      els.push(
        why('change', null, `<strong>${esc(changeOf(null))}</strong> since ${esc(prior(null)[0])}`),
      )
    return join(els.map((v) => `<div>${v}</div>`))
  }
  function referenceBody() {
    return (
      viewTop() +
      eyebrow('Reference · ' + coreApi.m.title + ' · ' + coreApi.period) +
      `<div class="measure">${why('value', null, `<span class="amount">${flag(null)}${nf(num(null))}</span><span class="subtle">${esc(coreApi.m.unit)}</span>`, 'What does it mean?')}</div>` +
      `<p class="story">${esc(coreApi.m.definition)}</p>` +
      (Number.isFinite(coreApi.m.worldLow?.[coreApi.period]) &&
      Number.isFinite(coreApi.m.worldHigh?.[coreApi.period])
        ? `<p>Low to high estimates: ${nf(coreApi.m.worldLow[coreApi.period])}–${nf(coreApi.m.worldHigh[coreApi.period])}. These are sums of estimates, not a statistical confidence interval.</p>`
        : '') +
      (coreApi.m.scope ? `<p class="hint">${esc(coreApi.m.scope)}</p>` : '') +
      trend(null) +
      (coreApi.a
        ? profileButton()
        : '<p>No country values for this reference. Select a country to explore its profile.</p>') +
      related() +
      footer()
    )
  }
  function detailBody() {
    const inner = war()
      ? conflictBody(coreApi.a)
      : records()
        ? contextRows(coreApi.a)
        : `<div class="${coreApi.b ? 'pair' : 'lede'}">${reportMetric(coreApi.a)}${coreApi.b ? reportMetric(coreApi.b) : ''}</div>${coreApi.b && has(coreApi.a) && has(coreApi.b) ? why('gap', coreApi.a, `Gap: ${nf(Math.abs(num(coreApi.a) - num(coreApi.b)))} ${esc(deltaUnit())}`, 'See calculation') : ''}<div class="btns">${canPair() && has(coreApi.a) ? `<button id="compare" class="solid">${coreApi.b ? 'Change country' : 'Compare +'}</button>` : ''}${coreApi.b ? '<button class="pill" id="swap">⇄ Swap</button><button class="plain" id="unpair">End comparison</button>' : ''}</div>${trend(coreApi.a, coreApi.b)}<p>${esc(coreApi.m.definition)}</p>`
    return (
      viewTop() +
      `<h2>${coreApi.b ? 'Comparison' : pretty(coreApi.a)}</h2>${eyebrow(coreApi.m.title + ' · ' + coreApi.period)}` +
      inner +
      profileButton() +
      contextExtras(coreApi.a) +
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
      if (navigationApi.section) return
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
    if (sample && coreApi.profile) {
      $('#landscape')?.insertAdjacentHTML('afterend', archiveBody(coreApi.a))
      offerStamp(coreApi.a)
    }
    reader
      .querySelector('.lede')
      ?.insertAdjacentHTML('beforebegin', scaleStory() || recentReading())
    renderTime()
    if (sample) mapScale()
    if (discoverApi.landing) return openingReader()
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
  function usesYearButtons() {
    const { years } = coreApi.m
    return !sample && years.length <= 6 && years.every((y) => /^\d{4}$/.test(y))
  }
  function drawReader() {
    document.body.classList.toggle('detail', !!coreApi.a)
    document.body.classList.toggle('profile', coreApi.profile)
    $('.left .kicker').textContent = coreApi.profile
      ? 'Atlas  /  Country profile'
      : `${groups[coreApi.m.group]}  /  Atlas · dated readings`
    if (sample) mapHeading(!!classMode)
    else {
      $('.title h1').textContent = coreApi.profile ? name(coreApi.a) : coreApi.m.title
      $('#when').textContent = coreApi.profile ? '' : coreApi.period
    }
    $('#years').innerHTML =
      coreApi.profile || coreApi.m.years.length === 1 || classMode
        ? ''
        : usesYearButtons()
          ? join(
              coreApi.m.years.map(
                (y, i) =>
                  `<button id="year${y}" data-year="${i}" aria-pressed="${coreApi.period === y}">${y}</button>`,
              ),
            )
          : `<button id="prev" aria-label="Previous period" ${coreApi.period === coreApi.m.years[0] ? 'disabled' : ''}>${sample ? atlasIcon('M15 6l-6 6 6 6') : '←'}</button>${select(
              'period',
              coreApi.m.years.map((y) => [y, y]),
              coreApi.period,
              'Observation period',
            )}<button id="next" aria-label="Next period" ${coreApi.period === coreApi.m.years.at(-1) ? 'disabled' : ''}>${sample ? atlasIcon('M9 6l6 6-6 6') : '→'}</button>`
    exploreApi.listed = places
      .filter((p) => has(p))
      .sort((p, t) =>
        coreApi.m.rankable === false || records() || war()
          ? alph(p, t)
          : num(t) - num(p) || alph(p, t),
      )
    if (!shares()) coreApi.mode = 'output'
    $('.left .note').textContent = coreApi.profile
      ? 'Present-day geography · Natural Earth'
      : oil()
        ? 'EIA · Annual average · Crude oil including lease condensate'
        : `${coreApi.m.source} · ${coreApi.m.scope || coreApi.m.title}`
    if (!different()) {
      coreApi.shading = null
      coreApi.year = +coreApi.period - 2020
      oilRender()
      reader.innerHTML = coreApi.a
        ? readerApi
            .country()
            .replace(
              '<div class="section"><p class="subtle">EIA',
              profileButton() + '<div class="section"><p class="subtle">EIA',
            ) +
          contextExtras(coreApi.a) +
          related()
        : overview().replace(
            '<div class="split listTop"',
            `<div class="btns layers">${card('oil-reserves', 'Reserves')}${card('liquids-use', 'Use')}${card('oil-imports', 'Imports')}<button class="plain" id="moreoil">All oil layers →</button></div><div class="split listTop"`,
          ) + related()
      return
    }
    mapKey()
    $('#stats').innerHTML = coreApi.profile ? '' : globeStats()
    coreApi.paint()
    if (!coreApi.profile && !Object.keys(coreApi.m.rows).length) {
      reader.innerHTML = referenceBody()
      return
    }
    reader.innerHTML = coreApi.profile
      ? profileBody(coreApi.a)
      : coreApi.a
        ? detailBody()
        : viewTop() +
          (onRoutes()
            ? routesView()
            : war()
              ? conflictBody(null)
              : `<p class="story">${esc(coreApi.m.definition)}</p>`) +
          (coreApi.m.scope ? `<p class="hint">${esc(coreApi.m.scope)}</p>` : '') +
          (!records() ? trend(null) : '') +
          countryList() +
          related() +
          footer()
  }
  function route(includeHome = true) {
    if (sample && navigationApi.section)
      return navigationApi.section === 'library' ? '#my-world' : '#' + navigationApi.section
    if (activeStory) return activeStory.hash
    if (classMode) return classMode
    if (discoverApi.landing && includeHome) return '#home'
    return topicRoute({
      topic: coreApi.m.id,
      period: coreApi.period,
      mode: coreApi.mode,
      country: coreApi.a?.id,
      peer: coreApi.b?.id,
      profile: coreApi.profile,
      expanded: readerApi.expanded,
      filter: readerApi.filter,
      passage: onRoutes() ? coreApi.passage?.id : undefined,
      direction: tradeMap() ? coreApi.flowDir : undefined,
      time: timeApi.timeBase,
    })
  }
  function state(id = null) {
    return {
      id,
      landing: discoverApi.landing,
      ...(discoverApi.landing ? { questionDay: discoverApi.openingQuestion.day } : {}),
      ...(activeStory ? { storyChoice: activeStory.choice } : {}),
      ...(classMode ? classPosition() : {}),
      y: window.scrollY,
      ...globePosition(),
      origin: readerApi.origin,
      opened: [...reader.querySelectorAll('details')].map((t) => t.open),
    }
  }
  function write(push = false, s = state()) {
    history[push ? 'pushState' : 'replaceState'](s, '', route())
  }
  function parse(code) {
    return parseRoute(code, {
      catalog,
      byID,
      sample,
      modelInputs,
      timeEligible,
      data,
      linkedPassages,
    })
  }
  function locate() {
    if (activeStory) return locateStory()
    if (onRoutes() && coreApi.passage && !coreApi.profile) {
      moveGlobe(coreApi.passage.lng, coreApi.passage.lat, 1.35)
    } else home()
  }
  function restoreCamera(s) {
    if (
      Number.isFinite(s?.lon) &&
      (!discoverApi.landing || s.questionDay === discoverApi.openingQuestion.day)
    ) {
      moveGlobe(s.lon, s.lat, s.zoom)
    } else locate()
  }
  function load(s) {
    if (sample) {
      navigationApi.section =
        location.hash === '#my-world'
          ? 'library'
          : ['#learn', '#play'].includes(location.hash)
            ? location.hash.slice(1)
            : ''
      if (navigationApi.section) {
        stopGlobeFlight()
        discoverApi.landing = false
        classMode = ''
        activeStory = null
        coreApi.m = welcome
        coreApi.a = coreApi.b = readerApi.origin = null
        coreApi.profile = readerApi.expanded = false
        readerApi.filter = 'positive'
        coreApi.mode = 'output'
        coreApi.period = coreApi.m.years.at(-1)
        timeApi.timeBase = ''
        render()
        restoreSection(s)
        return
      }
    }
    activeStory = sample && parseStory(location.hash, s?.storyChoice)
    const challenge = sample && readChallenge(location.hash)
    discoverApi.landing = sample && (!location.hash || location.hash === '#home' || !!challenge)
    const view = sample && loadClassroom(s)
    const { u, t, x, z, y } =
      parse(view || (discoverApi.landing ? '#topic=' + welcome.id : location.hash)) || parse('')
    timeApi.timeBase = u.get('time') || ''
    coreApi.m = t
    coreApi.a = x || null
    coreApi.b = z || null
    coreApi.period = y
    coreApi.mode = u.get('measure') || 'output'
    coreApi.profile = u.has('profile')
    coreApi.passage = routes.find((t) => t.id === u.get('route'))
    alignPassage()
    coreApi.flowDir = u.get('direction') || 'buyers'
    readerApi.filter = u.get('list') || 'positive'
    readerApi.expanded = u.has('all')
    readerApi.origin = s?.origin || null
    render()
    restoreCamera(s)
    restore(s)
    if (challenge) playRound(challenge)
    else if (sample && u.has('lab')) restoreModel(u)
    else if (sample && !classMode && !activeStory)
      restoreTrade(new URLSearchParams(location.hash.slice(1)))
  }
  function navigate(fn, id, ret) {
    const before = state(id)
    write(false, before)
    if (sample) navigationApi.section = ''
    discoverApi.landing = false
    activeStory = null
    classMode = ''
    fn(before)
    render()
    restoreCamera(ret)
    restore(ret || { id: 'reader', y: 0 })
    write(true, state(ret?.id))
  }
  function redraw(id) {
    if (discoverApi.landing) {
      discoverApi.landing = false
      scrollTo(0, 0)
    }
    let y = scrollY
    render()
    document.getElementById(id)?.focus({ preventScroll: true })
    scrollTo(0, y)
    write()
  }
  function changePeriod(y, trigger = 'period') {
    if (!coreApi.m.years.includes(y)) return
    coreApi.period = y
    const edge =
      (trigger === 'prev' && y === coreApi.m.years[0]) ||
      (trigger === 'next' && y === coreApi.m.years.at(-1))
    redraw(usesYearButtons() ? 'year' + coreApi.period : edge ? 'period' : trigger)
  }
  function linkedPassages(place) {
    if (!place) return routes
    const ids = data(place, catalog.routes)?.routes || []
    return routes.filter((r) => ids.includes(r.id))
  }
  function alignPassage() {
    if (!onRoutes()) return
    const choices = linkedPassages(coreApi.a)
    if (!choices.includes(coreApi.passage)) coreApi.passage = choices[0] || null
  }
  globeApi.choose = (p, id) => {
    if (!p) return
    if (id === 'globe' && (classMode || studyPick(p))) return
    navigate((before) => {
      if (!coreApi.a)
        readerApi.origin = {
          ...before,
          origin: null,
          topic: coreApi.m.id,
          routeId: onRoutes() ? coreApi.passage?.id : null,
        }
      coreApi.a = p
      coreApi.b = null
      if (readerApi.dialogMode === 'directory') coreApi.profile = true
      alignPassage()
    }, id)
  }
  function toWorld() {
    const ret = readerApi.origin?.topic === coreApi.m.id ? readerApi.origin : null
    navigate(
      () => {
        coreApi.profile = false
        discoverApi.landing =
          !!ret?.landing &&
          coreApi.m === welcome &&
          coreApi.period === welcome.years.at(-1) &&
          coreApi.mode === 'output'
        coreApi.a = coreApi.b = readerApi.origin = null
        if (ret?.routeId) coreApi.passage = routes.find((r) => r.id === ret.routeId)
        alignPassage()
      },
      null,
      ret,
    )
  }
  function switchTopic(k, y) {
    if (!Object.hasOwn(catalog, k)) return
    navigate(() => {
      exploreApi.remember[coreApi.m.id] = {
        filter: readerApi.filter,
        expanded: readerApi.expanded,
        mode: coreApi.mode,
        period: coreApi.period,
      }
      const old = coreApi.m
      coreApi.m = catalog[k]
      let s = exploreApi.remember[k]
      if (k !== old.id) {
        timeApi.timeBase = ''
        readerApi.filter = s?.filter || 'positive'
        readerApi.expanded = !!s?.expanded
        coreApi.mode = s?.mode || 'output'
        readerApi.origin = null
      }
      coreApi.period =
        y && coreApi.m.years.includes(y)
          ? y
          : coreApi.m.years.includes(coreApi.period) && (coreApi.a || !coreApi.m.default)
            ? coreApi.period
            : s?.period || coreApi.m.default || coreApi.m.years.at(-1)
      coreApi.profile = false
      if (
        coreApi.m.kind ||
        coreApi.m.rankable === false ||
        !coreApi.b ||
        !data(coreApi.b) ||
        !data(coreApi.a)
      )
        coreApi.b = null
      alignPassage()
    })
  }
  // Only draw outlines near the visible part of the list. Keep the projected paths
  // across searches and topics; they depend on the packaged geography, not the data.
  const pickerPaths = new Map()
  function placePath(p) {
    if (!pickerPaths.has(p)) {
      const [lon, lat] = d3.geoCentroid(p.f)
      const projection = d3
        .geoOrthographic()
        .rotate([-lon, -lat])
        .fitExtent(
          [
            [2, 2],
            [38, 38],
          ],
          p.f,
        )
      const path = d3.geoPath(projection).digits(1)
      // Scattered islands may occupy just a few pixels even after fitting.
      const pin =
        'M20 31Q12 22 12 17A8 8 0 1 1 28 17Q28 22 20 31ZM17 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0'
      pickerPaths.set(p, path.area(p.f) >= 6 ? path(p.f) : pin)
    }
    return pickerPaths.get(p)
  }
  const outlines =
    sample &&
    new window.IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !target.isConnected) continue
          target
            .querySelector('.placeShape path')
            .setAttribute('d', placePath(byID.get(target.dataset.id)))
          outlines.unobserve(target)
        }
      },
      { root: content, rootMargin: '160px' },
    )
  function clearPicker() {
    q.value = ''
    search()
    q.focus({ preventScroll: true })
  }
  function pickerEmpty(title, hint) {
    return `<div class="pickerEmpty"><div role="status">
 <svg width="44" height="44" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2Q3 12 12 22Q21 12 12 2Z"/></svg>
 <h3>${esc(title)}</h3><p>${esc(hint)}</p></div><button class="plain">${say('Clear search', 'Hapus pencarian')}</button></div>`
  }
  function refreshPicker() {
    const clear = $('#clearQuery')
    clear.hidden = !q.value
    clear.setAttribute('aria-label', say('Clear search', 'Hapus pencarian'))
    const reset = content.querySelector('.pickerEmpty button')
    if (reset) reset.onclick = clearPicker
    content.scrollTop = 0
  }
  if (sample) {
    const field = document.createElement('div')
    field.className = 'pickerField'
    q.before(field)
    field.append($('#find svg').cloneNode(true), q)
    field.insertAdjacentHTML(
      'beforeend',
      '<button id="clearQuery" hidden><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18" stroke="currentColor" stroke-width="1.6"/></svg></button>',
    )
    $('#clearQuery').onclick = clearPicker
    // A phone keyboard can shrink the visible viewport without changing dvh.
    const viewport = window.visualViewport
    const fitPicker = () => {
      if (viewport && viewport.scale === 1)
        modal.style.setProperty('--pickerHeight', viewport.height + 'px')
      else modal.style.removeProperty('--pickerHeight')
    }
    modal.addEventListener('close', () => {
      if (modal.open) return
      outlines.disconnect()
      viewport?.removeEventListener('resize', fitPicker)
      modal.classList.remove('picker')
    })
    modal.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open' && !q.hidden) {
        fitPicker()
        viewport?.addEventListener('resize', fitPicker)
      }
    })
  }

  const pickerNext =
    '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  // Archive capital fields can name several cities, each with a role. Search the
  // names (including alternate spellings), not the English role descriptions.
  function cityNames(text) {
    return text
      .replace(/^no official capital; government offices in the /, '')
      .split(/; |(?<=\)), /)
      .map((city) => city.replace(/ \((?:located )?on /, ' (').replace(/ \([a-z][^)]*\)$/, ''))
  }
  function placeMatch(p, term) {
    const { aliases } = profiles[p.n]
    const cities = profiles[p.n].cities.flatMap(cityNames)
    if (!term) return { p, group: 'names', score: 0, city: cities[0] }
    const matches = (text) => text && normal(text).includes(term)
    const codes = [p.id, p.two, p.id === 'GBR' ? 'UK' : p.id === 'ARE' ? 'UAE' : '']
    const direct = codes.find((code) => normal(code) === term)
    const code = direct || codes.find(matches)
    const label = normal(name(p))
    const other = [p.n, p.long, ...aliases].find(matches)
    const city = cities.find(matches)
    if (!label.includes(term) && !other && !code && !city) return null
    // Keep the familiar name first when a code also starts the name (IND → India).
    const group = label.includes(term) || other ? 'names' : code ? 'codes' : 'cities'
    const context =
      group === 'codes' && code !== p.id
        ? code
        : group === 'names' && !label.includes(term)
          ? other
          : ''
    const score = direct || label === term ? 0 : label.startsWith(term) ? 1 : 2
    return { p, group, score, context, city: city || cities[0] }
  }
  function placeChoice({ p, context, city }, directory) {
    const detail = [p.id, context, city].filter(Boolean).join(' · ')
    const reading = directory ? profiles[p.n].region : oil() ? show(p) : cell(p)
    return `<button class="placeChoice" id="pick-${esc(p.id)}" data-id="${esc(p.id)}">
   <svg class="placeShape" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path fill-rule="evenodd"/></svg>
   <span>${pretty(p)}<small>${esc(detail)}</small></span>
   <strong${!directory && !has(p) ? ' class="unlisted"' : ''}>${esc(reading)}</strong>${pickerNext}</button>`
  }
  function showPlaces(term) {
    const directory = coreApi.profile || readerApi.dialogMode === 'directory'
    const rows = places
      .filter((p) => readerApi.dialogMode !== 'pair' || (p !== coreApi.a && has(p)))
      .map((p) => placeMatch(p, term))
      .filter(Boolean)
      .sort((a, b) => a.score - b.score || alph(a.p, b.p))
    const count = rows.length
    const labels = {
      names: say('Country and territory names', 'Nama negara dan wilayah'),
      codes: say('Code match', 'Kode yang cocok'),
      cities: say('City match', 'Kota yang cocok'),
    }
    const groups =
      rows[0]?.group === 'codes' && rows[0].score === 0
        ? ['codes', 'names', 'cities']
        : ['names', 'codes', 'cities']
    const measure = oil()
      ? unit()
      : records() || war() || units() === '%' || units() === 'people'
        ? ''
        : units()
    const heading = directory
      ? 'Profiles'
      : [coreApi.m.title, measure, coreApi.period].filter(Boolean).join(' · ')
    content.innerHTML =
      `<div class="pickerCount"${count ? ' role="status"' : ''}><strong>${count} ${say(count === 1 ? 'place' : 'places', 'wilayah')}</strong><span>${esc(heading)}</span></div>` +
      join(
        groups.map((group) => {
          const items = rows.filter((row) => row.group === group)
          if (!items.length) return ''
          return (
            (term ? `<h3 class="pickerLabel">${labels[group]}</h3>` : '') +
            join(items.map((row) => placeChoice(row, directory)))
          )
        }),
      )
    if (!count)
      content.insertAdjacentHTML(
        'beforeend',
        pickerEmpty(
          say('No places found', 'Tidak ada hasil'),
          readerApi.dialogMode === 'pair'
            ? 'Try another country. You can also search by code.'
            : say(
                'Try a shorter name or a country code, like IDN for Indonesia.',
                'Coba nama yang lebih pendek atau kode negara, misalnya IDN untuk Indonesia.',
              ),
        ),
      )
    outlines.disconnect()
    for (const row of content.querySelectorAll('.placeChoice')) outlines.observe(row)
    refreshPicker()
  }
  function dialog(kind, title, body = '') {
    readerApi.dialogMode = kind
    $('#dialogTitle').textContent = title
    q.value = ''
    q.hidden = !['find', 'pair', 'topics', 'directory'].includes(kind)
    if (sample) modal.classList.toggle('picker', !q.hidden)
    q.placeholder =
      kind === 'topics'
        ? 'Search oil, GDP, nickel…'
        : sample
          ? say('Country, city or code', 'Negara, kota, atau kode')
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
    if (readerApi.dialogMode === 'topics') return showTopics()
    if (sample) return showPlaces(normal(q.value))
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
            (readerApi.dialogMode !== 'pair' || (has(p) && p !== coreApi.a)) &&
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
      `<div class="hint" role="status">${rows.length ? `${rows.length} places · ${coreApi.profile || readerApi.dialogMode === 'directory' ? 'Profiles' : esc(coreApi.m.title) + ' · ' + esc(coreApi.period)}` : readerApi.dialogMode === 'pair' ? 'Try another country. You can also search by code.' : 'No matches. Try a country code like IDN for Indonesia.'}</div>` +
      join(
        rows.map((p, i) =>
          !different() && readerApi.dialogMode !== 'directory'
            ? row(p, i, 'pick')
            : atlasRow(p, 'pick'),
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
      discoverApi.usage = discoverApi.usage ? null : { explore: 0, learn: 0, play: 0, surprise: 0 }
      $('#usage').outerHTML = activityPanel()
      $('#countActivity').focus()
    },
    shareview: shareView,
    forget: () => {
      discoverApi.watchlist = []
      storeViews()
      discoverApi.answers = discoverApi.rightAnswers = 0
      if (navigationApi.section !== 'library') refreshTools()
      navigationApi.parked = null
      discoverApi.usage = null
      visited.clear()
      discoverApi.lastView = ''
      if (navigationApi.section === 'library') refreshLibrary()
      else showLibrary()
    },
    reporting: showReports,
    topics: () => {
      exploreApi.facet = ''
      dialog('topics', 'Explore topics')
    },
    moreoil: () =>
      dialog(
        'info',
        'Oil layers',
        `<div class="btns">${join(family[0].map((k) => card(k)))}</div>`,
      ),
    directory: () => dialog('directory', 'Country profiles'),
    find: () =>
      dialog(
        coreApi.profile || (sample && navigationApi.section) ? 'directory' : 'find',
        'Find a country',
      ),
    again: () => actions.find(),
    about: () =>
      dialog(
        'info',
        'Sources & definitions',
        coreApi.profile
          ? refs(profiles[coreApi.a.n].profile.sources) + guide()
          : oil()
            ? notes()
            : citation(coreApi.a) + guide(),
      ),
    notes: () => actions.about(),
    alltopics: () => {
      exploreApi.facet = ''
      q.value = ''
      showTopics()
    },
    profile: () => navigate(() => (coreApi.profile = true), 'profile'),
    resume: () => navigate(() => (coreApi.profile = false)),
    expand: () => {
      readerApi.expanded = !readerApi.expanded
      redraw('expand')
      if (!readerApi.expanded) $('#list').scrollIntoView({ block: 'start' })
      else $('#rows button:nth-child(9)')?.focus({ preventScroll: true })
    },
    back: toWorld,
    compare: () => dialog('pair', 'Compare with'),
    suggest: () => navigate(() => (coreApi.b = byID.get($('#suggest').dataset.peer))),
    unpair: () => navigate(() => (coreApi.b = null)),
    peer: () =>
      navigate(() => {
        coreApi.a = coreApi.b
        coreApi.b = null
      }),
    swap: () =>
      navigate(() => {
        ;[coreApi.a, coreApi.b] = [coreApi.b, coreApi.a]
      }),
    save: () => saved(true),
    restore: () => saved(false),
    prev: () => changePeriod(coreApi.m.years[coreApi.m.years.indexOf(coreApi.period) - 1], 'prev'),
    next: () => changePeriod(coreApi.m.years[coreApi.m.years.indexOf(coreApi.period) + 1], 'next'),
  }
  modal.addEventListener('close', () => {
    if (!modal.open) {
      if (sample && navigationApi.section === 'play' && readerApi.dialogMode === 'play') {
        const focus = document.activeElement.id
        renderPlayPage(hub)
        if (focus === 'playApply') $('#playJoin summary').focus()
        else (document.getElementById(focus) || $('#hub h1')).focus({ preventScroll: true })
      }
      readerApi.dialogMode = ''
      content.replaceChildren()
      if (sample && navigationApi.section === 'library') updateSuggestions()
      if (sample && (location.hash.includes('&lab=') || readChallenge(location.hash))) write()
    }
  })
  $('#years').onclick = null
  $('#brand').onclick = () => {
    if (sample && !discoverApi.landing) return visit('#home', 'brand')
    if (coreApi.a) toWorld()
    else {
      locate()
      scrollTo(0, 0)
    }
  }
  $('#close').onclick = () => modal.close()
  q.oninput = search
  q.onkeydown = (e) => {
    if (ignoreAtlasKey(e)) return
    if (sample && e.key === 'Escape') {
      e.preventDefault()
      modal.close()
    }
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
        readerApi.filter = v
        readerApi.expanded = false
        break
      case 'period':
        return changePeriod(v)
      case 'measure':
        coreApi.mode = v
        break
      case 'direction':
        coreApi.flowDir = v
        break
      case 'passage':
        coreApi.passage = linkedPassages(coreApi.a).find((r) => r.id === v) || coreApi.passage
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
      discoverApi.watchlist.splice(Number(d.remove), 1)
      storeViews()
      if (navigationApi.section === 'library') return refreshLibrary()
      refreshTools()
      return showLibrary()
    }
    if (d.view) return visit(d.view, el.id)
    if (d.explain || d.chart) return
    if (d.point != null || d.year != null)
      return changePeriod(coreApi.m.years[+(d.point ?? d.year)])
    if (d.periodPoint) return changePeriod(d.periodPoint)
    if (d.group) {
      exploreApi.facet = d.group
      q.value = ''
      showTopics()
      return
    }
    if (d.topic) {
      modal.close()
      return switchTopic(d.topic, d.period)
    }
    if (d.route) {
      coreApi.passage = linkedPassages(coreApi.a).find((r) => r.id === d.route) || coreApi.passage
      locate()
      redraw()
      return
    }
    if (d.why) return explainOther(d.why, byID.get(d.for) || null)
    if (d.id) {
      const p = byID.get(d.id),
        kind = modal.open ? readerApi.dialogMode : ''
      modal.close()
      if (kind === 'pair') navigate(() => (coreApi.b = p))
      else {
        readerApi.dialogMode = kind
        globeApi.choose(p, kind ? 'find' : el.id)
        readerApi.dialogMode = ''
      }
      return
    }
    if (discoverApi.landing && discoverApi.usage && Object.hasOwn(discoverApi.usage, el.id))
      discoverApi.usage[el.id]++
    if (Object.hasOwn(actions, el.id)) actions[el.id]()
  })
  history.scrollRestoration = 'manual'
  window.onpopstate = (e) => {
    modal.close()
    load(e.state)
  }
  $('#reset').onclick = locate
  function start() {
    if (sample) readViews()
    load(history.state)
    if (!modal.open) write()
  }
  return {
    footer,
    countryList,
    get activeStory() {
      return activeStory
    },
    get classMode() {
      return classMode
    },
    set classMode(next) {
      classMode = next
    },
    render,
    route,
    state,
    write,
    parse,
    locate,
    load,
    redraw,
    linkedPassages,
    placePath,
    pickerEmpty,
    refreshPicker,
    pickerNext,
    dialog,
    saved,
    actions,
    start,
  }
}
