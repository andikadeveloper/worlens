import type { OilCore, OilData, OilPlace, OilReader, Place, Sheets } from './reader-types.ts'
import { isIndonesian } from './locale.ts'

interface ExplainDeps {
  coreApi: Pick<OilCore, 'year' | 'esc' | 'byID' | 'name' | 'amount' | 'value'> & {
    $(selector: '#dialogTitle' | '#close'): HTMLElement
  }
  readerApi: Pick<OilReader, 'pretty' | 'dialogMode'> & {
    modal: Pick<HTMLDialogElement, 'open' | 'scrollTop' | 'showModal' | 'addEventListener'> & {
      classList: Pick<DOMTokenList, 'add' | 'remove' | 'contains'>
    }
    content: Pick<HTMLElement, 'innerHTML'>
    q: Pick<HTMLElement, 'hidden'>
  }
  calculatorApi: { volumeBody(p: OilPlace): string }
}

export function createExplain(
  { world, sources }: OilData & { sources: readonly (string | null)[] },
  { coreApi, readerApi, calculatorApi }: ExplainDeps,
  late: { readonly exploreApi: { refs(list: { url: string | null; label: string }[]): string } },
) {
  const { $, esc, byID, name, amount, value } = coreApi
  const { modal, q, content, pretty } = readerApi
  const { volumeBody } = calculatorApi
  const earth = { id: 'WORLD', n: 'World', v: world },
    gallon = 3.785412,
    fmt = (n: number, d = 0) =>
      n.toLocaleString(isIndonesian() ? 'id-ID' : 'en-US', { maximumFractionDigits: d }),
    neat = (n: number) =>
      n >= 1e9 ? fmt(n / 1e9, 2) + ' billion' : n >= 1e6 ? fmt(n / 1e6, 1) + ' million' : fmt(n, 1),
    now = () => 2020 + coreApi.year,
    vol = (p: OilPlace) => value(p) * 1000
  const labelRef = [
    '',
    'EIA · International Energy Statistics',
    'EIA · U.S. refinery yields',
    'NIST · U.S. gallons to litres',
    'Indonesia · Energy ministry, 5 Aug 2024',
    'EIA · Indonesia brief, 25 Aug 2025 (PDF)',
  ]
  function links(ids: number[]) {
    return late.exploreApi.refs(
      ids.map((i) => ({ url: sources[i], label: `[${i}] ${labelRef[i]}` })),
    )
  }
  function proof(p: OilPlace, formula: string, ids = [1]) {
    const note =
      p === earth
        ? 'EIA International Energy Statistics · World aggregate.'
        : p.note?.split('Administration, ')[1] ||
          p.note ||
          `EIA International Energy Statistics · ${name(p)}`
    return `<details class="proof"><summary>Calculation and sources</summary><div class="math">${formula}</div><p>Annual average daily crude oil production, including lease condensate. Calculations use unrounded EIA values. Displayed figures are rounded.</p><p class="muted">${esc(note)} [1] Snapshot: 25 Dec 2026 UTC. Sources open online.</p>${links(ids)}</details>`
  }
  function exButton(p: Place, which: string, val: string, ask: string, style = '') {
    return `<button type="button" class="fact ${style}" data-explain="${which}" data-place="${p.id}" aria-haspopup="dialog"><span class="linktext">${val}</span>${ask ? `<span class="ask">${ask} →</span>` : ''}</button>`
  }
  function symbols(n: number) {
    if (!n) return ''
    const step = 10 ** Math.floor(Math.log10(n)),
      v = n / step
    return `<div class="tokens" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--amt:${Math.min(100, Math.max(0, 100 * (v - i)))}%"></i>`).join('')}</div><div class="caption">Each symbol ≈ ${fmt(step, 5)} tank fills · lower estimate</div>`
  }
  function outputMath(p: OilPlace) {
    return `${fmt(value(p), 8)} thousand barrels/day × 1,000 ≈ <b>${amount(value(p))} barrels/day</b>.<br>1 barrel = 42 U.S. gallons × 3.785412 ≈ 159 litres. [2][3]`
  }

  let targetPlace: OilPlace | null = null,
    lastButton: HTMLElement | null = null
  const sheets: Sheets = { volume: ['How much is that?', volumeBody] }
  function explain(p: Place | undefined, which: string, trigger: HTMLElement) {
    if (!p?.v || !sheets[which]) return
    targetPlace = p
    lastButton = trigger
    readerApi.dialogMode = 'explain'
    q.hidden = true
    modal.classList.add('explaining')
    const [title, fn] = sheets[which]
    $('#dialogTitle').innerHTML =
      `<div id="context">${which === 'gap' ? 'Comparison' : pretty(p)} · Oil · ${now()}</div>${title}`
    content.innerHTML = fn(p)
    modal.showModal()
    modal.scrollTop = 0
    $('#close').focus({ preventScroll: true })
  }
  modal.addEventListener('close', () => {
    if (!modal.open && modal.classList.contains('explaining')) {
      modal.classList.remove('explaining')
      if (lastButton?.isConnected) lastButton.focus({ preventScroll: true })
      lastButton = null
    }
  })
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof window.Element)) return
    const el = e.target.closest<HTMLElement>('[data-explain],[data-chart]')
    if (!el) return
    explain(
      el.dataset.place === 'WORLD' ? earth : byID.get(el.dataset.place ?? ''),
      el.dataset.explain || el.dataset.chart || '',
      el,
    )
  })

  return {
    earth,
    gallon,
    fmt,
    neat,
    now,
    vol,
    proof,
    exButton,
    symbols,
    outputMath,
    get targetPlace() {
      return targetPlace
    },
    sheets,
  }
}
