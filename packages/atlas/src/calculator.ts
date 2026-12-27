import type { OilCore, OilPlace, OilReader, OilSheets } from './reader-types.ts'

type Vehicle = 'car' | 'bike' | 'truck'
type Preset = [label: string, capacity: number, efficiency: number, distance: number]
interface CalculatorDeps {
  coreApi: Pick<OilCore, 'esc' | 'amount' | 'value'> & {
    $(selector: '#tank' | '#eff' | '#km'): HTMLInputElement & { parentElement: HTMLLabelElement }
    $(
      selector: '#trip' | '#result' | '#conversion' | '#scenario' | '.scenario' | '.cap',
    ): HTMLElement
  }
  readerApi: Pick<OilReader, 'dialogMode'> & {
    modal: Pick<HTMLElement, 'scrollTop'>
    content: Pick<EventTarget, 'addEventListener'> & {
      querySelectorAll(selector: '[data-unit]'): Iterable<Element>
    }
  }
}
interface CalculatorExplanation extends Pick<OilSheets, 'now' | 'proof' | 'fmt'> {
  readonly gallon: number
  readonly targetPlace: OilPlace | null
  vol(p: OilPlace): number
  neat(n: number): string
  outputMath(p: OilPlace): string
  symbols(n: number): string
}

export function createCalculator(
  { coreApi, readerApi }: CalculatorDeps,
  late: { readonly explainApi: CalculatorExplanation },
) {
  const { $, esc, amount, value } = coreApi
  const { modal, content } = readerApi
  const presets: Record<Vehicle, Preset> & { pool: [string] } = {
    car: ['Car', 45, 12, 30],
    bike: ['Motorbike', 5, 40, 20],
    truck: ['Truck', 300, 3, 200],
    pool: ['Pools'],
  }
  let vehicle: keyof typeof presets = 'car'
  function volumeBody(p: OilPlace) {
    const ex = late.explainApi
    const v = ex.vol(p)
    vehicle = 'car'
    const head = `<div class="big">${esc(amount(value(p)))} barrels per day</div>`
    if (!v)
      return (
        head +
        `<p>Reported zero for ${ex.now()}. No crude output in this series means no fuel equivalent. It does not mean there was no fuel use or no imported oil.</p>` +
        ex.proof(p, ex.outputMath(p), [1, 2, 3])
      )
    return (
      head +
      `<p>About <b>${ex.neat(v * 42 * ex.gallon)} litres</b> of crude oil on an average day in ${ex.now()}.</p><div class="presets">${Object.entries(
        presets,
      )
        .map(
          ([id, [label]]) =>
            `<button data-unit="${id}" id="${id}" aria-pressed="${id === 'car'}">${label}</button>`,
        )
        .join('')}</div><div id="scenario">${controls(p)}</div>`
    )
  }
  function numberField(id: string, label: string, min: number, max: number, val: number) {
    return `<label>${label}<input type="number" inputmode="decimal" id="${id}" min="${min}" max="${max}" step="any" value="${val}" required></label>`
  }
  function controls(p: OilPlace) {
    const ex = late.explainApi
    if (vehicle === 'pool') {
      const total = (ex.vol(p) * 42 * ex.gallon) / 2500000
      return (
        `<div class="scenario" id="result"><div class="kicker">Volume only · no refining</div><div class="big">${total < 0.01 ? '&lt;0.01' : ex.fmt(total, total >= 10 ? 1 : 2)} pools</div><p>Imagine a pool 50 m long, 25 m wide and 2 m deep. It holds 2.5 million litres.</p></div>` +
        ex.proof(
          p,
          ex.outputMath(p) +
            '<p>Crude litres per day ÷ (50 × 25 × 2 × 1,000 litres) = pool volumes per day.</p>',
          [1, 2, 3],
        )
      )
    }
    const [, cap, eff, km] = presets[vehicle]
    const [showResult, formula] = calculate(p, cap, eff, km)
    return `<div class="scenario"><div class="kicker">Example · U.S. refinery yields</div><div id="result" aria-live="polite">${showResult}</div></div><p class="muted">${vehicle === 'truck' ? 'Assumes all the U.S. distillate yield is used as diesel. Some is used for heating.' : 'This is a petrol estimate, not actual fuel output. Refineries also make diesel and jet fuel.'} Local yields vary.</p><div class="assume">${numberField('tank', 'Tank · litres', 1, 2000, cap)}<button id="drive" aria-expanded="false">Days per tank ↓</button></div><div id="trip" hidden><div class="assume">${numberField('eff', 'Efficiency · km/L', 0.1, 150, eff)}${numberField('km', 'Distance · km/day', 1, 2000, km)}</div><p class="muted">These are adjustable examples, not measured driving habits.</p></div>${ex.proof(p, ex.outputMath(p) + '<div id="conversion">' + formula + '</div>', [1, 2, 3])}`
  }
  function calculate(
    p: OilPlace,
    cap: number,
    eff: number,
    km: number,
    drive = false,
  ): [string, string] {
    const ex = late.explainApi
    const diesel = vehicle === 'truck',
      [low, high] = diesel ? [11, 13] : [19, 20],
      n = ex.vol(p),
      lo = n * low * ex.gallon,
      hi = n * high * ex.gallon
    function count(x: number, y: number) {
      const unit = x >= 1e9 ? 1e9 : x >= 1e6 ? 1e6 : 1,
        suffix = unit === 1e9 ? ' billion' : unit === 1e6 ? ' million' : ''
      if (y < 1) return 'Less than 1'
      let digits = 2
      const bound = (n: number) => Number((n / unit).toPrecision(digits))
      if (bound(x) === bound(y)) digits = 3
      return (x < 1 ? '&lt;1' : ex.fmt(bound(x), 3)) + '–' + ex.fmt(bound(y), 3) + suffix
    }
    const days = (cap * eff) / km
    const duration =
      days < 1 / 24
        ? ex.fmt(days * 1440, 2) + ' minutes'
        : days < 1
          ? ex.fmt(days * 24, 2) + ' hours'
          : ex.fmt(days, 1) + ' days'
    const result = `<div class="big">${count(lo / cap, hi / cap)}</div><b>full ${ex.fmt(cap, 3)}-litre tanks of ${diesel ? 'diesel' : 'petrol'}</b>${ex.symbols(lo / cap)}${drive ? `<p class="time"><b>One tank ≈ ${duration}</b><br>${ex.fmt(cap * eff, 3)} km per tank at ${ex.fmt(km, 3)} km/day.</p><div class="caption">One day’s estimated fuel could cover one day of driving for roughly ${count((lo * eff) / km, (hi * eff) / km)} vehicles at these settings.</div>` : ''}`
    const lower = ex.neat(lo),
      upper = ex.neat(hi)
    const litres = lower === upper ? count(lo, hi) : `${lower}–${upper}`
    const formula = `<p>For each barrel, use ${low}–${high} U.S. gallons of ${diesel ? 'distillate' : 'petrol'}. Multiply by daily barrels and 3.785412 litres per gallon. [2][3]</p><b>${litres} litres ÷ ${ex.fmt(cap, 3)} litres per tank.</b><p>These are approximate full-tank equivalents, not actual vehicles supplied. The example applies U.S. crude yields to the full volume including lease condensate.</p>${drive ? `Days per tank = ${ex.fmt(cap, 3)} L × ${ex.fmt(eff, 3)} km/L ÷ ${ex.fmt(km, 3)} km/day. Vehicle-days = fuel litres × km/L ÷ daily km.` : ''}`
    return [result, formula]
  }
  function recalc() {
    const p = late.explainApi.targetPlace
    if (!p) return
    const trip = !$('#trip').hidden,
      inputs = [$('#tank'), $('#eff'), $('#km')],
      fields = inputs.slice(0, trip ? 3 : 1),
      bad = fields.find(
        (el) =>
          !el.validity.valid ||
          Math.abs(el.valueAsNumber - Number(el.valueAsNumber.toFixed(3))) > 1e-8,
      )
    const [result, math] = bad
      ? [
          `<p>Enter ${bad.parentElement.textContent.toLowerCase()} from ${bad.min} to ${bad.max}, up to three decimals.</p>`,
          'Check the inputs to see the estimate.',
        ]
      : calculate(
          p,
          inputs[0].valueAsNumber,
          inputs[1].valueAsNumber,
          inputs[2].valueAsNumber,
          trip,
        )
    $('#result').innerHTML = result
    $('#conversion').innerHTML = math
    for (const el of fields) el.setAttribute('aria-invalid', String(el === bad))
  }
  content.addEventListener('input', (e) => {
    if (
      e.target instanceof window.HTMLInputElement &&
      e.target.type === 'number' &&
      readerApi.dialogMode === 'explain'
    )
      recalc()
  })
  content.addEventListener('click', (e) => {
    if (!(e.target instanceof window.Element)) return
    const btn = e.target.closest('button')
    const unit = btn?.dataset.unit
    if (unit === 'car' || unit === 'bike' || unit === 'truck' || unit === 'pool') {
      const p = late.explainApi.targetPlace
      if (!p) return
      vehicle = unit
      for (const el of content.querySelectorAll('[data-unit]'))
        el.setAttribute('aria-pressed', String(el === btn))
      $('#scenario').innerHTML = controls(p)
      modal.scrollTop = 0
    } else if (btn?.id === 'drive') {
      const trip = $('#trip')
      trip.hidden = !trip.hidden
      btn.setAttribute('aria-expanded', String(!trip.hidden))
      btn.textContent = trip.hidden ? 'Days per tank ↓' : 'Hide details ↑'
      recalc()
      modal.scrollTop = Math.max(
        0,
        $('.scenario').getBoundingClientRect().top -
          $('.cap').getBoundingClientRect().bottom +
          modal.scrollTop -
          5,
      )
    }
  })

  return { volumeBody }
}
