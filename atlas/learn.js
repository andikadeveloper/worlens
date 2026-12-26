function lessons() {
  return `<section class="lessons"><div class="split">${eyebrow('Try a question')}<button class="pill" id="quiz">Take a quiz</button></div>
 ${catalog.nickel ? '<button class="sug" data-view="#topic=nickel&country=IDN&year=2025">How much nickel comes from Indonesia? <b>→</b></button>' : ''}
 <button class="sug" id="hormuz">What if the Strait of Hormuz closed? <b>→</b></button>
 ${catalog.gdp && catalog.population ? '<button class="sug" data-view="#topic=gdp&country=JPN&vs=IDN&year=2025">How can fewer people produce more GDP? <b>→</b></button>' : ''}
 <button class="sug" id="fuelTrip">How many fuel tanks could a day’s oil fill? <b>→</b></button>
 </section>`
}
function experiment() {
  dialog(
    'info',
    'A pause at Hormuz',
    `${eyebrow('Scenario · not a forecast')}<p>In the first half of 2025, oil shipments through the strait averaged 20.9 million barrels a day. What if traffic at that historical rate stopped?</p>
 <div class="assumptions"><label>Days closed<input id="days" min="1" max="365" type="number" value="1"></label><label>Rerouted (%)<input id="divert" min="0" max="100" type="number" value="0"></label></div>
 <div id="outcome" class="summary" role="status"></div>
 <p>The rerouted share is your assumption. Pipelines have limits. Delays, storage and other supplies mean this is not a prediction of lost production or prices.</p>
 <p>${link(catalog.routes.url, 'EIA · Table 3, oil flows based on Vortexa tanker data')}</p>
 <button id="see-route" class="solid" data-view="#topic=routes&route=hormuz">See the passage →</button>`,
  )
  const days = $('#days'),
    divert = $('#divert'),
    out = $('#outcome')
  function compute() {
    const n = days.valueAsNumber,
      share = divert.valueAsNumber
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 365 ||
      !Number.isInteger(share) ||
      share < 0 ||
      share > 100
    ) {
      out.textContent = 'Enter whole days (1–365) and a rerouted share from 0 to 100%.'
      return
    }
    out.innerHTML = `<h3>${nf((20.9 * n * (100 - share)) / 100)} million barrels</h3><p>would need to wait or find another route.</p><div class="bar"><i style="width:${100 - share}%"></i></div><small>20.9 million × ${n} ${n === 1 ? 'day' : 'days'} × ${100 - share}% not rerouted</small>`
  }
  days.oninput = divert.oninput = compute
  compute()
}
function lessonContext() {
  if (!sample || profile) return ''
  if (onRoutes() && passage?.id === 'hormuz')
    return '<button class="sug" id="hormuz">Try a closure scenario →</button>'
  if (!a || !has(a)) return ''
  if (
    m.id === 'nickel' &&
    a.id === 'IDN' &&
    !b &&
    ['2024', '2025'].includes(period) &&
    num(null) > 0
  ) {
    const percent = (100 * num(a)) / num(null)
    return `<section class="summary"><h3>Indonesia’s share</h3><p>${nf(num(a))} ÷ ${nf(num(null))} tonnes worldwide ≈ ${nf(percent, 1)}% of mined nickel content in ${period}.</p><div class="bar"><i style="width:${percent}%"></i></div><p>In 2024, demand from new and existing processing plants pushed up mine output, according to USGS. That explains part of the history, not how much each factor contributed to the ${period} share.</p>${link(m.url, 'USGS · mine production')} · ${link('https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf', '2024 Minerals Yearbook · Indonesia')}</section>`
  }
  if (m.id === 'gdp' && b && has(b) && catalog.population) {
    const people = (p) => num(p, period, catalog.population)
    if (!(people(a) > 0 && people(b) > 0)) return ''
    const pair = [a, b].sort((x, y) => people(x) - people(y)),
      [x, y] = pair
    return `<section class="summary"><h3>People × output per person</h3>${join(pair.map((p) => `<p>${pretty(p)} · ${short(people(p))} people × $${nf(num(p) / people(p), 0)} ≈ $${short(num(p))}</p>`))}${people(x) < people(y) && num(x) > num(y) ? `<p>${pretty(x)} had fewer residents but enough extra output per person to outweigh the difference in population.</p>` : ''}<small>Current US dollars, ${esc(period)}. GDP per resident here is GDP divided by population, not a paycheck or a measure of how evenly income is shared. Exchange rates also affect dollar comparisons.</small>${refs([m, catalog.population].map((t) => ({ url: t.url, label: t.title })))}</section>`
  }
  return ''
}
function quiz() {
  const pool = ['oil', 'population', 'gdp', 'nickel', 'gold', 'coal', 'gdp-per-capita']
    .map((k) => catalog[k])
    .filter((t) => t && places.filter((p) => num(p, t.years.at(-1), t) > 0).length >= 3)
  const seed = today + answers,
    t = pool[seed % pool.length],
    y = t.years.at(-1)
  const ranked = places.filter((p) => num(p, y, t) > 0).sort((p, q) => num(q, y, t) - num(p, y, t))
  const p = ranked[seed % Math.min(10, ranked.length - 1)],
    others = ranked.filter((r) => num(r, y, t) !== num(p, y, t))
  const peer = others[(seed * 13) % others.length],
    pair = seed % 2 ? [p, peer] : [peer, p]
  dialog(
    'quiz',
    'Two places, one question',
    `${eyebrow(t.title + ' · ' + y)}<h3>Which had the higher reading?</h3><div class="btns">${join(pair.map((r) => `<button class="pill" data-answer="${r.id}">${pretty(r)}</button>`))}</div><div id="feedback" role="status"></div>`,
  )
  content.querySelectorAll('[data-answer]').forEach((btn) => {
    btn.onclick = () => {
      const winner = num(p, y, t) > num(peer, y, t) ? p : peer,
        ok = btn.dataset.answer === winner.id
      content.querySelectorAll('[data-answer]').forEach((b) => (b.disabled = true))
      answers++
      if (ok) rightAnswers++
      $('#feedback').innerHTML =
        `<p><b>${ok ? 'Correct.' : 'The higher reading was for'} ${pretty(winner)}${ok ? ' had the higher reading.' : '.'}</b></p>${join(pair.map((r) => `<p>${pretty(r)}: ${t.id === 'oil' ? esc(amount(num(r, y, t))) + ' barrels/day' : nf(num(r, y, t), 6) + ' ' + esc(t.unit)}</p>`))}<p>${esc(t.definition)}</p><p>${link(t.url, 'Source: ' + t.source)}</p><p>${rightAnswers} correct out of ${answers} this session.</p><div class="btns"><button class="solid" id="nextquiz">Next question</button><button class="pill" data-view="#topic=${t.id}&year=${y}&country=${p.id}&vs=${peer.id}">Compare →</button></div>`
      $('#nextquiz').focus()
    }
  })
}
function commonYears() {
  if (profile || records() || (war() && a)) return []
  return m.years.filter((y) => has(a, y) && (!b || has(b, y)))
}
function interval() {
  const years = commonYears(),
    opts = years.map((y) => [y, y]),
    end = years.includes(period) && years[0] !== period ? period : years.at(-1)
  dialog(
    'info',
    'Compare periods',
    `${eyebrow(m.title)}<div class="assumptions"><label>From ${select('begin', opts.slice(0, -1), years[0], 'From period')}</label><label>To ${select('end', opts.slice(1), end, 'To period')}</label></div><div id="interval-result" role="status"></div><small>Only periods with data for both endpoints are available. Figures use the original measure, before rounding. This comparison does not establish cause.</small>${citation(a)}`,
  )
  const start = $('#begin'),
    finish = $('#end'),
    out = $('#interval-result')
  function update() {
    const from = start.value,
      to = finish.value
    if (years.indexOf(from) >= years.indexOf(to)) {
      out.textContent = 'Choose an end period after the beginning.'
      return
    }
    out.innerHTML = join(
      (b ? [a, b] : [a]).map((p) => {
        const first = num(p, from),
          last = num(p, to),
          diff = last - first,
          rate = m.unit.includes('%'),
          scale = oil() ? 1000 : 1
        const unit = oil() ? 'barrels/day' : esc(m.unit)
        const label = (n) => (oil() ? esc(amount(n)) : nf(n, 5))
        const pct =
          !rate && first > 0 && last >= 0
            ? nf((100 * diff) / first, 2).replace('-', '−') + '%'
            : null
        return `<section class="summary"><h3>${p ? pretty(p) : 'World'}</h3><p>${label(first)} → ${label(last)} ${unit}</p><p><strong>${signed(diff * scale)} ${rate ? 'percentage points' : unit}</strong>${pct ? ' · ' + pct : !rate && !first ? ' · no percentage from zero' : ''}</p></section>`
      }),
    )
  }
  start.onchange = finish.onchange = update
  update()
}
