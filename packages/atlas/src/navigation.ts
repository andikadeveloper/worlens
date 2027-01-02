import { say } from './locale.ts'
import { offerEditionCheck } from './edition.ts'
import { offerUpdates } from './updates.ts'
import { offerMarkets } from './markets.ts'
import { mountDailyDiscovery } from './daily-discovery.ts'

import type { Place } from './reader-types.ts'
import type { AtlasPlace, AtlasState, RestoreState } from './atlas-types.ts'
import type { ExploreTopic } from './explore-types.ts'

type Section = 'learn' | 'play' | 'library'
type NavigationData = { d3: Pick<typeof import('d3-geo'), 'geoPath' | 'geoOrthographic'> }
interface NavigationDeps {
  coreApi: {
    $(
      selector: '#studyRound' | '#chooseStamp' | '#passport' | 'link[rel=canonical]',
    ): HTMLElement | null
    $(selector: string): HTMLElement
    readonly m: ExploreTopic
    readonly profile: boolean
    readonly period: string
    readonly mode: string
    readonly a: Place | null
    readonly b: Place | null
    readonly passage: { id: string } | null | undefined
    readonly places: readonly AtlasPlace[]
    readonly byID: ReadonlyMap<string, AtlasPlace>
    readonly tone: readonly string[]
    esc(s: string | undefined): string
    name(p: Place): string
    fixed(n: number, digits: number): string
    percent(n: number, digits: number): string
  }
  readerApi: { reader: HTMLElement; modal: HTMLDialogElement; pretty(p: Place): string }
  exploreApi: {
    readonly solePlace: Place | null
    readonly cut: readonly number[]
    readonly listed: readonly Place[]
    num(p: Place | null, year?: string): number | undefined | null
    nf(n: number | null | undefined, digits?: number): string
    short(n: number): string
    cell(p: Place): string
    join(rows: string[]): string
  }
  factsApi: {
    prior(p: null): readonly string[]
    why(kind: 'value' | 'change' | 'coverage', p: null, text: string): string
    trend(p: null): string
  }
  learnApi: { lessons(): string }
  discoverApi: {
    readonly landing: boolean
    readonly watchlist: readonly string[]
    dailyPick(day: number): string
    updateSuggestions(): void
    libraryBody(): string
  }
  studyApi: {
    readonly studyRead: boolean
    readonly studyState: { play: { xp: number; streak: number; day: number | null } }
    studyEntry(): string
    readStudy(): void
    renderProgress(): void
  }
  languageApi: { idLabel(label: string): string }
  timeApi: { readonly timeBase: string; timeEntry(): string; pauseTime(): void }
  storiesApi: { storyBook: { nickel: readonly string[] }; storyEntry(): string }
  erasApi: { eraEntry(): string }
  playApi: { playDay(): number; renderPlayPage(panel: HTMLElement): void; passport(): string }
  classroomApi: { readonly classIndex: number; classroomEntry(): string }
  detailApi: { restoreReading(): void; labelReading(): void }
}
interface NavigationLate {
  readonly atlasApi: {
    readonly classMode: string
    readonly activeStory: { hash: string } | null
    render(): void
    state(): AtlasState
    write(push?: boolean, state?: AtlasState): void
    load(position?: RestoreState): void
    actions: { directory(): void }
    dialog(mode: 'utilities' | 'series', title: string, body: string): void
    countryList(): string
  }
}

export function createNavigation(
  { d3 }: NavigationData,
  {
    coreApi,
    readerApi,
    exploreApi,
    factsApi,
    learnApi,
    discoverApi,
    studyApi,
    languageApi,
    timeApi,
    storiesApi,
    erasApi,
    playApi,
    classroomApi,
    detailApi,
  }: NavigationDeps,
  late: NavigationLate,
) {
  const { $, esc, places, byID, name, fixed, percent, tone } = coreApi
  const { reader, pretty } = readerApi
  const { num, nf, short, cell, join } = exploreApi
  const { prior, why, trend } = factsApi
  const { lessons } = learnApi
  const { dailyPick, updateSuggestions, libraryBody } = discoverApi
  const { studyEntry, readStudy, renderProgress } = studyApi
  const { idLabel } = languageApi
  const { timeEntry, pauseTime } = timeApi
  const { storyBook, storyEntry } = storiesApi
  const { eraEntry } = erasApi
  const { playDay, renderPlayPage, passport } = playApi
  const { classroomEntry } = classroomApi
  const { restoreReading } = detailApi
  let section: Section | '' = ''
  let stopDailyDiscovery: (() => void) | undefined
  const hub = document.createElement('main')
  hub.id = 'hub'
  hub.hidden = true
  $('.main').after(hub)
  const utilities = $('#about')
  utilities.id = 'utilities'
  utilities.textContent = '•••'
  utilities.setAttribute('aria-haspopup', 'dialog')
  $('.tool').append(utilities)
  // Keep the original status and update controls alive when dialog content changes.
  readerApi.modal.append(...document.querySelectorAll('.edition, #offline'))
  document.body.classList.add('community')
  // One topic picker for the entire atlas. Keep it with the globe, even while a
  // different destination is showing. Only the prompt moves between columns.
  const topicButton = $('#topics'),
    promptBox = $('#discover')
  const atlasIcon = (d: string) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
  topicButton.classList.remove('solid')
  topicButton.setAttribute('aria-haspopup', 'dialog')
  $('.title h1').replaceChildren(topicButton)
  $('.title').after($('#years'))
  $('#plus').innerHTML = atlasIcon('M5 12h14M12 5v14')
  $('#minus').innerHTML = atlasIcon('M5 12h14')
  $('#reset').innerHTML = atlasIcon('M3 10a9 9 0 1 1 2 8 M3 4v6h6')
  $('#close').innerHTML = atlasIcon('M6 6l12 12M6 18 18 6')
  function mapHeading(fixedDate = false) {
    const heading = $('.title h1'),
      when = $('#when'),
      topics = say('Topics', 'Topik')
    const label = discoverApi.landing ? say('Population', 'Populasi') : coreApi.m.title
    const title = coreApi.profile ? topics : label
    topicButton.classList.toggle('longTopic', say(title, idLabel(title)).length > 18)
    topicButton.innerHTML = esc(title) + atlasIcon('M6 9l6 6 6-6')
    topicButton.setAttribute(
      'aria-label',
      coreApi.profile ? topics : topics + ': ' + say(label, idLabel(label)),
    )
    if (coreApi.profile && coreApi.a) {
      heading.textContent = name(coreApi.a)
      heading.after(topicButton)
    } else if (late.atlasApi.classMode) {
      heading.textContent = coreApi.m.title
      heading.after(topicButton)
    } else heading.replaceChildren(topicButton)
    topicButton.hidden = !!late.atlasApi.classMode
    when.textContent = coreApi.profile ? '' : coreApi.period
    when.hidden = coreApi.profile || (!fixedDate && coreApi.m.years.length > 1)
  }
  // Only move between destinations. Filtering, language changes and playback
  // rebuild parts of the same view and must not restart a page entrance.
  const panelMotion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let panelKey = '',
    panelEntrance: Animation | undefined
  panelMotion.addEventListener('change', () => panelEntrance?.cancel())
  function enterPanel() {
    const key =
      section ||
      (late.atlasApi.activeStory?.hash ??
        (late.atlasApi.classMode
          ? `${late.atlasApi.classMode}:${classroomApi.classIndex}`
          : [
              discoverApi.landing,
              coreApi.m.id,
              coreApi.profile,
              coreApi.a?.id,
              coreApi.b?.id,
              coreApi.passage?.id,
            ].join(':')))
    if (key === panelKey) return
    panelKey = key
    panelEntrance?.cancel()
    const panel = section ? hub : reader
    if (!panelMotion.matches || document.hidden || !panel.animate) return
    const styles = window.getComputedStyle(document.documentElement)
    panelEntrance = panel.animate(
      [
        { opacity: 0.65, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        id: 'atlas-panel',
        duration: parseFloat(styles.getPropertyValue('--dur-panel')),
        easing: styles.getPropertyValue('--ease-atlas').trim(),
      },
    )
  }
  function navigation() {
    enterPanel()
    restoreReading()
    if (reader.contains(promptBox)) $('.main').prepend(promptBox)
    $('#find').setAttribute('aria-label', say('Find a country', 'Cari negara'))
    utilities.setAttribute('aria-label', say('About and tools', 'Tentang dan alat'))
    $('.main').hidden = !!section
    $('#topics').hidden = !!section
    hub.hidden = !section
    stopDailyDiscovery?.()
    stopDailyDiscovery = undefined
    hub.replaceChildren()
    if (!section) return
    pauseTime()
    document.body.classList.remove(
      'landing',
      'inClass',
      'classEditing',
      'time-active',
      'detail',
      'profile',
    )
    $('#studyRound')?.remove()
    $('#discover').replaceChildren()
    reader.replaceChildren()
    if (section === 'play') return renderPlayPage(hub)
    const label = section === 'library' ? say('My World', 'Duniaku') : say('Learn', 'Belajar')
    hub.innerHTML = `<h1 tabindex="-1">${esc(label)}</h1><div id="sectionBody"></div>`
    const body = $('#sectionBody')
    if (section === 'library') refreshLibrary()
    if (section === 'learn') {
      body.innerHTML = learningPage()
      stopDailyDiscovery = mountDailyDiscovery($('#dailyDiscovery'), dailyPick)
    }
  }
  // Joining a challenge from a dialog uses the same Play destination as Discover.
  function openSection(id: 'play') {
    if (section === id) {
      late.atlasApi.render()
      restoreSection()
      return
    }
    late.atlasApi.write(false, { ...late.atlasApi.state(), id: 'stream-browse' })
    history.pushState(null, '', '#play')
    late.atlasApi.load(null)
    late.atlasApi.write()
  }
  function restoreSection(s?: RestoreState) {
    hub.querySelectorAll('details').forEach((detail, i) => {
      const open = s?.opened?.[i]
      if (open !== undefined) detail.open = open
    })
    const focus = s?.id && document.getElementById(s.id)
    ;(focus || $('#hub h1')).focus({ preventScroll: true })
    scrollTo(0, s?.y || 0)
  }

  function learningPage() {
    const featured = byID.get('IDN')
    if (!featured) throw Error('Missing featured place')
    const indonesia = featured.f
    const projection = d3
      .geoOrthographic()
      .rotate([-118, 2])
      .fitExtent(
        [
          [44, 16],
          [456, 204],
        ],
        indonesia,
      )
      .clipExtent([
        [0, 0],
        [500, 220],
      ])
    const path = d3.geoPath(projection).digits(1)
    const land = path({ type: 'FeatureCollection', features: places.map((p) => p.f) })
    return `<button id="featured" class="feature">
    <svg viewBox="0 0 500 220" aria-hidden="true">
      <path fill="#217779" d="${land}"/>
      <path fill="#c2f2b1" stroke-width="1.3" d="${path(indonesia)}"/>
      <g transform="translate(218 115)">
        <rect x="-61" y="-17" width="122" height="34" rx="17" fill="#08283a" stroke="#9ce4d0"/>
        <text y="6" font-size="17" font-weight="680" fill="white" text-anchor="middle" stroke="none">${esc(name(featured))}</text>
      </g>
    </svg>
    <span class="featureText"><small>${say('Featured story', 'Cerita pilihan')} · 2024–25</small>
    <strong>${say(storyBook.nickel[0], storyBook.nickel[1])}</strong>
    ${say('Do the biggest nickel producers also have the largest reserves?', 'Apakah produsen nikel terbesar juga punya cadangan terbanyak?')}
    <b>${say('Read in 3 steps', 'Baca dalam 3 langkah')} <span aria-hidden="true">→</span></b></span></button>
  <div class="learnGrid"><div><section aria-labelledby="activityHeading">
    <h2 id="activityHeading">${say('Guided activities', 'Kegiatan terpandu')}</h2>
    <a id="learnFeed" class="sug" href="#feed">${say('Personalized feed', 'Beranda pribadi')} →</a>
    ${studyEntry()}${storyEntry()}
    <button class="sug" id="studyWeek" aria-haspopup="dialog">${say('This week’s comparisons', 'Perbandingan pekan ini')} <b>→</b></button>
    ${classroomEntry()}
  </section><section aria-labelledby="changesHeading">
    <h2 id="changesHeading">${say('See what changed', 'Lihat perubahannya')}</h2>${eraEntry()}${timeEntry()}
  </section></div><div>${lessons()}<div id="dailyDiscovery"></div></div></div>`
  }
  function refreshLibrary() {
    const focused = document.activeElement
    if (!studyApi.studyRead) readStudy()
    const { xp, streak, day } = studyApi.studyState.play
    const previousPassport = $('#passport')
    const openPassport =
      previousPassport instanceof window.HTMLDetailsElement && previousPassport.open
    $('#sectionBody').innerHTML = `<div class="worldGrid">
    <div>${passport()}<section class="savedViews" aria-labelledby="watchHeading">
      <h2 id="watchHeading">${say('Watchlist', 'Daftar pantauan')} · ${discoverApi.watchlist.length}</h2>
      ${libraryBody()}
      <div class="btns">
        ${discoverApi.watchlist.length ? '' : `<button class="solid" id="directory" aria-haspopup="dialog">${say('Find a country', 'Cari negara')} →</button>`}
        <button class="pill" id="restore" aria-haspopup="dialog">${say('Open view code', 'Buka kode tampilan')}</button>
      </div>
    </section>
    <div id="suggestions" hidden></div></div>
    <section class="study worldProgress" aria-labelledby="progressHeading"><div class="scoreHeading"><h2 id="progressHeading">${say('Your progress', 'Kemajuanmu')}</h2>
      <strong id="playStats">${xp} XP · ${say('Streak', 'Hari beruntun')}: ${playDay() - (day ?? 0) > 1 ? 0 : streak}</strong></div>
      <div id="studyProgress"></div>
    </section>
    <div class="worldActivity"></div>
  </div>`
    // Reuse the watchlist dialog’s validated rows, but keep tab counters separate from saved progress.
    const counters = $('.savedViews > .section')
    counters.append($('#forget'))
    $('.worldActivity').append(counters, $('#usage'))
    const chooseStamp = $('#chooseStamp')
    if (chooseStamp) chooseStamp.onclick = () => late.atlasApi.actions.directory()
    else if (openPassport) {
      const passport = $('#passport')
      if (passport instanceof window.HTMLDetailsElement) passport.open = true
    }
    updateSuggestions()
    renderProgress()
    if (focused instanceof window.HTMLElement && focused.dataset.remove !== undefined) {
      const buttons = hub.querySelectorAll<HTMLElement>('[data-remove]')
      const target =
        buttons[Number(focused.dataset.remove)] || buttons[buttons.length - 1] || $('#restore')
      target.focus()
    } else if (focused?.id) document.getElementById(focused.id)?.focus({ preventScroll: true })
  }
  function showUtilities() {
    const hosted = location.protocol !== 'file:' && $('link[rel=canonical]')
    late.atlasApi.dialog(
      'utilities',
      say('About Worlens', 'Tentang Worlens'),
      `<section class="study"><p>${say('Each figure has a date. Check its source to see what it covers.', 'Setiap angka disertai tanggal. Periksa sumbernya untuk mengetahui cakupannya.')}</p>
 <button class="sug" id="about">${say('Sources & definitions', 'Sumber & definisi')} <b>→</b></button>
 <a class="sug" href="#feed">${say('Personalized feed', 'Beranda pribadi')} →</a>
 ${hosted ? '<a class="sug" href="./api/v1/">Data &amp; API →</a><a class="sug" href="https://github.com/andikadeveloper/worlens" rel="noreferrer" target="_blank">GitHub ↗</a>' : ''}
 <p>${say('You can explore without an account. Find saved views and manage your progress in My World.', 'Jelajahi atlas tanpa akun. Buka Duniaku untuk melihat simpanan dan mengatur kemajuan belajar.')}</p></section>`,
    )
    SELF_HOSTED: {
      offerMarkets(readerApi.modal)
      offerUpdates(readerApi.modal, places, coreApi.a?.id, name)
      if (
        !section &&
        !discoverApi.landing &&
        !late.atlasApi.activeStory &&
        !late.atlasApi.classMode
      )
        offerEditionCheck(coreApi, readerApi.modal)
    }
  }
  function mapScale() {
    // The closed scale is rounded. Only use inclusive ranges with integer counts.
    if (
      timeApi.timeBase ||
      coreApi.profile ||
      coreApi.mode !== 'output' ||
      !['population', 'nickel'].includes(coreApi.m.id) ||
      exploreApi.cut.length !== 3 ||
      exploreApi.listed.some((p) => {
        const value = num(p)
        return value == null || !Number.isSafeInteger(value) || value <= 0
      })
    )
      return
    const people = coreApi.m.id === 'population'
    const unit = people ? say('People', 'Penduduk') : say('tonnes', 'ton')
    const label = people
      ? say('Population ranges in people', 'Rentang jumlah penduduk')
      : say('Nickel production ranges in tonnes', 'Rentang produksi nikel dalam ton')
    const key = $('#legend')
    const labels = exploreApi.cut.map((n) => nf(n))
    const ranges = [
      say('Below ', 'Di bawah ') + labels[0],
      ...exploreApi.cut.slice(1).map((next, i) => `${labels[i]}–${nf(next - 1)}`),
      '≥ ' + labels[2],
    ]
    const ticks = exploreApi.cut.map((n) => short(n))
    const absent = say('No data', 'Tanpa data')
    const name = `${ticks.join(' ')} ${absent} · ${label}`
    key.innerHTML = `<details><summary aria-label="${esc(name)}">
  <span class="scale">${ticks.map((tick) => `<span>${esc(tick)}</span>`).join(' ')}</span>
  <span class="absent"><i style="--tone:${tone[0]}"></i>${absent}</span></summary>
  <div class="limits"><b>${unit} · ${esc(coreApi.period)}</b>${join(ranges.map((label, i) => `<span><i style="--tone:${tone[i + 2]}"></i>${esc(label)}</span>`))}</div></details>`
    const scale = key.querySelector<HTMLElement>('.scale')
    if (!scale) throw Error('Missing map scale')
    scale.style.backgroundImage = `linear-gradient(to right,${tone
      .slice(2)
      .map((color, i) => `${color} ${i * 25}% ${(i + 1) * 25}%`)
      .join(',')})`
  }
  function rankingSummary() {
    const oil = coreApi.m.id === 'oil'
    const population = coreApi.m.id === 'population'
    // The oil list ranks producers only. Reported zero is still available in its filter.
    const rows = oil ? exploreApi.listed.filter((p) => (num(p) ?? 0) > 0) : exploreApi.listed
    const top = rows.slice(0, 5)
    const max = top.length ? num(top[0]) : null
    const bars = max != null && max > 0 && top.every((p) => (num(p) ?? -1) >= 0)
    const leaders = top.map((p) => {
      const value = num(p)
      if (value == null) throw Error('Missing ranked value')
      const rank = top.findIndex((q) => num(q) === value) + 1
      const width = bars && max ? (100 * value) / max : 0
      const label = oil && coreApi.mode !== 'share' ? short(value * 1000) : cell(p)
      return `<button id="lead-${p.id}" data-id="${p.id}"><small>${rank}</small><span>${pretty(p)}</span>${bars ? `<i aria-hidden="true"><i style="width:${width}%"></i></i>` : ''}<strong>${esc(label)}</strong></button>`
    })
    const title = population
      ? say('Most populous countries', 'Negara berpenduduk terbanyak')
      : oil
        ? say('Largest producers', 'Produsen terbesar')
        : say('Highest values', 'Nilai tertinggi')
    const unit =
      coreApi.mode === 'share'
        ? say('% of world', '% dari dunia')
        : num(null) == null
          ? say(coreApi.m.unit, idLabel(coreApi.m.unit))
          : ''
    return {
      rankings: `<span>${say('Browse rankings', 'Lihat peringkat')}</span>
        <small>${rows.length} ${oil ? say('producers', 'produsen') : say('places', 'wilayah')}</small>${atlasIcon('M6 9l6 6 6-6')}`,
      leaders: `<h3 id="popRanks">${title}${unit ? ` · ${unit}` : ''}</h3>
        <div id="leaders">${join(leaders)}</div>`,
    }
  }
  function populationSummary() {
    const first = prior(null)[0],
      total = num(null),
      base = first ? num(null, first) : null
    if (total == null) throw Error('Missing world population')
    const growth = base ? (total / base - 1) * 100 : null
    return {
      ...rankingSummary(),
      heading: `<div class="worldHeading readerTitle"><h2>${say('World population', 'Penduduk dunia')}</h2><small>${say(coreApi.period + ' estimate', 'Estimasi ' + coreApi.period)}</small></div>
  <div class="worldFigure">${why('value', null, fixed(total / 1e9, 2) + say(' billion', ' miliar'))}${growth == null ? '' : why('change', null, (growth > 0 ? '+' : '') + percent(growth, 1) + say(' since ', ' sejak ') + esc(first))}</div>`,
    }
  }

  function openingReader() {
    const { heading, leaders, rankings } = populationSummary()
    reader.innerHTML = `${heading}
  <p class="worldSource">${esc(coreApi.m.source)}</p>
  ${trend(null)}
  ${leaders}
  <details id="rankings"><summary>${rankings}</summary>${late.atlasApi.countryList()}</details>
  <div class="worldActions"><button class="plain" id="notes">Sources & notes</button></div>
  <div id="homeTools" class="worldActions" role="group" aria-label="${say('Map view', 'Tampilan peta')}">
    <button id="save" class="plain" aria-label="${say('Save view code', 'Simpan kode tampilan')}">
      ${atlasIcon('M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z')}${say('Save', 'Simpan')}
    </button>
    <button id="shareview" class="plain">
      ${atlasIcon('M12 15V3m-5 5 5-5 5 5M5 12H3v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2')}${say('Share', 'Bagikan')}
    </button>
    <button id="restore" class="plain" aria-label="${say('Open code for saved view', 'Buka kode tampilan')}">
      ${atlasIcon('M3 18V5a1 1 0 0 1 1-1h5l2 3h8a1 1 0 0 1 1 1v3M3 19l3-8h16l-3 9H4a1 1 0 0 1-1-1Z')}${say('Open code', 'Buka kode')}
    </button>
  </div>
  <h3>${say('Explore more', 'Jelajahi lainnya')}</h3>
  <div id="connectionsGroup">
    <button id="connections" class="plain">
      ${atlasIcon('M3 7h17l-4-4M21 17H4l4 4')}${say('Trade', 'Perdagangan')} <small>2024</small>
    </button>
    <button id="network" class="plain">
      ${atlasIcon('M2 12h5l3-9 4 18 3-9h5')}${say('Supply shocks', 'Gangguan pasokan')}
    </button>
    <button id="surprise" class="plain">
      ${atlasIcon('M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 4.5-3M14.5 9C16 7 17 6 19 6h2m-3-3 3 3-3 3')}${say('Surprise me', 'Topik acak')}
    </button>
  </div>`
    reader.prepend(promptBox)
    detailApi.labelReading()
    addSeriesButton($('#notes'))
  }
  function seriesUnit() {
    return coreApi.m.id === 'oil'
      ? say('barrels per day', 'barel per hari')
      : say(coreApi.m.unit, idLabel(coreApi.m.unit))
  }
  function addSeriesButton(notes: Element) {
    const table = reader.querySelector('div.trend details table, .chartKey ~ details table')
    const label = say('Sources & notes', 'Sumber dan catatan')
    notes.setAttribute('aria-label', label)
    notes.innerHTML =
      atlasIcon('M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4') +
      say('Sources', 'Sumber') +
      `<span class="visuallyHidden">${say(' & notes', ' dan catatan')}</span>`
    notes.insertAdjacentHTML(
      'beforebegin',
      `<button id="showSeries" class="plain">${atlasIcon('M3 4h18v16H3zM3 10h18M3 15h18M9 10v10')}${say('Data table', 'Tabel data')}</button>`,
    )
    const oilChart = reader.querySelector('svg.trend')
    if (oilChart) {
      const title = oilChart.closest('.section')?.querySelector('h3')?.textContent || ''
      oilChart.setAttribute(
        'aria-label',
        say(
          `${title}, 2020–2025. See Data table.`,
          `${idLabel(title)}, 2020–2025. Lihat Tabel data.`,
        ),
      )
    }
    table?.closest('details')?.remove()
    $('#showSeries').onclick = () => {
      // A country may be selected on a world-only map. The table follows
      // the chart's subject, not the camera position.
      const place = reader.querySelector('.worldHeading') ? exploreApi.solePlace : coreApi.a
      const units = seriesUnit()
      const scope = !table
        ? esc(coreApi.period)
        : place
          ? pretty(place)
          : say('Worldwide', 'Seluruh dunia')
      const coverage =
        place || coreApi.m.id === 'oil' || !exploreApi.listed.length
          ? ''
          : why(
              'coverage',
              null,
              exploreApi.listed.length + say(' places listed', ' wilayah tercantum'),
            )
      // A single-period map has country rows but no time series.
      const figures = table
        ? table.outerHTML
        : `<table class="placeValues"><thead><tr><th>${say('Place', 'Wilayah')}</th><th>${esc(coreApi.period)}</th></tr></thead>
         <tbody>${join(exploreApi.listed.map((p) => `<tr><td>${pretty(p)}</td><td>${nf(num(p), 6)}</td></tr>`))}</tbody></table>`
      late.atlasApi.dialog(
        'series',
        table ? say('Figures by period', 'Angka per periode') : say('Data table', 'Tabel data'),
        `<p><strong>${scope} · ${esc(units)}</strong></p><p>${esc(coreApi.m.definition)}</p><p class="hint">${esc(coreApi.m.scope)}</p>${coverage}${figures}`,
      )
    }
  }

  return {
    get section() {
      return section
    },
    set section(next) {
      section = next
    },
    hub,
    atlasIcon,
    mapHeading,
    navigation,
    openSection,
    restoreSection,
    refreshLibrary,
    showUtilities,
    mapScale,
    openingReader,
    populationSummary,
    rankingSummary,
    addSeriesButton,
    seriesUnit,
  }
}
