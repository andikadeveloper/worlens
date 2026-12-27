import type { OilCore, OilPlace, OilReader, OilSheets, Place } from './reader-types.ts'
import { say } from './locale.ts'

interface CompareDeps {
  coreApi: Pick<
    OilCore,
    'year' | 'mode' | 'producers' | 'byID' | 'esc' | 'amount' | 'percent' | 'value' | 'share'
  > & { readonly a: Place | null; readonly b: Place | null }
  readerApi: Pick<OilReader, 'pretty' | 'mark'> & {
    measure(): string
    chart(p: OilPlace, peer: OilPlace | null): string
    story(p: Place): string
    country: () => string
  }
  explainApi: Pick<OilSheets, 'now'> & {
    exButton(p: Place, which: string, val: string, ask: string, style?: string): string
  }
  meaningApi: { pctChange(p: OilPlace): string }
}

export function createCompare({ coreApi, readerApi, explainApi, meaningApi }: CompareDeps) {
  const { esc, byID, amount, percent, value, share } = coreApi
  const { pretty, measure, mark, chart, story } = readerApi
  const { now, exButton } = explainApi
  const { pctChange } = meaningApi
  function report(p: OilPlace, paired: boolean) {
    const primary = coreApi.mode === 'output'
    const volume = esc(amount(value(p)))
    const portion = esc(percent(share(p)))
    const reading = exButton(
      p,
      primary ? 'volume' : 'share',
      `<span class="amount">${primary ? volume : portion}</span><span class="subtle">${primary ? 'barrels per day' : 'of world output'}</span>`,
      primary ? 'How much is that?' : 'How is it calculated?',
    )
    const secondary = exButton(
      p,
      primary ? 'share' : 'volume',
      primary ? `<b>${portion}</b> of world output` : `<b>${volume}</b> barrels/day`,
      '',
    )
    const change = exButton(
      p,
      'change',
      `<b>${pctChange(p)}</b>${coreApi.year && p.v[0] ? ' since 2020' : ''}`,
      !paired && coreApi.year ? 'Why?' : '',
    )
    return `<div>${paired ? `<h3 class="name">${pretty(p)}</h3>` : ''}${reading}<div class="morefacts">${secondary}${change}</div>${exButton(p, 'rank', mark(p), '', 'rank')}</div>`
  }
  function diff(a: OilPlace, b: OilPlace) {
    const d = value(a) - value(b)
    if (!d) return `Both reported the same daily production in ${coreApi.year + 2020}.`
    const larger = pretty(d > 0 ? a : b)
    const smaller = pretty(d > 0 ? b : a)
    const gap = esc(amount(Math.abs(d)))
    const result = say(
      `In ${now()}, ${larger} produced <strong>${gap} more barrels per day</strong> than ${smaller}.`,
      `Pada ${now()}, ${larger} menghasilkan <strong>${gap} barel per hari lebih banyak</strong> daripada ${smaller}.`,
    )
    if (coreApi.mode !== 'share') return result
    const points = esc(percent(Math.abs(share(a) - share(b))).slice(0, -1))
    return (
      result +
      say(
        ` The gap in world share was ${points} percentage points.`,
        ` Selisih pangsa dunia sebesar ${points} poin persentase.`,
      )
    )
  }
  function buttons(a: Place, b: OilPlace | null) {
    if (!a.v) return '<button class="pill full" id="again">Find another country</button>'
    if (b)
      return '<div class="btns"><button class="pill" id="swap">⇄ Swap</button><button class="pill" id="compare">Change country</button></div>'
    const suggest =
      a.id === 'IDN'
        ? byID.get('MYS')
        : a.id === 'MYS'
          ? byID.get('IDN')
          : coreApi.producers
              .filter((p) => p !== a)
              .sort((u, v) => Math.abs(value(u) - value(a)) - Math.abs(value(v) - value(a)))[0]
    if (!suggest) return ''
    return `<div class="btns"><button id="compare" class="solid">Compare +</button><button id="suggest" class="pill" data-peer="${suggest.id}">${say('Compare with', 'Bandingkan dengan')} ${pretty(suggest)} →</button></div>`
  }
  readerApi.country = () => {
    const { a, b: peer } = coreApi
    if (!a) return ''
    const b = a.v && peer?.v ? peer : null
    return `<div class="backrow split"><button class="back" id="back">← Oil production</button><button class="plain" id="save">Save view</button></div><div class="split"><h2>${b ? 'Comparison' : pretty(a)}</h2>${measure()}</div>${!a.v ? '<div class="amount">No data</div>' : b ? `<div class="pair">${report(a, true)}${report(b, true)}</div>` : `<div class="lede">${report(a, false)}</div>`}${b && a.v ? exButton(a, 'gap', diff(a, b), 'See the gap', 'summary') : !a.v ? `<p class="summary">${story(a)}</p>` : ''}${buttons(a, b)}${a.v ? chart(a, b) : ''}${b ? `<div class="btns"><button class="plain" id="unpair">Explore ${pretty(a)} →</button><button class="plain" id="peer">Explore ${pretty(b)} →</button></div>` : ''}<div class="section"><p class="subtle">EIA · ${coreApi.year + 2020} average · Crude oil including lease condensate</p><div class="btns"><button class="plain" id="notes">Data & credits</button><button class="plain" id="restore">Open saved view</button></div></div>`
  }
}
