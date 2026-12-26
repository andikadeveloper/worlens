// Values are reconciled bilateral FOB estimates, not physical quantities.
function tradeEntry() {
  if (!sample) return
  const title = say('Explore trade', 'Jelajahi perdagangan') + ' · 2024 →'
  if (landing)
    $('#tour').insertAdjacentHTML(
      'afterend',
      `<button id="connections" class="plain">${title}</button>`,
    )
  else if (a && !b) {
    const entry = $('#continueTrip') || $('#background') || reader.querySelector('.lede')
    if (entry)
      entry.insertAdjacentHTML('beforebegin', `<button id="trade" class="plain">${title}</button>`)
  }
}
function showTrade() {
  const choices = {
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
  const focus = a?.id || 'IDN',
    pick = choices[m.id]
  const productName = (f) => say(f.title, f.titleId)
  const preferred =
    tradeProducts.find((f) => f.id === pick) ||
    tradeProducts.find((f) => f.edges.some(([x, y]) => x === focus || y === focus)) ||
    tradeProducts[0]
  const inward =
    m.id === 'coal-imports' ||
    (m.id !== 'coal-exports' &&
      !preferred.edges.some(([from]) => from === focus) &&
      preferred.edges.some(([, to]) => to === focus))
  const options = [...places].sort(alph).map((p) => [p.id, name(p)])
  const label = (title, id, list, v) => `<label>${title}${select(id, list, v, title)}</label>`
  dialog(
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
  function refresh() {
    const f = tradeProducts.find((t) => t.id === product.value),
      index = side.value === 'out' ? 0 : 1,
      peer = 1 - index
    const edges = f.edges.filter((e) => e[index] === place.value).sort((l, r) => r[2] - l[2])
    menu.replaceChildren()
    if (!edges.length) {
      body.innerHTML = `<p id="noRoute">${say('No mapped trade links here. Missing is not zero. Try another direction, place or product.', 'Tidak ada hubungan yang dipetakan. Data yang tidak ada bukan berarti nol. Coba arah, wilayah, atau produk lain.')}</p>${tradeCitation(f)}`
      return
    }
    const selected = edges[0][peer]
    menu.innerHTML = label(
      say('Partner · largest values first', 'Mitra · nilai terbesar dahulu'),
      'tradePeer',
      edges.map((e) => [e[peer], name(byID.get(e[peer]))]),
      selected,
    )
    const other = $('#tradePeer')
    other.onchange = () =>
      showPair(
        body,
        f,
        edges.find((e) => e[peer] === other.value),
        other.value,
      )
    other.onchange()
  }
  product.onchange = place.onchange = side.onchange = refresh
  refresh()
}
function tradeCitation(f) {
  return `<details><summary>${say('Product, scope and source', 'Produk, cakupan, dan sumber')}</summary><p lang="en">${esc(f.definition)}</p><p>${esc(f.credit)}</p>${link(f.url, f.source)} · ${link(f.terms, 'Etalab 2.0')}</details>`
}
function showPair(body, f, [from, to, v], peer) {
  const x = byID.get(from),
    y = byID.get(to),
    den = f.imports[to],
    total = f.exports[from],
    n = localNumber
  const pct = n((100 * v) / den, 2) + '%',
    sales = n((100 * v) / total, 2) + '%',
    title = say(f.title, f.titleId)
  body.innerHTML = `<div class="tradeHead"><canvas id="tradeGlobe" role="img" width="540" height="540" aria-label="${pretty(x)} → ${pretty(y)} · ${f.year}"></canvas><div><h3>${pretty(x)} → ${pretty(y)}</h3><span>${esc(title)} · ${f.year}</span><p>USD ${n(v, 0)}</p></div></div>
 <div id="exposure" aria-live="polite"><p>${say(`${pretty(x)} supplied <b>${pct}</b> of the value of ${pretty(y)}’s recorded imports of this product.`, `${pretty(x)} memasok <b>${pct}</b> dari nilai impor produk ini yang tercatat di ${pretty(y)}.`)}</p>
 <div class="bar"><i style="width:${(100 * v) / den}%"></i></div>
 <details><summary>${say('Check both shares', 'Periksa kedua persentase')}</summary><p>${say('Imports', 'Impor')} · ${pretty(y)}<br>${n(v, 0)} ÷ ${n(den, 0)} ≈ ${pct}</p><p>${say('Exports', 'Ekspor')} · ${pretty(x)}<br>${n(v, 0)} ÷ ${n(total, 0)} ≈ ${sales}</p><p>${say('Totals include partners outside this map.', 'Total mencakup mitra di luar peta ini.')}</p></details></div>
 <p class="hint">${say('Trade value, not physical dependence. The line connects partners, not a shipping route.', 'Nilai perdagangan, bukan ketergantungan fisik. Garis menghubungkan mitra, bukan jalur kapal.')} ${link(f.url, f.source)}</p>
 <label>${say('What if the value of this flow fell by (%)', 'Jika nilai perdagangan ini turun (%)')}<input type="number" id="tradeCut" min="0" max="100" value="20"></label><p role="status" id="atRisk"></p>
 ${tradeCitation(f)}<button class="sug" id="followPartner" data-view="#country=${peer}&amp;profile=1">${say('Explore', 'Jelajahi')} ${pretty(byID.get(peer))} →</button>`
  const input = $('#tradeCut'),
    output = $('#atRisk')
  input.oninput = () => {
    const cut = input.valueAsNumber
    if (!Number.isInteger(cut) || cut < 0 || cut > 100) {
      output.textContent = say(
        'Enter a whole number from 0 to 100.',
        'Masukkan bilangan bulat dari 0 sampai 100.',
      )
      return
    }
    const share = n((v * cut) / den, 2) + '%'
    output.innerHTML = `USD ${n((v * cut) / 100, 2)} ≈ <b>${share}</b> ${say(`of ${pretty(y)}’s original import value for this product. No substitution or price response assumed. Not a forecast.`, `dari nilai impor awal produk ini di ${pretty(y)}. Tanpa penggantian atau perubahan harga. Bukan prediksi.`)}`
  }
  input.oninput()
  drawPair(x, y)
}
function drawPair(x, y) {
  const points = [x, y].map((p) => d3.geoCentroid(p.f)),
    [cx, cy] = d3.geoInterpolate(...points)(0.5)
  const c = $('#tradeGlobe').getContext('2d'),
    projection = d3.geoOrthographic().rotate([-cx, -cy]).translate([270, 270]).scale(252),
    path = d3.geoPath(projection, c)
  function fill(shape, color) {
    c.beginPath()
    path(shape)
    c.fillStyle = color
    c.fill()
  }
  fill({ type: 'Sphere' }, '#1c414a')
  for (const p of places) fill(p.f, '#83a699')
  fill(x.f, '#f1bd76')
  fill(y.f, '#f8eaca')
  c.beginPath()
  path({ type: 'LineString', coordinates: points })
  c.strokeStyle = '#143738'
  c.lineWidth = 11
  c.stroke()
  c.strokeStyle = '#fff'
  c.lineWidth = 5
  c.stroke()
  for (const [i, pt] of points.entries()) {
    c.beginPath()
    c.arc(...projection(pt), 13, 0, Math.PI * 2)
    c.fillStyle = i ? '#fff' : '#ffaf4e'
    c.fill()
    c.strokeStyle = '#163a42'
    c.lineWidth = 5
    c.stroke()
  }
}
