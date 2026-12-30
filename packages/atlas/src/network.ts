import { say, localNumber, isIndonesian } from './locale.ts'
import type { TradeProduct, TradeScenario, TradeOption, TradeDeps, NetworkSeed } from './trade.ts'

interface NetworkDeps {
  coreApi: Pick<TradeDeps['coreApi'], 'esc' | 'places' | 'byID' | 'name'> & {
    $(selector: '#netProduct' | '#netBuyer' | `#netSeller${number}`): HTMLSelectElement
    $(selector: `#netCut${number}`): HTMLInputElement
    $(
      selector:
        | '#close'
        | '#netUse'
        | '#netSource'
        | '#netSource p[lang]'
        | '#netModel'
        | '#netOrder'
        | '#netList'
        | '#netDetail'
        | '#netResults'
        | '#netSum'
        | '#netGraph',
    ): HTMLElement
  }
  readerApi: Pick<TradeDeps['readerApi'], 'alph' | 'pretty' | 'select'> & {
    modal: Pick<HTMLElement, 'scrollTop'>
    content: Pick<HTMLElement, 'querySelectorAll'>
  }
  exploreApi: TradeDeps['exploreApi']
  chainsApi: Pick<TradeDeps['chainsApi'], 'validTradePercent' | 'endUses'>
  tradeApi: {
    showTrade(scenario: TradeScenario): void
    tradeCitation(product: TradeProduct): string
  }
  languageApi: { tradeDefinitions: ReadonlyMap<string, string | null> }
}
interface BuyerRow {
  id: string
  // Sparse by seller index: a missing edge is not a reported zero.
  values: (number | undefined)[]
  cents: number
  base: number
  sum: number
}

// Each edge is a unique seller/product/buyer aggregate in whole USD.
// Keep losses in cents until presentation; never sum the two national totals.
export function networkRows(
  f: Pick<TradeProduct, 'edges' | 'imports'>,
  sellers: readonly string[],
  cuts: readonly number[],
) {
  const buyers = new Map<string, BuyerRow>()
  for (const [from, to, value] of f.edges) {
    const index = sellers.indexOf(from)
    if (index < 0) continue
    let row = buyers.get(to)
    if (!row) {
      row = { id: to, values: [], cents: 0, base: f.imports[to], sum: 0 }
      buyers.set(to, row)
    }
    row.values[index] = value
    row.cents += value * cuts[index]
    row.sum += value
  }
  return Array.from(buyers.values()).sort(
    (a, b) => b.cents - a.cents || b.sum - a.sum || a.id.localeCompare(b.id),
  )
}

export function createNetwork(
  { tradeProducts, sample }: { tradeProducts: readonly TradeProduct[]; sample: boolean },
  { coreApi, readerApi, exploreApi, chainsApi, tradeApi, languageApi }: NetworkDeps,
  late: { readonly atlasApi: { dialog(kind: 'info', title: string, body: string): void } },
) {
  const { $, esc, places, byID, name } = coreApi
  const { modal, content, alph, pretty, select } = readerApi
  const { link, eyebrow } = exploreApi
  const { validTradePercent, endUses } = chainsApi
  const { showTrade, tradeCitation } = tradeApi
  const { tradeDefinitions } = languageApi
  // The examples describe possible uses, not another edge in the BACI data.
  function networkExamples() {
    const eia = 'https://www.eia.gov/energyexplained/'
    return [
      {
        id: 'crude',
        sector: say('Energy', 'Energi'),
        pair: ['CAN', 'RUS'],
        steps: [
          say('Crude oil', 'Minyak mentah'),
          say('Gasoline', 'Bensin'),
          say('Drivers', 'Pengemudi'),
        ],
        refs: [
          [eia + 'oil-and-petroleum-products/refining-crude-oil.php', 'EIA · 1'],
          [eia + 'gasoline/use-of-gasoline.php', 'EIA · 2'],
        ],
      },
      {
        id: 'wheat',
        sector: say('Food', 'Pangan'),
        pair: ['RUS', 'UKR'],
        steps: [say('Wheat', 'Gandum'), say('Flour', 'Tepung'), say('Bread', 'Roti')],
        refs: [['https://uswheat.org/working-with-buyers/wheat-classes/', 'U.S. Wheat Associates']],
      },
      {
        id: 'iron-ore',
        sector: say('Minerals', 'Mineral'),
        pair: ['AUS', 'BRA'],
        steps: [
          say('Iron ore', 'Bijih besi'),
          say('Steel', 'Baja'),
          say('Bike chains', 'Rantai sepeda'),
        ],
        refs: [
          [eia + 'coal/use-of-coal.php', 'EIA'],
          ['https://periodic-table.rsc.org/element/26/iron', 'RSC'],
        ],
      },
      {
        id: 'ferronickel',
        sector: say('Manufacturing', 'Manufaktur'),
        pair: ['IDN', 'COL'],
        steps: [
          say('Ferronickel', 'Feronikel'),
          say('Stainless steel', 'Baja tahan karat'),
          say('Cookware', 'Alat masak'),
        ],
        refs: [
          ['https://pubs.usgs.gov/myb/vol1/2018/myb1-2018-ferroalloys.pdf', 'USGS · PDF'],
          ['https://pubs.usgs.gov/fs/2012/3024/', 'USGS'],
        ],
      },
    ]
  }
  function showNetwork(initial?: NetworkSeed) {
    if (!sample || !tradeProducts.length) return
    const examples = networkExamples()
    late.atlasApi.dialog(
      'info',
      say('Connected world', 'Dunia terhubung'),
      `<section class="tradePanel netPanel">
      <div class="netTabs">${examples.map(({ id, sector, steps }) => `<button data-pathway="${id}">${sector}<b>${steps[0]}</b></button>`).join('')}</div>
      <div id="netUse"></div><div id="netModel"></div><div id="netSource"></div>
      ${netPicker(
        say('All products · start another scenario', 'Semua produk · mulai skenario lain'),
        'netProduct',
        tradeProducts.map((p) => [p.id, say(p.title, p.titleId)]),
        initial?.id || 'ferronickel',
      )}
    </section>`,
    )
    const menu = $('#netProduct')
    menu.onchange = () => {
      openProduct(menu.value)
      modal.scrollTop = 0
      $('#close').focus({ preventScroll: true })
    }
    function openProduct(id: string, seed?: NetworkSeed) {
      menu.value = id
      sync(menu)
      const f = tradeProducts.find((p) => p.id === id),
        example = examples.find((e) => e.id === id)
      if (!f) return
      for (const btn of content.querySelectorAll<HTMLElement>('[data-pathway]')) {
        const pathway = btn.dataset.pathway
        btn.setAttribute('aria-pressed', String(pathway === id))
        if (pathway) btn.onclick = () => openProduct(pathway)
      }
      $('#netUse').innerHTML = example
        ? `<small>${say('Example use · not a traced shipment', 'Contoh saja · bukan jejak kiriman')}</small>
      <div class="netSteps">${example.steps.map((step) => `<b>${step}</b>`).join('<span aria-hidden="true">→</span>')}</div>
      <small>${example.refs.map(([url, label]) => link(url, label)).join(' · ')}</small>`
        : endUses(id) ||
          `<small>${say('Trade only · no end-use example for this product.', 'Hanya perdagangan · belum ada contoh penggunaan produk ini.')}</small>`
      networkModel(f, seed?.pair || example?.pair, seed?.buyer)
      $('#netSource').innerHTML = tradeCitation(f)
      const definition = $('#netSource p[lang]')
      const translated = isIndonesian() && tradeDefinitions.get(f.definition)
      if (translated) {
        definition.textContent = translated
        definition.lang = 'id'
      }
    }
    openProduct(initial?.id || 'ferronickel', initial)
  }

  const netMoney = (value: number) => `USD ${localNumber(value, 2)}`
  function netShare(value: number, base: number) {
    if (!(base > 0)) return say('Unavailable', 'Tidak tersedia')
    const ratio = (value / base) * 100
    if (value < base && ratio > 99.99) return '>' + localNumber(99.99, 2) + '%'
    return localNumber(ratio, 2) + '%'
  }
  function netPlace(id: string) {
    const place = byID.get(id)
    if (!place) throw Error(`Unknown network place: ${id}`)
    return pretty(place)
  }
  function netPicker(
    label: string,
    id: string,
    options: readonly TradeOption[],
    selected?: string,
  ) {
    // The native menu stays keyboard and touch accessible. Its visible label can wrap.
    return `<label>${label}<span class="selectField netPicker"><span aria-hidden="true"></span>${select(id, options, selected, label)}</span></label>`
  }
  function sync(el: HTMLSelectElement) {
    if (el.previousElementSibling)
      el.previousElementSibling.textContent = el.selectedOptions[0].textContent
  }
  function networkModel(f: TradeProduct, pair?: readonly string[], initialBuyer?: string) {
    const exporters = new Set(f.edges.map((e) => e[0]))
    const countries = [...places].sort(alph).map<TradeOption>((p) => [p.id, name(p) + ' · ' + p.id])
    const choices = countries.filter(([id]) => exporters.has(id))
    const start = pair || []
    const defaults = [...new Set([...start, ...f.edges.map((e) => e[0])])].slice(0, 2)
    const title = esc(say(f.title, f.titleId))
    const cutLabel = say('Cut (%)', 'Potong (%)')
    $('#netModel').innerHTML = `<section class="netInputs">
    ${eyebrow(say('What if sales fall?', 'Jika penjualan turun?'))}
    <p>${title} · ${esc(f.year)} · ${say('Scenario for each mapped buyer', 'Skenario untuk tiap pembeli di peta')}</p>
    ${defaults.map((id, i) => `<div class="netControl">${netPicker(say('Seller', 'Penjual') + ' ' + (i + 1), 'netSeller' + i, choices, id)}<label>${cutLabel}<input type="number" min="0" max="100" step="1" inputmode="numeric" aria-label="${cutLabel} · ${say('Seller', 'Penjual')} ${i + 1}" id="netCut${i}" value="${i ? 10 : 20}"></label></div>`).join('')}
    <div id="netSum" role="status"></div></section>
    <div id="netResults">
    <div id="netGraph"></div>
    ${netPicker(say('Inspect a buyer', 'Periksa pembeli'), 'netBuyer', countries, initialBuyer)}
    <div id="netDetail"></div>
    <section class="netRanking"><div class="netOrder"><h3>${say('All linked buyers', 'Semua pembeli terkait')}</h3>
    <button class="pill" id="netOrder" aria-pressed="false">${say('Rank by share', 'Urutkan menurut pangsa')}</button></div>
    <p class="hint">${say('Scenario gap · share of original product imports', 'Selisih skenario · pangsa impor awal produk')}</p>
    <div id="netList"></div></section></div>`
    const selects = defaults.map((_, i) => $(`#netSeller${i}`)),
      inputs = defaults.map((_, i) => $(`#netCut${i}`))
    const buyer = $('#netBuyer'),
      order = $('#netOrder'),
      list = $('#netList')
    let rows: BuyerRow[],
      sellers: string[],
      cuts: number[],
      byShare = false,
      pinned = initialBuyer
    function showBuyer(id: string) {
      buyer.value = id
      sync(buyer)
      const row = rows.find((r) => r.id === id)
      $('#netDetail').innerHTML = networkDetail(f, sellers, cuts, id, row)
      for (const btn of content.querySelectorAll<HTMLElement>('[data-buyer]'))
        btn.setAttribute('aria-pressed', String(btn.dataset.buyer === id))
    }
    function drawList() {
      const ordered = byShare
        ? [...rows].sort((a, b) => (b.cents / b.base || 0) - (a.cents / a.base || 0))
        : rows
      list.innerHTML = ordered
        .map(
          ({ id, cents, base }) =>
            `<button data-buyer="${esc(id)}"><span>${netPlace(id)}</span><b>${netShare(cents / 100, base)}</b><small>${netMoney(cents / 100)}</small><span class="bar"><i style="width:${base > 0 ? cents / base : 0}%"></i></span></button>`,
        )
        .join('')
      list.scrollTop = 0
      for (const btn of list.children)
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-buyer') === buyer.value))
    }
    function update(focus?: string) {
      sellers = selects.map((el) => el.value)
      cuts = inputs.map((el) => el.valueAsNumber)
      selects.forEach((el, i) => {
        sync(el)
        for (const opt of el.options) opt.disabled = opt.value === sellers[1 - i]
      })
      const valid = cuts.every(validTradePercent) && sellers[0] !== sellers[1]
      $('#netResults').hidden = !valid
      if (!valid) {
        $('#netSum').textContent = say(
          'Choose different sellers and whole percentages from 0 to 100.',
          'Pilih penjual berbeda dan persentase bulat dari 0 sampai 100.',
        )
        return
      }
      rows = networkRows(f, sellers, cuts)
      const gap = rows.reduce((total, row) => total + row.cents, 0) / 100
      const count = rows.filter((row) => row.cents > 0).length
      $('#netSum').innerHTML =
        `<b>${netMoney(gap)}</b> · ${say(`gap across ${count} mapped buyers`, `selisih pada ${count} pembeli di peta`)}`
      $('#netGraph').innerHTML = networkGraph(f, sellers, rows.slice(0, 4))
      drawList()
      showBuyer(focus || rows[0].id)
    }
    for (const el of selects) el.onchange = () => update(pinned)
    for (const el of inputs) el.oninput = () => update(buyer.value)
    buyer.onchange = () => {
      pinned = buyer.value
      showBuyer(pinned)
    }
    order.onclick = () => {
      byShare = !byShare
      order.setAttribute('aria-pressed', String(byShare))
      drawList()
    }
    $('#netResults').onclick = (e) => {
      if (!(e.target instanceof window.Element)) return
      const alternative = e.target.closest<HTMLElement>('[data-net-alt]')?.dataset.netAlt
      if (alternative) {
        const from = sellers.find((x) => f.edges.some(([a, b]) => a === x && b === buyer.value))
        if (!from) return
        return showTrade({
          id: f.id,
          direction: 'in',
          from,
          to: buyer.value,
          alternative,
          cut: '20',
          replace: '0',
        })
      }
      const id = e.target.closest<HTMLElement>('[data-buyer]')?.dataset.buyer
      if (!id) return
      pinned = id
      showBuyer(pinned)
      buyer.focus({ preventScroll: true })
      buyer.parentElement?.scrollIntoView({ block: 'start' })
    }
    update(initialBuyer)
  }
  function networkGraph(f: TradeProduct, sellers: readonly string[], rows: readonly BuyerRow[]) {
    const high = Math.max(1, ...rows.map((row) => row.sum))
    const lines = rows
      .map(({ values }, i) =>
        values
          .map((v, j) => {
            if (!v) return ''
            const start = j ? 75 : 25,
              end = ((i + 0.5) * 100) / rows.length
            return `<path d="M0 ${start} C48 ${start} 52 ${end} 100 ${end}" stroke="${j ? '#ffbf6b' : '#70e1d3'}" stroke-width="${1 + 11 * Math.sqrt(v / high)}"/>`
          })
          .join(''),
      )
      .join('')
    return `<p class="hint">${say('Recorded links · provisional 2024 FOB values', 'Hubungan tercatat · nilai FOB sementara 2024')} · ${link(f.url, f.source)}</p>
    <div class="netWeb">
      <div>${sellers.map((x) => `<b>${esc(x)}</b>`).join('')}</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" fill="none">${lines}</svg>
      <div>${rows.map(({ id, cents, base }) => `<button data-buyer="${esc(id)}" aria-label="${netPlace(id)} · ${netShare(cents / 100, base)}"><b>${esc(id)}</b> ${netShare(cents / 100, base)}</button>`).join('')}</div>
    </div>
    <p class="hint">${say('Thicker lines show higher recorded sales. % = scenario gap ÷ imports. Select a buyer, largest gaps first.', 'Garis tebal berarti nilai penjualan tercatat lebih besar. % = selisih skenario ÷ impor. Pilih pembeli, dari selisih terbesar.')}</p>`
  }
  function networkDetail(
    f: TradeProduct,
    sellers: readonly string[],
    cuts: readonly number[],
    id: string,
    row?: BuyerRow,
  ) {
    const missing = say('Missing is not zero.', 'Data yang tidak ada bukan berarti nol.')
    const base = f.imports[id]
    const alternatives = f.edges
      .filter(([x, y, v]) => y === id && !sellers.includes(x) && v > 0)
      .sort((a, b) => b[2] - a[2])
    const observed = sellers
      .map((x, i) => {
        const v = row?.values[i]
        return `<div><b>${netPlace(x)} → ${netPlace(id)}</b><br>${v == null ? missing : `${netMoney(v)} · ${netShare(v, base)} ${say('of imports', 'dari impor')}<br><small>${say('Seller exports', 'Ekspor penjual')}: ${netMoney(v)} ÷ ${netMoney(f.exports[x])} ≈ ${netShare(v, f.exports[x])}</small>`}</div>`
      })
      .join('')
    const calc = row
      ? row.values.flatMap((v, i) => (v == null ? [] : `${netMoney(v)} × ${cuts[i]}%`)).join(' + ')
      : ''
    return `<div class="netObserved">${eyebrow(say('Recorded trade · current USD', 'Perdagangan tercatat · USD berlaku'))}
    <p>${netPlace(id)} · ${esc(say(f.title, f.titleId))} · ${esc(f.year)}<br>${say('Total imports', 'Total impor')}: <b>${base == null ? say('Unavailable', 'Tidak tersedia') : netMoney(base)}</b></p>${observed}
    <small>${say('Totals include partners outside the map. These data do not identify routes, re-exports or end users.', 'Total mencakup mitra di luar peta. Data ini tidak menunjukkan rute, ekspor kembali, atau pengguna akhir.')}</small></div>
    <div class="netGap">${eyebrow(say('Scenario · not a forecast', 'Skenario · bukan prediksi'))}
    ${row ? `<p>${calc} = <b>${netMoney(row.cents / 100)}</b></p><p>${say('Gap ÷ original imports', 'Selisih ÷ impor awal')} ≈ <b>${netShare(row.cents / 100, base)}</b></p>` : missing}
    <small>${say('Only recorded links count. All other sales stay fixed. No replacement, price change or physical shortage assumed.', 'Hanya hubungan tercatat yang dihitung. Penjualan lain tetap. Tanpa asumsi penggantian, perubahan harga, atau kekurangan fisik.')}</small></div>
    <h3>${say('Other suppliers', 'Pemasok lain')}</h3>
    ${
      alternatives.length
        ? `<p class="hint">${say('Same buyer and product · 2024 sales, not spare capacity.', 'Pembeli dan produk yang sama · penjualan 2024, bukan kapasitas tersisa.')}</p>${row ? `<p class="hint">${say('Pick one to start a separate two-partner comparison with ', 'Pilih satu untuk memulai perbandingan dua mitra secara terpisah dengan ')}${netPlace(sellers[row.values.findIndex((v) => v != null)])}.</p>` : ''}<div id="netOthers" tabindex="0">${alternatives
            .map(([x, , v]) => {
              const text = `<b>${netPlace(x)}</b> · ${netShare(v, base)}<br>${netMoney(v)}`
              return row
                ? `<button data-net-alt="${esc(x)}">${text} →</button>`
                : `<div>${text}</div>`
            })
            .join('')}</div>`
        : `<p>${say('No other mapped supplier.', 'Tidak ada pemasok lain di peta.')} ${missing}</p>`
    }`
  }

  return { showNetwork }
}
