import { say as t } from './locale.ts'
import type { StreamCore } from './feed-map.ts'
import type { AtlasSnapshot } from './atlas-types.ts'
import { exposure } from './geopolitics.ts'

export interface VisualState {
  slide: number
  horizon: number
  delay: number
  gate: string
  load: number
  delivered: boolean
}
const svg = (content: string) =>
  `<svg class="storyDiagram" viewBox="0 0 360 240" aria-hidden="true">${content}</svg>`
const text = (x: number, y: number, label: string, c = '') =>
  `<text class="${c}" x="${x}" y="${y}" text-anchor="middle">${label}</text>`
const node = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="6" fill="#ffcf74" stroke="#082033" stroke-width="2"/>`
const line = (path: string, c = '') =>
  `<path d="${path}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" class="line ${c}"/>`
const bars = (rows: [string, number, string][], max: number) =>
  svg(
    rows
      .map(([label, value, caption], i) => {
        const y = 92 + i * 90
        return `<rect x="22" y="${y}" rx="5" width="316" height="14" fill="#284759"/><rect x="22" y="${y}" rx="5" width="${(316 * value) / max}" height="14" fill="${i ? '#ffcf74' : '#a4efe5'}"/><text x="22" y="${y - 15}">${label}</text><text x="338" y="${y - 15}" text-anchor="end" class="amount">${caption}</text>`
      })
      .join(''),
  )
const choices = (key: string, values: number[], selected: number) =>
  `<div class="storyChoice">${values.map((n) => `<button data-${key}="${n}" aria-pressed="${n === selected}">${n} ${t(n === 1 ? 'day' : 'days', 'hari')}</button>`).join('')}</div>`

function gulf(core: StreamCore, d3: AtlasSnapshot['d3'], paired: boolean) {
  const project = d3
    .geoMercator()
    .center([54.7, 26.4])
    .scale(1460)
    .translate([180, 116])
    .clipExtent([
      [0, 0],
      [360, 240],
    ])
  const path = d3.geoPath(project)
  const land = core.places
    .map((p) => path(p.f))
    .filter(Boolean)
    .map((d) => `<path d="${d}" fill="#1e5761" stroke="#599394" stroke-width=".85"/>`)
    .join('')
  const point = (lon: number, lat: number) => project([lon, lat])!
  const routes = [
    [
      [49.9, 27],
      [52, 26.6],
      [54, 26],
      [55.6, 26.34],
      [56.3, 26.65],
      [56.8, 26.3],
      [57.3, 25.3],
      [59.8, 24.5],
    ],
    [
      [53, 24.8],
      [54, 25.7],
      [55.6, 26.34],
    ],
  ]
  const water = routes
    .map((route, i) =>
      i && !paired
        ? ''
        : line('M' + route.map((r) => point(r[0], r[1]).join(',')).join(' L'), i ? 'gold' : '') +
          node(...point(route[0][0], route[0][1])),
    )
    .join('')
  const [x, y] = point(56.35, 26.6)
  return svg(
    land +
      water +
      `<circle cx="${x}" cy="${y}" r="13" fill="#ffcf7422" stroke="#ffcf74" stroke-width="2"/>` +
      line(`M${x} ${y - 14}l15 -28h42`, 'leader') +
      text(271, 62, 'Hormuz', 'gold') +
      text(142, 35, 'Iran') +
      text(233, 221, 'Oman') +
      text(79, 72, t('Persian Gulf', 'Teluk Persia'), 'sea') +
      text(307, 121, t('Gulf of Oman', 'Teluk Oman'), 'sea'),
  )
}
function road(open: boolean, borders: boolean) {
  return svg(
    `<path fill="#173f4a" d="M0 0H261Q247 49 283 62T270 151Q254 177 290 240H0Z"/>` +
      (borders ? line('M0 78Q105 100 268 11', 'dotted') : '') +
      line('M46 124 123 62 258 42', open ? '' : 'faint') +
      line('M46 124 103 182 188 151 270 197', 'gold') +
      node(46, 124) +
      node(258, 42) +
      node(270, 197) +
      text(46, 151, t('City', 'Kota')) +
      text(309, 46, t('Port A', 'Pelabuhan A')) +
      text(311, 201, t('Port B', 'Pelabuhan B')) +
      text(175, 36, '90 km') +
      text(180, 205, '160 km', 'gold') +
      (borders
        ? text(
            152,
            94,
            open ? t('Permit renewed', 'Izin diperpanjang') : t('Permit expired', 'Izin habis'),
            'gold',
          ) + (!open ? line('M115 54l16 16m0-16-16 16', 'gold') : '')
        : ''),
  )
}
function crossing(farms: boolean, gate: string, ferry: boolean) {
  const north = t('North gate', 'Gerbang utara'),
    south = t('South gate', 'Gerbang selatan'),
    east = t('East bridge', 'Jembatan timur')
  const side = (i: number) => {
    const y = i ? 185 : 55
    return (
      line(
        'M42 ' + y + 'H143L203 120',
        gate === (i ? 'south' : 'north') || gate === 'east' ? 'faint' : '',
      ) +
      node(42, y) +
      text(
        44,
        y - (farms ? 15 : 32),
        farms ? t('Farm', 'Kebun') + (i ? ' B' : ' A') : t('Port', 'Pelabuhan') + (i ? ' B' : ' A'),
      ) +
      (farms ? text(49, y + 25, t('50 sacks', '50 karung'), 'gold') : '')
    )
  }
  const network = svg(
    side(0) +
      side(1) +
      line('M203 120H325', gate === 'east' ? 'faint' : '') +
      node(325, 120) +
      text(321, 166, t('Town', 'Kota')) +
      (farms
        ? text(260, 95, gate ? t('Closed', 'Ditutup') : t('Bridge', 'Jembatan'), 'gold')
        : '') +
      (ferry
        ? line('M145 184Q250 250 325 120', 'dotted') +
          text(225, 226, t('Ferry · 30', 'Feri · 30'), 'gold')
        : ''),
  )
  if (farms) return network
  return `<div class="routeTask">${network}${[north, south, east].map((label, i) => `<button data-crossing="${['north', 'south', 'east'][i]}" aria-pressed="${gate === ['north', 'south', 'east'][i]}" ${gate === 'east' ? 'disabled' : ''}>${label}</button>`).join('')}</div>`
}
export function sceneContent(
  name: string,
  v: VisualState,
  core: StreamCore,
  d3: AtlasSnapshot['d3'],
) {
  const i = v.slide,
    days = v.horizon
  let title = '',
    body = '',
    art = '',
    options = '',
    feedback = '',
    description = ''
  if (name === 'hormuz') {
    const volume = ((days * 209) / 10).toFixed(1).replace('.', t('.', ','))
    title = t(
      [
        'Why does this narrow strait matter?',
        'Two routes, one passage',
        'One barrel in four',
        'Who depends on Hormuz?',
        'What if the strait closed?',
      ],
      [
        'Mengapa selat ini penting?',
        'Dua rute, satu jalur',
        'Satu dari empat barel',
        'Siapa yang bergantung pada Hormuz?',
        'Jika Hormuz ditutup?',
      ],
    )[i]
    body = t(
      [
        'Follow a tanker from the Persian Gulf. To reach the open sea, it must pass through the narrow gap between Iran and Oman.',
        'Even ships from different ports share this passage. A disruption here can affect both. That makes Hormuz a chokepoint.',
        'In the first half of 2025, about a quarter of all oil traded by sea passed through Hormuz. That averaged 20.9 million barrels each day.',
        'Asia received an estimated 89% of the crude oil and condensate passing through Hormuz. This measure excludes refined products, so it covers a smaller group than the previous chart.',
        `At the 2025 pace, ${volume} million barrels would need another route or a later departure. Some could still arrive. How much could be rerouted?`,
      ],
      [
        'Ikuti kapal tanker dari Teluk Persia. Untuk mencapai laut lepas, kapal harus melewati celah sempit di antara Iran dan Oman.',
        'Kapal dari pelabuhan berbeda pun melewati selat yang sama. Gangguan di satu titik ini bisa menghambat keduanya.',
        'Pada semester pertama 2025, sekitar seperempat minyak yang diperdagangkan lewat laut melewati Hormuz. Rata-ratanya 20,9 juta barel per hari.',
        'Sekitar 89% minyak mentah dan kondensat yang melewati Hormuz dikirim ke Asia. Angka ini mengecualikan produk olahan sehingga cakupannya lebih kecil dari grafik sebelumnya.',
        `Dengan laju pengiriman saat itu, ${volume} juta barel perlu dialihkan atau ditunda. Sebagian masih bisa tiba. Berapa banyak yang bisa dialihkan?`,
      ],
    )[i]
    if (i < 2) {
      art = gulf(core, d3, i === 1)
      description = t(
        'Illustrative tanker paths through the Strait of Hormuz between Iran and Oman.',
        'Ilustrasi jalur kapal melalui Selat Hormuz di antara Iran dan Oman.',
      )
    } else if (i === 2) {
      art = svg(
        text(180, 60, t('Oil traded by sea', 'Perdagangan minyak lewat laut')) +
          [0, 1, 2, 3]
            .map(
              (n) =>
                `<g transform="translate(${28 + n * 78},83)" fill="${n ? '#315567' : '#ffcf74'}"><rect width="66" height="84" rx="8"/><path stroke="#071e30" stroke-width="3" d="M0 19h66M0 65h66"/></g>`,
            )
            .join('') +
          text(180, 202, t('≈ 25% via Hormuz', '≈ 25% lewat Hormuz'), 'gold'),
      )
      description = t(
        'One of four oil barrels passes Hormuz.',
        'Satu dari empat barel melewati Hormuz.',
      )
    } else if (i === 3) {
      art = bars(
        [
          ['Asia', 89, '89%'],
          [t('Other destinations', 'Tujuan lain'), 11, '11%'],
        ],
        100,
      )
      description = t(
        'Crude oil and condensate to Asia 89%, elsewhere 11%.',
        'Minyak mentah dan kondensat ke Asia 89%, lainnya 11%.',
      )
    } else {
      art = svg(
        text(180, 65, t('Shipments affected', 'Pengiriman terdampak')) +
          text(180, 134, volume, 'large') +
          text(180, 167, t('million barrels', 'juta barel')) +
          text(180, 212, t('20.9 million per day', '20,9 juta per hari') + ' × ' + days, 'gold'),
      )
      options = choices('horizon', [1, 3, 7], days)
      description = t('Daily flow times closure duration', 'Arus harian dikalikan durasi penutupan')
    }
  } else if (name === 'ports') {
    title = t(
      [
        'Which port is closer?',
        'The short road is closed',
        'What changed overnight?',
        'Who needs certainty?',
      ],
      [
        'Pelabuhan mana lebih dekat?',
        'Jalur pendek ditutup',
        'Apa yang berubah semalam?',
        'Siapa yang butuh kepastian?',
      ],
    )[i]
    body = t(
      [
        'Imagine an inland city with two roads to the sea. Port A is 90 km away. Port B is 160 km away. Distance tells only part of the story.',
        'The shorter road crosses a border. Its transit permit has expired. For now freight must travel 70 km farther to reach Port B.',
        'The two governments renew the permit. The roads are unchanged, yet the city now has a second way to reach the sea.',
        'A carrier wants a shorter trip. A shop needs predictable deliveries. Both depend on whether the two governments keep the border open.',
      ],
      [
        'Bayangkan kota pedalaman dengan dua jalan ke laut. Pelabuhan A berjarak 90 km dan B berjarak 160 km. Jarak hanya sebagian dari cerita.',
        'Jalur pendek melintasi perbatasan. Izin transitnya habis. Kini barang harus menempuh 70 km lebih jauh ke Pelabuhan B.',
        'Kedua pemerintah memperpanjang izin. Jalannya tetap sama, tetapi kini kota punya pilihan kedua untuk mencapai laut.',
        'Perusahaan angkutan ingin perjalanan singkat. Toko butuh kepastian pengiriman. Keduanya bergantung pada keputusan dua pemerintah untuk membuka perbatasan.',
      ],
    )[i]
    art = road(i !== 1, i > 0)
    description = t(
      'Fictional routes to A, 90 km, and B, 160 km.',
      'Ilustrasi rute ke A, 90 km, dan B, 160 km.',
    )
  } else if (name === 'farms') {
    title = t(
      [
        'Is a second supplier enough?',
        'One bridge carries it all',
        'A ferry to the rescue?',
        'Three questions to ask',
      ],
      [
        'Cukupkah dua pemasok?',
        'Semua lewat satu jembatan',
        'Bisakah feri membantu?',
        'Tiga pertanyaan penting',
      ],
    )[i]
    body = t(
      [
        'Two farms each supply 50 sacks of grain. If one harvest fails, the town could still get half its order.',
        'Both routes cross the same bridge. Close it for a day and all 100 sacks have to wait. The farms are separate, but their routes overlap.',
        'A ferry can take 30 sacks today. Even with another route, 70 sacks still have to wait. Capacity matters.',
        'Does the backup avoid the blockage? Can we use it? How much can it carry? The same questions apply to ports, pipelines and railways.',
      ],
      [
        'Dua kebun masing-masing memasok 50 karung biji-bijian. Jika satu kebun gagal panen, kota masih bisa menerima separuh pesanan.',
        'Kedua jalur melewati jembatan yang sama. Jika ditutup sehari, semua 100 karung tertahan. Kebunnya berbeda, tetapi jalurnya bertemu.',
        'Feri bisa membawa 30 karung hari ini. Meski ada jalur lain, 70 karung masih tertahan. Kapasitas menentukan hasilnya.',
        'Apakah jalur alternatif menghindari hambatan? Bolehkah kita memakainya? Berapa kapasitasnya? Tanyakan hal yang sama untuk pelabuhan, pipa, dan rel.',
      ],
    )[i]
    art = crossing(true, i ? 'east' : '', i >= 2)
    description = t(
      'Fictional grain deliveries from two farms over a shared bridge.',
      'Pengiriman dari dua kebun lewat satu jembatan dalam skenario ini.',
    )
  } else if (name === 'crossing') {
    title = t(
      'Which crossing could stop both deliveries?',
      'Titik mana yang bisa menghambat kedua kiriman?',
    )
    body = t(
      'Two ports send rice to one town. Tap the crossing both shipments depend on.',
      'Dua pelabuhan mengirim beras ke satu kota. Ketuk titik yang dilalui kedua kiriman.',
    )
    description = t(
      'Port A uses North gate and East bridge. Port B uses South gate and East bridge.',
      'Pelabuhan A lewat Gerbang utara dan Jembatan timur. Pelabuhan B lewat Gerbang selatan dan Jembatan timur.',
    )
    art = crossing(false, v.gate, false)
    if (v.gate)
      feedback =
        v.gate === 'east'
          ? t(
              'Both routes use East bridge. Two suppliers still depend on one crossing.',
              'Kedua jalur melewati Jembatan timur. Dua pemasok masih bergantung pada satu titik.',
            )
          : t(
              'One shipment can still get through. Follow both lines to where they meet. Try again.',
              'Satu kiriman masih bisa lewat. Ikuti kedua garis sampai bertemu. Coba lagi.',
            )
  } else if (name === 'dock') {
    title = t('How many crates can arrive today?', 'Berapa peti yang bisa tiba hari ini?')
    body = t(
      'Our main port closes. A second dock can unload 50 crates, but 20 slots are booked. We can use the rest. How many of our 80 crates can we send?',
      'Pelabuhan utama tutup. Dermaga kedua bisa menerima 50 peti, tetapi 20 tempat sudah dipesan. Berapa dari 80 peti kita yang bisa dikirim?',
    )
    art = svg(
      text(180, 46, t('Dock capacity · 50', 'Kapasitas dermaga · 50')) +
        Array.from(
          { length: 5 },
          (_, n) =>
            `<rect x="${23 + n * 64}" y="78" width="58" height="74" rx="5" fill="${n < 2 ? '#ffcf74' : '#2d555d'}"/>` +
            text(52 + n * 64, 120, '10', n < 2 ? 'dark' : ''),
        ).join('') +
        text(180, 194, t('20 booked', '20 dipesan'), 'gold'),
    )
    description = t(
      'Two of five groups of ten are already booked.',
      'Dua dari lima kelompok berisi sepuluh sudah dipesan.',
    )
    options = `<div class="storyChoice"><button data-subtract aria-label="${t('Remove ten', 'Kurangi sepuluh')}" ${!v.load || v.delivered ? 'disabled' : ''}>−</button><output>${v.load}</output><button data-add aria-label="${t('Add ten', 'Tambah sepuluh')}" ${v.load === 80 || v.delivered ? 'disabled' : ''}>+</button><button data-submit-load ${v.delivered ? 'disabled' : ''}>${t('Confirm', 'Konfirmasi')}</button></div>`
    if (v.delivered)
      feedback =
        (v.load === 30
          ? t('Exactly. ', 'Tepat. ')
          : t('Count the free slots. ', 'Hitung tempat yang tersisa. ')) +
        t(
          '50 − 20 = 30 crates can arrive. The other 50 must wait.',
          '50 − 20 = 30 peti bisa tiba. Sisa 50 peti harus menunggu.',
        )
  } else {
    const delay = i >= 3 ? v.delay : 0
    const daysOpen = Math.max(0, days - delay)
    const bypass = exposure(days, 4, 0, 0).affected - 2 * daysOpen
    const reserve = exposure(days, 4, 0, 20).shortfall
    title = t(
      [
        'What would you secure first?',
        'A route or a reserve?',
        'How long is the disruption?',
        'What if talks take longer?',
        'Which assumption mattered?',
      ],
      [
        'Apa yang perlu diamankan?',
        'Jalur atau cadangan?',
        'Berapa lama gangguannya?',
        'Jika perundingan berlarut?',
        'Asumsi mana yang menentukan?',
      ],
    )[i]
    body = t(
      [
        'Imagine Hormuz closes. One importer needs 4 million barrels each day. Its budget covers one response.',
        'A neighbor offers a bypass carrying 2 million barrels a day. The alternative is a one-time release of 20 million barrels.',
        'Change the duration. After ten days the bypass matches the reserve. Beyond that, steady deliveries cover more demand.',
        'Keep the same demand. How much goes unmet while the importer waits for transit permission? Change the delay.',
        'A pipeline needs both capacity and permission. A delay can reverse the choice. This model assumes constant demand and ignores prices and other supplies.',
      ],
      [
        'Bayangkan Hormuz ditutup. Satu importir membutuhkan 4 juta barel per hari. Anggarannya hanya cukup untuk satu tindakan.',
        'Negara tetangga menawarkan jalur untuk 2 juta barel per hari. Pilihan lain adalah memakai 20 juta barel cadangan sekali saja.',
        'Ubah durasinya. Pada hari kesepuluh, jalur alternatif menyamai cadangan. Setelah itu, kiriman rutin memenuhi lebih banyak kebutuhan.',
        'Kebutuhan tetap sama. Berapa yang tak terpenuhi sambil menunggu izin transit? Ubah lama penantian.',
        'Jalur pipa perlu kapasitas dan izin. Penundaan bisa mengubah pilihan. Model ini menganggap kebutuhan tetap dan mengabaikan harga serta pasokan lain.',
      ],
    )[i]
    art =
      i === 0
        ? gulf(core, d3, true)
        : bars(
            [
              [t('Bypass', 'Jalur lain'), bypass, String(bypass)],
              [t('Reserves', 'Cadangan'), reserve, String(reserve)],
            ],
            4 * days,
          )
    description =
      i === 0
        ? t('Hormuz between Oman and Iran', 'Hormuz di antara Oman dan Iran')
        : t('Shortfall in millions of barrels', 'Kekurangan dalam juta barel')
    if (i > 0)
      options =
        `<p data-comparison>${days} ${t('days · Unmet demand', 'hari · Kekurangan')}<br>${t('Bypass', 'Jalur lain')} ${bypass} · ${t('Reserves', 'Cadangan')} ${reserve} ${t('million barrels', 'juta barel')}</p>` +
        (i === 2
          ? choices('horizon', [7, 10, 30], days)
          : i === 3
            ? choices('delay', [0, 5, 12], delay)
            : '')
  }
  return { title, body, description, options, feedback, art }
}

// Lesson illustrations are schematics. Only plot quantities explicitly given
// in the case. Checks have different inputs, so keep those diagrams separate.
export function chapterDiagram(level: number, slide: number, labels: string[]) {
  const focus = (i: number) => (i === slide ? 'gold' : '')
  const caption = text(180, 30, labels[slide], 'gold')
  const points = (xs: number[], ys: number[]) =>
    xs
      .map(
        (x, i) =>
          `<circle cx="${x}" cy="${ys[i]}" r="${slide === i ? 12 : 6}" fill="${slide === i ? '#ffcf74' : '#a4efe5'}" stroke="#092233" stroke-width="3"/>`,
      )
      .join('')
  const coast = (path: string) =>
    `<path fill="#144653" stroke="#428789" stroke-width="1.2" d="${path}"/>`
  const column = (names: string[], values: number[], suffix = '') => {
    const scale = 132 / Math.max(...values)
    return svg(
      caption +
        line('M20 191H340', 'faint') +
        values
          .map((v, i) => {
            const x = 66 + 114 * i,
              h = v * scale
            return (
              `<rect x="${x - 32}" y="${190 - h}" width="64" height="${h}" fill="${slide === i ? '#ffcf74' : '#297f83'}" rx="4"/>` +
              text(x, 181, String(v) + suffix, slide === i ? 'dark' : '') +
              text(x, 213, names[i], focus(i))
            )
          })
          .join(''),
    )
  }
  switch (level) {
    case 1:
    case 21:
      return svg(
        coast('M0 0H360V67L301 49L263 54L217 83L191 106L161 97L148 78L123 53L53 58L0 42Z') +
          coast('M0 240V190L74 182L119 175L164 132L187 138L224 152L255 193L360 173V240Z') +
          line('M46 91Q98 118 180 119T314 111') +
          line('M46 162Q106 115 180 119', 'dotted') +
          points([46, 180, 314], [91, 119, 111]) +
          node(46, 162) +
          caption +
          text(50, 81, 'A') +
          text(50, 150, 'B') +
          text(
            180,
            192,
            level === 1
              ? t('Shared exit', 'Satu jalan keluar')
              : t('Illustrative route', 'Ilustrasi rute'),
          ),
      )
    case 2:
    case 3:
    case 11:
      return svg(
        coast('M0 0H176L192 66L165 127L199 199L181 240H0Z') +
          line('M176 0L192 66L165 127L199 199L181 240', 'dotted') +
          line('M48 142L114 114L170 116L241 151L318 134') +
          node(170, 116) +
          text(86, 88, 'A', 'amount') +
          text(267, 88, 'B', 'amount') +
          (level === 3
            ? `<ellipse cx="180" cy="126" rx="120" ry="57" fill="#a4efe51c" stroke="#a4efe5" stroke-dasharray="5 4"/>`
            : line('M170 116v-34l26 7-26 7', 'gold')) +
          caption +
          text(
            180,
            213,
            level === 3
              ? t('One community', 'Satu komunitas')
              : t('Border crossing', 'Pos perbatasan'),
          ),
      )
    case 4:
    case 22:
      return svg(
        coast('M0 0H289L282 61L312 121L272 161L302 240H0Z') +
          line('M129 0L161 90L129 206L180 240', 'dotted') +
          line('M41 93L154 115L233 115L305 110') +
          points([41, 154, 305], [93, 115, 110]) +
          text(42, 72, t('Mine', 'Tambang')) +
          text(305, 89, t('Port', 'Pelabuhan')) +
          text(
            181,
            197,
            level === 4
              ? t('Transit permit', 'Izin transit')
              : t('No loading stop', 'Tanpa tempat muat'),
          ) +
          line('M175 164l10-10 10 10v12h-20zM200 164l10-10 10 10v12h-20z', 'leader') +
          caption,
      )
    case 5:
      return svg(
        caption +
          ['#7c909c', '#1c767f', '#69c9bf']
            .map(
              (fill, i) =>
                `<rect fill="${fill}" x="${21 + i * 112}" y="76" width="94" height="76" rx="5"/>` +
                text(68 + i * 112, 178, [t('Missing', 'Kosong'), '0–10', '> 10'][i]),
            )
            .join(''),
      )
    case 6:
      return column(
        [t('Ore', 'Bijih'), t('Other inputs', 'Input lain'), t('Value added', 'Nilai tambah')],
        [40, 25, 35],
      )
    case 7:
      return column(
        [t('Scheduled', 'Terjadwal'), t('Bypass', 'Dialihkan'), t('Delayed', 'Tertunda')],
        [70, 14, 56],
      )
    case 9:
      return column(
        [t('Normal', 'Biasa'), t('Extra', 'Tambahan'), t('Detour', 'Memutar')],
        [10, 5, 15],
        t(' days', ' hari'),
      )
    case 10:
    case 19:
      return svg(
        caption +
          `<path d="M-12 78C100 215 100 25 211 134S291 85 372 176" stroke="#327899" stroke-width="28" fill="none"/>` +
          line('M80 94l16 52', 'gold') +
          line('M246 58v66m14-66v66m14-66v66m14-66v66') +
          text(66, 180, t('Dam', 'Bendungan')) +
          text(271, 209, t('Farms', 'Ladang')) +
          (level === 19 ? line('M258 80Q161 40 91 80l9-16m-9 16 20 3', 'dotted') : ''),
      )
    case 14:
      return column(labels, [100, 50, 75])
    case 20:
      return column(
        [t('Shortfall', 'Defisit'), t('Bypass', 'Jalur lain'), t('Remaining', 'Sisa')],
        [6, 4, 2],
      )
    case 23:
      return svg(
        caption +
          Array.from({ length: 6 }, (_, i) => {
            const angle = (i * Math.PI) / 3
            const x = 180 + 106 * Math.cos(angle),
              y = 134 + 83 * Math.sin(angle)
            return line(`M180 134L${x} ${y}`, 'faint') + node(x, y)
          }).join('') +
          text(180, 139, t('Joint draft', 'Draf bersama')),
      )
    case 24:
      return svg(
        caption +
          text(180, 132, '500 + 80 − 30', 'amount') +
          text(180, 181, '= 550', 'amount gold') +
          text(180, 85, t('Residents at closing', 'Penghuni akhir')),
      )
    case 25:
      return svg(
        caption +
          text(180, 90, t('Change per battery', 'Perubahan per baterai')) +
          text(180, 145, '+10 − 8 = +2', 'amount gold'),
      )
    case 26:
      return svg(
        caption +
          line('M55 180L180 108L305 180M180 108v72') +
          node(55, 180) +
          node(305, 180) +
          node(180, 180) +
          node(180, 108) +
          text(180, 84, t('One witness', 'Satu saksi')) +
          text(180, 208, t('Three reports', 'Tiga laporan')),
      )
    case 29:
      return column(
        [t('Inflow', 'Aliran'), t('Half share', 'Separuh'), t('Need', 'Kebutuhan')],
        [40, 20, 25],
      )
    default:
      // Sequence of decisions, signals or supply-chain stages.
      return svg(
        line('M48 70L180 128L312 186', 'faint') +
          points([48, 180, 312], [70, 128, 186]) +
          labels.map((l, i) => text([106, 180, 251][i], [48, 107, 217][i], l, focus(i))).join('') +
          [0, 1]
            .map((i) => line(`M${124 + i * 132} ${94 + i * 58}l13 15-19 2`, focus(i + 1)))
            .join(''),
      )
  }
}
