import { say, isIndonesian, localNumber } from './locale.ts'
import { combinedShare, populationLead } from './daily-discovery.ts'
import { watchComparison, type SavedView } from './watch-comparison.ts'
import type { AtlasState } from './atlas-types.ts'
import type {
  Citation,
  ExploreData,
  ExplorePlace,
  ExploreProfile,
  ExploreTopic as Topic,
  TopicRow,
} from './explore-types.ts'
import type { OilCore, OilReader, Place } from './reader-types.ts'
import type { StudyCatalog } from './study.ts'

type Track = keyof StudyCatalog
type Pair = readonly [string, string]
interface Question {
  day: number
  ids: Pair
  guess: string | null
  more: boolean
}
type Usage = Record<'stream-feed' | 'stream-browse' | 'stream-you' | 'surprise', number>
type Neighbors = typeof import('topojson-client').neighbors
export interface DiscoverData extends Pick<ExploreData, 'catalog' | 'sample'> {
  readonly topojson: { neighbors: Neighbors }
  readonly topology: { objects: { countries: { geometries: Parameters<Neighbors>[0] } } }
  readonly profiles: Readonly<Record<string, Pick<ExploreProfile, 'profile'>>>
}

interface DiscoverDeps {
  coreApi: Pick<OilCore, 'places' | 'byID' | 'name' | 'amount' | 'esc'> & {
    readonly m: Pick<Topic, 'id' | 'title'>
    readonly passage: { id: string } | null | undefined
    $(selector: string): HTMLElement | null
    fixed(value: number, digits?: number): string
  }
  globeApi: {
    readonly drag: { readonly pointerId: number } | null
    invalidate(): void
    revealPlace(id: string): void
    home(): void
  }
  readerApi: Pick<OilReader, 'pretty'> & {
    reader: Pick<HTMLElement, 'querySelector'>
    modal: Pick<HTMLDialogElement, 'close'>
    content: Pick<HTMLElement, 'querySelector' | 'insertAdjacentHTML'>
    alph(a: Place, b: Place): number
  }
  exploreApi: {
    readonly all: readonly Topic[]
    data: (p: Place, t: Topic) => TopicRow | undefined
    num: (p: Place | null, year: string, t: Topic) => number | undefined
    has: (p: Place, year: string, t: Topic) => boolean
    short(value: number, unit?: string): string
    join(rows: string[]): string
    link: (url: string | null, label: string) => string
    refs: (sources: readonly Citation[]) => string
    card(topic: string): string
    placeLink(name: string): string
    eyebrow(text: string): string
  }
}

function createModelInputs() {
  return {
    model: ['loss', 'cover'],
    perPerson: ['populationChange'],
    passages: ['distance', 'speed'],
    hormuz: ['days', 'divert'],
  }
}
type Model = keyof ReturnType<typeof createModelInputs>

interface DiscoverLate {
  readonly atlasApi: {
    parse(hash: string): (Omit<SavedView, 't'> & { t: Pick<Topic, 'years'> }) | null
    route(includeHome?: boolean): string
    state(focusId?: string | null): AtlasState
    write: (push?: boolean, state?: AtlasState) => void
    load(state: null): void
    dialog(kind: 'info', title: string, body: string): void
    saved(save: boolean): void
    footer(): string
    actions: Record<Model, () => void>
  }
  readonly languageApi: { idLabel(text: string): string }
  readonly navigationApi?: { readonly section?: string; atlasIcon?(path: string): string }
  readonly fieldbookApi: { fieldbook: (p: ExplorePlace) => string }
  readonly studyApi: {
    studyResume(): {
      interest: Track
      label: string
      step: number
      total: number
      next: number
    } | null
    studyPair: (
      interest: Track,
      index: number,
    ) => { pair: readonly [Place, Place]; year: string } | null
    studyLabel: (interest: Track) => string
  }
}

export function createDiscover(
  { topojson, topology, profiles, catalog, sample }: DiscoverData,
  { coreApi, globeApi, readerApi, exploreApi }: DiscoverDeps,
  late: DiscoverLate,
) {
  const { esc, places, byID, name, amount, fixed } = coreApi
  const { invalidate, revealPlace, home } = globeApi
  const { reader, modal, content, alph, pretty } = readerApi
  const { all, data, has, short, join, refs, card, placeLink, eyebrow } = exploreApi
  function $(selector: string) {
    const element = coreApi.$(selector)
    if (!element) throw Error(`Missing discovery element: ${selector}`)
    return element
  }
  function textarea(selector: string) {
    const field = $(selector)
    if (!(field instanceof window.HTMLTextAreaElement))
      throw Error(`Expected textarea: ${selector}`)
    return field
  }
  function modelField(id: string) {
    const field = $('#' + id)
    if (!(field instanceof window.HTMLInputElement)) throw Error(`Expected input: ${id}`)
    return field
  }
  // Only an explicit null requests the world total. A missing place or cell
  // must fail numeric comparisons, not become the world or a reported zero.
  function num(p: Place | null | undefined, year: string | undefined, t: Topic) {
    if (p === undefined || year === undefined) return NaN
    return exploreApi.num(p, year, t) ?? NaN
  }
  // The public landing page and the map use the same catalog and selection code.
  let landing = false,
    daily = false
  const welcome = catalog.population || catalog.oil
  function dailyPick(today: number) {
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
    const t = pool[today % pool.length]
    const y = t?.years.at(-1)
    if (!y) return ''
    const sorted = places
      .filter((p) => num(p, y, t) > 0)
      .sort((p, q) => num(q, y, t) - num(p, y, t))
    if (!sorted.length) return ''
    const i = Math.floor(today / pool.length) % Math.min(10, sorted.length),
      p = sorted[i],
      v = num(p, y, t)
    const amountLabel =
      t.id === 'oil' ? amount(v) + ' barrels/day' : short(v, t.unit) + ' ' + esc(t.unit)
    return `<button id="daily" data-view="#topic=${esc(t.id)}&amp;country=${p.id}&amp;year=${esc(y)}"><span class="kicker">Daily discovery · ${esc(y)}</span><strong>${pretty(p)} · ${esc(t.title)}</strong><span>${amountLabel} <b>→</b></span></button>`
  }
  // The route parser validates the fragment but only needs a subset of a
  // topic. Resolve its exact catalog entry before reading titles or rows.
  function parseView(hash: string): SavedView | null {
    const view = late.atlasApi.parse(hash)
    if (!view) return null
    const t = catalog[view.u.get('topic') ?? 'oil']
    return t === view.t ? { ...view, t } : null
  }
  let lastView = ''
  function updateSuggestions() {
    const box = coreApi.$('#suggestions')
    if (!box) return
    const path = late.studyApi.studyResume(),
      k = path?.interest,
      next = path && late.studyApi.studyPair(path.interest, path.next % path.total)
    const saved = lastView && parseView(lastView)
    box.innerHTML =
      (saved
        ? `<button id="resumeView" class="sug" data-view="${esc(lastView)}">${say('Continue', 'Lanjutkan')} · ${esc(say(saved.t.title, late.languageApi.idLabel(saved.t.title)))} ${esc(saved.y)}${saved.x ? ' · ' + pretty(saved.x) : ''}${saved.z ? ' / ' + pretty(saved.z) : ''} →</button>`
        : '') +
      (k
        ? `<button id="resumePath" class="sug">${path.step === path.total ? say('Replay', 'Ulangi') : say('Continue learning', 'Lanjut belajar')} · ${path.label} · ${path.next}/${path.total} →</button>`
        : '') +
      (next && k
        ? `<button id="suggestedPair" class="sug" data-view="#topic=${k}&amp;year=${esc(next.year)}&amp;country=${next.pair[0].id}&amp;vs=${next.pair[1].id}">${say('Based on your interest in', 'Sesuai minatmu pada')} ${late.studyApi.studyLabel(k)} · ${pretty(next.pair[0])} / ${pretty(next.pair[1])} →</button>`
        : '')
    box.hidden = !box.childElementCount
  }
  function surprise() {
    const pick = <T>(pool: readonly T[]): T | undefined =>
      pool[Math.floor(Math.random() * pool.length)]
    const series = pick(
      ['oil', 'population', 'gdp', 'coal', 'solar', 'nickel', 'cereal-yield', 'renewables']
        .map((k) => catalog[k])
        .filter((t) => t && places.some((p) => num(p, t.years.at(-1), t) > 0)),
    )
    if (!series) return
    const y = series.years.at(-1),
      place = pick(places.filter((p) => num(p, y, series) > 0))
    if (!place) return
    visit(`#topic=${series.id}&year=${y}&country=${place.id}`, 'surprise')
  }
  function todaysPair(now = Date.now()): Pair {
    const pairs: Pair[] = [
      ['IND', 'CHN'],
      ['BRA', 'NGA'],
      ['MEX', 'JPN'],
      ['IDN', 'PAK'],
      ['FRA', 'GBR'],
      ['DEU', 'TUR'],
      ['CAN', 'ESP'],
    ]
    return pairs[new Date(now).getUTCDay()]
  }
  function openingIDs() {
    if (!daily) return []
    return landing && openingQuestion && coreApi.$('#askPopulation')
      ? openingQuestion.ids
      : todaysPair()
  }
  function openingName(id: string) {
    if (id === 'FRA') return say('France', 'Prancis')
    if (id === 'GBR') return say('UK', 'Inggris Raya')
    if (id === 'TUR') return say('Türkiye', 'Turki')
    const p = byID.get(id)
    return p ? name(p) : id
  }
  function questionLine(text: string) {
    const year = esc(catalog.population.years.at(-1))
    return `<div class="questionLine"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7"/><path fill="currentColor" d="m17.5 6.5-3 8-8 3 3-8z"/><circle cx="12" cy="12" r="1.4" fill="white"/></svg>${text}<small>${say(year + ' estimates', 'Estimasi ' + year)}</small></div>`
  }
  function openingPair(ids: Pair) {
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
  function discoveries(ids: Pair, more: boolean) {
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
      const year = series?.years.findLast((y) =>
        ids.every((id) => {
          const p = byID.get(id)
          return p && has(p, y, series)
        }),
      )
      return year
        ? `<button id="discover${key}" data-view="#topic=${topic}&amp;country=${ids[0]}&amp;vs=${ids[1]}&amp;year=${esc(year)}">${title} · ${esc(year)}</button>`
        : ''
    })
    if (!links.some(Boolean)) return ''
    return `<button id="moreDiscoveries" aria-controls="openingLinks" aria-expanded="${more}">${say('More', 'Lainnya')}${late.navigationApi?.atlasIcon?.('M6 9l6 6 6-6') ?? ''}</button>
   <div id="openingLinks" ${more ? '' : 'hidden'}>${join(links)}</div>`
  }
  function earlierComparison(ids: Pair) {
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
  function showAnswer(ids: Pair, guess: string, more: boolean) {
    const year = catalog.population.years.at(-1)
    const values = ids.map((id) => num(byID.get(id), year, catalog.population))
    const lead = populationLead(values)
    if (!lead) return
    const top = lead.leader
    const winnerID = ids[top],
      winner = esc(openingName(winnerID))
    const gap = fixed(lead.millions, 2)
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
    <div class="answerActions"><button id="compareAnswer" aria-describedby="populationResult" data-view="#topic=population&amp;country=${ids[0]}&amp;vs=${ids[1]}&amp;year=${esc(year)}">${say('Explore the comparison', 'Jelajahi perbandingan')} <b aria-hidden="true">→</b></button>${discoveries(ids, more)}</div></div>`
    return winnerID
  }
  // Only the currently displayed UTC day lives in memory. Do not copy the guess
  // into a saved view, history, Play progress or the shared comparison URL.
  let openingQuestion: Question | undefined
  let questionTimer: ReturnType<typeof setTimeout> | undefined
  function questionIsCurrent(now = Date.now()) {
    return openingQuestion?.day === Math.floor(now / 86400000)
  }
  function scheduleQuestion(now: number) {
    const day = Math.floor(now / 86400000)
    questionTimer = setTimeout(refreshQuestion, (day + 1) * 86400000 - now)
  }
  function refreshQuestion() {
    if (!daily) return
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
    box.hidden = !daily
    document.body.classList.toggle('landing', landing)
    if (!daily) {
      box.replaceChildren()
      return
    }
    const day = Math.floor(now / 86400000)
    if (openingQuestion?.day !== day)
      openingQuestion = { day, ids: todaysPair(now), guess: null, more: false }
    scheduleQuestion(now)
    box.innerHTML = '<div id="askPopulation"></div>'
    const question = openingQuestion
    const { ids, guess } = question
    if (guess) showAnswer(ids, guess, question.more)
    else $('#askPopulation').innerHTML = openingPair(ids)
    box.onclick = (event) => {
      if (!(event.target instanceof window.Element)) return
      const button = event.target.closest('button')
      if (!button) return
      // A suspended tab may receive input before its midnight timer runs.
      if (!questionIsCurrent()) {
        event.stopPropagation()
        return refreshQuestion()
      }
      if (button.id === 'moreDiscoveries') {
        question.more = !question.more
        button.setAttribute('aria-expanded', String(question.more))
        const links = $('#openingLinks')
        links.hidden = !question.more
        if (question.more) links.scrollIntoView({ block: 'nearest' })
        return
      }
      const selected = button.dataset.guess
      if (!selected || !ids.includes(selected)) return
      const winnerID = showAnswer(ids, selected, question.more)
      if (!winnerID) return
      question.guess = selected
      $('#askPopulation').classList.add('justRevealed')
      revealPlace(winnerID)
      const compare = $('#compareAnswer')
      compare.focus({ preventScroll: true })
      compare.scrollIntoView({ block: 'nearest' })
    }
  }
  function visit(hash: string, focusId?: string) {
    if (hash !== '#daily' && hash !== '#home' && !late.atlasApi.parse(hash)) return
    modal.close()
    late.atlasApi.write(false, late.atlasApi.state(focusId))
    history.pushState(null, '', hash)
    late.atlasApi.load(null)
    late.atlasApi.write()
  }
  const storageKey = 'worlens.community.views.1'
  let transient = false,
    watchlist: string[] = [],
    answers = 0,
    rightAnswers = 0
  const visited = new Set<string>()
  function readViews() {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
      if (!Array.isArray(saved)) return
      const candidates: readonly unknown[] = saved.slice(0, 40)
      const valid = candidates.filter(
        (v): v is string =>
          typeof v === 'string' && v.length < 400 && v.startsWith('#topic=') && !!parseView(v),
      )
      watchlist = [...new Set(valid)]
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
  let usage: Usage | null = null
  function activityPanel() {
    const counts = usage
      ? `<p>${say('Home', 'Beranda')}: ${usage['stream-feed']} · ${say('Discover', 'Temukan')}: ${usage['stream-browse']} · ${say('You', 'Kamu')}: ${usage['stream-you']} · ${say('Surprise me', 'Topik acak')}: ${usage.surprise}</p>`
      : ''
    return `<section id="usage" class="section">${eyebrow(say('Optional usage summary', 'Ringkasan penggunaan opsional'))}<small>${say('Count Globe shortcuts in this tab for manual feedback. No personal details or automatic submission. Reload to clear.', 'Hitung penggunaan pintasan Globe di tab ini untuk masukan manual. Tanpa data pribadi atau pengiriman otomatis. Muat ulang untuk menghapus.')}</small>${counts}<div><button id="countActivity" class="plain" aria-pressed="${!!usage}">${usage ? say('Stop and erase counts', 'Hentikan dan hapus hitungan') : say('Start counting', 'Mulai menghitung')}</button></div></section>`
  }
  function comparisonCard(views: readonly SavedView[]) {
    const match = watchComparison(views, places)
    if (!match) return ''
    const { t, y, x, peer, a, b, higher, route, unit } = match
    const label = (text: string) => esc(say(text, late.languageApi.idLabel(text)))
    const reading = (v: number) =>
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
    const views = watchlist.map(parseView)
    return (
      `<p>${transient ? 'Storage unavailable. Changes last only in this tab.' : 'Views you save stay in this browser. Anyone using this browser profile can see them.'}</p>` +
      (late.navigationApi?.section === 'library'
        ? comparisonCard(views.filter((v) => v !== null))
        : '') +
      (join(
        watchlist.map((v, i) => {
          const view = views[i]
          if (!view) return ''
          const { t, x, z, y, u } = view
          return `<div class="split"><button class="pick" data-view="${esc(v)}"><b>${x ? pretty(x) : 'World'}${z ? ' & ' + pretty(z) : ''}</b><small>${u.has('profile') ? 'Profile · ' : ''}${esc(t.title)} · ${esc(y)}${u.has('route') ? ' · ' + esc(u.get('route') ?? '') : ''}</small></button><button class="plain" aria-label="Remove view ${i + 1}" data-remove="${i}">Remove</button></div>`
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
    coreApi.$('#watch')?.focus({ preventScroll: true })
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
    const input = textarea('#shareurl')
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
  function placeOverview(p: ExplorePlace, quick: readonly string[]) {
    const c = profiles[p.n]
    const nearby = borders[places.indexOf(p)].map((i) => places[i]).sort(alph)
    const highlights = join(
      quick.map((k) => {
        const t = catalog[k]
        if (!t || t.kind) return ''
        const y = t.years.findLast((y) => has(p, y, t))
        if (!y) return ''
        const v = num(p, y, t)
        return `<button class="keyrow" data-topic="${esc(k)}" data-period="${esc(y)}"><span>${esc(t.title)}<small>${esc(y)} · ${k === 'oil' ? 'barrels/day' : esc(t.unit)}</small></span><b>${k === 'oil' ? esc(amount(v)) : short(v, t.unit)} ›</b></button>`
      }),
    )
    const more = all.filter((t) => data(p, t) && !quick.includes(t.id))
    return `<div class="split"><button class="back" id="resume">← ${esc(coreApi.m.title)}</button><button class="plain" id="save">Save view</button></div>${eyebrow('Place profile · ' + p.id)}<h2>${pretty(p)}</h2>${late.fieldbookApi.fieldbook(p)}<h3>At a glance</h3>${highlights || '<p>No headline readings in this edition. Missing data does not mean zero.</p>'}${more.length ? `<details><summary>More topics for ${pretty(p)}</summary><div class="btns">${join(more.map((t) => card(t.id)))}</div></details>` : ''}<div id="neighbors"><h3>On the map</h3><p>${esc(c.profile.insight)}</p>${nearby.length ? `<p>Shared edges on this map:</p><div class="btns">${join(nearby.map((r) => placeLink(r.n)))}</div>` : '<p>No shared land edges on this map.</p>'}<small>Generalized outlines can omit small borders or include disputed boundaries. They do not show sea borders.</small>${refs(c.profile.sources)}</div>${late.atlasApi.footer()}`
  }
  const modelInputs = createModelInputs()
  function isModel(key: string | null): key is Model {
    return key !== null && Object.hasOwn(modelInputs, key)
  }
  function shareAssumptions() {
    if (!sample) return
    const model = Object.entries(modelInputs).find(([, ids]) => content.querySelector('#' + ids[0]))
    if (!model) return
    const [key, ids] = model
    const label =
      location.protocol === 'file:'
        ? say('Get scenario code', 'Buat kode simulasi')
        : say('Share scenario', 'Bagikan simulasi')
    content.insertAdjacentHTML(
      'beforeend',
      `<button id="shareModel" class="pill">${label}</button><p role="status" id="modelNote"></p><textarea id="modelLink" readonly hidden rows="4" aria-label="${label}"></textarea>`,
    )
    const out = textarea('#modelLink'),
      note = $('#modelNote')
    const inputs = ids.map(modelField)
    for (const field of inputs)
      field.addEventListener('input', () => {
        out.hidden = true
        out.value = note.textContent = ''
        if (location.hash.includes('&lab=')) late.atlasApi.write()
      })
    $('#shareModel').onclick = () => {
      let u: URLSearchParams
      if (key === 'hormuz') {
        const year = catalog.routes?.years.at(-1)
        if (!year) return
        u = new URLSearchParams({ topic: 'routes', year, measure: 'output', route: 'hormuz' })
      } else u = new URLSearchParams(late.atlasApi.route(false).slice(1))
      u.set('lab', key)
      for (const field of inputs) {
        if (!field.validity.valid || !Number.isInteger(field.valueAsNumber)) {
          note.textContent = say('Check each input first.', 'Periksa setiap nilai terlebih dahulu.')
          field.focus()
          return
        }
        u.set(field.id, String(field.valueAsNumber))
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
  function restoreModel(u: URLSearchParams) {
    const key = u.get('lab')
    if (!isModel(key) || u.getAll('lab').length !== 1) return
    if (
      key === 'hormuz'
        ? !(coreApi.m.id === 'routes' && coreApi.passage?.id === 'hormuz')
        : !reader.querySelector('#' + key)
    )
      return
    // Validate against the same min/max/step constraints used by the calculator.
    late.atlasApi.actions[key]()
    const inputs = modelInputs[key].map(modelField)
    for (const field of inputs) {
      const value = u.get(field.id)
      if (value === null || u.getAll(field.id).length !== 1 || !/^[-]?[0-9]{1,5}$/.test(value)) {
        modal.close()
        return
      }
      field.value = value
      if (!field.validity.valid) {
        modal.close()
        return
      }
    }
    // Recalculate directly; dispatching an input event would also clear the shared URL.
    inputs[0].oninput?.(new window.Event('input'))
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
    get daily() {
      return daily
    },
    set daily(next: boolean) {
      daily = next
    },
    get landing() {
      return landing
    },
    set landing(next) {
      landing = next
      if (!next) daily = false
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
