import { say } from './locale.ts'
import type { Place } from './reader-types.ts'

type Measure = 'gdp' | 'population' | 'fertility' | 'life' | 'oil'
type Measures = Record<Measure, [label: string, unit: string]>
type Rows = Readonly<Record<string, readonly (number | null)[] | undefined>>
export type EraData = Readonly<
  Record<Measure, { code: string; years: readonly number[]; rows: Rows }>
>
interface EraDeps {
  coreApi: {
    $(selector: '#eraMeasure' | '#eraFollow' | '#eraJump'): HTMLSelectElement
    $(selector: '#eraScrub'): HTMLInputElement
    $(selector: '#eraPrev' | '#eraNext' | '#eraPlay'): HTMLButtonElement
    $(selector: string): HTMLElement
    esc(text: string): string
    readonly places: readonly Place[]
    readonly byID: ReadonlyMap<string, Place>
    readonly a: Place | null
    readonly m: { id: string }
    name(place: Place): string
  }
  readerApi: {
    readonly modal: Pick<HTMLDialogElement, 'open' | 'addEventListener'>
    readonly dialogMode: string
    alph(a: Place, b: Place): number
    pretty(place: Place): string
  }
  exploreApi: {
    nf(value: number, precision?: number): string
    short(value: number): string
    join(rows: string[]): string
    link(url: string, label: string): string
  }
  discoverApi: { readonly landing: boolean }
}
interface EraLate {
  readonly atlasApi: { dialog(kind: string, title: string, body: string): void }
  readonly navigationApi: { readonly section?: string }
}

function observed(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

// Rank raw observations before formatting. Equal readings share the first slot.
export function rankSnapshot<P extends Pick<Place, 'id'>>(
  places: readonly P[],
  rows: Rows,
  index: number,
  alph: (a: P, b: P) => number,
) {
  const ordered = places
    .flatMap((place) => {
      const value = rows[place.id]?.[index]
      return observed(value) ? [{ place, value }] : []
    })
    .sort((a, b) => b.value - a.value || alph(a.place, b.place))
  let rank = 0
  return ordered.map(({ place, value }, i) => {
    if (i === 0 || ordered[i - 1].value !== value) rank = i + 1
    return { place, value, rank }
  })
}

export function createEras(
  { eraData: snapshot, sample }: { eraData: EraData | undefined; sample: boolean },
  { coreApi, readerApi, exploreApi, discoverApi }: EraDeps,
  late: EraLate,
) {
  const { $, esc, places, byID, name } = coreApi
  const { modal, alph, pretty } = readerApi
  const { nf, short, join, link } = exploreApi
  // These snapshots never become catalog periods. No map state changes inside this dialog.
  function eraEntry() {
    return sample
      ? `<button class="sug" id="eras">${say('Rankings through the decades', 'Peringkat lintas dekade')} · 1960–2025 <b>→</b></button>`
      : ''
  }
  // Editor-selected global context, not explanations of the observations.
  function eraEvents() {
    return [
      [
        '1960-09-24',
        'World Bank',
        'https://ida.worldbank.org/en/about/history',
        say(
          'The International Development Association launched with 15 signatories.',
          'International Development Association berdiri dengan 15 negara penanda tangan.',
        ),
      ],
      [
        '1970-03-05',
        'UN',
        'https://legal.un.org/avl/ha/tnpt/tnpt.html',
        say(
          'The nuclear non-proliferation treaty entered into force.',
          'Traktat Nonproliferasi Nuklir mulai berlaku.',
        ),
      ],
      [
        '1973',
        'Office of the Historian · US',
        'https://history.state.gov/milestones/1969-1976/oil-embargo',
        say(
          'Arab members of OPEC imposed an oil embargo on the US.',
          'Negara-negara Arab anggota OPEC memberlakukan embargo minyak terhadap AS.',
        ),
      ],
      [
        '1980-05-08',
        'WHO',
        'https://www.who.int/news/item/08-05-2020-commemorating-smallpox-eradication-a-legacy-of-hope-for-covid-19-and-other-diseases',
        say(
          'The World Health Assembly declared smallpox eradicated.',
          'Majelis Kesehatan Dunia menyatakan penyakit cacar telah diberantas.',
        ),
      ],
      [
        '1990-10-03',
        'Bundesregierung',
        'https://www.bundesregierung.de/breg-de/schwerpunkte/deutsche-einheit/die-einheit-ist-wirklichkeit-432814',
        say('Germany reunified.', 'Jerman bersatu kembali.'),
      ],
      [
        '1995-01-01',
        'WTO',
        'https://www.wto.org/english/thewto_e/whatis_e/tif_e/fact1_e.htm',
        say(
          'The World Trade Organization began operating.',
          'Organisasi Perdagangan Dunia mulai beroperasi.',
        ),
      ],
      [
        '2015-12-12',
        'UN',
        'https://legal.un.org/avl/ha/pa/pa.html',
        say(
          'Countries adopted the Paris Agreement on climate change.',
          'Negara-negara mengadopsi Persetujuan Paris tentang perubahan iklim.',
        ),
      ],
      [
        '2020-03-11',
        'WHO',
        'https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020',
        say('WHO described COVID-19 as a pandemic.', 'WHO menyebut COVID-19 sebagai pandemi.'),
      ],
    ].map(([date, source, url, text]) => ({
      year: Number(date.slice(0, 4)),
      date,
      source,
      url,
      text,
    }))
  }
  function eraNotes(eraData: EraData, key: Measure) {
    const demographic = key === 'fertility' || key === 'life'
    const caveat = say(
      'Only places with data are ranked. Bars scale to each year’s leader. Coverage, methods and territories change. Modern names do not imply statehood in that year.',
      'Hanya wilayah dengan data yang diberi peringkat. Skala batang mengikuti nilai tertinggi tiap tahun. Cakupan, metode, dan wilayah berubah. Nama saat ini tidak menunjukkan status kenegaraan pada tahun itu.',
    )
    const changes = say(
      'Worlens selected, mapped and reformatted these estimates. No gaps filled by Worlens.',
      'Worlens memilih, memetakan, dan memformat ulang estimasi ini tanpa mengisi kekosongan data.',
    )
    if (key === 'oil')
      return `<p>${say('Annual average crude production, not reserves. Only rows credited to EIA are included; other producers may be missing.', 'Rata-rata produksi minyak mentah per hari dalam setahun, bukan cadangan. Hanya data yang mencantumkan EIA sebagai sumber yang disertakan. Sebagian produsen mungkin tidak tercakup.')}</p><p>${caveat}</p>
    <p>U.S. Energy Information Administration · International Energy Statistics · 2026-12 · ${link('https://www.eia.gov/international/data/', eraData.oil.code)} · ${link('https://www.eia.gov/about/copyrights_reuse.php', say('Reuse', 'Penggunaan ulang'))}. ${changes}</p>`
    const providers =
      key === 'gdp'
        ? say(
            'national statistical offices and central banks, OECD National Accounts, World Bank staff estimates',
            'badan statistik nasional dan bank sentral, Neraca Nasional OECD, estimasi staf Bank Dunia',
          )
        : say(
            'UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics',
            'Divisi Kependudukan PBB, World Population Prospects; badan statistik nasional; Statistik Demografi Eurostat',
          ) +
          (key === 'population'
            ? '; UN Statistics Division, Population and Vital Statistics Report'
            : '')
    const note = demographic
      ? say(
          'Demographic transition: read births per woman alongside life expectancy at birth. Both assume the year’s age-specific rates persist, not what will happen to an individual. UN annual estimates may be interpolated from five-year periods.',
          'Transisi demografi: baca angka kelahiran per perempuan bersama harapan hidup saat lahir. Keduanya mengasumsikan tingkat menurut usia pada tahun itu tetap, bukan prediksi untuk seseorang. Estimasi tahunan PBB dapat berupa interpolasi dari periode lima tahun.',
        )
      : key === 'gdp'
        ? say(
            'Prices and exchange rates can change the dollar ranking. GDP here is not adjusted for inflation.',
            'Harga dan kurs dapat mengubah peringkat dalam dolar. PDB ini tidak disesuaikan dengan inflasi.',
          )
        : say(
            'Estimated residents at midyear, regardless of citizenship.',
            'Estimasi penduduk pada pertengahan tahun, terlepas dari kewarganegaraan.',
          )
    const tracks: Measure[] = demographic ? ['fertility', 'life'] : [key]
    const series = tracks.map((k) => {
      const code = eraData[k].code
      return link(
        `https://api.worldbank.org/v2/sources/2/series/${code}/metadata?format=json`,
        code,
      )
    })
    return `<p>${note}</p><p>${caveat}</p><p>The World Bank: World Development Indicators: ${providers}. 2026-12-16 · ${series.join(' · ')}. ${changes} ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')} · ${link('https://www.worldbank.org/ext/en/legal/terms-conditions/datasets', say('World Bank dataset terms', 'Ketentuan data Bank Dunia'))}</p>`
  }
  function eraTrend(
    eraData: EraData,
    key: Measure,
    selected: Place,
    years: readonly number[],
    index: number,
    measures: Measures,
  ) {
    const demographic = key === 'fertility' || key === 'life'
    const tracks: Measure[] = demographic ? ['fertility', 'life'] : [key]
    const row = (k: Measure, i: number) => eraData[k].rows[selected.id]?.[i]
    const missing = say('No observation', 'Tidak ada data')
    const peak = Math.max(0, ...(eraData[key].rows[selected.id] || []).filter(observed))
    function bar(i: number) {
      const v = row(key, i)
      if (key !== 'oil' || !observed(v)) return ''
      return `<i aria-hidden="true" style="width:${peak ? (v / peak) * 100 : 0}%"></i>`
    }
    function reading(k: Measure, i: number) {
      const value = row(k, i)
      return observed(value) ? esc(nf(value, 3)) : missing
    }
    return `<summary>${demographic ? say('Demographic transition', 'Transisi demografi') : say('All snapshots', 'Semua periode')} · ${pretty(selected)}</summary>
    ${key === 'oil' ? `<small>${say('Bars use this place’s highest displayed output as the scale.', 'Skala batang mengikuti produksi tertinggi wilayah ini dalam data yang ditampilkan.')}</small>` : ''}
    <div class="era-line"><b>${say('Year', 'Tahun')}</b>${join(tracks.map((k) => `<b>${measures[k][1]}</b>`))}</div>
    ${join(years.map((year, i) => `<button class="era-line" data-snapshot="${year}" aria-pressed="${i === index}"><b>${year}</b>${join(tracks.map((k) => `<span>${reading(k, i)}</span>`))}${bar(i)}</button>`))}`
  }
  function showEras() {
    if (!sample || !snapshot) return
    const eraData = snapshot
    const measures: Measures = {
      gdp: [
        say('GDP', 'PDB'),
        say('current US$ · not real growth', 'US$ harga berlaku · bukan pertumbuhan riil'),
      ],
      population: [
        say('Population', 'Penduduk'),
        say('people · midyear estimate', 'orang · estimasi pertengahan tahun'),
      ],
      fertility: [
        say('Total fertility', 'Fertilitas total'),
        say('births per woman', 'kelahiran per perempuan'),
      ],
      life: [say('Life expectancy', 'Harapan hidup'), say('years at birth', 'tahun saat lahir')],
      oil: [
        say('Crude oil', 'Minyak mentah'),
        say(
          'Estimated production · thousand barrels/day incl. lease condensate',
          'Estimasi produksi · ribu barel/hari termasuk kondensat lapangan',
        ),
      ],
    }
    const options = Object.entries(measures).map(
      ([id, [label]]) => `<option value="${id}">${label}</option>`,
    )
    const countries = [...places]
      .sort(alph)
      .map((p) => `<option value="${p.id}">${pretty(p)} · ${p.id}</option>`)
    late.atlasApi.dialog(
      'eras',
      say('Through the decades', 'Lintas dekade'),
      `<section id="eraPanel">
    <div class="split"><select id="eraMeasure" aria-label="${say('Measure', 'Indikator')}">${join(options)}</select><strong id="eraYear" role="status"></strong></div>
    <div class="split"><span id="eraFirst"></span><input type="range" min="0" step="1" id="eraScrub" aria-label="${say('Year', 'Tahun')}"><span id="eraLast"></span></div>
    <div class="era-controls">
    <button class="pill" id="eraPrev" aria-label="${say('Previous snapshot', 'Periode sebelumnya')}">‹</button>
    <button class="solid" id="eraPlay">${say('Play', 'Putar')}</button>
    <button class="pill" id="eraNext" aria-label="${say('Next snapshot', 'Periode berikutnya')}">›</button>
    </div>
    <p id="eraUnit"></p><small id="eraScope"></small>
    <small id="eraInfo"></small>
    <div class="era-grid"><div id="eraRanks"></div><div>
    <div id="eraCountry"><label>${say('Follow a place', 'Ikuti wilayah')}<span class="selectField era-picker"><span aria-hidden="true" id="eraPlaceLabel"></span><select id="eraFollow">${join(countries)}</select></span></label>
    <p id="eraFocus" tabindex="-1"></p><details id="eraTrend"></details></div>
    <div id="eraContext"><div class="split"><b>${say('In that year', 'Pada tahun itu')}</b><select id="eraJump" aria-label="${say('Jump to event', 'Pilih peristiwa')}"></select></div>
    <p id="eraEvent"></p><small>${say('Global context, not an explanation for the rankings.', 'Konteks dunia, bukan penjelasan peringkat.')}</small></div></div></div>
    <details id="eraSource"><summary>${say('Sources & limits', 'Sumber & batasan')}</summary><div></div></details>
  </section>`,
    )
    const measure = $('#eraMeasure'),
      scrub = $('#eraScrub'),
      follow = $('#eraFollow'),
      ranks = $('#eraRanks')
    const trend = $('#eraTrend'),
      jump = $('#eraJump'),
      events = eraEvents()
    follow.value = coreApi.a?.id || 'IDN'
    if (
      !late.navigationApi.section &&
      !discoverApi.landing &&
      Object.hasOwn(measures, coreApi.m.id)
    )
      measure.value = coreApi.m.id
    const play = $('#eraPlay'),
      prev = $('#eraPrev'),
      next = $('#eraNext')
    function selectedMeasure(): Measure {
      const key = measure.value
      if (
        key === 'gdp' ||
        key === 'population' ||
        key === 'fertility' ||
        key === 'life' ||
        key === 'oil'
      )
        return key
      throw Error('Unknown historical measure')
    }
    let timer: number | null = null
    function stop() {
      if (timer === null) return
      window.clearInterval(timer)
      timer = null
      play.textContent = say('Play', 'Putar')
    }
    const lifetime = new AbortController()
    const optionsWhileOpen = { signal: lifetime.signal }
    document.addEventListener('visibilitychange', stop, optionsWhileOpen)
    window.addEventListener('pagehide', stop, optionsWhileOpen)
    modal.addEventListener(
      'close',
      () => {
        stop()
        lifetime.abort()
      },
      optionsWhileOpen,
    )
    for (const event of ['pointerdown', 'keydown', 'focusin'])
      modal.addEventListener(
        event,
        (e) => {
          if (e.target !== play) stop()
        },
        optionsWhileOpen,
      )
    play.onclick = () => {
      if (timer !== null) return stop()
      if (next.disabled) frame(0)
      play.textContent = say('Pause', 'Jeda')
      timer = window.setInterval(() => {
        if (!modal.open || readerApi.dialogMode !== 'eras' || document.hidden) return stop()
        frame(scrub.valueAsNumber + 1, true)
      }, 1800)
    }
    prev.onclick = () => frame(scrub.valueAsNumber - 1)
    next.onclick = () => frame(scrub.valueAsNumber + 1)
    function frame(index: number, automatic = false) {
      const key = selectedMeasure(),
        { years, rows } = eraData[key],
        year = years[index]
      prev.disabled = index === 0
      next.disabled = index === years.length - 1
      if (!automatic || next.disabled) stop()
      const ordered = rankSnapshot(places, rows, index, alph)
      const selected = byID.get(follow.value)
      if (!selected) return
      const reading = ordered.find((row) => row.place === selected)
      $('#eraPlaceLabel').textContent = `${name(selected)} · ${selected.id}`
      scrub.max = String(years.length - 1)
      scrub.value = String(index)
      scrub.setAttribute('aria-valuetext', String(year))
      $('#eraYear').textContent = String(year)
      $('#eraFirst').textContent = String(years[0])
      $('#eraLast').textContent = String(years.at(-1))
      $('#eraUnit').textContent = measures[key][1]
      $('#eraScope').textContent =
        `${say('Modern boundaries', 'Batas wilayah masa kini')} · ${ordered.length}/${places.length} ${say('places ranked', 'wilayah berperingkat')} · ${key === 'oil' ? 'EIA' : 'WDI'}`
      if (ranks.dataset.track !== key) {
        $('#eraSource div').innerHTML = eraNotes(eraData, key)
        $('#eraInfo').textContent =
          say(
            'Top 8 · Coverage changes. Missing is not zero.',
            '8 teratas · Cakupan berubah. Data kosong bukan nol.',
          ) +
          (key === 'fertility' || key === 'life'
            ? say(
                ' UN estimates can include interpolation.',
                ' Estimasi PBB dapat mencakup interpolasi.',
              )
            : '')
        jump.innerHTML =
          `<option value="">${say('Events', 'Peristiwa')}</option>` +
          join(
            events.filter((e) => years.includes(e.year)).map((e) => `<option>${e.year}</option>`),
          )
      }
      const event = events.find((e) => e.year === year)
      jump.value = event ? String(year) : ''
      $('#eraEvent').innerHTML = event
        ? `<time datetime="${event.date}">${event.date}</time> · ${event.text} ${link(event.url, event.source)}`
        : say(
            'No event selected for this year.',
            'Tidak ada peristiwa yang dipilih untuk tahun ini.',
          )
      trend.innerHTML = eraTrend(eraData, key, selected, years, index, measures)
      const animate =
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        ranks.dataset.track === key &&
        ranks.dataset.year !== String(year)
      const old = new Map(
        Array.from(ranks.querySelectorAll('button'), (el) => [el.dataset.code, el.offsetTop]),
      )
      ranks.dataset.track = key
      ranks.dataset.year = String(year)
      ranks.innerHTML = join(
        ordered
          .slice(0, 8)
          .map(
            ({ place: p, value, rank }) =>
              `<button data-code="${p.id}" aria-pressed="${selected === p}"><small>${rank}</small><span>${pretty(p)}</span><b>${esc(short(value))}</b><i style="width:${(100 * value) / ordered[0].value}%"></i></button>`,
          ),
      )
      // Only animate movement between slots. No interpolated figures or intermediate years.
      if (animate)
        for (const row of ranks.querySelectorAll('button')) {
          const from = old.get(row.dataset.code)
          const start =
            from === undefined
              ? { opacity: 0 }
              : { transform: `translateY(${from - row.offsetTop}px)` }
          row.animate([start, { opacity: 1, transform: 'none' }], {
            duration: 480,
            easing: 'ease-out',
          })
        }
      $('#eraFocus').innerHTML =
        `<b>${pretty(selected)} · ${year}</b><br>${reading ? `#${reading.rank} · ${esc(nf(reading.value, 3))}` : say('No observation', 'Tidak ada data')}`
    }
    jump.onchange = () => {
      const i = eraData[selectedMeasure()].years.indexOf(Number(jump.value))
      frame(i < 0 ? scrub.valueAsNumber : i)
    }
    trend.onclick = (e) => {
      if (!(e.target instanceof window.Element)) return
      const snapshot = e.target.closest('button')?.dataset.snapshot
      if (!snapshot) return
      frame(eraData[selectedMeasure()].years.indexOf(Number(snapshot)))
      $('#eraFocus').focus()
    }
    measure.onchange = () => frame(0)
    scrub.oninput = follow.onchange = () => frame(scrub.valueAsNumber)
    ranks.onclick = (e) => {
      if (!(e.target instanceof window.Element)) return
      const row = e.target.closest('button')
      if (!row?.dataset.code) return
      follow.value = row.dataset.code
      frame(scrub.valueAsNumber)
      $('#eraFocus').focus()
    }
    frame(0)
  }

  return { eraEntry, showEras }
}
