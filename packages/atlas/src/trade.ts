import type { GeoPermissibleObjects } from 'd3-geo'
import { say, localNumber } from './locale.ts'

type Edge = readonly [seller: string, buyer: string, usd: number]
export interface TradeProduct {
  readonly id: string
  readonly title: string
  readonly titleId: string
  readonly year: string
  readonly definition: string
  readonly credit: string
  readonly source: string
  readonly url: string
  readonly terms: string
  readonly edges: readonly Edge[]
  readonly imports: Readonly<Record<string, number>>
  readonly exports: Readonly<Record<string, number>>
}
export interface TradeScenario {
  id: string
  direction: 'in' | 'out'
  from: string
  to: string
  alternative: string
  cut: string
  replace: string
}
export interface NetworkSeed {
  id: string
  pair: readonly [string] | readonly [string, string]
  buyer: string
}
export type TradeOption = readonly [value: string, label: string]
interface Place {
  id: string
  n: string
  f: GeoPermissibleObjects
}
export interface TradeDeps {
  coreApi: {
    readonly a: Place | null
    readonly b: Place | null
    readonly m: { id: string }
    readonly places: readonly Place[]
    readonly byID: ReadonlyMap<string, Place>
    name(place: Place): string
    esc(text: string): string
    $(selector: '#continueTrip' | '#background' | '#studySupplier'): HTMLElement | null
    $(selector: '#tradeProduct' | '#tradePlace' | '#tradeSide' | '#tradePeer'): HTMLSelectElement
    $(selector: '#tradeGlobe'): HTMLCanvasElement
    $(selector: '#tradeCut'): HTMLInputElement
    $(selector: '#tradeReplace'): HTMLInputElement | null
    $(selector: '#tradeUrl'): HTMLTextAreaElement
    $(selector: '#shareTrade'): HTMLButtonElement
    $(
      selector:
        | '#peerMenu'
        | '#tradeBody'
        | '#atRisk'
        | '#ripple'
        | '#tradeLink'
        | '#tradeNetwork'
        | '#seeLinks'
        | '#replaceLabel'
        | '#tradeKey'
        | '#suppliers',
    ): HTMLElement
  }
  readerApi: {
    reader: Pick<HTMLElement, 'querySelector'>
    modal: Pick<HTMLDialogElement, 'open' | 'addEventListener'>
    alph(a: Place, b: Place): number
    pretty(place: Place): string
    select(
      id: string,
      options: readonly TradeOption[],
      value: string | undefined,
      label: string,
    ): string
  }
  exploreApi: { link(url: string, label: string): string; eyebrow(text: string): string }
  chainsApi: {
    otherSuppliers(f: TradeProduct, from: string, to: string): readonly Edge[]
    supplyList(others: readonly Edge[], importer: Place): string
    validTradePercent(value: number): boolean
    showRipple(
      f: TradeProduct,
      x: Place,
      y: Place,
      lost: number,
      edge: Edge | undefined,
      replace: number,
    ): string
    endUses(id: string): string
  }
}
interface TradeLate {
  readonly atlasApi: { write(): void; dialog(kind: 'info', title: string, body: string): void }
  readonly networkApi?: { showNetwork?(seed: NetworkSeed): void }
}

export function parseTrade(
  params: URLSearchParams,
  products: readonly TradeProduct[],
  {
    validTradePercent,
    otherSuppliers,
  }: Pick<TradeDeps['chainsApi'], 'validTradePercent' | 'otherSuppliers'>,
): TradeScenario | null {
  const fields = params.get('trade')?.split('.')
  if ([...params].length !== 1 || fields?.length !== 8) return null
  const [vintage, id, direction, from, to, alternative, cut, replace] = fields
  const f = products.find((p) => p.id === id && p.year === vintage)
  if (
    (direction !== 'in' && direction !== 'out') ||
    ![cut, replace].every((n) => validTradePercent(Number(n)) && String(Number(n)) === n)
  )
    return null
  if (!f?.edges.some(([x, y]) => x === from && y === to)) return null
  const others = otherSuppliers(f, from, to)
  if (
    others.length
      ? !others.some(([id]) => id === alternative)
      : alternative !== '-' || replace !== '0'
  )
    return null
  return { id, direction, from, to, alternative, cut, replace }
}

export function createTrade(
  {
    d3,
    tradeProducts,
    sample,
  }: {
    d3: Pick<
      typeof import('d3-geo'),
      'geoCentroid' | 'geoDistance' | 'geoAzimuthalEquidistant' | 'geoPath'
    >
    tradeProducts: readonly TradeProduct[]
    sample: boolean
  },
  { coreApi, readerApi, exploreApi, chainsApi }: TradeDeps,
  late: TradeLate,
) {
  const { $, esc, places, byID, name } = coreApi
  const { reader, modal, alph, pretty, select } = readerApi
  const { link, eyebrow } = exploreApi
  const { otherSuppliers, supplyList, validTradePercent, showRipple, endUses } = chainsApi
  // Values are reconciled bilateral FOB estimates, not physical quantities.
  function tradeEntry() {
    if (!sample) return
    const title = say('Explore trade', 'Jelajahi perdagangan') + ' · 2024 →'
    if (coreApi.a && !coreApi.b) {
      const entry = $('#continueTrip') || $('#background') || reader.querySelector('.lede')
      if (entry)
        entry.insertAdjacentHTML(
          'beforebegin',
          `<button id="trade" class="plain">${title}</button>`,
        )
    }
  }
  function restoreTrade(params: URLSearchParams) {
    if (!sample) return false
    const scenario = parseTrade(params, tradeProducts, chainsApi)
    if (!scenario) return false
    showTrade(scenario)
    const original = location.hash
    modal.addEventListener(
      'close',
      () => {
        if (!modal.open && location.hash === original) late.atlasApi.write()
      },
      { once: true },
    )
    return true
  }
  function placeById(id: string) {
    const place = byID.get(id)
    if (!place) throw Error(`Unknown trade place: ${id}`)
    return place
  }
  function showTrade(savedTrade?: TradeScenario) {
    const choices: Partial<Record<string, string>> = {
      nickel: 'ferronickel',
      oil: 'crude',
      coal: 'coal',
      copper: 'copper-ore',
      gold: 'unwrought-gold',
      lithium: 'lithium-carbonate',
      'cereal-yield': 'rice',
      'coal-imports': 'coal',
      'coal-exports': 'coal',
    }
    const focus = coreApi.a?.id || 'IDN',
      pick = choices[coreApi.m.id]
    const productName = (f: TradeProduct) => say(f.title, f.titleId)
    const preferred =
      tradeProducts.find((f) => f.id === pick) ||
      tradeProducts.find((f) => f.edges.some(([x, y]) => x === focus || y === focus)) ||
      tradeProducts[0]
    const inward =
      coreApi.m.id === 'coal-imports' ||
      (coreApi.m.id !== 'coal-exports' &&
        !preferred.edges.some(([from]) => from === focus) &&
        preferred.edges.some(([, to]) => to === focus))
    const options = [...places].sort(alph).map<TradeOption>((p) => [p.id, name(p)])
    const label = (title: string, id: string, list: readonly TradeOption[], v: string) =>
      `<label>${title}${select(id, list, v, title)}</label>`
    late.atlasApi.dialog(
      'info',
      say('Who trades with whom?', 'Siapa mitra dagangnya?'),
      `<section class="tradePanel">${eyebrow(say('2024 · Provisional · Current USD', '2024 · Sementara · USD berlaku'))}
 ${label(
   say('Product', 'Produk'),
   'tradeProduct',
   tradeProducts.map((f) => [f.id, productName(f)]),
   preferred.id,
 )}
 <div class="tradePair">${label(say('Place', 'Wilayah'), 'tradePlace', options, focus)}${label(
   say('Direction', 'Arah'),
   'tradeSide',
   [
     ['out', say('Exports to', 'Ekspor ke')],
     ['in', say('Imports from', 'Impor dari')],
   ],
   inward ? 'in' : 'out',
 )}</div>
 <div id="peerMenu"></div><div id="tradeBody"></div></section>`,
    )
    const product = $('#tradeProduct'),
      place = $('#tradePlace'),
      side = $('#tradeSide'),
      menu = $('#peerMenu'),
      body = $('#tradeBody')
    function refresh(selectedPeer?: string, initial?: TradeScenario) {
      const f = tradeProducts.find((t) => t.id === product.value),
        index = side.value === 'out' ? 0 : 1,
        peer = index === 0 ? 1 : 0
      if (!f) return
      const edges = f.edges.filter((e) => e[index] === place.value).sort((l, r) => r[2] - l[2])
      menu.replaceChildren()
      if (!edges.length) {
        body.innerHTML = `<p id="noRoute">${say('No mapped trade links here. Missing is not zero. Try another direction, place or product.', 'Tidak ada hubungan yang dipetakan. Data yang tidak ada bukan berarti nol. Coba arah, wilayah, atau produk lain.')}</p>${tradeCitation(f)}`
        return
      }
      const selected = edges.find((e) => e[peer] === selectedPeer)?.[peer] || edges[0][peer]
      menu.innerHTML = label(
        say('Partner · largest values first', 'Mitra · nilai terbesar dahulu'),
        'tradePeer',
        edges.map((e) => [e[peer], name(placeById(e[peer]))]),
        selected,
      )
      const other = $('#tradePeer')
      const showSelected = (settings?: TradeScenario) => {
        const edge = edges.find((e) => e[peer] === other.value)
        if (!edge) return
        showPair(
          body,
          f,
          edge,
          other.value,
          (id) => {
            side.value = 'in'
            place.value = edge[1]
            refresh(id)
            $('#tradePeer').focus()
          },
          settings,
        )
      }
      other.onchange = () => showSelected()
      showSelected(initial)
    }
    product.onchange = place.onchange = side.onchange = () => refresh()
    if (savedTrade) {
      const { id, direction, from, to } = savedTrade
      product.value = id
      side.value = direction
      place.value = direction === 'in' ? to : from
      refresh(direction === 'in' ? from : to, savedTrade)
      // Normal visit() replaces the current hash with the underlying topic first.
      // Keep an incoming scenario address intact when going to a profile.
      body.addEventListener('click', (event) => {
        if (!(event.target instanceof window.Element)) return
        const partner = event.target.closest<HTMLElement>('#followPartner')
        if (!partner?.dataset.view) return
        event.stopPropagation()
        location.hash = partner.dataset.view
      })
    } else refresh()
  }
  function tradeCitation(f: TradeProduct) {
    return `<details><summary>${say('Product, scope and source', 'Produk, cakupan, dan sumber')}</summary><p lang="en">${esc(f.definition)}</p><p>${esc(f.credit)}</p>${link(f.url, f.source)} · ${link(f.terms, 'Etalab 2.0')}</details>`
  }
  function showPair(
    body: HTMLElement,
    f: TradeProduct,
    [from, to, v]: Edge,
    peer: string,
    follow: (id: string) => void,
    initial?: TradeScenario,
  ) {
    const online = ['https:', 'http:'].includes(location.protocol)
    const x = placeById(from),
      y = placeById(to),
      others = otherSuppliers(f, from, to),
      den = f.imports[to],
      total = f.exports[from],
      n = localNumber
    const pct = n((100 * v) / den, 2) + '%',
      sales = n((100 * v) / total, 2) + '%',
      title = say(f.title, f.titleId)
    body.innerHTML = `<div class="tradeMap" style="scroll-margin-top:var(--target)"><div class="tradeHead"><canvas id="tradeGlobe" tabindex="-1" role="img" aria-describedby="tradeKey" width="540" height="540" aria-label="${pretty(x)} → ${pretty(y)} · ${f.year}"></canvas><div><h3>${pretty(x)} → ${pretty(y)}</h3><span>${esc(title)} · ${f.year}</span><p>USD ${n(v, 0)}</p></div></div>
 <div class="hint" id="tradeKey"></div></div>
 <div id="exposure" aria-live="polite"><p>${say(`${pretty(x)} supplied <b>${pct}</b> of the value of ${pretty(y)}’s recorded imports of this product.`, `${pretty(x)} memasok <b>${pct}</b> dari nilai impor produk ini yang tercatat di ${pretty(y)}.`)}</p>
 <div class="bar"><i style="width:${(100 * v) / den}%"></i></div>
 <details><summary>${say('Check both shares', 'Periksa kedua persentase')}</summary><p>${say('Imports', 'Impor')} · ${pretty(y)}<br>${n(v, 0)} ÷ ${n(den, 0)} ≈ ${pct}</p><p>${say('Exports', 'Ekspor')} · ${pretty(x)}<br>${n(v, 0)} ÷ ${n(total, 0)} ≈ ${sales}</p><p>${say('Totals include partners outside this map.', 'Total mencakup mitra di luar peta ini.')}</p></details></div>
 <p class="hint">${say('Trade value, not physical dependence.', 'Nilai perdagangan, bukan ketergantungan fisik.')} ${link(f.url, f.source)}</p>
 <button id="tradeNetwork" class="pill">${say('New scenario · two sellers, many buyers', 'Skenario baru · dua penjual, banyak pembeli')} →</button>
 ${supplyList(others, y)}${others.length ? `<div class="supplierActions"><button id="studySupplier" class="plain"></button></div>` : ''}
 <section class="tradeScenario">
 ${eyebrow(say('Scenario · not a forecast', 'Skenario · bukan prediksi'))}
 <label>${say(`Cut sales from ${pretty(x)} to ${pretty(y)} (%)`, `Kurangi penjualan dari ${pretty(x)} ke ${pretty(y)} (%)`)}<input type="number" id="tradeCut" min="0" max="100" value="20"></label>
 ${others.length ? `<label><span id="replaceLabel"></span><input type="number" id="tradeReplace" min="0" max="100" value="0"></label>` : ''}
 <button id="seeLinks" class="plain">${say('See scenario on the map ↑', 'Lihat skenario di peta ↑')}</button>
 <p role="status" id="atRisk"></p><div id="ripple" aria-live="polite"></div>
 <button id="shareTrade" class="solid">${say('Share scenario', 'Bagikan skenario')}</button>
 <div id="tradeLink" hidden><label>${online ? say('Copy this link', 'Salin tautan ini') : say('Replace the # part of another atlas address with this code.', 'Ganti bagian # pada alamat atlas lain dengan kode ini.')}<textarea id="tradeUrl" rows="4" readonly></textarea></label></div></section>
  ${endUses(f.id)}
 ${tradeCitation(f)}<button class="sug" id="followPartner" data-view="#country=${peer}&amp;profile=1">${say('Explore', 'Jelajahi')} ${pretty(placeById(peer))} →</button>`
    const input = $('#tradeCut'),
      output = $('#atRisk'),
      replacement = $('#tradeReplace'),
      result = $('#ripple')
    const shareButton = $('#shareTrade'),
      linkBox = $('#tradeLink'),
      url = $('#tradeUrl')
    let selected: Edge | undefined
    let drawLinks: ReturnType<typeof preparePair>
    $('#tradeNetwork').onclick = () =>
      late.networkApi?.showNetwork?.({
        id: f.id,
        pair: selected ? [from, selected[0]] : [from],
        buyer: to,
      })
    function calculate() {
      linkBox.hidden = true
      url.value = ''
      shareButton.disabled = true
      shareButton.onclick = null
      const cut = input.valueAsNumber,
        replace = replacement?.valueAsNumber ?? 0
      const valid = validTradePercent(cut) && validTradePercent(replace)
      // Both widths use the original bilateral sale, not the alternative's sales.
      const remaining = 100 - cut,
        added = (cut * replace) / 100
      const alt = selected && placeById(selected[0])
      const key = valid
        ? say(
            'Scenario · Line width: % of original sale',
            'Skenario · Ketebalan garis: % penjualan awal',
          )
        : say('Recorded trade partners', 'Mitra dagang yang tercatat')
      const left = valid ? say(`: ${remaining}% left`, `: tersisa ${remaining}%`) : ''
      const extra = valid ? say(`: ${n(added, 2)}% added`, `: tambahan ${n(added, 2)}%`) : ''
      const caption = say(
        'Trade partners, not shipping routes.',
        'Mitra dagang, bukan jalur kapal.',
      )
      $('#tradeKey').innerHTML =
        `${key}<br><span>${pretty(x)}${left}<br></span>${alt ? `<span>${pretty(alt)}${extra}<br></span>` : ''}${caption}`
      drawLinks?.(valid ? { remaining, added } : undefined)
      if (!valid) {
        output.textContent = say(
          'Enter a whole number from 0 to 100.',
          'Masukkan bilangan bulat dari 0 sampai 100.',
        )
        result.replaceChildren()
        return
      }
      shareButton.disabled = false
      shareButton.onclick = () => {
        const code = [
          f.year,
          f.id,
          $('#tradeSide').value,
          from,
          to,
          selected?.[0] ?? '-',
          cut,
          replace,
        ].join('.')
        const base = online ? location.origin + location.pathname + say('?lang=en', '?lang=id') : ''
        url.value = base + '#' + new URLSearchParams({ trade: code })
        linkBox.hidden = false
        url.focus()
        url.select()
      }
      const lost = (v * cut) / 100
      const share = n((v * cut) / den, 2) + '%'
      output.innerHTML = `${say('Before replacement', 'Sebelum penggantian')}: USD ${n(lost, 2)} ≈ <b>${share}</b> ${say(`of ${pretty(y)}’s original import value.`, `dari nilai impor awal ${pretty(y)}.`)}`
      result.innerHTML = showRipple(f, x, y, lost, selected, replace)
    }
    input.oninput = calculate
    if (replacement) replacement.oninput = calculate
    const study = $('#studySupplier')
    $('#seeLinks').onclick = () => {
      $('#tradeGlobe').focus({ preventScroll: true })
      body.querySelector('.tradeMap')?.scrollIntoView({ block: 'center' })
    }
    function pickSupplier(edge: Edge | undefined) {
      selected = edge
      const alt = edge && byID.get(edge[0])
      drawLinks = preparePair(x, y, alt, f.year)
      calculate()
      if (alt && study) {
        for (const row of body.querySelectorAll<HTMLElement>('[data-supplier]')) {
          row.setAttribute('aria-pressed', String(row.dataset.supplier === alt.id))
          row.onclick = () => pickSupplier(others.find(([id]) => id === row.dataset.supplier))
        }
        $('#replaceLabel').textContent = say(
          `Replace part of the cut with purchases from ${name(alt)} (%)`,
          `Ganti sebagian nilai yang berkurang dengan pembelian dari ${name(alt)} (%)`,
        )
        study.textContent = say(
          `Study ${name(alt)} → ${name(y)}`,
          `Telusuri ${name(alt)} → ${name(y)}`,
        )
        study.onclick = () => follow(alt.id)
      }
    }
    if (initial) {
      input.value = initial.cut
      if (replacement) replacement.value = initial.replace
    }
    const active = initial ? others.find(([id]) => id === initial.alternative) : others[0]
    pickSupplier(active)
    if (initial && active) {
      const list = $('#suppliers'),
        row = list.querySelector('[aria-pressed=true]')
      if (row)
        list.scrollTop = row.getBoundingClientRect().top - list.getBoundingClientRect().top - 1
    }
  }
  function preparePair(x: Place, y: Place, alt: Place | undefined, yearLabel: string) {
    const nodes = alt ? [x, y, alt] : [x, y]
    const points = nodes.map((p) => d3.geoCentroid(p.f))
    const center = d3.geoCentroid({ type: 'MultiPoint', coordinates: points })
    // Fit distant partners without drawing a marker through the back of the globe.
    const angle = Math.min(
      Math.PI - 1e-6,
      Math.max(1, ...points.map((pt) => d3.geoDistance(center, pt) + 0.15)),
    )
    const globe = $('#tradeGlobe')
    globe.setAttribute(
      'aria-label',
      `${name(x)} → ${name(y)}${alt ? ` · ${name(alt)} → ${name(y)}` : ''} · ${yearLabel}`,
    )
    const c = globe.getContext('2d')
    if (!c) return
    const projection = d3
        .geoAzimuthalEquidistant()
        .rotate([-center[0], -center[1]])
        .clipAngle((angle * 180) / Math.PI)
        .translate([270, 270])
        .scale(252 / angle),
      path = d3.geoPath(projection, c)
    c.clearRect(0, 0, 540, 540)
    const fill = (shape: GeoPermissibleObjects, color: string) => {
      c.beginPath()
      path(shape)
      c.fillStyle = color
      c.fill()
    }
    const colors = ['#ffaf4e', '#fff', '#63eee4']
    fill({ type: 'Sphere' }, '#1c414a')
    for (const p of places) fill(p.f, '#83a699')
    nodes.forEach((p, i) => fill(p.f, colors[i]))
    // Keep the projection and land fixed while the reader edits percentages.
    const base = document.createElement('canvas')
    base.width = globe.width
    base.height = globe.height
    const background = base.getContext('2d')
    if (!background) return
    background.drawImage(globe, 0, 0)
    return (shares?: { remaining: number; added: number }) => {
      c.clearRect(0, 0, globe.width, globe.height)
      c.drawImage(base, 0, 0)
      for (const i of alt ? [0, 2] : [0]) {
        c.beginPath()
        path({ type: 'LineString', coordinates: [points[i], points[1]] })
        c.strokeStyle = '#143738'
        // Keep a hairline for the recorded relationship even at zero.
        const share = i ? shares?.added : shares?.remaining
        const width = share === undefined ? 8 : 4 + 0.16 * share
        c.lineWidth = width + 6
        c.stroke()
        c.setLineDash(i ? [17, 10] : [])
        c.strokeStyle = colors[i]
        c.lineWidth = width
        c.stroke()
        c.setLineDash([])
      }
      for (const [i, pt] of points.entries()) {
        c.beginPath()
        const point = projection(pt)
        if (!point) continue
        c.arc(...point, 13, 0, Math.PI * 2)
        c.fillStyle = colors[i]
        c.fill()
        c.strokeStyle = '#163a42'
        c.lineWidth = 5
        c.stroke()
      }
    }
  }

  return { tradeEntry, restoreTrade, showTrade, tradeCitation }
}
