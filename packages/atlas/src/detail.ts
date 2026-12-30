import { say, localNumber } from './locale.ts'

import type { Place } from './reader-types.ts'
import type { AtlasPlace, Story as AtlasStory } from './atlas-types.ts'

type Story = AtlasStory['id']
interface DetailDeps {
  coreApi: {
    $(selector: string): HTMLElement
    esc(value: string | undefined): string
    readonly byID: ReadonlyMap<string, AtlasPlace>
    readonly m: {
      id: string
      group: string
      title: string
      source: string
      unit: string
      scope?: string
      rankable?: boolean
    }
    readonly period: string
    readonly profile: boolean
    readonly a: Place | null
    readonly b: Place | null
  }
  globeApi: { choose(p: AtlasPlace, origin: 'compare'): void }
  readerApi: {
    reader: HTMLElement
    modal: HTMLDialogElement
    content: HTMLElement
    readonly dialogMode: string
    pretty(p: Place): string
  }
  exploreApi: {
    oil(): boolean
    records(): boolean
    war(): boolean
    num(p: Place | null, year?: string): number | undefined | null
    has(p: Place | null): boolean
    shares(): boolean
    canPair(): boolean
    nf(n: number): string
    short(n: number | undefined | null, unit?: string): string
    join(rows: string[]): string
    readonly listed: readonly Place[]
    readonly solePlace: Place | null
  }
  factsApi: {
    prior(p: Place): readonly string[]
    why(kind: 'value' | 'share' | 'change' | 'rank', p: Place, text: string, hint?: string): string
    fraction(value: number, total: number): string
    changeOf(p: Place): string
  }
  learnApi: { commonYears(): readonly string[] }
  discoverApi: { refreshTools(): void }
  timeApi: { readonly timeBase: string; timeEstimate(p: Place | null, year: string): boolean }
  storiesApi: { storyBook: Record<Story, readonly string[]> }
  classroomApi: { classOpen(hash: string): void }
}
interface DetailLate {
  readonly navigationApi: {
    atlasIcon(path: string): string
    populationSummary(): { heading: string; leaders: string; rankings: string }
    addSeriesButton(before: Element): void
  }
  readonly atlasApi: {
    dialog(mode: 'pair', title: string): void
    actions: { compare(): void }
  }
}

function required<T>(value: T | null | undefined): T {
  if (value == null) throw Error('Missing reader detail')
  return value
}

export function createDetail(
  {
    coreApi,
    globeApi,
    readerApi,
    exploreApi,
    factsApi,
    learnApi,
    discoverApi,
    timeApi,
    storiesApi,
    classroomApi,
  }: DetailDeps,
  late: DetailLate,
) {
  const { $, esc, byID } = coreApi
  const { reader, modal, content, pretty } = readerApi
  const { oil, records, war, num, has, shares, canPair, nf, short, join } = exploreApi
  const { prior, why, fraction, changeOf } = factsApi
  const { commonYears } = learnApi
  const { refreshTools } = discoverApi
  const { timeEstimate } = timeApi
  const { storyBook } = storiesApi
  const { classOpen } = classroomApi
  // The map owns these live nodes on home, story and classroom views. Return
  // them before navigation clears the reader or refreshes the map legend.
  function restoreReading() {
    $('.left .map').style.removeProperty('--drag-size')
    if (reader.contains($('#stats'))) {
      const source = $('#reader .note')
      source.classList.remove('worldSource')
      $('.left').append($('#stats'), source)
    }
  }

  // This changes only the space reserved for the map. Evidence stays in the
  // document's scroll flow; neither a gesture nor a snap creates a history entry.
  let largeReading = false
  function addSheetHandle() {
    const handle = document.createElement('button')
    handle.type = 'button'
    handle.id = 'sheetHandle'
    handle.setAttribute('aria-label', say('Larger reading area', 'Area baca lebih luas'))
    handle.setAttribute('aria-pressed', String(largeReading))
    reader.prepend(handle)
    const map = $('.left .map')
    const dragThreshold = 6
    let drag: { id: number; x: number; y: number; size: number; moved: boolean } | undefined
    function pastTapThreshold(start: { x: number; y: number }, event: PointerEvent) {
      return Math.hypot(event.clientX - start.x, event.clientY - start.y) >= dragThreshold
    }
    function snap(large: boolean) {
      largeReading = large
      handle.setAttribute('aria-pressed', String(large))
    }
    handle.onpointerdown = (event) => {
      if (handle.disabled || drag || !event.isPrimary || event.button !== 0) return
      handle.setPointerCapture(event.pointerId)
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        size: $('#globe').getBoundingClientRect().width,
        moved: false,
      }
    }
    handle.onpointermove = (event) => {
      if (!drag || drag.id !== event.pointerId) return
      const delta = event.clientY - drag.y
      drag.moved ||= pastTapThreshold(drag, event)
      if (drag.moved) map.style.setProperty('--drag-size', `${drag.size + delta}px`)
    }
    function finish(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return
      const delta = event.clientY - drag.y
      if (event.type === 'pointerup' && !handle.disabled) {
        if (Math.abs(delta) >= 18) snap(delta < 0)
        else if (!drag.moved && !pastTapThreshold(drag, event)) snap(!largeReading)
      }
      drag = undefined
      map.style.removeProperty('--drag-size')
    }
    handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = finish
    // The snap can put a timeline button under the finger before the synthetic click.
    handle.ontouchend = (event) => event.preventDefault()
    handle.onclick = (event) => {
      // Only the owning pointer can activate on release. Keep non-pointer activation native.
      if (!handle.disabled && !drag && event.detail === 0) snap(!largeReading)
    }
  }

  // A subject is not a map class. Keep the same line art in every language.
  const subjectMark: Partial<Record<string, string>> = {
    People:
      'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 5 5v1',
    Energy: 'M14 2 4 14h7l-1 8 10-12h-7z',
    Economy: 'M3 21h18M5 17v-4h3v4m3 0V9h3v8m3 0V4h3v13',
    Resources: 'M2 9l5-6h10l5 6-10 12zM2 9h20M12 21 8 9l4-6 4 6z',
    Food: 'M12 22V10m0 8Q4 18 4 12q8 0 8 6Zm0-6Q4 12 4 6q8 0 8 6Zm0 6q8 0 8-6-8 0-8 6Zm0-6q8 0 8-6-8 0-8 6Zm0-3q-4-4 0-8 4 4 0 8Z',
    Geopolitics: 'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0',
    Technology: 'M2 9q10-10 20 0M5 13q7-7 14 0M8 17q4-4 8 0M12 20v.5',
    Health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    Environment: 'M4 20 15 9M6 18C0 7 12 7 20 3c1 10-1 20-14 15Z',
  }

  // Mark the current year before the population table moves into its dialog.
  function labelReading() {
    const trend = reader.querySelector('div.trend')
    if (trend) labelTrend(trend)
    const mark = subjectMark[coreApi.m.group]
    if (!coreApi.profile && mark && !reader.querySelector('#askPopulation'))
      required(reader.querySelector('.readerTitle h2')).insertAdjacentHTML(
        'beforebegin',
        late.navigationApi.atlasIcon(mark),
      )
  }

  // Assemble once, after the reader and its optional lessons have rendered.
  // Move existing controls: the square PNG button has its own click handler.
  function organizeReader() {
    // Redrawing a period, filter or translation is not a new chart.
    const series = [coreApi.m.id, coreApi.a?.id, coreApi.b?.id].join(':')
    reader.classList.toggle('revealSeries', !timeApi.timeBase && reader.dataset.series !== series)
    reader.dataset.series = series
    // Through time sorts both observations chronologically, even on rewind.
    for (const dates of reader.querySelectorAll('.time-dates'))
      dates.children[coreApi.period > timeApi.timeBase ? 1 : 0].setAttribute('aria-current', 'date')
    reader.insertAdjacentHTML(
      'afterbegin',
      `<nav class="toolkit" aria-label="${say('My atlas', 'Atlas saya')}">
      <button id="watch" class="pill"></button>
      <details id="viewActions"><summary><span class="visuallyHidden">${say('More actions', 'Tindakan lainnya')}</span></summary>
        <div class="btns"><button id="shareview" class="plain">Share</button>${commonYears().length > 1 ? '<button id="interval" class="plain">Compare years</button>' : ''}</div>
      </details>
    </nav>`,
    )
    refreshTools()
    const more = $('#viewActions')
    const compare = reader.querySelector('#compare')
    if (compare) more.before(compare)
    else if (!coreApi.a && canPair()) {
      more.insertAdjacentHTML(
        'beforebegin',
        '<button id="compare" class="solid">Compare +</button>',
      )
      $('#compare').onclick = startComparison
    }

    const save = required(reader.querySelector('#save'))
    const notes = required(reader.querySelector('#notes'))
    const heading = required(save.closest('.split') || reader.querySelector(':scope > .kicker'))
    notes.className = 'plain'
    notes.textContent = 'Sources & notes'
    save.textContent = say('Save view code', 'Simpan kode tampilan')
    $('#shareview').after(save, $('#restore'))
    required(more.querySelector('.btns')).append(
      ...reader.querySelectorAll('#factCard, #classFact'),
    )
    const tools = required(more.parentElement)
    // Reference-only topics have no observation for the selected place. Keep
    // their reference label attached to the value, not the country name.
    const reference = reader.querySelector(':scope > .measure')
    if (reference || coreApi.a) countryHeading(heading, tools, reference)
    else topicHeading(heading, tools)
    if (coreApi.a) addSheetHandle()
    labelReading()
    if (reader.querySelector('.worldHeading')) {
      const actions = document.createElement('div')
      actions.className = 'worldActions'
      tools.before(actions)
      actions.append(notes)
      late.navigationApi.addSeriesButton(notes)
    } else if (tools.querySelector('#compare')) {
      tools.insertAdjacentHTML('afterend', '<div class="readerPath split"></div>')
      required(tools.nextElementSibling).append(notes)
    } else {
      tools.classList.add('readerPath', 'split')
      more.before(notes)
    }
    for (const row of reader.querySelectorAll('.btns:empty')) row.remove()
    if (!coreApi.profile && !timeApi.timeBase) offerStory()

    // Place the next step after the observation and its evidence. Oil renders
    // its chart inside a section; other topics use a separate trend and definition.
    const links = reader.querySelectorAll(
      '#model, #perPerson, #passages, #hormuz, #trade, #continueTrip',
    )
    if (!links.length) return
    const next = document.createElement('div')
    next.className = 'btns readerSteps'
    next.append(...links)
    if (coreApi.profile) $('#background').after(next)
    else required(reader.querySelector('#profile, #list')).before(next)
  }

  // Offer a published three-step lesson, not a claim about the selected country.
  function offerStory() {
    const stories: Partial<Record<string, Story>> = {
      nickel: 'nickel',
      'nickel-reserves': 'nickel',
      gdp: 'china',
      'gdp-per-capita': 'income',
      oil: 'income',
      routes: 'hormuz',
      population: 'population',
    }
    const story = stories[coreApi.m.id]
    if (!story) return
    const [en, id, dates] = storyBook[story]
    required(reader.querySelector('#profile, #list')).insertAdjacentHTML(
      'beforebegin',
      `<button id="readerStory"><span><small>${say('Globe story · 3 steps', 'Cerita di globe · 3 langkah')} · ${dates}</small>${esc(say(en, id))}</span>${late.navigationApi.atlasIcon('M3 12h18m-6-6 6 6-6 6')}</button>`,
    )
    $('#readerStory').onclick = () => classOpen('#story=' + story)
  }

  function readingDate(p: Place | null) {
    if (war()) return say(`${coreApi.period} records`, `Catatan ${coreApi.period}`)
    if (oil()) return say(`${coreApi.period} average`, `Rata-rata ${coreApi.period}`)
    if (!records() && has(p) && (timeEstimate(p, coreApi.period) || coreApi.m.id === 'population'))
      return say(`${coreApi.period} estimate`, `Estimasi ${coreApi.period}`)
    return coreApi.period
  }

  function topicHeading(heading: Element, tools: HTMLElement) {
    const stats = $('#stats')
    const source = $('.left .note')
    const value = stats.querySelector('[data-why=value], [data-explain=volume]')
    const coverage = stats.querySelector('[data-why=coverage], [data-explain=count]')
    // The URL changes from #home to an explicit topic on the first year step.
    // Keep the same reading above the topic tools and full filtered country list.
    if (coreApi.m.id === 'population' && !timeApi.timeBase && coverage) {
      const summary = late.navigationApi.populationSummary()
      const chart = required(reader.querySelector('div.trend'))
      heading.insertAdjacentHTML('beforebegin', summary.heading)
      source.textContent = coreApi.m.source
      source.classList.add('worldSource')
      heading.replaceWith(source, chart)
      chart.insertAdjacentHTML('afterend', summary.leaders)
      const browse = document.createElement('button')
      browse.id = 'browseRankings'
      browse.className = 'plain'
      browse.textContent = summary.rankings
      browse.onclick = () => {
        $('#list').scrollIntoView({ block: 'start' })
        $('#filter').focus({ preventScroll: true })
      }
      $('#leaders').after(browse, tools)
      stats.replaceChildren(required(coverage.parentElement))
      $('#list').before(stats)
      return
    }
    const place = exploreApi.solePlace
    if (place) {
      const reading = required(num(place))
      const text = `<strong>${nf(reading)}</strong> ${esc(coreApi.m.unit)}`
      stats.insertAdjacentHTML('afterbegin', `<div>${why('value', place, text)}</div>`)
    }
    const label = place
      ? pretty(place)
      : oil()
        ? say('The global picture', 'Gambaran dunia')
        : value
          ? say('Worldwide', 'Seluruh dunia')
          : say('Coverage', 'Cakupan')
    heading.insertAdjacentHTML(
      'beforebegin',
      `<div class="readerTitle"><h2>${label}</h2><small>${esc(readingDate(place))}</small></div>`,
    )
    heading.replaceWith(stats)
    // Read amount, change, credit, then coverage in the same order as Tab.
    if (!oil()) source.textContent = coreApi.m.source
    stats.append(source)
    if ((place || value) && coverage) stats.append(required(coverage.parentElement))
    const scope = reader.querySelector(':scope > .hint')
    if (war() && scope) stats.after(scope, tools)
    else stats.after(tools)
  }

  // Keep the full topic in the accessible name of the back button. The map
  // already has that title, so the reader can lead with the place and date.
  function countryHeading(heading: Element, tools: HTMLElement, reference: Element | null) {
    const title = reference ? document.createElement('h2') : required(reader.querySelector('h2'))
    if (reference) title.textContent = say('World reference', 'Acuan dunia')
    reader.querySelector(':scope > .kicker')?.remove()
    heading.querySelector('.kicker')?.remove()
    heading.className = 'readerTitle'
    const back = heading.querySelector('.back')
    if (back) back.innerHTML = `<span class="visuallyHidden">${esc(back.textContent)}</span>`
    const date = document.createElement('small')
    date.textContent = coreApi.profile
      ? `${say('Place profile', 'Profil wilayah')} · ${required(coreApi.a).id}`
      : coreApi.b
        ? coreApi.period
        : readingDate(reference ? null : coreApi.a)
    heading.append(title, date)
    const source = $('.left .note')
    const stats = $('#stats')
    if (coreApi.profile) {
      heading.after(source, stats, tools)
      return
    }
    if (!oil()) source.textContent = `${coreApi.m.source} · ${coreApi.m.title}`
    const lead = reader.querySelector('.lede')
    const pair = reader.querySelector('.pair')
    if (pair && has(coreApi.a) && has(coreApi.b)) {
      const values = [required(num(coreApi.a)), required(num(coreApi.b))]
      const high = Math.max(...values)
      if (high > 0 && Math.min(...values) >= 0)
        pair
          .querySelectorAll('h3')
          .forEach((title, i) =>
            title.insertAdjacentHTML(
              'beforeend',
              `<span class="bar" aria-hidden="true"><i style="width:${(100 * values[i]) / high}%"></i></span>`,
            ),
          )
    }
    const primary = lead?.querySelector('.fact')
    const gap = reader.querySelector('[data-why=gap], [data-explain=gap]')
    if (primary) {
      primary.after(source)
      const amount = required(primary.querySelector('.amount'))
      if (amount.textContent.length > 12) amount.classList.add('lengthy')
    }
    const measure = reader.querySelector('#measure')?.closest('.split')
    if (measure) measure.prepend(date)
    if (lead) (measure || heading).after(lead)
    const reading =
      reference ||
      gap ||
      pair ||
      lead ||
      reader.querySelector(':scope > .summary, :scope > .story') ||
      heading
    if (primary) reading.after(tools)
    else reading.after(source, tools)

    // Country values and world buttons open different calculations. Keep the
    // latter together, below the local evidence, even when a country is missing.
    const section = document.createElement('section')
    section.className = 'readerContext'
    const label =
      oil() || (has(null) && !records())
        ? say('Worldwide', 'Seluruh dunia')
        : say('Coverage', 'Cakupan')
    section.innerHTML = `<h3>${label} · ${esc(coreApi.period)}</h3>`
    section.append(stats)
    if (coreApi.m.scope && !reference && !oil() && !(coreApi.m.rankable === false && primary))
      section.insertAdjacentHTML('beforeend', `<p class="hint">${esc(coreApi.m.scope)}</p>`)
    const end = reader.querySelector('#profile, .view')
    required(end).before(section)
  }

  // Keep precise observations in the calculation. Spell out millions only
  // when the shorter amount is exact; never round a small positive to zero.
  function singleMetric(p: Place, v: number) {
    const millions = coreApi.m.unit === 'tonnes' && v >= 1e6 && v % 1000 === 0
    const amount = millions
      ? localNumber(v / 1e6, 3) + say(' million', ' juta')
      : Math.abs(v) > 1e11
        ? short(v, coreApi.m.unit)
        : nf(v)
    const value = why(
      'value',
      p,
      `<span class="amount">${esc(amount)}</span> <span class="subtle">${esc(coreApi.m.unit)}</span>`,
      'What does it mean?',
    )
    const share =
      shares() && v >= 0
        ? why(
            'share',
            p,
            `<b>${fraction(v, required(num(null)))}</b> ${coreApi.m.id === 'nickel' ? 'of world output' : say('of world total', 'dari total dunia')}`,
            'How?',
          )
        : ''
    const first = prior(p)[0]
    let change = ''
    if (first) {
      let delta = changeOf(p)
      const baseline = coreApi.m.unit === 'tonnes' ? num(p, first) : null
      if (baseline != null && baseline > 0 && v >= 0) {
        const rate = ((v - baseline) * 100) / baseline
        delta = (rate > 0 ? '+' : '') + localNumber(rate, 2) + '%'
      }
      change = why('change', p, `<b>${delta}</b> since ${esc(first)}`, 'Why?')
    }
    const rank = exploreApi.listed.findIndex((q) => num(q) === v) + 1
    const position =
      coreApi.m.rankable === false
        ? `<small>${esc(coreApi.m.scope)}</small>`
        : why(
            'rank',
            p,
            `<b>${rank} ${say('of', 'dari')} ${exploreApi.listed.length}</b> ${say('listed places', 'wilayah tercantum')}`,
          )
    return `<div class="measure">${value}${share}${change}${position}</div>`
  }

  // A paired trend plots two series. Use the same first and last periods as
  // its table (including any missing cells), rather than labeling just line one.
  function labelTrend(trend: Element) {
    const dates = [...trend.querySelectorAll<HTMLButtonElement>('button[data-period-point]')]
    const selected = dates.find((button) => button.dataset.periodPoint === coreApi.period)
    if (selected) {
      selected.setAttribute('aria-current', 'true')
      required(selected.closest('tr')).classList.add('on')
    }
    const label = required(trend.querySelector('.kicker'))
    if (coreApi.b) label.textContent = `${say('Trend', 'Tren')} · ${coreApi.m.unit}`
    if (selected) label.append(` · ${coreApi.period}`)
    if (!coreApi.a || !coreApi.b) return
    const first = dates[0].dataset.periodPoint
    const last = dates[dates.length - 1].dataset.periodPoint
    required(trend.querySelector('.split')).innerHTML =
      `<small>${esc(first)}</small><small>${esc(last)}</small>`
    const legend = required(trend.querySelector('.hint'))
    legend.className = 'seriesKey'
    legend.innerHTML = join(
      [coreApi.a, coreApi.b].map(
        (p) =>
          `<span>${esc(short(num(p, first), coreApi.m.unit))}</span><b>${pretty(p)}</b><span>${esc(short(num(p, last), coreApi.m.unit))}</span>`,
      ),
    )
  }

  // A world view has no first country yet. Reuse the searchable pair picker
  // (including its eligibility filter), then hand off to normal country Compare.
  function startComparison(event: MouseEvent) {
    event.stopPropagation()
    late.atlasApi.dialog('pair', say('Choose the first country', 'Pilih negara pertama'))
    function pickFirst(e: MouseEvent) {
      if (!(e.target instanceof window.Element)) return
      const row = e.target.closest<HTMLElement>('[data-id]')
      if (!row?.dataset.id || readerApi.dialogMode !== 'pair' || coreApi.a) return
      const place = byID.get(row.dataset.id)
      if (!place) return
      e.stopPropagation()
      content.removeEventListener('click', pickFirst)
      globeApi.choose(place, 'compare')
      late.atlasApi.actions.compare()
    }
    content.addEventListener('click', pickFirst)
    modal.addEventListener('close', () => content.removeEventListener('click', pickFirst), {
      once: true,
    })
  }

  return { restoreReading, organizeReader, singleMetric, labelReading }
}
