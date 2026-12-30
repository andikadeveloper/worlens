import type { OilCore, OilReader, Place } from './reader-types.ts'
import type { NumericTopic } from '../../domain/src/registry.ts'
import type { ExploreTopic, TopicRow } from './explore-types.ts'
import { say } from './locale.ts'

interface Conflict {
  readonly names: readonly string[]
  readonly war: boolean
  readonly id: number
  readonly issue: string
  readonly a: string
  readonly b: string
  readonly start: string
}
export interface ReadingTopic extends Pick<
  NumericTopic,
  'id' | 'title' | 'years' | 'unit' | 'source' | 'url' | 'definition' | 'code' | 'rankable'
> {
  readonly kind?: 'conflict' | 'text'
  readonly note?: string
  readonly qual?: string
  readonly terms?: string
  readonly credit?: string
  readonly scope?: string
  readonly detail?: Readonly<Record<string, { note?: string; url?: string }>>
  readonly events?: Readonly<Record<string, readonly Conflict[]>>
}
type CatalogTopic = ReadingTopic & ExploreTopic
export type ReadingCatalog<T extends ReadingTopic = CatalogTopic> = Readonly<Record<string, T>>
export interface ReadingCore extends Pick<OilCore, 'esc' | 'places'> {
  readonly a: Place | null
  readonly b: Place | null
  readonly profile: boolean
  readonly period: string
  readonly m: ReadingTopic
}
export interface ReadingTools<T extends ReadingTopic = CatalogTopic> {
  readonly listed: readonly Place[]
  records(): boolean
  war(): boolean
  data(p: Place): TopicRow | undefined
  num(p: Place | null, year?: string, topic?: T): number | undefined
  has(p: Place | null, year?: string, topic?: T): boolean
  shares(): boolean
  nf(n: number | undefined, digits?: number): string
  short(n: number | undefined, unit?: string): string
  join(rows: string[]): string
  link(url: string | null | undefined, label: string): string
  refs(sources: readonly { label: string; url: string }[]): string
  card(id: string, title?: string): string
  eyebrow(label: string): string
}
interface FactDeps<T extends ReadingTopic> {
  coreApi: ReadingCore &
    Pick<OilCore, 'name'> & {
      $(selector: '#licenses' | '#equivalent'): HTMLElement
      $(selector: '#assumption'): HTMLInputElement | null
    }
  readerApi: Pick<OilReader, 'pretty'>
  exploreApi: ReadingTools<T>
}
interface FactCallbacks {
  readonly atlasApi: { dialog(mode: 'info', title: string, html: string): void }
  readonly timeApi: { readonly timeBase: string | null }
  readonly detailApi?: { singleMetric?(p: Place, v: number): string }
}
type Explanation = 'value' | 'share' | 'change' | 'gap' | 'rank' | 'coverage'
type Assumption = [multiplier: number, divisor: number, label: string, unit: string, caveat: string]

// A sparse series returns undefined. Arithmetic on a missing observation must
// stay non-finite, never a zero (the reader formats non-finite values as —).
export function numericReading<T extends ReadingTopic>(read: ReadingTools<T>['num']) {
  return (p: Place | null, year?: string, topic?: T) => read(p, year, topic) ?? NaN
}

export function createFacts<T extends ReadingTopic>(
  { catalog, sample }: { catalog: ReadingCatalog<T>; sample: boolean },
  { coreApi, readerApi, exploreApi }: FactDeps<T>,
  late: FactCallbacks,
) {
  const { $, esc, places, name } = coreApi
  const { pretty } = readerApi
  const { records, war, data, has, shares, nf, short, join, link, refs, card, eyebrow } = exploreApi
  const num = numericReading(exploreApi.num)
  const flag = (p: Place | null) => (!p ? esc(coreApi.m.qual || '') : ''),
    signed = (n: number) => (n > 0 ? '+' : '') + nf(n),
    deltaUnit = () => (coreApi.m.unit.includes('%') ? 'percentage points' : coreApi.m.unit),
    prior = (p: Place | null) =>
      coreApi.m.years.slice(0, coreApi.m.years.indexOf(coreApi.period)).filter((y) => has(p, y)),
    why = (kind: Explanation, p: Place | null, text: string, hint = '') =>
      `<button class="fact" data-why="${kind}" data-for="${p?.id || 'WORLD'}" aria-haspopup="dialog"><span class="linktext">${text}</span>${hint ? `<span class="ask">${esc(hint)} →</span>` : ''}</button>`,
    fraction = (v: number, total: number) => nf((v * 100) / total, 2) + '%',
    guide = () =>
      `<details><summary>Geography & software</summary><p>Natural Earth 5.1.2 · present-day reference outlines, not a position on borders. Use search for small islands.</p>${$('#licenses').innerHTML}</details>`
  function citation(p: Place | null) {
    const detail = p ? coreApi.m.detail?.[p.n] : undefined,
      t = records() && p ? data(p) : null
    return `<p>${esc(coreApi.m.definition)}</p><p>${esc(detail?.note || coreApi.m.note || '')}</p><p>${link(t?.url || detail?.url || coreApi.m.url, coreApi.m.source)} ${esc(coreApi.m.code || '')}</p><p class="muted">${esc(coreApi.m.credit || '')} ${link(coreApi.m.terms, 'Terms')} · ${sample ? 'Dated observations, not live.' : 'Snapshot 25 Dec 2026 UTC.'} Source links open online. Calculations precede display rounding.</p>`
  }
  function changeOf(p: Place | null) {
    const y = prior(p)[0],
      v = num(p),
      old = num(p, y),
      d = v - old
    if (!y || !Number.isFinite(d)) return ''
    return coreApi.m.unit.includes('%') || old <= 0 || v < 0
      ? signed(d) + ' ' + esc(deltaUnit())
      : signed((100 * d) / old) + '%'
  }
  function trend(p: Place | null, peer: Place | null = null) {
    const ys = coreApi.m.years.filter((y) => has(p, y) || (peer && has(peer, y)))
    if (records() || ys.length < 2) return ''
    // EIA stores oil in thousands. The overview and its endpoints show barrels/day.
    const oil = coreApi.m.id === 'oil'
    const reading = (r: Place | null, year: string) => num(r, year) * (oil ? 1000 : 1)
    const endpoint = (year: string) => short(reading(p, year), oil ? '' : coreApi.m.unit)
    const rows = peer ? [p, peer] : [p],
      vs = rows.flatMap((r) => ys.map((y) => num(r, y))).filter(Number.isFinite),
      min = Math.min(...vs),
      max = Math.max(...vs),
      px = (i: number) => 9 + (288 * i) / (ys.length - 1),
      py = (v: number) => (max === min ? 48 : 85 - (72 * (v - min)) / (max - min)),
      colors = sample ? ['var(--green)', 'var(--copper)'] : ['#145b4e', '#b54f27']
    // Don't fill across missing years, between two series or below zero.
    const adjacent = (y: string, i: number) =>
      coreApi.m.years.indexOf(y) === coreApi.m.years.indexOf(ys[i - 1]) + 1 &&
      (!/^\d{4}$/.test(y) || +y - +ys[i - 1] === 1)
    const area =
      sample && !peer && min >= 0 && max > min && ys.every((y, i) => !i || adjacent(y, i))
        ? `<polygon points="9,85 ${vs.map((v, i) => `${px(i)},${py(v)}`).join(' ')} 297,85"/>`
        : ''
    const zero =
      sample && min < 0 && max > 0
        ? `<line class="zero" x1="8" x2="298" y1="${py(0)}" y2="${py(0)}"/>`
        : ''
    return `<div class="trend">${eyebrow((p ? name(p) : 'Reference') + ' · ' + coreApi.m.unit)}<svg viewBox="0 0 306 101" role="img" aria-label="Trend, readings in the table below">${[13, 49, 85].map((y) => `<path d="M8 ${y}H298" stroke="#d5ded6"/>`).join('')}${area}${zero}${join(
      rows.map((r, j) =>
        join(
          ys.map((y, i) => {
            if (!has(r, y)) return ''
            const cy = py(num(r, y)),
              cx = px(i),
              prev = ys[i - 1]
            return (
              (i && has(r, prev) && adjacent(y, i)
                ? `<path d="M${px(i - 1)} ${py(num(r, prev))}L${cx} ${cy}" stroke="${colors[j]}" stroke-width="2.3"${sample && j ? ' stroke-dasharray="5 3"' : ''}/>`
                : '') +
              `<circle cx="${cx}" cy="${cy}" r="${coreApi.period === y ? 5 : 3}" fill="${colors[j]}"/>`
            )
          }),
        ),
      ),
    )}${join(ys.map((y, i) => `<rect x="${px(i) - Math.min(10, 144 / (ys.length - 1))}" width="${Math.min(20, 288 / (ys.length - 1))}" height="100" fill="transparent" data-period-point="${esc(y)}"><title>${esc(y)} · ${rows.map((r) => nf(reading(r, y))).join(' / ')}</title></rect>`))}</svg><div class="split"><small>${esc(ys[0])} · ${endpoint(ys[0])}</small><small>${esc(ys.at(-1))} · ${endpoint(ys[ys.length - 1])}</small></div>${p && peer ? `<p class="hint">Green: ${pretty(p)} · Copper: ${pretty(peer)}</p>` : ''}<details><summary>Figures by period</summary><table><thead><tr><th>Period</th>${join(rows.map((r) => `<th>${r ? pretty(r) : 'Reference'}</th>`))}</tr></thead><tbody>${join(ys.map((y) => `<tr><td><button class="plain" data-period-point="${esc(y)}">${esc(y)}</button></td>${join(rows.map((r) => `<td>${nf(reading(r, y), 6)}</td>`))}</tr>`))}</tbody></table></details></div>`
  }
  function missing(p: Place) {
    const prev = !records() && data(p) ? coreApi.m.years.filter((y) => has(p, y)) : []
    return `<p class="summary">No ${esc(coreApi.m.title)} record for ${pretty(p)} in ${esc(coreApi.period)}. This is not a zero.${prev.length ? ` <button class="plain" data-period-point="${esc(prev.at(-1))}">See ${esc(prev.at(-1))} →</button>` : ''}</p>`
  }
  function insight(p: Place | null) {
    const v = num(p),
      same = (id: string) => num(p, coreApi.period, catalog[id]),
      pop = same('population')
    let line = ''
    if (coreApi.m.id === 'population')
      line = `${nf(v)} residents, regardless of citizenship. ${p && num(null) > 0 ? 'About ' + nf((1000 * v) / num(null), 2) + ' out of every 1,000 people worldwide lived here.' : ''}`
    if (coreApi.m.id === 'gdp' && pop > 0)
      line = `${nf(v, 2)} USD ÷ ${nf(pop)} residents ≈ $${nf(v / pop, 2)} of output per resident. Not income paid to each person.`
    if (coreApi.m.id === 'gdp-per-capita')
      line = `Spread across 365 days, that’s about $${nf(v / 365, 2)} of output per resident per day. Not a daily wage.`
    if (coreApi.m.id === 'birth-rate' && pop > 0)
      line = `${nf(v)} births per 1,000 × ${nf(pop)} people ÷ 1,000 ÷ ${Number(coreApi.period) % 4 ? 365 : 366} days ≈ ${nf((v * pop) / 1000 / (Number(coreApi.period) % 4 ? 365 : 366), 1)} births a day.`
    if (coreApi.m.id === 'oil-exposure')
      line = `(${nf(same('liquids-use'))} used − ${nf(same('liquids-supply'))} produced) ÷ ${nf(same('liquids-use'))} × 100 = ${nf(v)}%. Both are barrels per day.`
    if (coreApi.m.unit.includes('%') && !line)
      line =
        coreApi.m.id === 'inflation' && v >= -100
          ? `A basket costing 100 at the start would cost ${nf(100 + v)} after this change, if it followed the index.`
          : `${nf(v)} per 100 of the defined base, or ${nf(v / 100, 6)} per unit. The base is defined below.`
    if (!line && coreApi.m.unit === 'per 1,000')
      line = `Equivalent to ${nf(v * 10)} per 10,000, at the same rate.`
    return (
      `<p>${line}</p>` +
      ((coreApi.m.id === 'gdp' || coreApi.m.id === 'birth-rate') && pop > 0
        ? link(catalog.population.url, 'Population · ' + coreApi.period)
        : '')
    )
  }
  let scenario: [value: number, ...Assumption] | null = null
  function scenarioFor(v: number) {
    if (v <= 0) return ''
    const s: Assumption | null =
      coreApi.m.unit === 'TWh'
        ? [
            1e9,
            3000,
            'kWh used per household per year',
            'household-years',
            'Does not deduct grid losses or other users.',
          ]
        : coreApi.m.unit === 'people'
          ? [
              1,
              50000,
              'Seats in one stadium',
              'stadiums',
              'A size comparison, not people at an event.',
            ]
          : ['tonnes', 'tonnes REO', 'dry tonnes'].includes(coreApi.m.unit)
            ? [
                1000,
                25,
                'Kilograms per load',
                'loads',
                'A weight comparison, not a shipment estimate.',
              ]
            : coreApi.m.unit === 'USD' && coreApi.m.id === 'gdp'
              ? [
                  1,
                  1000000,
                  'Dollars per project',
                  'projects',
                  'Output is not money available to spend.',
                ]
              : coreApi.m.unit === 'barrels/day'
                ? [
                    1,
                    1000,
                    'Barrels per day per facility',
                    'facilities',
                    'Illustrative scale, not a facility count.',
                  ]
                : null
    if (!s) return ''
    scenario = [v, ...s]
    return `<div class="summary">${eyebrow('Imagine the scale')}<label>${s[2]} <input id="assumption" type="number" min="1" max="1000000000" value="${s[1]}"></label><p id="equivalent" aria-live="polite"></p><small>${s[4]}</small></div>`
  }
  function updateScenario() {
    const el = $('#assumption')
    if (!el || !scenario) return
    const x = el.valueAsNumber,
      [v, k, , , u] = scenario
    $('#equivalent').textContent =
      Number.isFinite(x) && x >= 1 && x <= 1e9
        ? `${nf(v)} × ${nf(k)} ÷ ${nf(x)} ≈ ${nf((v * k) / x, 2)} ${u}`
        : 'Enter a number from 1 to 1,000,000,000.'
  }
  function explainOther(kind: Explanation, p: Place | null) {
    const v = num(p),
      y = prior(p)[0],
      prev = num(p, y),
      diff = v - prev,
      base =
        kind === 'value' && !war() && !coreApi.m.id.includes('death')
          ? insight(p) + scenarioFor(v)
          : '',
      category = kind === 'coverage' || kind === 'rank',
      rows = exploreApi.listed.length
    let text = ''
    if (kind === 'share')
      text = `${nf(v, 8)} ÷ ${nf(num(null), 8)} worldwide × 100 ≈ <strong>${fraction(v, num(null))}</strong>.<div class="bar"><i style="width:${Math.min(100, (v * 100) / num(null))}%"></i></div>Both observations use ${esc(coreApi.m.unit)} in ${esc(coreApi.period)}. This is a share of the published world figure, not just the listed places.`
    else if (kind === 'change') {
      const history = [...prior(p), coreApi.period],
        steps = history
          .slice(1)
          .map<[string, string, number]>((t, i) => [history[i], t, num(p, t) - num(p, history[i])])
      const big = steps.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]))[0]
      text = `${esc(y)} → ${esc(coreApi.period)}<p>${nf(v, 7)} − ${nf(prev, 7)} = ${signed(diff)} ${esc(deltaUnit())}.</p>${coreApi.m.unit.includes('%') ? 'The difference between two percentage readings is measured in percentage points.' : prev > 0 && v >= 0 ? `Difference ÷ ${nf(prev, 7)} × 100 = ${changeOf(p)}.` : prev === 0 ? 'A percentage change from zero is undefined; the absolute difference is shown.' : 'The absolute difference avoids a misleading percentage across negative values.'}${steps.length > 1 ? `<p>Largest observed step: ${esc(big[0])} → ${esc(big[1])} (${signed(big[2])} ${esc(deltaUnit())}).</p>` : ''}<p>These observations show when the change occurred. No verified cause is attached to this period.</p>`
    } else if (kind === 'gap' && coreApi.a && coreApi.b)
      text = `${pretty(coreApi.a)} − ${pretty(coreApi.b)}: ${nf(num(coreApi.a), 7)} − ${nf(num(coreApi.b), 7)} = ${signed(num(coreApi.a) - num(coreApi.b))} ${esc(deltaUnit())}. Same measure and period. This difference is not a flow between the countries.`
    else if (category) {
      const key =
        coreApi.m.rankable === false
          ? 'Colors show coverage, not a ranking. Compare periods within one country only.'
          : records() || war()
            ? 'This is not a ranking.'
            : late.timeApi.timeBase && !coreApi.profile
              ? 'The color cutoffs stay fixed across years. They use quartiles of distinct nonzero values from all years. Bars use absolute magnitude.'
              : 'The colors group distinct nonzero values by ordered quarters of the scale; the cutoffs change with the period. Bars use absolute magnitude.'
      text =
        (kind === 'rank'
          ? `${exploreApi.listed.filter((r) => num(r) > v).length} higher readings + 1. Equal values share a rank. `
          : '') +
        `${rows} of ${places.length} countries and territories have a linked record for this view. The others are not counted as zero. ${key}`
    } else
      text = `${flag(p)}${nf(v, 8)} ${esc(coreApi.m.unit)}. ${p ? 'Country observation.' : esc(coreApi.m.scope || 'Published reference value, not a sum of the visible rows.')}`
    late.atlasApi.dialog(
      'info',
      category
        ? 'How to read this map'
        : kind === 'share'
          ? 'Share of the world'
          : kind === 'change'
            ? 'What changed?'
            : kind === 'gap'
              ? 'Comparing the two'
              : 'What does it mean?',
      eyebrow((p ? name(p) + ' · ' : '') + coreApi.m.title + ' · ' + coreApi.period) +
        `<div class="math">${text}</div>` +
        base +
        citation(p) +
        (kind === 'gap' ? citation(coreApi.b) : '') +
        guide(),
    )
    updateScenario()
  }
  function reportMetric(p: Place) {
    if (!has(p))
      return sample && coreApi.b
        ? `<div class="measure"><h3>${pretty(p)}</h3>${missing(p)}</div>`
        : missing(p)
    const v = num(p)
    if (sample && !coreApi.b) {
      if (!late.detailApi?.singleMetric) throw Error('Missing community detail renderer')
      return late.detailApi.singleMetric(p, v)
    }
    return `<div class="measure">${coreApi.b ? `<h3>${pretty(p)}</h3>` : ''}${why('value', p, `<span class="amount">${Math.abs(v) > 1e11 || coreApi.b ? short(v, coreApi.m.unit) : nf(v)}</span><span class="subtle">${esc(coreApi.m.unit)}</span>`, 'What does it mean?')}${shares() && v >= 0 ? why('share', p, fraction(v, num(null)) + ' of world', 'How?') : ''}${prior(p).length ? why('change', p, changeOf(p) + ' since ' + esc(prior(p)[0]), 'Why?') : ''}${coreApi.m.rankable === false ? `<small>${esc(coreApi.m.scope)}</small>` : why('rank', p, '#' + (exploreApi.listed.findIndex((q) => num(q) === v) + 1) + ' of ' + exploreApi.listed.length + ' listed')}</div>`
  }
  function conflictBody(p: Place | null) {
    if (!coreApi.m.events) throw Error('Missing conflict records')
    const events = coreApi.m.events[coreApi.period].filter((t) => !p || t.names.includes(p.n))
    const count = events.length
    const lead =
      sample && p
        ? `<div class="lede">${count ? `<strong>${count} ${say(count === 1 ? 'government-side link' : 'government-side links', 'keterkaitan pihak pemerintah')}</strong>` : missing(p)}</div>`
        : ''
    return `${lead}<p class="summary">${esc(coreApi.m.definition)} Linked countries identify the government side, not every participant or the location of fighting. This is not a live map.</p>${!sample && p && !count ? missing(p) : ''}${p?.id === 'UKR' && catalog['ukraine-war'] ? card('ukraine-war', 'Ukraine · origins, impact & involvement →') : ''}${p ? join(events.map((t) => `<article class="entry">${eyebrow((t.war ? 'War' : 'Armed conflict') + ' · #' + t.id)}<h3>${esc(t.issue)}</h3><small>UCDP issue and party labels · not the extent of fighting</small><p>${esc(t.a)} ↔ ${esc(t.b)}</p><small>First recorded onset: ${esc(t.start)}. Activity can be intermittent.</small>${refs([{ label: coreApi.m.source, url: coreApi.m.url }])}</article>`)) : ''}<div class="btns">${join(['battle-deaths', 'unhcr-idps', 'unhcr-refugees'].map((k) => card(k)))}</div>`
  }

  return {
    flag,
    signed,
    deltaUnit,
    prior,
    why,
    fraction,
    guide,
    citation,
    changeOf,
    trend,
    missing,
    updateScenario,
    explainOther,
    reportMetric,
    conflictBody,
  }
}
