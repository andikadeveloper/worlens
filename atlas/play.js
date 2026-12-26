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
const playDate = (day) => new Date(day * 86400000).toISOString().slice(0, 10)
function readChallenge(code) {
  const match = /^#challenge=1\.(map|outline|mix)\.([123])\.(\d{6})$/.exec(code)
  return match && { mode: match[1], level: Number(match[2]), seed: Number(match[3]) }
}
function playDeck({ seed, level, mode }) {
  seed = Math.imul(seed + 1, 2654435761)
  // Partial Fisher-Yates: no repeated targets or duplicate options within a question.
  function draw(pool, n) {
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
    const count = [0, 3, 4, 6][level]
    const others = draw(
      pool.filter((code) => code !== id),
      count - 1,
    )
    return {
      p: byID.get(id),
      choices: draw([...others, id], count),
      map: mode === 'map' || (mode === 'mix' && i !== 1),
    }
  })
}
function showPlay() {
  if (!sample) return
  modal.close()
  openSection('play')
}
// Transient controls only: never put unfinished codes into storage or links.
const practiceDraft = { mode: '', level: 1, code: '' }
function renderPlayPage(panel) {
  if (!studyRead) readStudy()
  const { xp, streak, day } = studyState.play,
    today = playDay()
  panel.innerHTML = `<div class="study playPage">
  <h1 tabindex="-1">${say('Geography games', 'Permainan geografi')}</h1>
  <section class="playLead">
    <div>${eyebrow(playDate(today) + ' · UTC')}
    <h2>${say('Daily challenge', 'Tantangan harian')}</h2>
    <p>${say('Answer three questions for 10 XP, plus 5 XP per correct answer. Only your first completed round each day (UTC) counts.', 'Jawab tiga soal untuk mendapat 10 XP, ditambah 5 XP per jawaban benar. Hanya ronde pertama yang kamu selesaikan tiap hari (UTC) yang dihitung.')}</p></div>
    <div><strong id="playStats">${xp} XP · ${say('Streak', 'Hari beruntun')}: ${today - day > 1 ? 0 : streak}</strong>
    <button class="solid" id="playDaily">${day >= today ? say('Replay · practice only', 'Ulangi · hanya latihan') : say('Start daily challenge', 'Mulai tantangan harian')} →</button></div>
  </section>
  <div class="playGames">
  <section class="playPractice">
    <h2>${say('Play solo or with a friend', 'Main sendiri atau bersama teman')}</h2>
    <p>${say('Choose a game. Share the code during the round to give a friend the same three questions.', 'Pilih permainan. Bagikan kode saat bermain agar temanmu mendapat tiga soal yang sama.')}</p>
    <div class="playModes" role="group" aria-label="${say('Game', 'Permainan')}">
      <button id="playWorld" data-game="map" aria-pressed="false" aria-controls="practiceOptions">${say('Map game', 'Permainan peta')}</button>
      <button id="playShapes" data-game="outline" aria-pressed="false" aria-controls="practiceOptions">${say('Outlines', 'Bentuk negara')}</button>
    </div>
    <div id="practiceOptions" hidden>
      <strong id="levelLabel">${say('Difficulty', 'Tingkat kesulitan')}</strong>
      <div id="playLevel" role="group" aria-labelledby="levelLabel">${join([say('Easy', 'Mudah'), say('Medium', 'Sedang'), say('Hard', 'Sulit')].map((s, i) => `<button class="pill" data-level="${i + 1}">${s}</button>`))}</div>
      <small id="playRules" role="status"></small>
      <button id="startPractice" class="solid">${say('Start practice', 'Mulai latihan')} →</button>
    </div>
    <details id="playJoin"><summary>${say('Enter a challenge code', 'Masukkan kode tantangan')}</summary>
      <textarea id="playInput" rows="2" aria-label="${say('Challenge code', 'Kode tantangan')}" spellcheck="false" autocapitalize="off"></textarea>
      <button class="pill" id="playApply">${say('Play challenge', 'Mainkan tantangan')}</button><p id="playError" role="alert"></p></details>
  </section>
  <section class="playQuick">
    <h2>${say('Quick games', 'Permainan singkat')}</h2>
    <button id="quiz" class="pick">${say('Quiz', 'Kuis')} →<small>${say('Compare two places using atlas data.', 'Bandingkan dua tempat dengan data atlas.')}</small></button>
    <button id="guessCountry" class="pick">${say('Guess the country', 'Tebak negara')} →<small>${say('Use the outline and a city clue.', 'Gunakan bentuk negara dan petunjuk kota.')}</small></button>
    <button id="mapChallenge" class="pick">${say('Map challenge', 'Tantangan peta')} →<small>${say('Find a country on the globe.', 'Cari negara di bola dunia.')}</small></button>
  </section>
  </div></div>`
  // The atlas already delegates #quiz to quiz().
  panel.querySelector('#guessCountry').onclick = () => studyGuess(0)
  panel.querySelector('#mapChallenge').onclick = () => {
    visit('#home', 'mapChallenge')
    studyMap(0)
  }
  panel.querySelector('#playDaily').onclick = () => {
    // A click on yesterday's replay must not start today's scored round.
    if (playDay() !== today) {
      renderPlayPage(panel)
      panel.querySelector('#playDaily').focus()
      return
    }
    playRound({ seed: today, day: today, mode: 'mix', level: 2 })
  }
  const games = panel.querySelectorAll('[data-game]')
  function selectGame(mode) {
    practiceDraft.mode = mode
    games.forEach((el) => el.setAttribute('aria-pressed', el.dataset.game === mode))
    panel.querySelector('#practiceOptions').hidden = !mode
  }
  selectGame(practiceDraft.mode)
  for (const button of games) button.onclick = () => selectGame(button.dataset.game)
  const levels = panel.querySelectorAll('[data-level]')
  function selectLevel(level) {
    practiceDraft.level = level
    levels.forEach((el) => el.setAttribute('aria-pressed', Number(el.dataset.level) === level))
    panel.querySelector('#playRules').textContent = [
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
  for (const el of levels) el.onclick = () => selectLevel(Number(el.dataset.level))
  panel.querySelector('#startPractice').onclick = () =>
    playRound({
      mode: practiceDraft.mode,
      level: practiceDraft.level,
      seed: Math.floor(Math.random() * 1000000),
    })
  const input = panel.querySelector('#playInput'),
    error = panel.querySelector('#playError')
  input.value = practiceDraft.code
  panel.querySelector('#playJoin').open = !!practiceDraft.code
  input.oninput = () => {
    practiceDraft.code = input.value
    error.textContent = ''
  }
  panel.querySelector('#playApply').onclick = () => {
    const challenge = readChallenge(input.value)
    if (challenge) {
      practiceDraft.code = ''
      playRound(challenge)
    } else
      error.textContent = say(
        'Invalid code. Paste the entire #challenge= code.',
        'Kode tidak valid. Tempel seluruh kode #challenge=.',
      )
  }
}
function playMap(p) {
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
  return `<path d="${land}" stroke="#1c414a" stroke-width="0.7" fill="#759891"/><path d="${path(p.f)}" fill="currentColor" stroke="#fff" stroke-width="1.3"/>`
}
function playRound(game, index = 0, score = 0) {
  if (!studyRead) readStudy()
  const { p, choices, map } = playDeck(game)[index],
    city = esc(profiles[p.n].cities[0])
  const hint = `<p id="playCity">${say('City clue', 'Petunjuk kota')}: ${city}</p>`
  const daily = game.day !== undefined
  dialog(
    'play',
    daily ? say('Daily challenge', 'Tantangan harian') : say('Practice', 'Latihan'),
    `<section class="study playQuestion">
  ${eyebrow(`${index + 1} / 3 · ${daily ? playDate(game.day) + ' UTC' : say('Level', 'Tingkat') + ' ' + game.level}`)}
  <h3 tabindex="-1">${map ? say('Which country is highlighted?', 'Negara mana yang disorot?') : say('Whose outline is this?', 'Ini bentuk negara mana?')}</h3>
  <svg id="${map ? 'playMap' : 'playOutline'}" viewBox="0 0 260 168" aria-hidden="true">${map ? playMap(p) : studyOutline(p)}</svg>
  <small>Natural Earth · ${say('Generalized borders', 'Batas disederhanakan')}</small>
  ${game.level === 1 ? hint : `<details id="playHint"><summary>${say('Show city clue', 'Lihat petunjuk kota')}</summary>${hint}</details>`}
  <div class="btns">${join(choices.map((id) => `<button class="pill" data-answer="${id}">${pretty(byID.get(id))}</button>`))}</div>
  <div id="playFeedback" role="status" tabindex="-1"></div>
  <button class="plain" id="playBack">← ${say('Exit round', 'Keluar dari ronde')}</button></section>`,
  )
  offerChallenge(game)
  $('#playBack').onclick = showPlay
  $('.playQuestion h3').focus({ preventScroll: true })
  const buttons = content.querySelectorAll('[data-answer]')
  for (const button of buttons)
    button.onclick = () => {
      buttons.forEach((el) => (el.disabled = true))
      const correct = button.dataset.answer === p.id
      if (correct) {
        score++
        stampPlace(p)
        if (map) studyState.mapped = true
        else studyState.guessed = true
      }
      const last = index === 2
      const xp = last ? finishPlay(game, score) : 0
      if (correct || xp) saveProgress()
      const feedback = $('#playFeedback')
      feedback.innerHTML = `<strong>${correct ? say('Correct!', 'Benar!') : say('Answer:', 'Jawaban:')} ${pretty(p)} · ${city}</strong>
    <button id="playNext" class="solid">${last ? say('Results', 'Hasil') : say('Next question', 'Pertanyaan berikutnya')} →</button>`
      $('#playNext').onclick = () =>
        last ? playResults(game, score, xp) : playRound(game, index + 1, score)
      feedback.focus()
    }
}
function finishPlay(game, score) {
  const state = studyState.play
  if (game.day !== playDay() || (state.day !== null && state.day >= game.day)) return 0
  const xp = 10 + score * 5
  state.xp += xp
  state.streak = state.day === game.day - 1 ? state.streak + 1 : 1
  state.day = game.day
  return xp
}
function playResults(game, score, xp) {
  const reward = xp
    ? `+${xp} XP`
    : game.day !== undefined && game.day !== playDay()
      ? say(
          'Day changed · no XP. Try today’s challenge.',
          'Hari berganti · tanpa XP. Coba tantangan hari ini.',
        )
      : say('Practice · no XP', 'Latihan · tanpa XP')
  dialog(
    'play',
    say('Round complete', 'Ronde selesai'),
    `<section class="study">
  <h3 id="playResult" tabindex="-1">${score} / 3 · ${reward}</h3>
  <button class="solid" id="playBack">${say('Back to games', 'Kembali ke permainan')}</button></section>`,
  )
  offerChallenge(game)
  $('#playBack').onclick = showPlay
  $('#playResult').focus({ preventScroll: true })
}

function stampPlace(p) {
  const { stamps } = studyState.play
  if (!stamps.includes(p.id)) stamps.push(p.id)
}
function offerStamp(p) {
  if (!studyRead) readStudy()
  const button = document.createElement('button')
  button.className = 'pill'
  button.id = 'stampPlace'
  function update() {
    button.disabled = studyState.play.stamps.includes(p.id)
    button.textContent = button.disabled
      ? say('✓ Passport stamped', '✓ Paspor distempel')
      : say('Stamp my passport', 'Stempel paspor saya')
  }
  button.onclick = () => {
    stampPlace(p)
    saveProgress()
    update()
  }
  update()
  $('#neighbors')?.before(button)
}
function passport() {
  const { stamps } = studyState.play
  return `<details id="passport"><summary>${say('Exploration passport', 'Paspor eksplorasi')} · ${stamps.length} / ${places.length}</summary>
  <p>${say('Answer a geography question correctly or stamp a place from its profile. Choose a stamp to revisit.', 'Jawab soal geografi dengan benar atau ambil stempel di profil suatu tempat. Pilih stempel untuk berkunjung lagi.')}</p>
  <div class="btns">${join(stamps.map((id) => `<button class="pill" data-view="#topic=population&amp;country=${esc(id)}&amp;profile=1">${pretty(byID.get(id))}</button>`))}</div></details>`
}

function offerChallenge({ mode, level, seed }) {
  const code = `#challenge=1.${mode}.${level}.${String(seed).padStart(6, '0')}`
  $('#playBack').insertAdjacentHTML(
    'beforebegin',
    `<details id="playShare"><summary>${say('Challenge a friend', 'Tantang teman')}</summary>
  <p>${say('Send this code to a friend. Enter it under Play to try the same questions. No scores or answers are included.', 'Kirim kode ini ke teman. Masukkan kode di menu Main untuk mencoba soal yang sama. Skor dan jawaban tidak disertakan.')}</p>
  <textarea rows="2" id="playCode" aria-label="${say('Challenge code', 'Kode tantangan')}" readonly></textarea>
  <button id="playCopy" class="pill">${say('Copy code', 'Salin kode')}</button><small id="playStatus" role="status"></small></details>`,
  )
  const field = $('#playCode'),
    status = $('#playStatus')
  field.value = code
  if (['http:', 'https:'].includes(location.protocol)) {
    field.insertAdjacentHTML(
      'beforebegin',
      `<label>${say('Link for a friend', 'Tautan untuk teman')}<textarea id="playLink" rows="3" readonly></textarea></label><button id="copyChallenge" class="pill">${say('Copy link', 'Salin tautan')}</button>`,
    )
    const url = $('#playLink')
    url.value =
      location.origin + location.pathname + '?lang=' + document.documentElement.lang + code
    $('#copyChallenge').onclick = () => copy(url)
  }
  $('#playCopy').onclick = () => copy(field)
  async function copy(input) {
    input.select()
    try {
      await navigator.clipboard.writeText(input.value)
      status.textContent = say('Copied.', 'Disalin.')
    } catch {
      status.textContent = say('Text selected. Use Copy.', 'Teks dipilih. Gunakan Salin.')
    }
  }
}
