import type { OilCore, Place } from './reader-types.ts'
import type { createReader } from './reader.ts'
import {
  numericReading,
  type createFacts,
  type ReadingCatalog,
  type ReadingCore,
  type ReadingTools,
} from './facts.ts'
import { say } from './locale.ts'

interface LearnDeps {
  coreApi: ReadingCore &
    Pick<OilCore, 'amount'> & {
      readonly passage?: { id: string } | null
      $(selector: '#days' | '#divert'): HTMLInputElement
      $(selector: '#begin' | '#end'): HTMLSelectElement
      $(selector: '#outcome' | '#feedback' | '#nextquiz' | '#interval-result'): HTMLElement
    }
  readerApi: Pick<ReturnType<typeof createReader>, 'pretty' | 'select' | 'content'>
  exploreApi: Pick<
    ReadingTools,
    'records' | 'war' | 'num' | 'has' | 'nf' | 'short' | 'join' | 'link' | 'refs' | 'eyebrow'
  > & {
    oil(): boolean
    onRoutes(): boolean
  }
  factsApi: Pick<ReturnType<typeof createFacts>, 'signed' | 'citation'>
}
interface LearnCallbacks {
  readonly atlasApi: { dialog(mode: 'info' | 'quiz', title: string, html: string): void }
  readonly discoverApi: { readonly today: number; answers: number; rightAnswers: number }
}

export function createLearn(
  { catalog, sample }: { catalog: ReadingCatalog; sample: boolean },
  { coreApi, readerApi, exploreApi, factsApi }: LearnDeps,
  late: LearnCallbacks,
) {
  const { $, esc, places, amount } = coreApi
  const { content, pretty, select } = readerApi
  const { oil, records, war, onRoutes, has, nf, short, join, link, refs, eyebrow } = exploreApi
  const num = numericReading(exploreApi.num)
  const { signed, citation } = factsApi
  function lessons() {
    return `<section class="lessons">${eyebrow('Try a question')}
 ${catalog.renewables ? `<button class="sug" id="askPower" data-view="#topic=renewables&amp;year=2025">${say('Who produces the most renewable electricity?', 'Siapa produsen listrik terbarukan terbesar?')} <b>→</b></button>` : ''}
 <button class="sug" id="hormuz">What if the Strait of Hormuz closed? <b>→</b></button>
 ${catalog.gdp && catalog.population ? '<button class="sug" data-view="#topic=gdp&country=JPN&vs=IDN&year=2025">How can fewer people produce more GDP? <b>→</b></button>' : ''}
 <button class="sug" id="fuelTrip">How many fuel tanks could a day’s oil fill? <b>→</b></button>
 </section>`
  }
  function experiment() {
    late.atlasApi.dialog(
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
    if (!sample || coreApi.profile) return ''
    if (onRoutes() && coreApi.passage?.id === 'hormuz')
      return '<button class="sug" id="hormuz">Try a closure scenario →</button>'
    if (!coreApi.a || !has(coreApi.a)) return ''
    if (coreApi.m.id === 'gdp' && coreApi.b && has(coreApi.b) && catalog.population) {
      const people = (p: Place) => num(p, coreApi.period, catalog.population)
      if (!(people(coreApi.a) > 0 && people(coreApi.b) > 0)) return ''
      const pair = [coreApi.a, coreApi.b].sort((x, y) => people(x) - people(y)),
        [x, y] = pair
      return `<section class="summary"><h3>People × output per person</h3>${join(pair.map((p) => `<p>${pretty(p)} · ${short(people(p))} people × $${nf(num(p) / people(p), 0)} ≈ $${short(num(p))}</p>`))}${people(x) < people(y) && num(x) > num(y) ? `<p>${pretty(x)} had fewer residents but enough extra output per person to outweigh the difference in population.</p>` : ''}<small>Current US dollars, ${esc(coreApi.period)}. GDP per resident here is GDP divided by population, not a paycheck or a measure of how evenly income is shared. Exchange rates also affect dollar comparisons.</small>${refs([coreApi.m, catalog.population].map((t) => ({ url: t.url, label: t.title })))}</section>`
    }
    return ''
  }
  function quiz() {
    const pool = ['oil', 'population', 'gdp', 'nickel', 'gold', 'coal', 'gdp-per-capita']
      .map((k) => catalog[k])
      .filter((t) => t && places.filter((p) => num(p, t.years.at(-1), t) > 0).length >= 3)
    const seed = late.discoverApi.today + late.discoverApi.answers,
      t = pool[seed % pool.length],
      y = t.years.at(-1)
    const ranked = places
      .filter((p) => num(p, y, t) > 0)
      .sort((p, q) => num(q, y, t) - num(p, y, t))
    const p = ranked[seed % Math.min(10, ranked.length - 1)],
      others = ranked.filter((r) => num(r, y, t) !== num(p, y, t))
    const peer = others[(seed * 13) % others.length],
      pair = seed % 2 ? [p, peer] : [peer, p]
    late.atlasApi.dialog(
      'quiz',
      'Two places, one question',
      `${eyebrow(t.title + ' · ' + y)}<h3>Which had the higher reading?</h3><div class="btns">${join(pair.map((r) => `<button class="pill" data-answer="${r.id}">${pretty(r)}</button>`))}</div><div id="feedback" role="status"></div>`,
    )
    content.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach((btn) => {
      btn.onclick = () => {
        const winner = num(p, y, t) > num(peer, y, t) ? p : peer,
          ok = btn.dataset.answer === winner.id
        content
          .querySelectorAll<HTMLButtonElement>('[data-answer]')
          .forEach((b) => (b.disabled = true))
        late.discoverApi.answers++
        if (ok) late.discoverApi.rightAnswers++
        $('#feedback').innerHTML =
          `<p><b>${ok ? 'Correct.' : 'The higher reading was for'} ${pretty(winner)}${ok ? ' had the higher reading.' : '.'}</b></p>${join(pair.map((r) => `<p>${pretty(r)}: ${t.id === 'oil' ? esc(amount(num(r, y, t))) + ' barrels/day' : nf(num(r, y, t), 6) + ' ' + esc(t.unit)}</p>`))}<p>${esc(t.definition)}</p><p>${link(t.url, 'Source: ' + t.source)}</p><p>${late.discoverApi.rightAnswers} correct out of ${late.discoverApi.answers} this session.</p><div class="btns"><button class="solid" id="nextquiz">Next question</button><button class="pill" data-view="#topic=${t.id}&year=${y}&country=${p.id}&vs=${peer.id}">Compare →</button></div>`
        $('#nextquiz').focus()
      }
    })
  }
  function commonYears() {
    if (coreApi.profile || records() || (war() && coreApi.a)) return []
    return coreApi.m.years.filter((y) => has(coreApi.a, y) && (!coreApi.b || has(coreApi.b, y)))
  }
  function interval() {
    const years = commonYears(),
      opts = years.map<[string, string]>((y) => [y, y]),
      end =
        years.includes(coreApi.period) && years[0] !== coreApi.period
          ? coreApi.period
          : years.at(-1)
    late.atlasApi.dialog(
      'info',
      'Compare periods',
      `${eyebrow(coreApi.m.title)}<div class="assumptions"><label>From ${select('begin', opts.slice(0, -1), years[0], 'From period')}</label><label>To ${select('end', opts.slice(1), end, 'To period')}</label></div><div id="interval-result" role="status"></div><small>Only periods with data for both endpoints are available. Figures use the original measure, before rounding. This comparison does not establish cause.</small>${citation(coreApi.a)}`,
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
        (coreApi.b ? [coreApi.a, coreApi.b] : [coreApi.a]).map((p) => {
          const first = num(p, from),
            last = num(p, to),
            diff = last - first,
            rate = coreApi.m.unit.includes('%'),
            scale = oil() ? 1000 : 1
          const unit = oil() ? 'barrels/day' : esc(coreApi.m.unit)
          const label = (n: number) => (oil() ? esc(amount(n)) : nf(n, 5))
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

  return { lessons, experiment, lessonContext, quiz, commonYears, interval }
}
