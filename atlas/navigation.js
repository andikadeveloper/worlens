// The hash names the destination, never the reader's saved data. The previous
// atlas view is a tab-local bookmark, not part of a shared section link.
let section = '',
  parked = null
const hub = document.createElement('main')
hub.id = 'hub'
hub.hidden = true
$('.main').after(hub)
const mainNav = document.createElement('nav')
mainNav.id = 'paths'
$('#brand').after(mainNav)
const utilities = $('#about')
utilities.id = 'utilities'
utilities.textContent = '•••'
utilities.setAttribute('aria-haspopup', 'dialog')
$('.tool').append(utilities)
$('.main').after($('.edition'))
document.body.classList.add('community')
// One topic picker for the entire atlas. Keep it with the globe, even while a
// different destination is showing. Only the prompt moves between columns.
const topicButton = $('#topics'),
  promptBox = $('#discover')
const atlasIcon = (d) =>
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
  const label = landing ? say('Population', 'Populasi') : m.title
  const title = profile ? topics : label
  topicButton.classList.toggle('longTopic', say(title, idLabel(title)).length > 18)
  topicButton.innerHTML = esc(title) + atlasIcon('M6 9l6 6 6-6')
  topicButton.setAttribute(
    'aria-label',
    profile ? topics : topics + ': ' + say(label, idLabel(label)),
  )
  if (profile) {
    heading.textContent = name(a)
    heading.after(topicButton)
  } else if (classMode) {
    heading.textContent = m.title
    heading.after(topicButton)
  } else heading.replaceChildren(topicButton)
  topicButton.hidden = !!classMode
  when.textContent = profile ? '' : period
  when.hidden = profile || (!fixedDate && m.years.length > 1)
}
// Only move between destinations. Filtering, language changes and playback
// rebuild parts of the same view and must not restart a page entrance.
const panelMotion = window.matchMedia('(prefers-reduced-motion: no-preference)')
let panelKey = '',
  panelEntrance
panelMotion.addEventListener('change', () => panelEntrance?.cancel())
function enterPanel() {
  const key =
    section ||
    (activeStory?.hash ??
      (classMode
        ? `${classMode}:${classIndex}`
        : [landing, m.id, profile, a?.id, b?.id, passage?.id].join(':')))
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
  const active = section || (activeStory || classMode ? 'learn' : 'explore')
  mainNav.setAttribute('aria-label', say('Main navigation', 'Navigasi utama'))
  const tabs = [
    [
      'explore',
      say('Explore', 'Jelajahi'),
      'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM3 12h18M12 2Q3 12 12 22Q21 12 12 2Z',
    ],
    ['learn', say('Learn', 'Belajar'), 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1V20'],
    [
      'play',
      say('Play', 'Main'),
      'M7 6h10q3 0 4 5l1 7q-1 4-6-2H8q-5 6-6 2l1-7q1-5 4-5ZM6 11h4m-2-2v4m8-1h.3m1.7-2h.3',
    ],
    ['library', say('My World', 'Duniaku'), 'M5 3h14v18l-7-5-7 5Z'],
  ]
  const tabKey = active + ':' + isIndonesian()
  if (mainNav.dataset.tabs !== tabKey) {
    mainNav.dataset.tabs = tabKey
    mainNav.innerHTML = join(
      tabs.map(
        ([id, label, icon]) =>
          `<button id="${id}" ${id === active ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${icon}"/></svg>${label}</button>`,
      ),
    )
  }
  $('.main').hidden = !!section
  $('#topics').hidden = !!section
  hub.hidden = !section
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
  const label = document.getElementById(section).textContent
  hub.innerHTML = `<h1 tabindex="-1">${esc(label)}</h1><div id="sectionBody"></div>`
  const body = $('#sectionBody')
  if (section === 'library') refreshLibrary()
  if (section === 'learn') body.innerHTML = learningPage()
}
function openSection(id) {
  if (section === id) {
    render()
    restoreSection()
    return
  }
  const before = state(id)
  write(false, before)
  if (!section && !classMode && !activeStory) parked = { hash: route(), position: before }
  history.pushState(null, '', id === 'library' ? '#my-world' : '#' + id)
  load(null)
  write()
}
function restoreSection(s) {
  const focus = s?.id && document.getElementById(s.id)
  ;(focus || $('#hub h1')).focus({ preventScroll: true })
  scrollTo(0, s?.y || 0)
}
function leaveSection() {
  if (!section && !activeStory && !classMode) return scrollTo(0, 0)
  write(false, state('explore'))
  history.pushState(null, '', parked?.hash || '#home')
  load(parked?.position)
  write()
}
function learningPage() {
  const indonesia = byID.get('IDN').f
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
        <text y="6" font-size="17" font-weight="680" fill="white" text-anchor="middle" stroke="none">${esc(name(byID.get('IDN')))}</text>
      </g>
    </svg>
    <span class="featureText"><small>${say('Featured story', 'Cerita pilihan')} · 2024–25</small>
    <strong>${say(...storyBook.nickel)}</strong>
    ${say('Do the biggest nickel producers also have the largest reserves?', 'Apakah produsen nikel terbesar juga punya cadangan terbanyak?')}
    <b>${say('Read in 3 steps', 'Baca dalam 3 langkah')} <span aria-hidden="true">→</span></b></span></button>
  <div class="learnGrid"><div><section aria-labelledby="activityHeading">
    <h2 id="activityHeading">${say('Guided activities', 'Kegiatan terpandu')}</h2>
    ${studyEntry()}${storyEntry()}
    <button class="sug" id="studyWeek" aria-haspopup="dialog">${say('This week’s comparisons', 'Perbandingan pekan ini')} <b>→</b></button>
    ${classroomEntry()}
  </section><section aria-labelledby="changesHeading">
    <h2 id="changesHeading">${say('See what changed', 'Lihat perubahannya')}</h2>${eraEntry()}${timeEntry()}
  </section></div><div>${lessons()}${dailyPick()}</div></div>`
}
function refreshLibrary() {
  const focused = document.activeElement
  if (!studyRead) readStudy()
  const { xp, streak, day } = studyState.play
  const openPassport = $('#passport')?.open
  $('#sectionBody').innerHTML = `<div class="worldGrid">
    <div>${passport()}<section class="savedViews" aria-labelledby="watchHeading">
      <h2 id="watchHeading">${say('Watchlist', 'Daftar pantauan')} · ${watchlist.length}</h2>
      ${libraryBody()}
      <div class="btns">
        ${watchlist.length ? '' : `<button class="solid" id="directory" aria-haspopup="dialog">${say('Find a country', 'Cari negara')} →</button>`}
        <button class="pill" id="restore" aria-haspopup="dialog">${say('Open view code', 'Buka kode tampilan')}</button>
      </div>
    </section>
    <div id="suggestions" hidden></div></div>
    <section class="study worldProgress" aria-labelledby="progressHeading"><div class="scoreHeading"><h2 id="progressHeading">${say('Your progress', 'Kemajuanmu')}</h2>
      <strong id="playStats">${xp} XP · ${say('Streak', 'Hari beruntun')}: ${playDay() - day > 1 ? 0 : streak}</strong></div>
      <div id="studyProgress"></div>
    </section>
    <div class="worldActivity"></div>
  </div>`
  // Reuse the watchlist dialog’s validated rows, but keep tab counters separate from saved progress.
  const counters = $('.savedViews > .section')
  counters.append($('#forget'))
  $('.worldActivity').append(counters, $('#usage'))
  if ($('#chooseStamp')) $('#chooseStamp').onclick = () => actions.directory()
  else if (openPassport) $('#passport').open = true
  updateSuggestions()
  renderProgress()
  if (focused.dataset.remove !== undefined) {
    const buttons = hub.querySelectorAll('[data-remove]')
    const target = buttons[focused.dataset.remove] || buttons[buttons.length - 1] || $('#restore')
    target.focus()
  } else if (focused.id) document.getElementById(focused.id)?.focus({ preventScroll: true })
}
function showUtilities() {
  const hosted = location.protocol !== 'file:' && $('link[rel=canonical]')
  dialog(
    'utilities',
    say('About Worlens', 'Tentang Worlens'),
    `<section class="study"><p>${say('Each figure has a date. Check its source to see what it covers.', 'Setiap angka disertai tanggal. Periksa sumbernya untuk mengetahui cakupannya.')}</p>
 <button class="sug" id="about">${say('Sources & definitions', 'Sumber & definisi')} <b>→</b></button>
 ${hosted ? '<a class="sug" href="./api/v1/">Data &amp; API →</a><a class="sug" href="https://github.com/andikadeveloper/worlens" rel="noreferrer" target="_blank">GitHub ↗</a>' : ''}
 <p>${say('You can explore without an account. Find saved views and manage your progress in My World.', 'Jelajahi atlas tanpa akun. Buka Duniaku untuk melihat simpanan dan mengatur kemajuan belajar.')}</p></section>`,
  )
}
function mapScale() {
  // The closed scale is rounded. Only use inclusive ranges with integer counts.
  if (
    timeBase ||
    profile ||
    mode !== 'output' ||
    !['population', 'nickel'].includes(m.id) ||
    cut.length !== 3 ||
    listed.some((p) => !Number.isSafeInteger(num(p)) || num(p) <= 0)
  )
    return
  const people = m.id === 'population'
  const unit = people ? say('People', 'Penduduk') : say('tonnes', 'ton')
  const label = people
    ? say('Population ranges in people', 'Rentang jumlah penduduk')
    : say('Nickel production ranges in tonnes', 'Rentang produksi nikel dalam ton')
  const key = $('#legend')
  const labels = cut.map((n) => nf(n))
  const ranges = [
    say('Below ', 'Di bawah ') + labels[0],
    ...cut.slice(0, 2).map((n, i) => `${labels[i]}–${nf(cut[i + 1] - 1)}`),
    '≥ ' + labels[2],
  ]
  key.innerHTML = `<details><summary aria-label="${label}">
  <span class="scale">${join(cut.map((n) => `<span>${esc(short(n))}</span>`))}</span>
  <span class="absent"><i style="--tone:${tone[0]}"></i>${say('No data', 'Tanpa data')}</span></summary>
  <div class="limits"><b>${unit} · ${esc(period)}</b>${join(ranges.map((label, i) => `<span><i style="--tone:${tone[i + 2]}"></i>${esc(label)}</span>`))}</div></details>`
  key.querySelector('.scale').style.backgroundImage = `linear-gradient(to right,${tone
    .slice(2)
    .map((color, i) => `${color} ${i * 25}% ${(i + 1) * 25}%`)
    .join(',')})`
}
function openingReader() {
  const first = prior(null)[0],
    total = num(null),
    base = num(null, first)
  const growth = (total / base - 1) * 100
  const leaders = listed
    .slice(0, 5)
    .map(
      (p) =>
        `<button id="lead-${p.id}" data-id="${p.id}"><small>${listed.findIndex((q) => num(q) === num(p)) + 1}</small><span>${pretty(p)}</span><i aria-hidden="true"><i style="width:${(100 * num(p)) / num(listed[0])}%"></i></i><strong>${esc(cell(p))}</strong></button>`,
    )
  reader.innerHTML = `<div class="worldHeading split"><h2>${say('World population', 'Penduduk dunia')}</h2><small>${say(period + ' estimate', 'Estimasi ' + period)}</small></div>
  <div class="worldFigure">${why('value', null, fixed(total / 1e9, 2) + say(' billion', ' miliar'))}${why('change', null, (growth > 0 ? '+' : '') + percent(growth, 1) + say(' since ', ' sejak ') + esc(first))}</div>
  <p class="worldSource">${esc(m.source)}</p>
  ${trend(null)}
  <h3 id="popRanks">${say('Most populous countries', 'Negara berpenduduk terbanyak')}</h3>
  <div id="leaders">${join(leaders)}</div>
  <details id="rankings"><summary>${say('Browse rankings · ' + listed.length + ' places', 'Lihat peringkat · ' + listed.length + ' wilayah')}</summary>${countryList()}</details>
  <details id="readingKey"><summary>${say('About these figures', 'Tentang angka ini')}</summary><p>${esc(m.definition)}</p><p class="hint">${esc(m.scope)}</p>${why('coverage', null, listed.length + say(' places listed', ' wilayah tercantum'))}</details>
 <details id="connectionsGroup"><summary>${say('Trade & supply chains', 'Perdagangan & rantai pasok')}</summary><button id="connections" class="sug">${say('Explore trade', 'Jelajahi perdagangan')} · 2024 →</button><button id="network" class="sug">${say('What if supply falls?', 'Bagaimana jika pasokan berkurang?')} →</button></details>
 <div class="split"><button id="surprise" class="plain">${say('Surprise me', 'Topik acak')} ↗</button><button class="plain" id="notes">Sources & notes</button></div>
 <details id="homeTools"><summary>${say('Save, share or open a view', 'Simpan, bagikan, atau buka tampilan')}</summary><div class="btns"><button id="save" class="plain">Save view</button><button id="shareview" class="plain">Share</button><button id="restore" class="plain">Open saved view</button></div></details>`
  reader.prepend(promptBox)
  // Keep the entire annual table and trend within reach on compact screens.
  const chart = reader.querySelector('.trend')
  const table = chart.querySelector('details')
  $('#rankings').after(table)
  table.className = 'yearsTable'
  table.querySelector('summary').after(chart.cloneNode(true))
  table.querySelector('.trend').classList.add('compactTrend')
}
