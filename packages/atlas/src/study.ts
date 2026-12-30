import { say, localNumber, isIndonesian } from './locale.ts'
import type { AtlasPlace } from './atlas-types.ts'
import type { ExploreTopic } from './explore-types.ts'

export type ActivityPlace = AtlasPlace
export interface ActivityData {
  readonly sample: boolean
  readonly profiles: Readonly<Record<string, { readonly cities: readonly string[] }>>
  readonly d3: Pick<typeof import('d3-geo'), 'geoCentroid' | 'geoOrthographic' | 'geoPath'>
}
export interface ActivityCore {
  readonly places: readonly ActivityPlace[]
  readonly byID: ReadonlyMap<string, ActivityPlace>
  $(selector: string): Element | null
  esc(text: string): string
}
export interface ActivityReader {
  modal: Pick<HTMLDialogElement, 'close'>
  content: Pick<HTMLElement, 'querySelectorAll'>
  pretty(place: ActivityPlace): string
}

type Track = 'population' | 'gdp' | 'oil'
type Badge = 'finished' | 'mapped' | 'guessed'
type Region = [id: string, lon: number, lat: number, choices: string[]]
type Mystery = [id: string, choices: string[]]
type StudyTopic = ExploreTopic & {
  readonly url: string
  readonly credit: string
  readonly terms: string
}
export type StudyCatalog = Readonly<Partial<Record<Track, StudyTopic>>>
interface StudyRow {
  k: Track
  t: StudyTopic
  year: string
  pair: [ActivityPlace, ActivityPlace]
  values: [number, number]
  winner: ActivityPlace
}
interface StudyState {
  interest: Track | null
  play: { day: number | null; streak: number; xp: number; stamps: string[] }
  mapped: boolean
  guessed: boolean
  finished: boolean
  steps: Record<Track, number>
}
interface StudyDeps {
  coreApi: ActivityCore & { amount(value: number): string }
  globeApi: { lon: number; lat: number; zoom: number; invalidate(): void }
  readerApi: ActivityReader & { modal: Pick<HTMLDialogElement, 'open' | 'getBoundingClientRect'> }
  exploreApi: {
    num(place: ActivityPlace, year: string, topic: StudyTopic): number | undefined
    has(place: ActivityPlace, year: string, topic: StudyTopic): boolean
    nf(value: number, precision: number): string
    join(rows: string[]): string
    link(url: string, name: string): string
    eyebrow(text: string): string
  }
  discoverApi: { answers: number; rightAnswers: number; readonly landing: boolean }
}
interface StudyLate {
  readonly atlasApi: { dialog(kind: 'study', title: string, body: string): void }
  readonly navigationApi?: { readonly section?: string; refreshLibrary?(): void }
  readonly playApi?: {
    stampMark?(place: ActivityPlace): string
    stampPlace?(place: ActivityPlace): void
    showPlay?(): void
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function integer(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}
function strings(value: unknown, limit: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= limit &&
    value.every((item: unknown) => typeof item === 'string')
  )
}

export function createStudy(
  { d3, profiles, catalog, sample }: ActivityData & { catalog: StudyCatalog },
  { coreApi, globeApi, readerApi, exploreApi, discoverApi }: StudyDeps,
  late: StudyLate,
) {
  const { $, esc, places, byID, amount } = coreApi
  const { invalidate } = globeApi
  const { modal, content, pretty } = readerApi
  const { num, has, nf, join, link, eyebrow } = exploreApi
  function element(selector: string) {
    const el = $(selector)
    if (!(el instanceof window.HTMLElement)) throw Error(`Missing study element: ${selector}`)
    return el
  }
  function setting(selector: '#saveStudy' | '#resetStudy') {
    const el = $(selector)
    if (!(el instanceof window.HTMLButtonElement)) throw Error(`Missing control: ${selector}`)
    return el
  }
  function place(id: string) {
    const p = byID.get(id)
    if (!p) throw Error(`Missing study place: ${id}`)
    return p
  }
  // Only the community atlas offers study paths. All values come from the reader's own series.
  const studyTracks: Record<Track, [string, string][]> = {
    population: [
      ['IND', 'CHN'],
      ['NGA', 'BRA'],
      ['CAN', 'MEX'],
    ],
    gdp: [
      ['JPN', 'IDN'],
      ['MEX', 'USA'],
      ['AUS', 'ARG'],
    ],
    oil: [
      ['IDN', 'BRA'],
      ['SAU', 'CAN'],
      ['DZA', 'NGA'],
    ],
  }
  function isTrack(value: unknown): value is Track {
    return typeof value === 'string' && Object.hasOwn(studyTracks, value)
  }
  const tracks = Object.keys(studyTracks).filter(isTrack)
  function blankStudy(): StudyState {
    return {
      interest: null,
      play: { day: null, streak: 0, xp: 0, stamps: [] },
      mapped: false,
      guessed: false,
      finished: false,
      steps: { population: 0, gdp: 0, oil: 0 },
    }
  }
  let studyState = blankStudy()
  // The comparison stays in memory. Reload only when a fresh tab could
  // recover this progress, including while a write is queued or withdrawn.
  let recoverable = JSON.stringify(studyState)
  function studyEntry() {
    return `<button id="study" class="sug" aria-haspopup="dialog"><span>${say('Learning paths', 'Jalur belajar')}<small id="pathHint">${studyHint()}</small></span><b>→</b></button>`
  }
  function studyHint() {
    const path = studyResume()
    if (!path)
      return say(
        'Compare two countries in each of 3 questions.',
        'Bandingkan dua negara dalam 3 soal.',
      )
    const action = path.step === path.total ? say('Replay', 'Ulangi') : say('Next', 'Berikutnya')
    return `${action}: ${path.label} · ${path.next} / ${path.total}`
  }
  function studyLabel(k: Track) {
    return {
      population: say('Population', 'Penduduk'),
      oil: say('Oil production', 'Produksi minyak'),
      gdp: say('GDP', 'PDB'),
    }[k]
  }
  function studyPair(k: Track, index: number): StudyRow | null {
    const t = catalog[k],
      year = t?.years.at(-1)
    if (!t || year === undefined) return null
    const [left, right] = studyTracks[k][index]
    const a = byID.get(left),
      b = byID.get(right)
    if (!a || !b || !has(a, year, t) || !has(b, year, t)) return null
    const x = num(a, year, t),
      y = num(b, year, t)
    if (x === undefined || y === undefined || x === y) return null
    return { k, t, year, pair: [a, b], values: [x, y], winner: y > x ? b : a }
  }
  function studyUnit(k: Track) {
    return {
      population: say('people', 'orang'),
      oil: say('barrels/day', 'barel/hari'),
      gdp: say('current USD', 'USD harga berlaku'),
    }[k]
  }
  function studyTakeaway({ k, pair, winner, values }: StudyRow, index: number) {
    if (index === 0) return studyLesson(k)[isIndonesian() ? 1 : 0]
    const higher = Math.max(...values),
      lower = Math.min(...values)
    if (index === 1)
      return `${say('Gap', 'Selisih')} ≈ ${nf((higher - lower) * (k === 'oil' ? 1000 : 1), 0)} ${studyUnit(k)}`
    const ratio = localNumber(higher / lower, 2),
      other = pair[0] === winner ? pair[1] : pair[0]
    return `${pretty(winner)} ≈ ${ratio} ${say('times', 'kali')} ${pretty(other)} · ${studyLabel(k)}`
  }
  function studyComparison({ k, t, year, pair, values }: StudyRow) {
    const unit = studyUnit(k)
    return `<strong>${studyLabel(k)} · ${esc(year)}</strong>${join(pair.map((p, i) => `<p>${pretty(p)} · ${esc(k === 'oil' ? amount(values[i]) : nf(values[i], 0))} ${unit}</p><div class="bar"><i style="width:${(100 * values[i]) / Math.max(...values)}%"></i></div>`))}<small>${link(t.url, t.source)}</small><button class="plain" data-view="#topic=${k}&amp;year=${esc(year)}&amp;country=${pair[0].id}&amp;vs=${pair[1].id}">${say('Compare in atlas', 'Bandingkan di atlas')} →</button>`
  }
  // Read-only handoff for home recommendations. No inferred interests or live state references.
  function studyResume() {
    if (!sample) return null
    if (!studyRead) readStudy()
    const interest = studyState.interest
    if (!interest) return null
    const step = studyState.steps[interest],
      total = studyTracks[interest].length
    const next = (step % total) + 1
    return {
      interest,
      label: studyLabel(interest),
      step,
      total,
      next,
      pair: [...studyTracks[interest][next - 1]],
    }
  }
  function showStudy() {
    if (!sample) return
    const path = studyResume(),
      k = path?.interest
    late.atlasApi.dialog(
      'study',
      say('Learning paths', 'Jalur belajar'),
      `<section class="study"><h3>${say('What interests you?', 'Apa minatmu?')}</h3>
 <div class="btns">${join(tracks.map((id) => `<button class="pill" data-interest="${id}" aria-pressed="${k === id}">${studyLabel(id)}</button>`))}</div>
 <div id="studyPath"></div>${late.navigationApi?.section === 'library' ? '' : '<div id="studyProgress"></div>'}</section>`,
    )
    for (const el of content.querySelectorAll<HTMLButtonElement>('[data-interest]'))
      el.onclick = () => {
        if (!isTrack(el.dataset.interest)) return
        studyState.interest = el.dataset.interest
        saveProgress()
        showStudy()
        const active = $('[data-interest][aria-pressed=true]')
        if (active instanceof window.HTMLElement) active.focus()
      }
    $('#studyRound')?.remove()
    renderProgress()
    if (k) studyQuestion(k, path.next - 1)
  }
  function studyQuestion(k: Track, index: number) {
    const box = element('#studyPath'),
      row = studyPair(k, index)
    if (!row) {
      box.textContent = say('No comparable data', 'Tidak ada data pembanding')
      return
    }
    const { pair, year, winner } = row
    const prompt = {
      oil: say(
        'Which country produced more oil?',
        'Negara mana yang memproduksi lebih banyak minyak?',
      ),
      gdp: say('Which country had a larger GDP?', 'Negara mana yang PDB-nya lebih besar?'),
      population: say(
        'Which country had more people?',
        'Negara mana yang penduduknya lebih banyak?',
      ),
    }[k]
    box.innerHTML = `${eyebrow(`${studyLabel(k)} · ${year} · ${index + 1} / 3`)}<h3>${prompt}</h3><div class="btns">${join(pair.map((p) => `<button class="pill" data-try="${p.id}">${pretty(p)}</button>`))}</div><div id="studyResult" tabindex="-1" role="status"></div>`
    const buttons = box.querySelectorAll<HTMLButtonElement>('[data-try]')
    for (const el of buttons)
      el.onclick = () => {
        buttons.forEach((b) => (b.disabled = true))
        const correct = el.dataset.try === winner.id
        discoverApi.answers++
        if (correct) discoverApi.rightAnswers++
        studyState.steps[k] = index + 1
        const award = index === 2 ? newAchievement('finished') : ''
        if (index === 2) studyState.finished = true
        saveProgress()
        renderProgress()
        element('#studyResult').innerHTML =
          `<p><b>${correct ? say('Correct!', 'Benar!') : say('Higher reading:', 'Angka lebih tinggi:')} ${pretty(winner)}</b></p>${award}<div class="summary">${studyComparison(row)}<p>${studyTakeaway(row, index)}</p></div><button class="solid" id="studyNext">${index === 2 ? say('Play again', 'Main lagi') : say('Next question', 'Pertanyaan berikutnya')}</button>`
        element('#studyNext').onclick = () => {
          studyQuestion(k, (index + 1) % 3)
          box.querySelector<HTMLButtonElement>('[data-try]')?.focus()
        }
        const result = element('#studyResult')
        result.focus({ preventScroll: true })
        if (result.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom)
          result.scrollIntoView({ block: 'start' })
      }
  }
  const studyKey = 'worlens.study.1'
  let studyRead = false,
    studyRevision = 0,
    saveAttempt = 0,
    lastSavedAttempt = 0,
    studyGeneration: string | null = null,
    studyCopy: string | null = null,
    studyConflict = false,
    studyPending = false,
    studyWarning = false
  function readStudy() {
    studyRead = true
    try {
      if (!navigator.locks?.request) {
        studyWarning = true
        return
      }
      const raw = window.localStorage.getItem(studyKey)
      if (!raw) return
      const s: unknown = JSON.parse(raw),
        fresh = blankStudy()
      if (
        !record(s) ||
        s.enabled !== true ||
        !(s.interest === null || isTrack(s.interest)) ||
        !record(s.steps)
      )
        return
      fresh.interest = s.interest
      fresh.mapped = s.mapped === true
      fresh.guessed = s.guessed === true
      for (const id of tracks) {
        const n = s.steps[id]
        if (!integer(n) || n < 0 || n > 3) return
        fresh.steps[id] = n
      }
      // Older saves recorded completion only in the step count.
      fresh.finished = s.finished === true || Object.values(fresh.steps).includes(3)
      if (s.play !== undefined) {
        if (!record(s.play)) return
        const { day, streak, xp, stamps } = s.play
        if (day !== null && !integer(day)) return
        if (
          !integer(streak) ||
          streak < 0 ||
          streak > 1000000 ||
          !integer(xp) ||
          xp < 10 * streak ||
          xp > 25000000 ||
          xp % 5 ||
          (day === null ? streak !== 0 || xp !== 0 : day < 0 || day > 999999 || !streak) ||
          !strings(stamps, places.length) ||
          new Set(stamps).size !== stamps.length ||
          !stamps.every((id) => byID.has(id))
        )
          return
        fresh.play = { day, streak, xp, stamps }
        // Older copies are readable, but never authorize saving the expanded record.
        if (
          typeof s.generation === 'string' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(s.generation)
        )
          studyGeneration = s.generation
      }
      studyCopy = raw
      studyState = fresh
      recoverable = JSON.stringify(fresh)
    } catch {
      studyWarning = true
    }
  }
  // Another tab's copy affects the reload message, never this tab's consent.
  function stopSaving(current: string | null) {
    studyRevision++
    studyGeneration = null
    studyCopy = null
    recoverable = JSON.stringify(blankStudy())
    studyConflict = current !== null
  }
  window.addEventListener('storage', async (e) => {
    if (!studyRead || (e.key !== studyKey && e.key !== null)) return
    const revision = studyRevision
    try {
      if (e.storageArea !== window.localStorage) return
      // The notification may predate a new grant. Compare live bytes and consent together.
      const changed = await navigator.locks.request(studyKey, () => {
        const current = window.localStorage.getItem(studyKey)
        if (studyConflict ? current !== null : current === studyCopy) return false
        stopSaving(current)
        return true
      })
      if (!changed) return
    } catch {
      // Generation can be null both before and after a withdrawal or conflict.
      if (revision !== studyRevision) return
      studyWarning = true
      stopSaving(null)
    }
    if ($('#studyProgress')) renderProgress()
  })
  async function saveProgress(action: 'update' | 'remove' | 'enable' = 'update') {
    const update = action === 'update'
    const grant = studyGeneration
    if (studyPending || (update && !grant)) return
    const attempt = ++saveAttempt
    if (!update) {
      studyPending = true
      setting('#saveStudy').disabled = setting('#resetStudy').disabled = true
    }
    try {
      // Keep the consent check and write exclusive with respect to every tab's removal.
      await navigator.locks.request(studyKey, () => {
        // Withdrawal cancels queued saves immediately. Success or failure then clears the grant.
        if (update && (studyPending || grant !== studyGeneration)) return
        const current = update ? window.localStorage.getItem(studyKey) : null
        if (action === 'remove') {
          window.localStorage.removeItem(studyKey)
          stopSaving(null)
        } else if (update && current !== studyCopy) {
          stopSaving(current)
        } else {
          // Even identical progress after reset must differ from a stale tab's copy.
          const generation = update ? grant : window.crypto.randomUUID()
          const copy = JSON.stringify({ enabled: true, generation, ...studyState })
          window.localStorage.setItem(studyKey, copy)
          lastSavedAttempt = attempt
          studyRevision++
          studyCopy = copy
          recoverable = JSON.stringify(studyState)
          studyGeneration = generation
          studyConflict = false
        }
        studyWarning = false
      })
    } catch {
      // Only a newer successful write can supersede a failure under the same grant.
      if (update && (studyPending || grant !== studyGeneration || attempt < lastSavedAttempt))
        return
      studyWarning = true
      stopSaving(null)
    }
    if (!update) studyPending = false
    if ((!update || !studyGeneration) && $('#studyProgress')) renderProgress()
  }
  function studyBadge(key: Badge) {
    const [name, task, icon] = {
      finished: [
        say('Path finisher', 'Penuntas jalur'),
        say('Answer all 3 questions in one path.', 'Jawab ketiga soal dalam satu jalur.'),
        'M17 33V14Q22 10 26 14T34 14V25Q29 28 25 25T17 25M13 34H22',
      ],
      mapped: [
        'Navigator',
        say('Find a country on the map.', 'Temukan negara di peta.'),
        'M14 34 21 21 34 14 27 27ZM21 21 27 27M24 10v3m14 11h-3M24 38v-3M10 24h3',
      ],
      guessed: [
        say('Detective', 'Detektif'),
        say('Identify a country by its shape.', 'Tebak negara dari bentuknya.'),
        'M29 21a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM27 27l7 7M17 21q0-4 4-4',
      ],
    }[key]
    const mark = `<svg class="badgeMark" aria-hidden="true" viewBox="0 0 48 48" stroke="currentColor" fill="none">
    <circle cx="24" cy="24" r="22" fill="var(--medal)" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="19" stroke-dasharray="1 2"/>
    <path d="${icon}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
    return { name, task, mark, completed: studyState[key] }
  }
  // Check the pre-answer state so a replay never celebrates the same award twice.
  function newAchievement(key: Badge, place?: ActivityPlace) {
    const badge = studyBadge(key)
    const stamp = place && !studyState.play.stamps.includes(place.id)
    if (badge.completed && !stamp) return ''
    return `<div class="achievement">${badge.completed && place ? (late.playApi?.stampMark?.(place) ?? '') : badge.mark}
    <span>${badge.completed ? '' : `<b>${say('Badge earned', 'Lencana diraih')}: ${badge.name}</b>`}
    ${stamp ? `<span>${say('New stamp', 'Stempel baru')}: ${pretty(place)}</span>` : ''}</span></div>`
  }
  function renderProgress() {
    const hint = $('#pathHint')
    if (hint) hint.textContent = studyHint()
    const studySaved = studyGeneration !== null
    const status = studyWarning
      ? say(
          'Storage unavailable. Changes last only in this tab. Older saves may remain.',
          'Penyimpanan tidak tersedia. Perubahan hanya berlaku di tab ini. Data lama mungkin masih tersimpan.',
        )
      : studySaved
        ? say('Saved in this browser profile.', 'Tersimpan di profil peramban ini.')
        : studyConflict
          ? say(
              'Another tab changed the saved copy. Changes here stay in this tab. Reload to use the saved copy.',
              'Tab lain mengubah salinan tersimpan. Perubahan di sini hanya berlaku di tab ini. Muat ulang untuk menggunakan salinan tersimpan.',
            )
          : studyCopy
            ? say(
                'Your older save is unchanged. New progress stays in this tab. Save again to include games, or reset to delete the old copy.',
                'Data lama tetap tersimpan. Kemajuan baru hanya berlaku di tab ini. Simpan lagi untuk menyertakan permainan, atau hapus kemajuan untuk menghapus data lama.',
              )
            : say(
                'This tab only. Reloading clears your progress.',
                'Hanya di tab ini. Memuat ulang akan menghapus kemajuanmu.',
              )
    const badgeKeys: Badge[] = ['finished', 'mapped', 'guessed']
    const badges = badgeKeys.map(studyBadge)
    const earned = badges.filter(({ completed }) => completed).length
    element('#studyProgress').innerHTML = `<div id="studyBadges" role="status">
      <strong>${say('Badges', 'Lencana')} · ${earned} / ${badges.length}</strong>
      ${join(badges.map(({ completed, name, task, mark }) => `<div class="${completed ? 'earned' : ''}">${mark}<b>${completed ? '✓' : '○'} ${name}</b><small>${completed ? say('Earned', 'Diraih') : task}</small></div>`))}
    </div>
    <section class="studySettings" aria-labelledby="progressSettings">
    <h3 id="progressSettings">${say('Progress settings', 'Pengaturan kemajuan')}</h3>
    <strong id="studyStorage" role="status">${status}</strong>
    <small>${say('Anyone using this browser profile can see your saved interests, steps, badges, XP, streak, last challenge date and passport stamps.', 'Siapa pun yang memakai profil peramban ini bisa melihat minat, langkah, lencana, XP, hari beruntun, tanggal tantangan terakhir, dan stempel paspor yang disimpan.')}</small>
    <div class="btns"><button id="saveStudy" class="pill" aria-pressed="${studySaved}">${studySaved ? say('Stop saving & delete saved copy', 'Berhenti dan hapus salinan') : say('Save progress in this browser', 'Simpan kemajuan di peramban ini')}</button><button class="plain" id="resetStudy">${say('Reset progress & stop saving', 'Hapus kemajuan dan hentikan penyimpanan')}</button></div></section>`
    setting('#saveStudy').disabled = setting('#resetStudy').disabled = studyPending
    setting('#saveStudy').onclick = async () => {
      await saveProgress(studySaved ? 'remove' : 'enable')
      const save = $('#saveStudy')
      if (save instanceof window.HTMLElement) save.focus()
    }
    setting('#resetStudy').onclick = async () => {
      studyState = blankStudy()
      if (late.navigationApi?.section === 'library') {
        late.navigationApi.refreshLibrary?.()
        if (modal.open) showStudy()
      } else showStudy()
      await saveProgress('remove')
      const reset = $('#resetStudy')
      if (reset instanceof window.HTMLElement) reset.focus()
    }
  }
  // Only a live round consumes globe picks; navigation rebuilds the reader and ends play.
  // Additional regional practice uses the same city and nearby options in either format.
  const studyExtra: Region[] = [
    ['KEN', 35, 0, ['UGA', 'KEN', 'TZA']],
    ['ESP', -2, 39, ['PRT', 'FRA', 'ESP']],
    ['IDN', 118, -4, ['IDN', 'MYS', 'PHL']],
    ['PER', -70, -10, ['COL', 'CHL', 'PER']],
    ['EGY', 30, 25, ['EGY', 'SDN', 'LBY']],
    ['POL', 19, 51, ['DEU', 'POL', 'CZE']],
    ['THA', 103, 14, ['KHM', 'VNM', 'THA']],
    ['CAN', -104, 51, ['CAN', 'USA', 'MEX']],
    ['MDG', 43, -19, ['MOZ', 'MDG', 'ZMB']],
    ['NZL', 168, -38, ['AUS', 'NZL', 'PNG']],
  ]
  const studyRegions: Region[] = [
    ['IND', 79, 22, ['CHN', 'IND', 'PAK']],
    ['BRA', -52, -13, ['BRA', 'ARG', 'PER']],
    ['AUS', 127, -9, ['IDN', 'NZL', 'AUS']],
    ['NGA', 20, 8, ['NGA', 'GHA', 'CMR']],
    ['MEX', -95, 31, ['USA', 'MEX', 'CAN']],
    ...studyExtra,
  ]
  function studyMap(index: number) {
    modal.close()
    $('#studyRound')?.remove()
    const [id, x, y, options] = studyRegions[index],
      p = place(id)
    element('.left .map').insertAdjacentHTML(
      'beforebegin',
      `<section id="studyRound" data-round="${index}" tabindex="-1"><div class="split"><strong>${say('Tap the country containing', 'Ketuk negara tempat')} ${esc(profiles[p.n].cities[0])}${say('', ' berada')}</strong><button class="plain" id="stopMap">${say('Exit', 'Keluar')}</button></div>
 <div id="studyHit" role="status"></div><details><summary>${say('Choose by name', 'Pilih nama negara')}</summary><div class="btns">${join(options.map((code) => `<button class="pill" data-pin="${code}">${pretty(place(code))}</button>`))}</div></details></section>`,
    )
    const round = element('#studyRound')
    for (const el of round.querySelectorAll<HTMLButtonElement>('[data-pin]'))
      el.onclick = () => {
        if (el.dataset.pin) studyPick(place(el.dataset.pin))
      }
    element('#stopMap').onclick = () => {
      round.remove()
      late.playApi?.showPlay?.()
    }
    globeApi.lon = x
    globeApi.lat = y
    globeApi.zoom = 1.5
    invalidate()
    round.focus({ preventScroll: true })
    round.scrollIntoView({ block: 'start' })
  }
  function studyPick(p: ActivityPlace) {
    const round = $('#studyRound')
    if (!(round instanceof window.HTMLElement) || !discoverApi.landing) return false
    if ($('#nextMap')) return true
    const index = Number(round.dataset.round),
      correct = p.id === studyRegions[index][0]
    const details = round.querySelector('details')
    if (details) details.open = false
    element('#studyHit').innerHTML = correct
      ? `✓ ${pretty(p)} · <button class="plain" id="nextMap">${say('Next country', 'Negara berikutnya')} →</button>${newAchievement('mapped', p)}`
      : `${pretty(p)} · ${say('Try again', 'Coba lagi')}`
    if (correct) {
      late.playApi?.stampPlace?.(p)
      studyState.mapped = true
      saveProgress()
      details?.remove()
      element('#nextMap').onclick = () => studyMap((index + 1) % studyRegions.length)
      element('#nextMap').focus({ preventScroll: true })
    } else round.focus({ preventScroll: true })
    round.scrollIntoView({ block: 'start' })
    return true
  }
  const studyMysteries: Mystery[] = [
    ['AUS', ['ZAF', 'AUS', 'ARG']],
    ['BRA', ['IND', 'CHN', 'BRA']],
    ['IND', ['IND', 'MEX', 'SAU']],
    ['JPN', ['PHL', 'JPN', 'NZL']],
    ['ITA', ['ITA', 'GRC', 'ESP']],
    ['ARG', ['CHL', 'NOR', 'ARG']],
    ...studyExtra.map<Mystery>(([id, , , choices]) => [id, choices]),
  ]
  function studyBack(game = false) {
    return `<button class="plain" id="backStudy">← ${game ? say('Play', 'Main') : say('Learn', 'Belajar')}</button>`
  }
  function studyOutline(p: ActivityPlace) {
    const [x, y] = d3.geoCentroid(p.f)
    const projection = d3
      .geoOrthographic()
      .rotate([-x, -y])
      .fitExtent(
        [
          [12, 12],
          [248, 156],
        ],
        p.f,
      )
    return `<path fill="currentColor" d="${d3.geoPath(projection)(p.f)}"/>`
  }
  function studyGuess(index: number) {
    const [id, options] = studyMysteries[index],
      p = place(id)
    late.atlasApi.dialog(
      'study',
      say('Guess the country', 'Tebak negara'),
      `<section class="study">
 <svg id="studyShape" aria-hidden="true" viewBox="0 0 260 168">${studyOutline(p)}</svg>
 <small>Natural Earth · ${say('Generalized outline', 'Garis batas yang disederhanakan')}</small>
 <div id="studyClue">${say('City clue', 'Petunjuk kota')}: ${esc(profiles[p.n].cities[0])}</div>
 <div class="btns">${join(options.map((code) => `<button class="pill" data-guess="${code}">${pretty(place(code))}</button>`))}</div>
 <div role="status" id="studyReveal"></div>${studyBack(true)}</section>`,
    )
    element('#backStudy').onclick = () => modal.close()
    const choices = content.querySelectorAll<HTMLButtonElement>('[data-guess]')
    for (const el of choices)
      el.onclick = () => {
        choices.forEach((b) => (b.disabled = true))
        const correct = el.dataset.guess === id
        const award = correct ? newAchievement('guessed', p) : ''
        if (correct) {
          late.playApi?.stampPlace?.(p)
          studyState.guessed = true
          saveProgress()
        }
        element('#studyReveal').innerHTML =
          `<strong>${correct ? '✓' : say('Answer:', 'Jawaban:')} ${pretty(p)}</strong>${award}<div class="btns"><button class="solid" id="nextGuess">${say('Next outline', 'Bentuk berikutnya')}</button><button class="plain" data-view="#topic=population&amp;country=${id}&amp;profile=1">${say('See profile', 'Lihat profil')} →</button></div>`
        element('#nextGuess').onclick = () => studyGuess((index + 1) % studyMysteries.length)
        element('#nextGuess').focus()
      }
  }
  function studyWeek() {
    // The first Monday after the Unix epoch was January 5. This dates the selection only.
    const week = Math.floor((Date.now() / 86400000 - 4) / 7)
    const start = new Date((4 + week * 7) * 86400000).toISOString().slice(0, 10)
    const rows = tracks.map((k, i) => studyPair(k, (week + i) % 3)).filter((row) => row !== null)
    late.atlasApi.dialog(
      'study',
      say('This week’s comparisons', 'Perbandingan pekan ini'),
      `<section class="study">
 <p>${say('Week of', 'Pekan mulai')} <time id="studyDate" datetime="${start}">${start}</time> (UTC). ${say('A rotating selection of historical data, not current news.', 'Pilihan data historis yang berganti setiap pekan, bukan berita terkini.')}</p>
 ${join(rows.map((row, i) => `<article class="studyStory summary">${studyComparison(row)}<p>${studyLesson(row.k)[isIndonesian() ? 1 : 0]}</p><button class="pill" data-story-file="${i}">${say('Download story', 'Unduh cerita')} · EN + ID (SVG)</button></article>`))}${studyBack()}</section>`,
    )
    element('#backStudy').onclick = () => modal.close()
    for (const el of content.querySelectorAll<HTMLButtonElement>('[data-story-file]'))
      el.onclick = () => downloadStory(rows[Number(el.dataset.storyFile)])
  }
  function studyLesson(k: Track) {
    return {
      population: [
        'More residents need not mean greater density. Land area matters too.',
        'Penduduk lebih banyak belum tentu lebih padat. Luas daratan juga berpengaruh.',
      ],
      gdp: [
        'GDP measures total output, not income per person. Exchange rates affect this comparison.',
        'PDB mengukur total produksi, bukan pendapatan per orang. Nilai tukar memengaruhi perbandingan ini.',
      ],
      oil: [
        'This daily average includes lease condensate. Production is a flow, not a measure of reserves.',
        'Rata-rata harian ini mencakup kondensat lapangan. Produksi bukan ukuran cadangan.',
      ],
    }[k]
  }
  // Write text and geometry only: no scripts, embedded resources, reader state or location.
  function studyGraphic({ k, t, year, pair, values }: StudyRow) {
    const title = {
      population: ['Population · people', 'Penduduk · orang'],
      gdp: ['GDP · current USD', 'PDB · USD harga berlaku'],
      oil: ['Oil production · barrels/day', 'Produksi minyak · barel/hari'],
    }[k]
    const line = (y: number, size: number, s: string, color = '#183735') =>
      `<text x="52" y="${y}" fill="${color}" font-size="${size}">${esc(s)}</text>`
    function wrap(text: string, y: number, size: number, limit: number) {
      const lines = ['']
      for (const word of text.split(' ')) {
        const next = (lines.at(-1) + ' ' + word).trim()
        if (next.length > limit) lines.push(word)
        else lines[lines.length - 1] = next
      }
      return join(lines.map((s, i) => line(y + i * (size + 6), size, s)))
    }
    const bars = pair.map((p, i) => {
      const top = 290 + i * 184
      const value = values[i] * (k === 'oil' ? 1000 : 1)
      const namesAndNumbers = ['en-US', 'id-ID'].map((locale, j) => {
        const label =
          typeof Intl.DisplayNames === 'function'
            ? new Intl.DisplayNames(locale, { type: 'region' }).of(p.two)
            : p.id
        return line(
          top + 43 * j,
          j ? 28 : 34,
          `${label}  ·  ${value.toLocaleString(locale, { maximumFractionDigits: 0 })}`,
        )
      })
      return `${join(namesAndNumbers)}<rect x="52" y="${top + 68}" height="25" width="796" fill="#dce6da"/><rect x="52" y="${top + 68}" height="25" width="${(796 * values[i]) / Math.max(...values)}" fill="${i ? '#a34121' : '#145b4e'}"/>`
    })
    const lesson = studyLesson(k)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100" font-family="Arial,sans-serif"><title>Worlens · ${esc(year)} · ${esc(title.join(' / '))}</title><rect width="900" height="1100" fill="#faf8f2"/><rect width="900" height="212" fill="#183735"/>
 ${line(55, 25, 'Worlens   /   Historical data   ·   Data historis   /   ' + year, '#f0d998')}
 ${line(125, 48, title[0], 'white')}${line(174, 35, title[1], 'white')}
 ${join(bars)}${wrap(lesson[0], 622, 26, 52)}${wrap(lesson[1], 728, 24, 55)}
 ${wrap(t.credit, 859, 19, 71)}${line(1035, 17, t.url)}${line(1065, 17, t.terms)}</svg>`
  }
  function downloadStory(row: StudyRow) {
    const file = new Blob([studyGraphic(row)], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(file),
      anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `worlens-${row.k}-${row.pair.map((p) => p.id).join('-')}-${row.year}.svg`
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }

  return {
    get studyState() {
      return studyState
    },
    studyEntry,
    studyLabel,
    studyPair,
    studyResume,
    showStudy,
    get unsavedProgress() {
      return studyPending || JSON.stringify(studyState) !== recoverable
    },
    get studyRead() {
      return studyRead
    },
    readStudy,
    saveProgress,
    newAchievement,
    renderProgress,
    studyMap,
    studyPick,
    studyOutline,
    studyGuess,
    studyWeek,
  }
}
