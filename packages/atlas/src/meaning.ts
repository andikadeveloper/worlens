import type {
  OilCore,
  OilData,
  OilPlace,
  OilReader,
  OilSheets,
  Place,
  Sheet,
} from './reader-types.ts'

interface MeaningDeps {
  // The gap sheet is invoked only for a pair of recorded series.
  coreApi: Pick<OilCore, 'year' | 'rank' | 'esc' | 'value' | 'share' | 'amount' | 'percent'> & {
    readonly a: Place | null
    readonly b: Place | null
  }
  readerApi: Pick<OilReader, 'pretty' | 'delta' | 'deltaText'>
  explainApi: OilSheets
}

export function createMeaning({ world }: OilData, { coreApi, readerApi, explainApi }: MeaningDeps) {
  const { esc, amount, percent, value, share } = coreApi
  const { pretty, delta, deltaText } = readerApi
  const { earth, fmt, now, proof, sheets } = explainApi
  const pctChange = (p: OilPlace) =>
    coreApi.year ? (delta(p.v) == null ? 'From zero' : esc(deltaText(delta(p.v)))) : '2020 baseline'
  function bars(rows: [string | number, number][]) {
    const max = Math.max(...rows.map((r) => r[1]))
    return `<div class="bars">${rows.map(([t, v]) => `<div><span>${t}</span><div><i style="width:${max ? (100 * v) / max : 0}%"></i></div><b>${esc(amount(v))}</b></div>`).join('')}</div>`
  }
  function changeBody(p: OilPlace) {
    const { year } = coreApi
    const start = p.v[0],
      end = value(p),
      d = end - start,
      indonesia = p.id === 'IDN' && year >= 4
    const trend = p.v.slice(0, year + 1)
    let math = !year
      ? '2020 is the first available year.'
      : !start
        ? 'A percentage change from zero would require dividing by zero, so only raw volumes are compared.'
        : `(${amount(end)} − ${amount(start)}) ÷ ${amount(start)} × 100 ≈ <b>${pctChange(p)}</b>.`
    let note = year
      ? `<p>${d ? `About <b>${esc(amount(Math.abs(d)))} ${d < 0 ? 'fewer' : 'more'} barrels a day</b> than in 2020.` : 'The two years have the same reported daily average.'}${!start ? ' A percentage change from zero is not defined.' : ''}</p>`
      : `<p>This is the first year in the snapshot. Select a later year to compare it with 2020.</p>`
    if (indonesia) {
      const early = ((start - p.v[2]) / (start - end)) * 100
      note = `<p><b>${fmt(early)}% of the drop</b> had already happened by 2022.${year === 5 ? ` Output then barely changed from 2024 to 2025, falling by about ${amount(p.v[4] - end)} barrels a day.` : ''}</p>`
      math += `<p>Daily drop: ${fmt(start * 1000, 2)} − ${fmt(end * 1000, 2)} ≈ ${amount(-d)} barrels. Rounding the two inputs first can shift the result by one barrel.</p>Share of the drop by 2022: ${amount(start - p.v[2])} ÷ ${amount(-d)} ≈ ${fmt(early)}%.`
    }
    const why = indonesia
      ? `<section class="reason"><h3>Why did production fall?</h3><p>In 2024, Indonesia’s energy ministry pointed to older fields and a shortage of new discoveries to replace lost output. [4]</p><p>In its 2025 review of the 2024 decline, the EIA also cited limited exploration and uncertainty about oil and gas policy. [5]</p><p class="muted">These sources don’t assign a share of the drop to each factor${year === 5 ? ' or explain the small change in 2025' : ''}.</p></section>`
      : year && trend.some((v) => v !== start)
        ? '<p class="muted">The figures show when output changed. No source explaining the cause for this period is included.</p>'
        : ''
    return `<div class="big ${d < 0 ? 'down' : ''}">${year && start ? pctChange(p) + ' since 2020' : year ? 'Zero in 2020' : '2020 baseline'}</div><div class="muted">Average barrels per day [1]</div>${bars(trend.map((v, i) => [2020 + i, v]))}${note}${why}${proof(p, math, indonesia ? [1, 4, 5] : [1])}`
  }
  function shareBody(p: OilPlace) {
    const { year } = coreApi
    const rate = share(p),
      before = share(p, 0),
      diff = rate - before,
      top = coreApi.rank.get(p.id)
    const total = amount(world[year])
    const movement = (v: number) => (v < 0 ? 'fell' : v > 0 ? 'rose' : 'was unchanged')
    return `<div class="big">${esc(percent(rate))} of world output</div><p>For every ${rate >= 1 ? '100' : rate >= 0.1 ? '1,000' : '1,000,000'} barrels produced worldwide, ${pretty(p)} accounted for ${!rate ? 'none' : `about <b>${fmt(rate * (rate >= 1 ? 1 : rate >= 0.1 ? 10 : 10000), rate >= 0.1 ? 0 : 3)}</b>`} in ${now()}.</p><div class="math"><strong>${pretty(p)}</strong> · ${amount(value(p))} barrels/day<br><strong>World</strong> · ${total} barrels/day<span class="formula">${amount(value(p))} ÷ ${total} × 100 ≈ ${esc(percent(rate))}</span></div>${year ? `<h3>Why ${diff < 0 ? 'a smaller share' : diff > 0 ? 'a larger share' : 'the same share'}?</h3><p>In 2020, the share was <b>${esc(percent(before))}</b>. Since then, ${p === earth ? 'total' : 'local'} output ${movement(value(p) - p.v[0])}${p.v[0] ? ' (' + pctChange(p) + ')' : ''}, while world output ${movement(world[year] - world[0])} (${esc(deltaText(delta(world)))}).</p>` : ''}<p class="muted">${top ? `${top - 1} ${top === 2 ? 'producer had' : 'producers had'} higher output. ` : ''}This measures production, not reserves, exports or consumption.</p>${proof(p, `Share = local output divided by the world total for the same year, multiplied by 100. ${year ? 'The difference from 2020 is ' + esc(percent(Math.abs(diff), 3)).slice(0, -1) + ' percentage points.' : ''}`)}`
  }
  function gapBody() {
    const { a, b } = coreApi
    if (!a?.v || !b?.v) return ''
    const [hi, lo] = value(a) >= value(b) ? [a, b] : [b, a],
      d = value(hi) - value(lo)
    return `<div class="big">${esc(amount(d))} barrels per day</div><p>${d ? `${pretty(hi)} produced more than ${pretty(lo)} in ${now()}.` : 'Both reported the same daily average.'}</p>${bars([hi, lo].map((p) => [pretty(p), value(p)]))}<p>Their shares of world output differed by ${esc(percent(share(hi) - share(lo), 3)).slice(0, -1)} percentage points.</p><p class="muted">This difference does not tell us how much oil the two countries traded or why their production differs.</p>${proof(hi, `${amount(value(hi))} − ${amount(value(lo))} ≈ ${esc(amount(d))} barrels/day. Divide the unrounded difference by ${amount(world[coreApi.year])} and multiply by 100 to compare shares.<p>${pretty(lo)} · ${esc(lo.note)}</p>`)}`
  }
  Object.assign(sheets, {
    change: ['What changed?', changeBody],
    share: ['What’s the world share?', shareBody],
    gap: ['How big is the gap?', gapBody],
  } satisfies Record<'change' | 'share' | 'gap', Sheet>)

  return { pctChange }
}
