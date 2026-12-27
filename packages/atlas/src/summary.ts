import type { OilCore, OilData, OilPlace, OilReader, OilSheets, Sheet } from './reader-types.ts'

interface SummaryDeps {
  coreApi: Pick<
    OilCore,
    'year' | 'places' | 'producers' | 'rank' | 'value' | 'share' | 'amount' | 'percent'
  >
  readerApi: Pick<OilReader, 'pretty' | 'mark'>
  explainApi: Pick<OilSheets, 'earth' | 'now' | 'proof' | 'sheets'>
}

export function createSummary({ world }: OilData, { coreApi, readerApi, explainApi }: SummaryDeps) {
  const { places, amount, percent, value, share } = coreApi
  const { pretty, mark } = readerApi
  const { earth, now, proof, sheets } = explainApi
  function countBody() {
    const missing = places.filter((p) => !p.v).length,
      zero = places.filter((p) => value(p) === 0).length
    return `<div class="big">${coreApi.producers.length} producers</div><p>These countries and territories reported some crude output in ${now()}. Even a very small positive amount counts.</p><div class="math"><b>${places.length}</b> places on the globe<br>− ${missing} without this series<br>− ${zero} reporting zero<br><strong>= ${coreApi.producers.length} with positive output</strong></div><p>Missing means we don’t have a value. Zero means the source reported zero. Browse either group under “By country”.</p>${proof(earth, 'Count places with output greater than zero, before rounding. This is coverage in this snapshot, not a count of sovereign states.')}`
  }
  function leadersBody() {
    const t = coreApi.producers.slice(0, 3),
      sum = t.reduce((s, p) => s + value(p), 0),
      rate = (sum / world[coreApi.year]) * 100
    return `<div class="big">${percent(rate, 1)} from three producers</div><p>Of every 100 barrels in ${now()}, about ${Math.round(rate)} came from these three countries.</p>${t.map((p) => `<h3>${pretty(p)}</h3><div>${amount(value(p))} barrels/day · ${percent(share(p))}</div>`).join('')}<div class="segments" aria-hidden="true">${t.map((p) => `<i style="width:${share(p)}%"></i>`).join('')}</div><p>All others combined: ${percent(100 - rate, 1)}.</p>${proof(earth, `Add the three largest daily averages. Divide that total by world production for ${now()}. <span class="formula">${amount(sum)} ÷ ${amount(world[coreApi.year])} × 100 ≈ ${percent(rate, 1)}</span>`)}`
  }
  function rankBody(p: OilPlace) {
    const idx = coreApi.rank.get(p.id)
    return `<div class="big">${mark(p)}</div>${
      !idx
        ? '<p>Only positive production earns a rank. The source reports zero here, not a missing value.</p>'
        : `<p>${idx === 1 ? 'No producer' : idx === 2 ? 'One producer' : idx - 1 + ' producers'} reported higher output in ${now()}.</p><h3>Nearby in the ranking</h3>${coreApi.producers
            .slice(Math.max(0, idx - 2), idx + 1)
            .map(
              (t) =>
                `<p ${t === p ? 'class="math"' : ''}>#${coreApi.rank.get(t.id)} <b>${pretty(t)}</b><br>${amount(value(t))} barrels/day · ${percent(share(t))}</p>`,
            )
            .join('')}`
    }${proof(p, 'Rank = 1 + the number of producers with strictly higher unrounded output. Ties share a rank. Switching to world share does not change the order.')}`
  }
  Object.assign(sheets, {
    count: ['Who counts as a producer?', countBody],
    leaders: ['Who makes up the top three?', leadersBody],
    rank: ['How is rank calculated?', rankBody],
  } satisfies Record<'count' | 'leaders' | 'rank', Sheet>)
}
