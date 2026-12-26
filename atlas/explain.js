const earth = { id: 'WORLD', n: 'World', v: world },
  gallon = 3.785412,
  fmt = (n, d = 0) =>
    n.toLocaleString(isIndonesian() ? 'id-ID' : 'en-US', { maximumFractionDigits: d }),
  neat = (n) =>
    n >= 1e9 ? fmt(n / 1e9, 2) + ' billion' : n >= 1e6 ? fmt(n / 1e6, 1) + ' million' : fmt(n, 1),
  now = () => 2020 + year,
  vol = (p) => value(p) * 1000
const labelRef = [
  '',
  'EIA · International Energy Statistics',
  'EIA · U.S. refinery yields',
  'NIST · U.S. gallons to litres',
  'Indonesia · Energy ministry, 5 Aug 2024',
  'EIA · Indonesia brief, 25 Aug 2025 (PDF)',
]
function links(ids) {
  return refs(ids.map((i) => ({ url: sources[i], label: `[${i}] ${labelRef[i]}` })))
}
function proof(p, formula, ids = [1]) {
  const note =
    p === earth
      ? 'EIA International Energy Statistics · World aggregate.'
      : p.note?.split('Administration, ')[1] ||
        p.note ||
        `EIA International Energy Statistics · ${name(p)}`
  return `<details class="proof"><summary>Calculation and sources</summary><div class="math">${formula}</div><p>Annual average daily crude oil production, including lease condensate. Calculations use unrounded EIA values. Displayed figures are rounded.</p><p class="muted">${esc(note)} [1] Snapshot: 25 Dec 2026 UTC. Sources open online.</p>${links(ids)}</details>`
}
function exButton(p, which, val, ask, style = '') {
  return `<button type="button" class="fact ${style}" data-explain="${which}" data-place="${p.id}" aria-haspopup="dialog"><span class="linktext">${val}</span>${ask ? `<span class="ask">${ask} →</span>` : ''}</button>`
}
function symbols(n) {
  if (!n) return ''
  let step = 10 ** Math.floor(Math.log10(n)),
    v = n / step
  return `<div class="tokens" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--amt:${Math.min(100, Math.max(0, 100 * (v - i)))}%"></i>`).join('')}</div><div class="caption">Each symbol ≈ ${fmt(step, 5)} tank fills · lower estimate</div>`
}
function outputMath(p) {
  return `${fmt(value(p), 8)} thousand barrels/day × 1,000 ≈ <b>${amount(value(p))} barrels/day</b>.<br>1 barrel = 42 U.S. gallons × 3.785412 ≈ 159 litres. [2][3]`
}

let targetPlace = null,
  lastButton = null
const sheets = { volume: ['How much is that?', volumeBody] }
function explain(p, which, trigger) {
  if (!p?.v || !sheets[which]) return
  targetPlace = p
  lastButton = trigger
  dialogMode = 'explain'
  q.hidden = true
  modal.classList.add('explaining')
  let [title, fn] = sheets[which]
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
  const el = e.target.closest('[data-explain],[data-chart]')
  if (!el) return
  explain(
    el.dataset.place === 'WORLD' ? earth : byID.get(el.dataset.place),
    el.dataset.explain || el.dataset.chart,
    el,
  )
})
