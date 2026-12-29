import { say } from './locale.ts'
import type { Challenge } from './atlas-types.ts'
import type {
  ActivityCore,
  ActivityData,
  ActivityPlace,
  ActivityReader,
  createStudy,
} from './study.ts'

type Practice = 'map' | 'outline'
type Level = Challenge['level']
interface Round extends Challenge {
  day?: number
}
interface PlayDeps {
  coreApi: ActivityCore
  readerApi: ActivityReader
  exploreApi: { join(rows: string[]): string; eyebrow(text: string): string }
  discoverApi: { visit(hash: string, focusId: string): void }
  studyApi: Pick<
    ReturnType<typeof createStudy>,
    | 'studyState'
    | 'studyRead'
    | 'readStudy'
    | 'saveProgress'
    | 'newAchievement'
    | 'studyMap'
    | 'studyOutline'
    | 'studyGuess'
  >
}
interface PlayLate {
  readonly atlasApi: {
    dialog(kind: 'play', title: string, body: string): void
    placePath(place: ActivityPlace): string
  }
  readonly navigationApi: { openSection?(id: 'play'): void }
}

function isPractice(mode: string | undefined): mode is Practice {
  return mode === 'map' || mode === 'outline'
}
function isLevel(level: number): level is Level {
  return level === 1 || level === 2 || level === 3
}
function textArea(el: Element | null) {
  if (!(el instanceof window.HTMLTextAreaElement)) throw Error('Missing challenge field')
  return el
}

export function createPlay(
  { d3, profiles, sample }: ActivityData & { d3: Pick<typeof import('d3-geo'), 'geoArea'> },
  { coreApi, readerApi, exploreApi, discoverApi, studyApi }: PlayDeps,
  late: PlayLate,
) {
  const { $, esc, places, byID } = coreApi
  const { modal, content, pretty } = readerApi
  const { join, eyebrow } = exploreApi
  const { visit } = discoverApi
  const { readStudy, saveProgress, newAchievement, studyMap, studyOutline, studyGuess } = studyApi
  function element(selector: string) {
    const el = $(selector)
    if (!(el instanceof window.HTMLElement)) throw Error(`Missing play element: ${selector}`)
    return el
  }
  function place(id: string) {
    const p = byID.get(id)
    if (!p) throw Error(`Missing game place: ${id}`)
    return p
  }
  // Version 1 decks use a fixed order, never localized names or the reader's history.
  const playGroups = [
    ['BRA', 'ARG', 'CHL', 'PER', 'COL', 'VEN', 'URY'],
    ['CAN', 'USA', 'MEX', 'CUB', 'HND', 'NIC', 'CRI'],
    ['ITA', 'ESP', 'PRT', 'DEU', 'POL', 'GRC', 'ROU'],
    ['NGA', 'GHA', 'DZA', 'MAR', 'EGY', 'SEN', 'CMR'],
    ['KEN', 'TZA', 'UGA', 'ETH', 'ZMB', 'MDG', 'MOZ'],
    ['JPN', 'IND', 'CHN', 'MNG', 'KOR', 'PAK', 'NPL'],
    ['AUS', 'NZL', 'IDN', 'PNG', 'PHL', 'MYS', 'THA'],
  ]
  const playPool = playGroups.flat()
  const playDay = () => Math.floor(Date.now() / 86400000)
  const playDate = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10)
  function readChallenge(code: string): Challenge | null {
    const match = /^#challenge=1\.(map|outline|mix)\.([123])\.(\d{6})$/.exec(code)
    if (!match) return null
    const mode = match[1],
      level = Number(match[2])
    if ((!isPractice(mode) && mode !== 'mix') || !isLevel(level)) return null
    return { mode, level, seed: Number(match[3]) }
  }
  function playDeck({ seed, level, mode }: Challenge) {
    seed = Math.imul(seed + 1, 2654435761)
    // Partial Fisher-Yates: no repeated targets or duplicate options within a question.
    function draw(pool: readonly string[], n: number) {
      const bag = [...pool],
        picked = []
      while (picked.length < n) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        picked.push(bag.splice(Math.floor((seed / 4294967296) * bag.length), 1)[0])
      }
      return picked
    }
    return draw(playPool, 3).map((id, i) => {
      const pool = level === 3 ? playGroups.find((group) => group.includes(id)) : playPool
      if (!pool) throw Error(`Missing game group: ${id}`)
      const count = [0, 3, 4, 6][level]
      const others = draw(
        pool.filter((code) => code !== id),
        count - 1,
      )
      return {
        p: place(id),
        choices: draw([...others, id], count),
        map: mode === 'map' || (mode === 'mix' && i !== 1),
      }
    })
  }
  function showPlay() {
    if (!sample) return
    modal.close()
    late.navigationApi.openSection?.('play')
  }
  // Transient controls only: never put unfinished codes into storage or links.
  const practiceDraft: { mode: Practice | ''; level: Level; code: string } = {
    mode: '',
    level: 1,
    code: '',
  }
  function renderPlayPage(panel: HTMLElement) {
    function control(selector: string) {
      const el = panel.querySelector(selector)
      if (!(el instanceof window.HTMLElement)) throw Error(`Missing game control: ${selector}`)
      return el
    }
    if (!studyApi.studyRead) readStudy()
    const { xp, streak, day } = studyApi.studyState.play,
      today = playDay(),
      replay = (day ?? 0) >= today
    const title =
      day === today
        ? say('Daily challenge complete', 'Tantangan harian selesai')
        : say('Daily challenge', 'Tantangan harian')
    const rules = replay
      ? say(
          'Try the same 3 questions again. Replays don’t earn XP.',
          'Coba lagi 3 soal yang sama. Mengulang tidak menambah XP.',
        )
      : say(
          'Finish 3 questions for 10 XP, plus 5 XP for each correct answer. Only your first full round each day (UTC) counts.',
          'Selesaikan 3 soal untuk mendapat 10 XP, plus 5 XP tiap jawaban benar. Hanya ronde pertama yang selesai tiap hari (UTC) yang dihitung.',
        )
    panel.innerHTML = `<div class="study playPage">
  <h1 tabindex="-1">${say('Geography games', 'Permainan geografi')}</h1>
  <section class="playLead">
    <svg class="ridge" viewBox="0 0 354 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="trailDawn" x2="0%" y2="100%"><stop stop-color="#145b74"/><stop offset="1" stop-color="#80d1c1"/></linearGradient></defs>
      <rect width="354" height="90" fill="url(#trailDawn)"/><circle cx="258" cy="47" r="32" fill="#ffce77"/>
      <path fill="#a9e3d3" d="M0 49 34 31 71 59 92 42 110 52 146 22 185 50 218 35 260 65 323 33 354 62V90H0Z"/>
      <path fill="#418d8b" d="M0 54 48 41 72 56 135 38 184 59 225 50 273 72 314 47 354 41V90H0Z"/>
      <path fill="#17546a" d="M0 58 38 50 78 66 138 53 198 65 290 33 354 64V90H0Z"/><path d="M0 54 33 57 60 69 132 61 199 73 240 59 303 51 354 36V90H0Z" fill="#0b3145"/>
      <g fill="#fbeabd"><path d="M31 19h2v7h-2zM29 22h6v1h-6zM180 11h1v5h-1zm-2 2h5v1h-5z"/><circle cx="80" cy="11" r="1"/><circle cx="112" cy="28" r="1.5"/><circle cx="325" cy="16" r="1"/></g>
      <path d="M68 69Q120 9 168 47T289 30" stroke="#fff8dc" stroke-width="1.8" stroke-dasharray="4 5" fill="none"/>
      <g fill="#ffce77" stroke="#0b3145" stroke-width="2"><circle class="waypoint" cx="68" cy="69" r="5"/><circle class="waypoint" cx="168" cy="47" r="5"/><circle class="waypoint" cx="289" cy="30" r="5"/></g>
      <path d="M289 26V6" stroke="#0b3145" stroke-width="2"/><path d="M290 6l18 6-18 6Z" fill="#ffbf58"/>
      ${day === today ? '<g class="summitCheck"><circle cx="289" cy="30" r="10" fill="#ffcf74" stroke="#0b3145" stroke-width="2"/><path d="m284 30 3 3 6-7" fill="none" stroke="#0b3145" stroke-width="2.5"/></g>' : ''}
    </svg>
    <div>${eyebrow(playDate(today) + ' · UTC')}
    <h2>${title}</h2><p>${rules}</p></div>
    <div class="dailyStart"><strong id="playStats">${xp} XP · ${say('Streak', 'Hari beruntun')}: ${today - (day ?? 0) > 1 ? 0 : streak}</strong>
    <button class="solid" id="playDaily">${replay ? say('Replay · practice only', 'Ulangi · hanya latihan') : say('Start daily challenge', 'Mulai tantangan harian')} →</button></div>
  </section>
  <div class="playGames">
  <section class="playPractice">
    <h2>${say('Practice round', 'Ronde latihan')}</h2>
    <p>${say('Pick a game, then a difficulty. Share your code during the round so a friend can try the same 3 questions.', 'Pilih permainan dan tingkat kesulitan. Saat bermain, bagikan kode agar temanmu bisa mencoba 3 soal yang sama.')}</p>
    <div class="playModes" role="group" aria-label="${say('Game', 'Permainan')}">
      <button id="playWorld" data-game="map" aria-pressed="false" aria-controls="practiceOptions"><svg viewBox="0 0 260 168" aria-hidden="true">${playMap(place('IND'))}</svg>${say('Map game', 'Permainan peta')}</button>
      <button id="playShapes" data-game="outline" aria-pressed="false" aria-controls="practiceOptions"><svg viewBox="0 0 260 168" aria-hidden="true">${studyOutline(place('AUS'))}</svg>${say('Outlines', 'Bentuk negara')}</button>
    </div>
    <div id="practiceOptions" hidden>
      <strong id="levelLabel">${say('Difficulty', 'Tingkat kesulitan')}</strong>
      <div id="playLevel" role="group" aria-labelledby="levelLabel">${join([say('Easy', 'Mudah'), say('Medium', 'Sedang'), say('Hard', 'Sulit')].map((s, i) => `<button class="pill" data-level="${i + 1}">${s}</button>`))}</div>
      <small id="playRules" role="status"></small>
      <button id="startPractice" class="solid">${say('Start practice', 'Mulai latihan')} →</button>
    </div>
    <details id="playJoin"><summary>${say('Enter a challenge code', 'Masukkan kode tantangan')}</summary>
      <textarea id="playInput" rows="2" autocomplete="off" aria-describedby="playError" aria-label="${say('Challenge code', 'Kode tantangan')}" spellcheck="false" autocapitalize="off"></textarea>
      <p id="playError" role="alert"></p>
      <button class="pill" id="playApply">${say('Play challenge', 'Mainkan tantangan')}</button></details>
  </section>
  <section class="playQuick">
    <h2>${say('Quick games', 'Permainan singkat')}</h2>
    <button id="quiz" class="sug"><span>${say('Quiz', 'Kuis')}<small>${say('Which of two places ranks higher?', 'Mana yang angkanya lebih besar?')}</small></span><b aria-hidden="true">→</b></button>
    <button id="guessCountry" class="sug"><span>${say('Guess the country', 'Tebak negara')}<small>${say('Look at its shape and one city name.', 'Lihat bentuknya dan nama salah satu kotanya.')}</small></span><b aria-hidden="true">→</b></button>
    <a class="sug" href="#practice"><span>${say('Story quiz', 'Kuis cerita')}<small>${say('Test yourself on the maps.', 'Uji pengetahuanmu tentang peta.')}</small></span><b aria-hidden="true">→</b></a>
    <button id="populationGame"  class="sug"><span>${say('Population challenge', 'Tantangan penduduk')}<small>${say('Compare two countries each day.', 'Bandingkan dua negara setiap hari.')}</small></span><b aria-hidden="true">→</b></button>
    <button id="mapChallenge"  class="sug"><span>${say('Map challenge', 'Tantangan peta')}<small>${say('Find a city’s country on the globe.', 'Cari negara tempat kota itu berada.')}</small></span><b aria-hidden="true">→</b></button>
  </section>
  </div></div>`
    // The atlas already delegates #quiz to quiz().
    control('#guessCountry').onclick = () => studyGuess(0)
    control('#populationGame').onclick = () => visit('#daily', 'populationGame')
    control('#mapChallenge').onclick = () => {
      visit('#home', 'mapChallenge')
      studyMap(0)
    }
    control('#playDaily').onclick = () => {
      // A click on yesterday's replay must not start today's scored round.
      if (playDay() !== today) {
        renderPlayPage(panel)
        control('#playDaily').focus()
        return
      }
      playRound({ seed: today, day: today, mode: 'mix', level: 2 })
    }
    const games = panel.querySelectorAll<HTMLButtonElement>('[data-game]')
    function selectGame(mode: Practice | '') {
      practiceDraft.mode = mode
      games.forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.game === mode)))
      control('#practiceOptions').hidden = !mode
    }
    selectGame(practiceDraft.mode)
    for (const button of games)
      button.onclick = () => {
        if (isPractice(button.dataset.game)) selectGame(button.dataset.game)
      }
    const levels = panel.querySelectorAll<HTMLButtonElement>('[data-level]')
    function selectLevel(level: Level) {
      practiceDraft.level = level
      levels.forEach((el) =>
        el.setAttribute('aria-pressed', String(Number(el.dataset.level) === level)),
      )
      control('#playRules').textContent = [
        null,
        say('3 choices · city clue shown', '3 pilihan · petunjuk kota terlihat'),
        say('4 choices · optional city clue', '4 pilihan · petunjuk kota opsional'),
        say(
          '6 choices from the same region · optional city clue',
          '6 pilihan dari kawasan yang sama · petunjuk kota opsional',
        ),
      ][level]
    }
    selectLevel(practiceDraft.level)
    for (const el of levels)
      el.onclick = () => {
        const level = Number(el.dataset.level)
        if (isLevel(level)) selectLevel(level)
      }
    control('#startPractice').onclick = () => {
      if (!practiceDraft.mode) return
      playRound({
        mode: practiceDraft.mode,
        level: practiceDraft.level,
        seed: Math.floor(Math.random() * 1000000),
      })
    }
    const input = textArea(control('#playInput')),
      error = control('#playError')
    input.value = practiceDraft.code
    const joinPanel = control('#playJoin')
    if (joinPanel instanceof window.HTMLDetailsElement) joinPanel.open = !!practiceDraft.code
    input.oninput = () => {
      practiceDraft.code = input.value
      input.removeAttribute('aria-invalid')
      error.textContent = ''
    }
    control('#playApply').onclick = () => {
      const challenge = readChallenge(input.value)
      if (challenge) {
        practiceDraft.code = ''
        playRound(challenge)
      } else {
        input.setAttribute('aria-invalid', 'true')
        error.textContent = say(
          'Invalid code. Paste the entire #challenge= code.',
          'Kode tidak valid. Tempel seluruh kode #challenge=.',
        )
        input.focus()
        error.scrollIntoView({ block: 'nearest' })
      }
    }
  }
  function playMap(p: ActivityPlace) {
    const [x, y] = d3.geoCentroid(p.f)
    const projection = d3
      .geoOrthographic()
      .rotate([-x, -y])
      .translate([130, 84])
      .scale(Math.min(520, Math.max(100, 34 / Math.sqrt(d3.geoArea(p.f)))))
      .clipExtent([
        [0, 0],
        [260, 168],
      ])
    const path = d3.geoPath(projection)
    const land = path({ type: 'FeatureCollection', features: places.map((item) => item.f) })
    return `<path d="${land}" stroke="#fff" stroke-width="0.7" fill="#a8cec1"/><path d="${path(p.f)}" fill="currentColor" stroke="#fff" stroke-width="1.3"/>`
  }
  function playRound(game: Round, index = 0, score = 0) {
    if (!studyApi.studyRead) readStudy()
    const { p, choices, map } = playDeck(game)[index],
      city = esc(profiles[p.n].cities[0])
    const hint = `<p id="playCity">${say('City clue', 'Petunjuk kota')}: ${city}</p>`
    const day = game.day,
      daily = day !== undefined
    late.atlasApi.dialog(
      'play',
      daily ? say('Daily challenge', 'Tantangan harian') : say('Practice', 'Latihan'),
      `<section class="study playQuestion">
  ${eyebrow(`${index + 1} / 3 · ${daily ? playDate(day) + ' UTC' : say('Level', 'Tingkat') + ' ' + game.level}`)}
  <progress max="3" value="${index + 1}" aria-label="${say('Question', 'Soal')}"></progress>
  <h3 tabindex="-1">${map ? say('Which country is highlighted?', 'Negara mana yang disorot?') : say('Which country has this shape?', 'Ini bentuk negara mana?')}</h3>
  <svg id="${map ? 'playMap' : 'playOutline'}" viewBox="0 0 260 168" aria-hidden="true">${map ? playMap(p) : studyOutline(p)}</svg>
  <small>Natural Earth · ${say('Generalized borders', 'Batas disederhanakan')}</small>
  ${game.level === 1 ? hint : `<details id="playHint"><summary>${say('Show city clue', 'Lihat petunjuk kota')}</summary>${hint}</details>`}
  <div class="btns">${join(choices.map((id) => `<button class="pill" data-answer="${id}">${pretty(place(id))}</button>`))}</div>
  <div id="playFeedback" role="status" tabindex="-1"></div>
  <button class="plain" id="playBack">← ${say('Exit round', 'Keluar dari ronde')}</button></section>`,
    )
    offerChallenge(game)
    element('#playBack').onclick = showPlay
    element('.playQuestion h3').focus({ preventScroll: true })
    const buttons = content.querySelectorAll<HTMLButtonElement>('[data-answer]')
    for (const button of buttons)
      button.onclick = () => {
        buttons.forEach((el) => (el.disabled = true))
        const answer = button.dataset.answer
        if (!answer) return
        const correct = answer === p.id
        for (const el of buttons) {
          if (el.dataset.answer === p.id) {
            el.classList.add('rightAnswer')
            el.prepend('✓ ')
          } else if (el === button) el.classList.add('wrongAnswer')
        }
        const award = correct ? newAchievement(map ? 'mapped' : 'guessed', p) : ''
        if (correct) {
          score++
          stampPlace(p)
          if (map) studyApi.studyState.mapped = true
          else studyApi.studyState.guessed = true
        }
        const last = index === 2
        const xp = last ? finishPlay(game, score) : 0
        if (correct || xp) saveProgress()
        const feedback = element('#playFeedback')
        feedback.innerHTML = `${correct ? '' : `<small>${say('Your pick', 'Pilihanmu')}: ${pretty(place(answer))}</small>`}<strong>${correct ? say('Correct!', 'Benar!') : say('Answer:', 'Jawaban:')} ${pretty(p)} · ${city}</strong>${award}
    <button id="playNext" class="solid">${last ? say('Results', 'Hasil') : say('Next question', 'Pertanyaan berikutnya')} →</button>`
        element('#playNext').onclick = () =>
          last ? playResults(game, score, xp) : playRound(game, index + 1, score)
        feedback.focus()
      }
  }
  function finishPlay(game: Round, score: number) {
    const state = studyApi.studyState.play
    if (game.day !== playDay() || (state.day !== null && state.day >= game.day)) return 0
    const xp = 10 + score * 5
    state.xp += xp
    state.streak = state.day === game.day - 1 ? state.streak + 1 : 1
    state.day = game.day
    return xp
  }
  function playResults(game: Round, score: number, xp: number) {
    const reward = xp
      ? `+${xp} XP`
      : game.day !== undefined && game.day !== playDay()
        ? say(
            'Day changed · no XP. Try today’s challenge.',
            'Hari berganti · tanpa XP. Coba tantangan hari ini.',
          )
        : say('Practice · no XP', 'Latihan · tanpa XP')
    late.atlasApi.dialog(
      'play',
      say('Round complete', 'Ronde selesai'),
      `<section class="study">
  <div class="roundReward">
    <svg viewBox="0 0 156 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      ${join([0, 1, 2].map((i) => `<path class="${i < score ? 'scored' : ''}" transform="translate(${i * 50 + 28} ${i === 1 ? 23 : 30}) rotate(${(i - 1) * 12})" d="M0-20 6-7 20-6 10 4 12 18 0 11-12 18-10 4-20-6-6-7Z"/>`))}
    </svg>
    <h3 id="playResult" tabindex="-1">${score} / 3 · ${reward}</h3>
  </div>
  <button class="solid" id="playBack">${say('Back to games', 'Kembali ke permainan')}</button></section>`,
    )
    offerChallenge(game)
    element('#playBack').onclick = showPlay
    element('#playResult').focus({ preventScroll: true })
  }

  function stampPlace(p: ActivityPlace) {
    const { stamps } = studyApi.studyState.play
    if (!stamps.includes(p.id)) stamps.push(p.id)
  }
  function offerStamp(p: ActivityPlace) {
    if (!studyApi.studyRead) readStudy()
    const button = document.createElement('button')
    button.className = 'pill'
    button.id = 'stampPlace'
    function update() {
      button.disabled = studyApi.studyState.play.stamps.includes(p.id)
      button.textContent = button.disabled
        ? say('✓ Passport stamped', '✓ Paspor distempel')
        : say('Stamp my passport', 'Stempel paspor saya')
    }
    button.onclick = () => {
      stampPlace(p)
      saveProgress()
      update()
      button.insertAdjacentHTML(
        'afterend',
        `<div id="stampReceipt" tabindex="-1" role="status">${stampMark(p)}<strong>${say('New stamp', 'Stempel baru')}: ${pretty(p)}</strong></div>`,
      )
      element('#stampReceipt').focus()
    }
    update()
    $('#neighbors')?.before(button)
  }
  // Use the finder's cached outlines, including its pin for scattered islands.
  function stampMark(p: ActivityPlace) {
    return `<svg class="stampMark" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor">
    <circle cx="32" cy="32" r="30" stroke-width="2"/>
    <circle cx="32" cy="32" r="26" stroke-dasharray="1 3" stroke-width="2"/>
    <path d="${late.atlasApi.placePath(p)}" transform="translate(12 12)" stroke="none" fill="currentColor" fill-rule="evenodd"/>
  </svg>`
  }
  function passport() {
    const { stamps } = studyApi.studyState.play
    const title = say('Exploration passport', 'Paspor eksplorasi')
    const count = say(
      `${stamps.length} of ${places.length} places`,
      `${stamps.length} dari ${places.length} wilayah`,
    )
    const hint = stamps.length
      ? say('Choose a stamp to revisit a place.', 'Pilih stempel untuk membuka profilnya lagi.')
      : say(
          'Open a country profile to collect your first stamp.',
          'Buka profil negara untuk stempel pertamamu.',
        )
    const cover = `<svg class="passportSeal" viewBox="0 0 108 108" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="54" cy="54" r="51"/><circle cx="54" cy="54" r="48" stroke-dasharray="1 3" stroke-width="2"/>
      <path id="passportRing" d="M54 91a37 37 0 1 1 0-74 37 37 0 1 1 0 74" stroke="none"/>
      <text fill="currentColor" stroke="none" font-size="9.5" font-weight="650" letter-spacing="1.6"><textPath href="#passportRing" textLength="228">· WORLENS · ${title.toUpperCase()} </textPath></text>
      <circle cx="54" cy="54" r="32"/>
      <g stroke-width="2"><circle cx="54" cy="54" r="19"/><ellipse cx="54" cy="54" rx="9" ry="19"/>
      <path d="M35 54h38M38 44q16 4 32 0M38 64q16-4 32 0"/>
      <circle cx="60" cy="36" r="4.5" fill="#0b3645" stroke="white"/></g></svg>
    <span class="passportTitle">${title}</span>
    <strong>${count}</strong><span class="passportHint">${hint}</span>
    <progress aria-label="${title}" value="${stamps.length}" max="${places.length}"></progress>`
    if (!stamps.length)
      return `<div id="passport"><button id="chooseStamp" class="passportCover" aria-haspopup="dialog">${cover}
      <b>${say('Choose a country', 'Pilih negara')} <span aria-hidden="true">→</span></b></button></div>`
    const collection = stamps
      .slice()
      .reverse()
      .map((id) => {
        const p = place(id)
        return `<button class="placeStamp" data-view="#topic=population&amp;country=${esc(id)}&amp;profile=1">
      ${stampMark(p)}<small>${esc(id)}</small><b>${pretty(p)}</b></button>`
      })
    return `<details id="passport"><summary class="passportCover">${cover}
    <b>${say('My stamps', 'Stempel saya')} <span aria-hidden="true">⌄</span></b></summary>
    <div class="stampBook">${join(collection)}</div></details>`
  }

  function offerChallenge({ mode, level, seed }: Challenge) {
    const code = `#challenge=1.${mode}.${level}.${String(seed).padStart(6, '0')}`
    element('#playBack').insertAdjacentHTML(
      'beforebegin',
      `<details id="playShare"><summary>${say('Challenge a friend', 'Tantang teman')}</summary>
  <p>${say('Your friend can paste this code in Play for the same questions. Your score and answers stay private.', 'Temanmu bisa menempelkan kode ini di menu Main untuk mencoba soal yang sama. Skor dan jawabanmu tidak ikut dibagikan.')}</p>
  <textarea rows="2" id="playCode" aria-label="${say('Challenge code', 'Kode tantangan')}" readonly></textarea>
  <button id="playCopy" class="pill">${say('Copy code', 'Salin kode')}</button><small id="playStatus" role="status"></small></details>`,
    )
    const field = textArea($('#playCode')),
      status = element('#playStatus')
    field.value = code
    if (['http:', 'https:'].includes(location.protocol)) {
      field.insertAdjacentHTML(
        'beforebegin',
        `<label>${say('Link for a friend', 'Tautan untuk teman')}<textarea id="playLink" rows="3" readonly></textarea></label><button id="copyChallenge" class="pill">${say('Copy link', 'Salin tautan')}</button>`,
      )
      const url = textArea($('#playLink'))
      url.value =
        location.origin + location.pathname + '?lang=' + document.documentElement.lang + code
      element('#copyChallenge').onclick = () => copy(url)
    }
    element('#playCopy').onclick = () => copy(field)
    async function copy(input: HTMLTextAreaElement) {
      input.select()
      try {
        await navigator.clipboard.writeText(input.value)
        status.textContent = say('Copied.', 'Disalin.')
      } catch {
        status.textContent = say('Text selected. Use Copy.', 'Teks dipilih. Gunakan Salin.')
      }
    }
  }

  return {
    playDay,
    readChallenge,
    showPlay,
    renderPlayPage,
    playRound,
    stampPlace,
    offerStamp,
    stampMark,
    passport,
  }
}
