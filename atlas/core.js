const $ = (q) => document.querySelector(q),
  esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  places = topojson
    .feature(topology, topology.objects.countries)
    .features.map((f) => ({ ...f.properties, f })),
  byID = new Map(places.map((p) => [p.id, p])),
  names = { USA: 'United States', GBR: 'United Kingdom', ARE: 'United Arab Emirates' },
  name = (p) => names[p.id] || profiles[p.n]?.label || p.n,
  amount = (v) =>
    v == null
      ? 'No data'
      : v > 0 && v < 0.001
        ? '<1'
        : Math.round(v * 1000).toLocaleString(isIndonesian() ? 'id-ID' : 'en-US'),
  fixed = (v, n = 1) => (isIndonesian() ? v.toFixed(n).replace('.', ',') : v.toFixed(n)),
  percent = (v, n = 2) =>
    v > 0 && v < 10 ** -n ? '<' + fixed(10 ** -n, n) + '%' : fixed(v, n) + '%',
  tone = sample
    ? ['#a6afb4', '#d89446', '#d6e7c2', '#9ed8b2', '#42af92', '#05655d']
    : ['#8c979e', '#486e6d', '#abd5b9', '#f0d998', '#ee9c4d', '#d5532e']
let m = catalog.oil,
  period = '2025',
  profile = false,
  shading = null,
  passage = routes[0],
  flowDir = 'buyers'
let year = 5,
  mode = 'output',
  a = null,
  b = null,
  producers = [],
  rank = new Map(),
  paint = () => {},
  read = () => {},
  changeYear = (i) => {
    year = i
    render()
  }
const value = (p, i = year) => p.v?.[i],
  share = (p, i = year) => (value(p, i) * 100) / world[i],
  show = (p, i = year) =>
    !p.v ? 'No data' : mode === 'share' ? percent(share(p, i)) : amount(value(p, i)),
  unit = () => (mode === 'share' ? 'World share' : 'Barrels/day'),
  limits = () => (mode === 'share' ? [0.1, 1, 5] : [100, 1000, 5000]),
  bucket = (p) =>
    shading
      ? shading(p)
      : !p.v
        ? 0
        : !value(p)
          ? 1
          : 2 + limits().filter((n) => (mode === 'share' ? share(p) : value(p)) >= n).length
$('#years').innerHTML = world
  .map((v, i) => `<button id="year${2020 + i}" data-year="${i}">${2020 + i}</button>`)
  .join('')
$('#years').onclick = (e) => {
  if (e.target.dataset.year) changeYear(+e.target.dataset.year)
}
function oilRender() {
  const y = 2020 + year
  producers = places
    .filter((p) => value(p) > 0)
    .sort((a, b) => value(b) - value(a) || name(a).localeCompare(name(b)))
  rank = new Map(
    producers.map((p) => [p.id, producers.findIndex((q) => value(q) === value(p)) + 1]),
  )
  $('#when').textContent = y
  for (const btn of document.querySelectorAll('#years [data-year]'))
    btn.setAttribute('aria-pressed', +btn.dataset.year === year)
  if (sample) $('#legend').classList.remove('warKey')
  $('#legend').innerHTML =
    `<b>${mode === 'share' ? 'Share of world output (%)' : 'Million barrels per day'} · ${y}</b>` +
    ['No data', 'Zero', '&lt;0.1', '0.1–&lt;1', '1–&lt;5', '5+']
      .map((l, i) => `<span><i style="--tone:${tone[i]}"></i>${l}</span>`)
      .reverse()
      .join('')
  $('#stats').innerHTML = [
    [fixed(world[year] / 1000, 2) + (isIndonesian() ? ' jt' : 'M'), 'barrels per day'],
    [producers.length, 'producers'],
    [
      percent(
        producers.slice(0, 3).reduce((s, p) => s + share(p), 0),
        1,
      ),
      'top 3 share',
    ],
  ]
    .map(
      ([n, l], i) =>
        `<div><button class="statlink" aria-haspopup="dialog" data-place="WORLD" data-explain="${['volume', 'count', 'leaders'][i]}"><strong>${n}</strong>${l}</button></div>`,
    )
    .join('')
  paint()
  read()
}
