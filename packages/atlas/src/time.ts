import { say, localNumber } from './locale.ts'
import type { Place } from './reader-types.ts'

type TimePlace = Pick<Place, 'id' | 'n'>
type Reading = number | null | undefined
interface TimeTopic {
  readonly id: string
  readonly title: string
  readonly kind?: string
  readonly rankable?: boolean
  readonly rows: Readonly<Record<string, unknown>>
  readonly years: readonly string[]
  readonly source: string
  readonly definition: string
  readonly unit: string
  readonly url: string
  readonly scope?: string
  readonly credit?: string
}
interface TimeDeps {
  coreApi: {
    readonly m: TimeTopic
    readonly a: TimePlace | null
    readonly b: TimePlace | null
    readonly places: readonly TimePlace[]
    readonly profile: boolean
    readonly mode: string
    period: string
    esc(text: string): string
    $(selector: '#timeOpen' | '#timePlay' | '#timePanel'): HTMLElement | null
    $(selector: '#timeScrub'): HTMLInputElement
    $(selector: '#timeAnchor'): HTMLSelectElement
    $(selector: '#timePrev' | '#timeNext'): HTMLButtonElement
    $(
      selector: '#legend' | '#timeRewind' | '#timeClose' | '#eraFromTime' | '#timeFrame',
    ): HTMLElement
  }
  readerApi: {
    reader: Pick<HTMLElement, 'insertAdjacentHTML'>
    modal: Pick<HTMLDialogElement, 'open'>
    pretty(p: TimePlace): string
    select(id: string, options: readonly [string, string][], value: string, label: string): string
  }
  exploreApi: {
    num(p: TimePlace | null, year?: string): number | undefined
    has(p: TimePlace | null, year?: string): boolean
    shown(p: TimePlace | null, year?: string): Reading
    short(value: Reading): string
    join(rows: string[]): string
    link(url: string, label: string): string
  }
  discoverApi: { readonly landing: boolean }
  languageApi: { idLabel(text: string): string }
}
function isReading(value: Reading): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function createTime(
  {
    catalog,
    sample,
  }: { catalog: Readonly<Record<string, { years: readonly string[] }>>; sample: boolean },
  { coreApi, readerApi, exploreApi, discoverApi, languageApi }: TimeDeps,
  late: {
    readonly atlasApi: { redraw(id: string): void }
    readonly erasApi?: { showEras?(): void }
  },
) {
  const { $, esc, places } = coreApi
  const { reader, modal, pretty, select } = readerApi
  const { num, has, shown, short, join, link } = exploreApi
  const { idLabel } = languageApi
  let timeBase = ''
  function timeEligible(t: Pick<TimeTopic, 'kind' | 'rankable' | 'rows' | 'years'>) {
    return (
      sample &&
      !t.kind &&
      t.rankable !== false &&
      Object.keys(t.rows).length > 1 &&
      t.years.length > 1 &&
      t.years.every((y) => /^\d{4}$/.test(y))
    )
  }
  function timeEntry() {
    return `<button class="sug" id="timeEntry" data-view="#topic=nickel&amp;country=IDN&amp;year=2024&amp;time=2024">${say('Through time · Indonesia’s nickel', 'Lintas waktu · Nikel Indonesia')} <b>→</b></button>`
  }
  let timeTimer: number | null = null,
    timeTick = false
  function timePlayLabel() {
    const btn = $('#timePlay')
    if (!btn) return
    if (timeBase) {
      btn.textContent = timeTimer ? say('Pause', 'Jeda') : say('Play', 'Putar')
      return
    }
    btn.title = timeTimer
      ? say('Pause timeline', 'Jeda linimasa')
      : say('Play timeline', 'Putar linimasa')
    btn.setAttribute('aria-label', btn.title)
    btn.classList.toggle('playing', !!timeTimer)
  }
  function pauseTime() {
    if (!timeTimer) return
    window.clearInterval(timeTimer)
    timeTimer = null
    timePlayLabel()
  }
  function timeSeek(index: number, automatic = false) {
    if (!automatic) pauseTime()
    const y = coreApi.m.years[index]
    if (!y || y === coreApi.period) return
    coreApi.period = y
    timeTick = automatic
    try {
      late.atlasApi.redraw(document.activeElement?.id ?? '')
    } finally {
      timeTick = false
    }
  }
  function toggleTime() {
    if (timeTimer) return pauseTime()
    if (coreApi.period === coreApi.m.years.at(-1)) timeSeek(0)
    timeTimer = window.setInterval(() => {
      if (modal.open || document.hidden) return pauseTime()
      timeSeek(coreApi.m.years.indexOf(coreApi.period) + 1, true)
    }, 1800)
    timePlayLabel()
  }
  document.addEventListener('visibilitychange', pauseTime)
  window.addEventListener('pagehide', pauseTime)
  for (const event of ['pointerdown', 'keydown', 'focusin'])
    document.addEventListener(
      event,
      (e) => {
        if (!(e.target instanceof window.Element) || e.target.id !== 'timePlay') pauseTime()
      },
      true,
    )
  function renderTime() {
    if (!timeTick || coreApi.period === coreApi.m.years.at(-1)) pauseTime()
    if (coreApi.profile || discoverApi.landing) timeBase = ''
    document.body.classList.toggle('time-active', !!timeBase)
    if (!timeBase && (coreApi.profile || discoverApi.landing || !timeEligible(coreApi.m))) {
      $('#timePanel')?.remove()
      return
    }
    // Keep the native slider mounted throughout a drag, including across redraws.
    const i = coreApi.m.years.indexOf(coreApi.period),
      key = `${coreApi.m.id}:${document.documentElement.lang}:${!!timeBase}`
    if ($('#timePanel')?.dataset.track !== key) {
      $('#timePanel')?.remove()
      const controls = timeBase
        ? `<div id="timeFrame" role="status"></div>
    <div class="time-controls">
      <button id="timeRewind" aria-label="${say('Rewind', 'Ke awal')}">⇤</button>
      <button id="timePrev" aria-label="${say('Step back', 'Mundur satu periode')}">‹</button>
      <button id="timePlay" class="solid"></button>
      <button id="timeNext" aria-label="${say('Step forward', 'Maju satu periode')}">›</button>
      <button id="timeClose" aria-label="${say('Close playback', 'Tutup pemutaran')}">×</button>
    </div>`
        : `<button id="timeOpen" class="plain">${say('Through time', 'Lintas waktu')} →</button>
           <button id="timePlay"></button>`
      $('#legend').insertAdjacentHTML(
        'afterend',
        `<section id="timePanel" class="${timeBase ? '' : 'time-strip'}" data-track="${esc(key)}">
    ${controls}
    <div class="time-scale"><span>${coreApi.m.years[0]}</span> <input id="timeScrub" type="range" min="0" max="${coreApi.m.years.length - 1}" step="1" aria-label="${say('Playback year', 'Tahun pemutaran')}"> <span>${coreApi.m.years.at(-1)}</span></div>
    ${timeBase ? `${timeGaps()}<small>${say('Modern boundaries', 'Batas wilayah masa kini')} · Natural Earth</small>` : ''}</section>`,
      )
      const scrub = $('#timeScrub')
      scrub.oninput = () => timeSeek(scrub.valueAsNumber)
      const play = $('#timePlay')
      if (play) play.onclick = toggleTime
      const open = $('#timeOpen')
      if (open) {
        open.onclick = () => {
          timeBase = coreApi.m.years[0]
          late.atlasApi.redraw('timePlay')
        }
      } else {
        $('#timeRewind').onclick = () => timeSeek(0)
        $('#timePrev').onclick = () => timeSeek(coreApi.m.years.indexOf(coreApi.period) - 1)
        $('#timeNext').onclick = () => timeSeek(coreApi.m.years.indexOf(coreApi.period) + 1)
        $('#timeClose').onclick = () => {
          timeBase = ''
          late.atlasApi.redraw('timeOpen')
        }
      }
    }
    $('#timeScrub').value = String(i)
    $('#timeScrub').setAttribute('aria-valuetext', coreApi.period)
    timePlayLabel()
    if (!timeBase) return
    $('#timePrev').disabled = i === 0
    $('#timeNext').disabled = i === coreApi.m.years.length - 1
    timeComparison()
    timeFrame()
  }

  // Flags follow the public series definitions, including the USGS country exceptions.
  function timeEstimate(p: Pick<TimePlace, 'id'> | null, y: string) {
    if (coreApi.m.source !== 'USGS') return coreApi.m.definition.startsWith('Estimated ')
    if (y === '2025') return true
    if (y !== '2024') return false
    if (coreApi.m.id === 'nickel') return p?.id === 'CHN'
    if (coreApi.m.id === 'gold') return ['BRA', 'CAN', 'IDN', 'KAZ', 'RUS'].includes(p?.id ?? '')
    return coreApi.m.id === 'lithium' && !['ARG', 'CHL'].includes(p?.id ?? '')
  }
  function timeUnit(p: TimePlace | null) {
    if (coreApi.mode === 'share' && p) return say('world share', 'pangsa dunia')
    if (coreApi.m.unit === 'points') return say('points', 'poin')
    return say(coreApi.m.unit, idLabel(coreApi.m.unit))
  }
  function timePair(p: TimePlace | null) {
    const dates = [...new Set([timeBase, coreApi.period])].sort(),
      share = coreApi.mode === 'share' && !!p,
      pct = share || coreApi.m.unit === '%',
      unit = timeUnit(p),
      values = dates.map((y) => (has(p, y) ? shown(p, y) : null)),
      missing = say('No observation', 'Tidak ada data'),
      readings = dates.map((y, i) => {
        const v = values[i],
          est = timeEstimate(p, y) || (share && timeEstimate(null, y))
        return `<div class="time-reading"><span>${dates.length === 1 ? say('Selected', 'Pilihan') : i ? say('After', 'Sesudah') : say('Before', 'Sebelum')} · ${y}</span><strong>${isReading(v) ? localNumber(v, pct ? 2 : 3) + (pct ? '%' : '') : missing}</strong>${isReading(v) && est ? `<small>${say('estimate', 'estimasi')}</small>` : ''}</div>`
      })
    let change = ''
    if (dates.length === 2 && values.every(isReading)) {
      const diff = values[1] - values[0]
      change = `<b>${diff > 0 ? '+' : ''}${localNumber(diff, pct ? 2 : 3)} ${esc(pct ? say('percentage points', 'poin persentase') : unit)}</b>`
    }
    return `<div id="time-${p?.id || 'world'}" class="time-pair"><b>${p ? pretty(p) : say('World', 'Dunia')} · ${esc(unit)}</b><div class="time-dates">${join(readings)}</div>${change}${timeMissing(p, dates)}</div>`
  }
  function timeComparison() {
    const baseLabel = say('Compare with', 'Bandingkan dengan')
    reader.insertAdjacentHTML(
      'afterbegin',
      `<section id="timeCompare">
    <div class="split"><h3>${say('Through time', 'Lintas waktu')}</h3><label>${baseLabel} ${select(
      'timeAnchor',
      coreApi.m.years.map((y) => [y, y]),
      timeBase,
      baseLabel,
    )}</label></div>
    ${timePair(coreApi.a)}${coreApi.b ? timePair(coreApi.b) : ''}
    <div id="timeContext">${timeContext()}</div>
    <small>${link(coreApi.m.url, coreApi.m.source)}${coreApi.m.scope?.includes('Includes estimates') || coreApi.m.credit?.includes('staff estimates') ? say(' · Series includes estimates.', ' · Seri mencakup estimasi.') : ''}</small>
    ${timeChapters()}
    <button id="eraFromTime" class="sug">${say('Rankings through the decades', 'Peringkat lintas dekade')} · 1960–2025 <b>→</b></button>
  </section>`,
    )
    $('#eraFromTime').onclick = late.erasApi?.showEras ?? null
    const anchor = $('#timeAnchor')
    anchor.onchange = () => {
      timeBase = anchor.value
      late.atlasApi.redraw('timeAnchor')
    }
  }

  function timeGaps() {
    const gaps = []
    for (let i = 1; i < coreApi.m.years.length; i++) {
      const from = Number(coreApi.m.years[i - 1]) + 1,
        to = Number(coreApi.m.years[i]) - 1
      if (from <= to) gaps.push(from === to ? from : `${from}–${to}`)
    }
    return gaps.length
      ? `<small>${say('Years without data in this series', 'Tahun tanpa data dalam seri ini')}: ${gaps.join(', ')}.</small>`
      : ''
  }
  function timeMissing(p: TimePlace | null, dates: readonly string[]) {
    const gaps = coreApi.m.years.filter((y) => y > dates[0] && y < dates[1] && !has(p, y))
    return gaps.length
      ? `<small>${say('Missing between readings', 'Tahun tanpa data di antara kedua angka')}: ${gaps.join(', ')}.</small>`
      : ''
  }
  function timeFrame() {
    const points = coreApi.b ? [coreApi.a, coreApi.b] : [coreApi.a]
    const lines = points.map((p) => {
      const v = shown(p)
      const share = coreApi.mode === 'share' && !!p
      const unit = coreApi.m.unit === '%' ? '%' : (share ? '% · ' : ' ') + timeUnit(p)
      const value =
        /^(thousand|million) /.test(coreApi.m.unit) || share ? localNumber(v ?? 0, 2) : short(v)
      const estimate =
        timeEstimate(p, coreApi.period) || (share && timeEstimate(null, coreApi.period))
      const reading =
        has(p) && isReading(v)
          ? value + unit + (estimate ? say(' · estimate', ' · estimasi') : '')
          : say('No observation', 'Tidak ada data')
      return `<span>${p ? pretty(p) : say('World', 'Dunia')} · ${esc(reading)}</span>`
    })
    $('#timeFrame').innerHTML =
      `<strong>${coreApi.period}</strong><div><b>${esc(say(coreApi.m.title, idLabel(coreApi.m.title)))}</b>${join(lines)}</div>`
  }

  function timeContext() {
    if (
      coreApi.m.id === 'nickel' &&
      coreApi.a?.id === 'IDN' &&
      ['2024', '2025'].includes(coreApi.period) &&
      has(coreApi.a)
    ) {
      const output = num(coreApi.a),
        world = num(null)
      if (!isReading(output) || world === undefined || !(world > 0)) return ''
      const share = localNumber((100 * output) / world, 1) + '%'
      return `<p>${say('Indonesia ranked second in nickel mining in 2017, with 16% of world output. In 2018 it led with 25%.', 'Pada 2017, Indonesia menempati urutan kedua dalam produksi tambang nikel dunia dengan pangsa 16%. Pada 2018, Indonesia memimpin dengan pangsa 25%.')} ${link('https://pubs.usgs.gov/myb/vol3/2017-18/myb3-2017-18-indonesia.pdf', 'USGS · 2017–18')}</p><p>${coreApi.period}${timeEstimate(coreApi.a, coreApi.period) ? say(' estimate', ' (estimasi)') : ''} · ${say(`Indonesia’s share was about ${share}, calculated from the rounded world total.`, `Pangsa Indonesia sekitar ${share}, dihitung dari total dunia yang dibulatkan.`)}</p>`
    }
    if (coreApi.m.id === 'gdp') {
      const before = num(coreApi.a, '2016'),
        after = num(coreApi.a)
      const crossed =
        coreApi.a?.id === 'IDN' &&
        coreApi.period === '2017' &&
        has(coreApi.a, '2016') &&
        has(coreApi.a) &&
        isReading(before) &&
        before < 1e12 &&
        isReading(after) &&
        after > 1e12
      return `<p>${crossed ? say('Indonesia’s GDP rose above USD 1 trillion between 2016 and 2017. ', 'PDB Indonesia melampaui 1 triliun USD antara 2016 dan 2017. ') : ''}${say('GDP in current US dollars reflects prices and exchange rates as well as output. This is not a measure of real growth.', 'PDB dalam dolar AS berlaku mencerminkan harga, kurs, dan produksi. Ini bukan ukuran pertumbuhan riil.')}</p>`
    }
    if (coreApi.m.id === 'population') {
      if (['SSD', 'SDN'].includes(coreApi.a?.id ?? ''))
        return `<p>${say('Map history · South Sudan separated from Sudan on 9 July 2011. Both appear separately throughout this series. The globe does not reconstruct past borders.', 'Riwayat peta · Sudan Selatan berpisah dari Sudan pada 9 Juli 2011. Keduanya ditampilkan terpisah di sepanjang seri ini. Globe tidak menggambarkan batas wilayah masa lalu.')} ${link('https://press.un.org/en/2011/sc10318.doc.htm', say('UN · 2011', 'PBB · 2011'))}</p>`
      const before = num(null, '2022'),
        world = num(null)
      if (
        !coreApi.a &&
        coreApi.period === '2023' &&
        before !== undefined &&
        before < 8e9 &&
        world !== undefined &&
        world >= 8e9
      )
        return `<p>${say('The world midyear estimate passed 8 billion between the 2022 and 2023 observations. These annual estimates cannot give an exact date.', 'Estimasi penduduk dunia pada pertengahan tahun melewati 8 miliar antara pengamatan 2022 dan 2023. Angka tahunan ini tidak menentukan tanggal pastinya.')}</p>`
    }
    return ''
  }
  function timeChapters() {
    const chapters: [id: string, topic: string, country: string | null, label: string][] = [
      ['Nickel', 'nickel', 'IDN', say('Nickel · Indonesia', 'Nikel · Indonesia')],
      ['Economy', 'gdp', 'IDN', say('GDP · Indonesia', 'PDB · Indonesia')],
      ['People', 'population', 'SSD', say('Population · South Sudan', 'Penduduk · Sudan Selatan')],
      ['World', 'population', null, say('World population', 'Penduduk dunia')],
    ]
    return `<div class="btns">${join(
      chapters.map(([id, k, code, label]) => {
        const year = catalog[k]?.years[0]
        if (!year || (coreApi.m.id === k && (coreApi.a?.id || null) === code && !coreApi.b))
          return ''
        return `<button class="plain" id="time${id}" data-view="#topic=${k}&amp;year=${year}&amp;time=${year}${code ? '&amp;country=' + code : ''}">${label} →</button>`
      }),
    )}</div>`
  }
  // Pool readings across dates so a colour cannot change just because its cut moved.
  function timeScale() {
    return coreApi.m.years.flatMap((y) => places.filter((p) => has(p, y)).map((p) => shown(p, y)))
  }

  return {
    get playing() {
      return timeTimer !== null
    },
    get timeBase() {
      return timeBase
    },
    set timeBase(next: string) {
      timeBase = next
    },
    timeEligible,
    timeEntry,
    pauseTime,
    renderTime,
    timeEstimate,
    timeScale,
  }
}
