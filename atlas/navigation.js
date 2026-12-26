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
function navigation() {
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
  mainNav.innerHTML = join(
    tabs.map(
      ([id, label, icon]) =>
        `<button id="${id}" ${id === active ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${icon}"/></svg>${label}</button>`,
    ),
  )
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
  return `<div class="spread"><section>
  <button id="featured" class="feature">${eyebrow(say('Featured story · 2024–25', 'Cerita pilihan · 2024–25'))}<strong>${say('Indonesia’s nickel mines', 'Tambang nikel Indonesia')}</strong>${say('Do the countries that mine the most nickel also hold the largest reserves?', 'Apakah negara penghasil nikel terbesar juga memiliki cadangan terbanyak?')}<span>${say('Follow the story', 'Ikuti ceritanya')} →</span></button>
  ${storyEntry()}${studyEntry()}<button class="sug" id="studyWeek">${say('Weekly world digest', 'Ringkasan dunia mingguan')} <b>→</b></button>${classroomEntry()}</section>
  <section>${lessons()}${dailyPick()}<div class="section">${eyebrow(say('Through time', 'Lintas waktu'))}${eraEntry()}${timeEntry()}</div></section></div>`
}
function refreshLibrary() {
  const focused = document.activeElement
  if (!studyRead) readStudy()
  const { xp, streak, day } = studyState.play
  $('#sectionBody').innerHTML = `<div class="spread"><section><div id="suggestions" hidden></div>
  <h2>${say('Watchlist', 'Daftar pantauan')}</h2><button class="plain" id="restore">Open saved view</button>
  ${libraryBody()}</section><section class="study"><h2>${say('Your progress', 'Kemajuanmu')}</h2>
  <strong id="playStats">${xp} XP · ${say('Streak', 'Hari beruntun')}: ${playDay() - day > 1 ? 0 : streak}</strong>
  ${passport()}<div id="studyProgress"></div></section></div>`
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
    `<section class="study"><p>${say('Explore dated observations, not live updates.', 'Jelajahi data historis, bukan pembaruan langsung.')}</p>
 <button class="sug" id="about">${say('Sources & definitions', 'Sumber & definisi')} <b>→</b></button>
 ${hosted ? '<a class="sug" href="./api/v1/">Data &amp; API →</a><a class="sug" href="https://github.com/andikadeveloper/worlens" rel="noreferrer" target="_blank">GitHub ↗</a>' : ''}
 <p>${say('No account needed. Manage saved views and progress in My World.', 'Tidak perlu akun. Kelola tampilan tersimpan dan kemajuan di Duniaku.')}</p></section>`,
  )
}
function openingReader() {
  reader.innerHTML = `<p class="story">${esc(m.definition)}</p>${trend(null)}
 <details id="rankings"><summary>${say('Rankings by country', 'Peringkat negara')} · ${listed.length}</summary>${countryList()}</details>
 <details id="connectionsGroup"><summary>${say('Trade & supply chains', 'Perdagangan & rantai pasok')}</summary><button id="connections" class="sug">${say('Explore trade', 'Jelajahi perdagangan')} · 2024 →</button><button id="network" class="sug">${say('Connected world · Supply scenarios', 'Dunia terhubung · Skenario pasokan')} →</button></details>
 <div class="split"><button id="surprise" class="plain">${say('Surprise me', 'Topik acak')} ↗</button><button class="plain" id="notes">Sources & notes</button></div>
 <details id="homeTools"><summary>${say('Save, share or open a view', 'Simpan, bagikan, atau buka tampilan')}</summary><div class="btns"><button id="save" class="plain">Save view</button><button id="shareview" class="plain">Share</button><button id="restore" class="plain">Open saved view</button></div></details>`
}
