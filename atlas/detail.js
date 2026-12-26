// The map owns these live nodes on home, story and classroom views. Return
// them before navigation clears the reader or refreshes the map legend.
function restoreReading() {
  if (reader.contains($('#stats'))) $('.left').append($('#stats'), $('#reader .note'))
}

// Assemble once, after the reader and its optional lessons have rendered.
// Move existing controls: the square PNG button has its own click handler.
function organizeReader() {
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
  else if (!a && canPair()) {
    more.insertAdjacentHTML('beforebegin', '<button id="compare" class="solid">Compare +</button>')
    $('#compare').onclick = startComparison
  }

  const save = reader.querySelector('#save')
  const notes = reader.querySelector('#notes')
  const heading = save.closest('.split') || reader.querySelector(':scope > .kicker')
  notes.className = 'plain'
  notes.textContent = 'Sources & notes'
  save.textContent = say('Save view code', 'Simpan kode tampilan')
  $('#shareview').after(save, $('#restore'))
  more.querySelector('.btns').append(...reader.querySelectorAll('#factCard, #classFact'))
  const tools = more.parentElement
  // Reference-only topics have no observation for the selected place. Keep
  // their reference label attached to the value, not the country name.
  const reference = reader.querySelector(':scope > .measure')
  if (reference || a) countryHeading(heading, tools, reference)
  else topicHeading(heading, tools)
  if (tools.querySelector('#compare')) {
    tools.insertAdjacentHTML('afterend', '<div class="readerPath split"></div>')
    tools.nextElementSibling.append(notes)
  } else {
    tools.classList.add('readerPath', 'split')
    more.before(notes)
  }
  for (const row of reader.querySelectorAll('.btns:empty')) row.remove()
  const trend = reader.querySelector('div.trend')
  if (trend) labelTrend(trend)

  // Place the next step after the observation and its evidence. Oil renders
  // its chart inside a section; other topics use a separate trend and definition.
  const links = reader.querySelectorAll(
    '#model, #perPerson, #passages, #hormuz, #trade, #continueTrip',
  )
  if (!links.length) return
  const next = document.createElement('div')
  next.className = 'btns readerSteps'
  next.append(...links)
  if (profile) $('#background').after(next)
  else reader.querySelector('#profile, #list').before(next)
}

function readingDate(p) {
  if (war()) return say(`${period} records`, `Catatan ${period}`)
  if (oil()) return say(`${period} average`, `Rata-rata ${period}`)
  if (!records() && has(p) && (timeEstimate(p, period) || m.id === 'population'))
    return say(`${period} estimate`, `Estimasi ${period}`)
  return period
}

function topicHeading(heading, tools) {
  const stats = $('#stats')
  const source = $('.left .note')
  const value = stats.querySelector('[data-why=value], [data-explain=volume]')
  const coverage = stats.querySelector('[data-why=coverage], [data-explain=count]')
  const label = oil()
    ? say('The global picture', 'Gambaran dunia')
    : value
      ? say('Worldwide', 'Seluruh dunia')
      : say('Coverage', 'Cakupan')
  heading.insertAdjacentHTML(
    'beforebegin',
    `<div class="readerTitle"><h2>${label}</h2><small>${esc(readingDate(null))}</small></div>`,
  )
  heading.replaceWith(stats)
  // Read amount, change, credit, then coverage in the same order as Tab.
  if (!oil()) source.textContent = m.source
  stats.append(source)
  if (value && coverage) stats.append(coverage.parentElement)
  const scope = reader.querySelector(':scope > .hint')
  if (war() && scope) stats.after(scope, tools)
  else stats.after(tools)
}

// Keep the full topic in the accessible name of the back button. The map
// already has that title, so the reader can lead with the place and date.
function countryHeading(heading, tools, reference) {
  const title = reference ? document.createElement('h2') : reader.querySelector('h2')
  if (reference) title.textContent = say('World reference', 'Acuan dunia')
  reader.querySelector(':scope > .kicker')?.remove()
  heading.querySelector('.kicker')?.remove()
  heading.className = 'readerTitle'
  const back = heading.querySelector('.back')
  if (back) back.innerHTML = `<span class="visuallyHidden">${esc(back.textContent)}</span>`
  const date = document.createElement('small')
  date.textContent = profile
    ? `${say('Place profile', 'Profil wilayah')} · ${a.id}`
    : b
      ? period
      : readingDate(reference ? null : a)
  heading.append(title, date)
  const source = $('.left .note')
  const stats = $('#stats')
  if (profile) {
    heading.after(source, stats, tools)
    return
  }
  if (!oil()) source.textContent = `${m.source} · ${m.title}`
  const lead = reader.querySelector('.lede')
  const pair = reader.querySelector('.pair')
  const primary = lead?.querySelector('.fact')
  const gap = reader.querySelector('[data-why=gap], [data-explain=gap]')
  if (primary) {
    primary.after(source)
    const amount = primary.querySelector('.amount')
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
  section.innerHTML = `<h3>${label} · ${esc(period)}</h3>`
  section.append(stats)
  if (m.scope && !reference && !oil() && !(m.rankable === false && primary))
    section.insertAdjacentHTML('beforeend', `<p class="hint">${esc(m.scope)}</p>`)
  const end = reader.querySelector('#profile, .view')
  end.before(section)
}

// Keep precise observations in the calculation. Spell out millions only
// when the shorter amount is exact; never round a small positive to zero.
function singleMetric(p, v) {
  const millions = m.unit === 'tonnes' && v >= 1e6 && v % 1000 === 0
  const amount = millions
    ? localNumber(v / 1e6, 3) + say(' million', ' juta')
    : Math.abs(v) > 1e11
      ? short(v)
      : nf(v)
  const value = why(
    'value',
    p,
    `<span class="amount">${esc(amount)}</span> <span class="subtle">${esc(m.unit)}</span>`,
    'What does it mean?',
  )
  const share =
    shares() && v >= 0
      ? why(
          'share',
          p,
          `<b>${fraction(v, num(null))}</b> ${m.id === 'nickel' ? 'of world output' : say('of world total', 'dari total dunia')}`,
          'How?',
        )
      : ''
  const first = prior(p)[0]
  let change = ''
  if (first) {
    let delta = changeOf(p)
    if (m.unit === 'tonnes' && num(p, first) > 0 && v >= 0) {
      const rate = ((v - num(p, first)) * 100) / num(p, first)
      delta = (rate > 0 ? '+' : '') + localNumber(rate, 2) + '%'
    }
    change = why('change', p, `<b>${delta}</b> since ${esc(first)}`, 'Why?')
  }
  const rank = listed.findIndex((q) => num(q) === v) + 1
  const position =
    m.rankable === false
      ? `<small>${esc(m.scope)}</small>`
      : why(
          'rank',
          p,
          `<b>${rank} ${say('of', 'dari')} ${listed.length}</b> ${say('listed places', 'wilayah tercantum')}`,
        )
  return `<div class="measure">${value}${share}${change}${position}</div>`
}

// A paired trend plots two series. Use the same first and last periods as
// its table (including any missing cells), rather than labeling just line one.
function labelTrend(trend) {
  const dates = [...trend.querySelectorAll('button[data-period-point]')]
  const selected = dates.find((button) => button.dataset.periodPoint === period)
  if (selected) {
    selected.setAttribute('aria-current', 'true')
    selected.closest('tr').classList.add('on')
  }
  const label = trend.querySelector('.kicker')
  if (b) label.textContent = `${say('Trend', 'Tren')} · ${m.unit}`
  if (selected) label.append(` · ${period}`)
  if (!b) return
  const first = dates[0].dataset.periodPoint
  const last = dates.at(-1).dataset.periodPoint
  trend.querySelector('.split').innerHTML =
    `<small>${esc(first)}</small><small>${esc(last)}</small>`
  const legend = trend.querySelector('.hint')
  legend.className = 'seriesKey'
  legend.innerHTML = join(
    [a, b].map(
      (p) =>
        `<span>${esc(short(num(p, first)))}</span><b>${pretty(p)}</b><span>${esc(short(num(p, last)))}</span>`,
    ),
  )
}

// A world view has no first country yet. Reuse the searchable pair picker
// (including its eligibility filter), then hand off to normal country Compare.
function startComparison(event) {
  event.stopPropagation()
  dialog('pair', say('Choose the first country', 'Pilih negara pertama'))
  function pickFirst(e) {
    const row = e.target.closest('[data-id]')
    if (!row || dialogMode !== 'pair' || a) return
    e.stopPropagation()
    content.removeEventListener('click', pickFirst)
    choose(byID.get(row.dataset.id), 'compare')
    actions.compare()
  }
  content.addEventListener('click', pickFirst)
  modal.addEventListener('close', () => content.removeEventListener('click', pickFirst), {
    once: true,
  })
}
