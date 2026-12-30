import type { FeedCard } from './feed-catalog.ts'
import type { FeedScene } from './feed-scenes.ts'
import type { Pair } from './geopolitics.ts'
import { formatNumber, type Language } from './locale.ts'

type Row = { label: string; text: string; value?: number }
type Panel = { heading: string; body: string; rows: Row[] }
type Lens = { measured: Pair; missing: Pair; body: Pair }
const lenses: Record<string, Lens> = {
  nickel: {
    measured: ['Mine output', 'Hasil tambang'],
    missing: ['Refining capacity', 'Kapasitas pemurnian'],
    body: [
      'Where could a buyer switch suppliers? Trace the metal to a refinery that can process the same ore.',
      'Ke mana pembeli bisa beralih? Telusuri logam hingga fasilitas yang bisa mengolah jenis bijih yang sama.',
    ],
  },
  routes: {
    measured: ['Transit volume', 'Volume transit'],
    missing: ['Spare capacity', 'Kapasitas tersisa'],
    body: [
      'Subtract what can actually move elsewhere each day. The remainder joins a queue unless buyers change their orders.',
      'Kurangi volume yang bisa dialihkan tiap hari. Sisanya mengantre kecuali pembeli mengubah pesanan.',
    ],
  },
  population: {
    measured: ['Residents', 'Penduduk'],
    missing: ['Age structure', 'Susunan usia'],
    body: [
      'Two equally large countries can face different demands for schools and pensions. Compare their age distributions.',
      'Dua negara berpenduduk sama bisa berbeda kebutuhan sekolah dan pensiunnya. Bandingkan sebaran usia.',
    ],
  },
  oil: {
    measured: ['Crude produced', 'Produksi minyak mentah'],
    missing: ['Domestic use', 'Pemakaian domestik'],
    body: [
      'A large producer may use much of its oil at home. Check refinery demand and trade flows before naming a backup supplier.',
      'Produsen besar bisa memakai banyak minyak sendiri. Periksa kebutuhan kilang dan perdagangan sebelum memilih pemasok cadangan.',
    ],
  },
  gdp: {
    measured: ['Current dollars', 'Dolar berjalan'],
    missing: ['Real output', 'Produksi riil'],
    body: [
      'A currency swing can change a country’s dollar ranking even when factories make the same goods. Check growth at constant prices.',
      'Perubahan kurs bisa menggeser peringkat dalam dolar meski hasil pabrik tetap. Periksa pertumbuhan atas dasar harga konstan.',
    ],
  },
  'state-conflicts': {
    measured: ['Government involved', 'Pemerintah terlibat'],
    missing: ['Location of events', 'Lokasi kejadian'],
    body: [
      'The same conflict can appear under several governments. Trace the parties to one dispute before adding country totals.',
      'Satu konflik bisa muncul di beberapa pemerintah. Telusuri pihak yang terlibat dalam sengketa yang sama sebelum menjumlahkan data.',
    ],
  },
  'mobile-ownership': {
    measured: ['Personal phone', 'Ponsel pribadi'],
    missing: ['Reliable service', 'Layanan andal'],
    body: [
      'Could a public warning reach everyone? A phone needs a working network and a way to charge it.',
      'Bisakah peringatan menjangkau semua orang? Ponsel perlu jaringan aktif dan listrik untuk mengisi daya.',
    ],
  },
  copper: {
    measured: ['Copper mined', 'Hasil tambang'],
    missing: ['Smelter access', 'Akses peleburan'],
    body: [
      'A mine can keep operating while exports stall. Trace the road, port and smelter between a mine and a wire factory.',
      'Tambang bisa berjalan meski ekspor tersendat. Telusuri jalan, pelabuhan, dan peleburan hingga pabrik kabel.',
    ],
  },
  'power-intensity': {
    measured: ['Emissions per kWh', 'Emisi per kWh'],
    missing: ['Electricity generated', 'Listrik dihasilkan'],
    body: [
      'Multiply the average by generation to estimate total emissions on the same basis. A cleaner grid can still generate more in total.',
      'Kalikan rata-rata dengan produksi listrik untuk memperkirakan emisi total. Jaringan lebih bersih masih bisa menghasilkan emisi total lebih besar.',
    ],
  },
  exports: {
    measured: ['Exports vs GDP', 'Ekspor terhadap PDB'],
    missing: ['Local value added', 'Nilai tambah lokal'],
    body: [
      'An imported component can cross several borders. Trace what domestic firms add before estimating jobs exposed to a tariff.',
      'Komponen impor bisa melintasi banyak batas. Telusuri nilai tambah dalam negeri untuk menilai pekerjaan yang terpapar tarif.',
    ],
  },
  'population-density': {
    measured: ['National density', 'Kepadatan nasional'],
    missing: ['Settlement pattern', 'Pola permukiman'],
    body: [
      'A densely settled coast can sit beside a nearly empty interior. Locate people along a proposed transport route.',
      'Pesisir padat bisa berdampingan dengan pedalaman sepi. Periksa permukiman di sepanjang rencana jalur angkutan.',
    ],
  },
  'us-military-outlays': {
    measured: ['Federal outlays', 'Belanja federal'],
    missing: ['Purchasing power', 'Daya beli'],
    body: [
      'Higher spending can reflect higher prices. Compare constant dollars and delivery dates before judging what extra equipment arrived.',
      'Belanja lebih tinggi bisa mencerminkan kenaikan harga. Bandingkan nilai dolar konstan dan tanggal pengiriman untuk menilai tambahan peralatan.',
    ],
  },
  'forest-area': {
    measured: ['Forest share', 'Proporsi hutan'],
    missing: ['Land area', 'Luas daratan'],
    body: [
      'Multiply by land area before comparing hectares. For a conservation deal also check which forest is protected.',
      'Kalikan dengan luas daratan untuk membandingkan hektare. Untuk perjanjian konservasi, periksa hutan mana yang dilindungi.',
    ],
  },
  lithium: {
    measured: ['Mined lithium', 'Litium ditambang'],
    missing: ['Conversion plants', 'Pabrik pengolahan'],
    body: [
      'A battery producer needs processed material. Locate the plants that can convert this mine’s output to the required grade.',
      'Produsen baterai perlu bahan olahan. Cari pabrik yang bisa mengolah hasil tambang hingga mutu yang dibutuhkan.',
    ],
  },
  'internet-use': {
    measured: ['Recent use', 'Pemakaian terkini'],
    missing: ['Cost and reliability', 'Biaya dan keandalan'],
    body: [
      'One visit can qualify as use. For online services, compare the price and reliability of daily access.',
      'Sekali terhubung bisa dihitung sebagai pengguna. Untuk layanan daring, bandingkan biaya dan keandalan akses harian.',
    ],
  },
  wars: {
    measured: ['War threshold', 'Ambang perang'],
    missing: ['Civilian harm', 'Dampak bagi warga'],
    body: [
      'A threshold groups conflicts by battle deaths. To plan relief, also check displacement, access and damage to services.',
      'Ambang mengelompokkan konflik menurut kematian dalam pertempuran. Untuk bantuan, periksa pengungsian, akses, dan kerusakan layanan.',
    ],
  },
  solar: {
    measured: ['Solar generation', 'Produksi surya'],
    missing: ['Evening demand', 'Kebutuhan malam'],
    body: [
      'Annual energy totals hide when power arrives. Compare the hourly peak with storage and cross-border connections.',
      'Total tahunan menyamarkan waktu pasokan. Bandingkan beban puncak per jam dengan penyimpanan dan koneksi lintas batas.',
    ],
  },
  'net-migration': {
    measured: ['Migration balance', 'Saldo migrasi'],
    missing: ['Gross flows', 'Arus bruto'],
    body: [
      'A small balance can hide large movements both ways. Check arrivals and departures separately to plan border services.',
      'Selisih kecil bisa menyembunyikan arus besar dua arah. Periksa kedatangan dan keberangkatan terpisah untuk merencanakan layanan.',
    ],
  },
  'refugees-hosted': {
    measured: ['People hosted', 'Pengungsi ditampung'],
    missing: ['Local services', 'Layanan setempat'],
    body: [
      'To estimate school places, locate families by district and age. National totals can hide pressure in border towns.',
      'Untuk memperkirakan tempat di sekolah, petakan keluarga menurut daerah dan usia. Total nasional bisa menyamarkan tekanan di kota perbatasan.',
    ],
  },
  gold: {
    measured: ['Gold mined', 'Emas ditambang'],
    missing: ['Official holdings', 'Cadangan resmi'],
    body: [
      'A mine can sell its output abroad. To assess reserves, check what the central bank bought, sold and already held.',
      'Tambang bisa menjual hasil ke luar negeri. Untuk menilai cadangan, periksa pembelian, penjualan, dan simpanan bank sentral.',
    ],
  },
  'gdp-per-capita': {
    measured: ['Output per person', 'Produksi per orang'],
    missing: ['Median income', 'Pendapatan median'],
    body: [
      'Profits can flow to owners abroad. Check household incomes and local prices to estimate what a typical family can buy.',
      'Laba bisa mengalir ke pemilik di luar negeri. Periksa pendapatan rumah tangga dan harga lokal untuk menilai daya beli keluarga.',
    ],
  },
  'gdp-growth': {
    measured: ['Real growth', 'Pertumbuhan riil'],
    missing: ['Starting size', 'Ukuran awal'],
    body: [
      'A smaller economy growing faster can still add less output. Apply the rate to a comparable starting value.',
      'Ekonomi kecil yang tumbuh pesat bisa menambah lebih sedikit produksi. Kalikan laju dengan nilai awal yang sebanding.',
    ],
  },
  'electricity-access': {
    measured: ['Grid or local access', 'Akses listrik'],
    missing: ['Hours of supply', 'Jam pasokan'],
    body: [
      'A clinic with access may still need backup power. Check outages and their duration in the district.',
      'Klinik berlistrik mungkin tetap perlu daya cadangan. Periksa frekuensi dan durasi pemadaman di daerah itu.',
    ],
  },
  'oil-price': {
    measured: ['Price per barrel', 'Harga per barel'],
    missing: ['Fuel bill', 'Tagihan BBM'],
    body: [
      'Follow the exchange rate, refining costs and taxes from the quoted barrel to the price at a filling station.',
      'Telusuri kurs, biaya kilang, dan pajak dari harga per barel hingga harga di SPBU.',
    ],
  },
  'refugees-origin': {
    measured: ['Country of origin', 'Negara asal'],
    missing: ['Country of asylum', 'Negara suaka'],
    body: [
      'Origin and host tables can count the same person. Match the date and definition before tracing where people found refuge.',
      'Tabel asal dan suaka bisa menghitung orang yang sama. Cocokkan tanggal dan definisi untuk menelusuri tempat berlindung.',
    ],
  },
  'lithium-reserves': {
    measured: ['Reserves', 'Cadangan'],
    missing: ['Production timeline', 'Jadwal produksi'],
    body: [
      'A reserve takes time to develop. Check permits, water supply and processing before assuming a new mine can fill a shortage.',
      'Cadangan perlu waktu untuk dikembangkan. Periksa izin, pasokan air, dan pengolahan sebelum mengandalkan tambang baru.',
    ],
  },
  'coal-exports': {
    measured: ['Export weight', 'Berat ekspor'],
    missing: ['Sales value', 'Nilai penjualan'],
    body: [
      'Compare prices by grade and contract period. A lower volume of higher-priced coal may earn more.',
      'Bandingkan harga menurut mutu dan periode kontrak. Batu bara lebih mahal bisa menghasilkan pendapatan lebih besar meski volume lebih kecil.',
    ],
  },
  'agricultural-land': {
    measured: ['Agricultural share', 'Proporsi pertanian'],
    missing: ['Harvested area', 'Luas panen'],
    body: [
      'Pasture and grain fields meet different needs. Check irrigated cropland and yields before estimating grain independence.',
      'Padang rumput dan ladang memenuhi kebutuhan berbeda. Periksa lahan beririgasi dan hasil panen untuk menilai kemandirian pangan.',
    ],
  },
  'population-growth': {
    measured: ['Annual change', 'Perubahan tahunan'],
    missing: ['Births, deaths, migration', 'Kelahiran, kematian, migrasi'],
    body: [
      'Growth can slow as births fall or departures rise. Separate the components before choosing a policy response.',
      'Pertumbuhan bisa melambat karena kelahiran turun atau lebih banyak orang pergi. Pisahkan komponennya sebelum memilih kebijakan.',
    ],
  },
  imports: {
    measured: ['Imports vs GDP', 'Impor terhadap PDB'],
    missing: ['Supplier concentration', 'Konsentrasi pemasok'],
    body: [
      'A low import ratio can hide one essential part sourced from a single partner. Trace substitutes and inventories for that part.',
      'Rasio impor kecil bisa menyembunyikan komponen penting dari satu mitra. Periksa pengganti dan stok komponen itu.',
    ],
  },
  'coal-imports': {
    measured: ['Imports by weight', 'Berat impor'],
    missing: ['Fuel dependence', 'Ketergantungan bahan bakar'],
    body: [
      'To test a supply cutoff, compare imports with domestic production, power plant demand and usable stockpiles.',
      'Untuk menguji gangguan pasokan, bandingkan impor dengan produksi domestik, kebutuhan pembangkit, dan stok siap pakai.',
    ],
  },
  'gdp-deflator': {
    measured: ['Domestic output prices', 'Harga produksi domestik'],
    missing: ['Household basket', 'Keranjang rumah tangga'],
    body: [
      'A jump in export prices can raise the deflator. Look at consumer prices to track what households pay for imported staples.',
      'Lonjakan harga ekspor bisa menaikkan deflator. Periksa harga konsumen untuk menelusuri biaya bahan pokok impor.',
    ],
  },
  renewables: {
    measured: ['Renewable power', 'Listrik terbarukan'],
    missing: ['Source mix', 'Bauran sumber'],
    body: [
      'A drought can hit hydroelectric generation harder than wind. Split the total by source before testing a dry year.',
      'Kemarau bisa lebih memukul pembangkit air daripada angin. Pisahkan total menurut sumber sebelum menguji tahun kering.',
    ],
  },
  'medical-borrowing': {
    measured: ['Medical borrowing', 'Pinjaman medis'],
    missing: ['Unmet needs', 'Kebutuhan tak terpenuhi'],
    body: [
      'People unable to borrow may delay treatment. Compare borrowing with access to care and out-of-pocket costs.',
      'Orang yang tak bisa meminjam mungkin menunda berobat. Bandingkan pinjaman dengan akses layanan dan biaya pribadi.',
    ],
  },
  'nickel-reserves': {
    measured: ['Nickel reserves', 'Cadangan nikel'],
    missing: ['Annual supply', 'Pasokan tahunan'],
    body: [
      'A country with large reserves can have limited current supply. Inspect active mines, permits and refining capacity.',
      'Negara bercadangan besar bisa memasok sedikit saat ini. Periksa tambang aktif, izin, dan kapasitas pemurnian.',
    ],
  },
  'cereal-yield': {
    measured: ['Grain per hectare', 'Hasil per hektare'],
    missing: ['Export surplus', 'Surplus ekspor'],
    body: [
      'Multiply yield by harvested area. Deduct domestic needs and account for stock changes before estimating export potential.',
      'Kalikan hasil per hektare dengan luas panen. Kurangi kebutuhan dalam negeri dan perhitungkan perubahan stok untuk menilai potensi ekspor.',
    ],
  },
  'liquids-supply': {
    measured: ['Total liquids', 'Total cairan'],
    missing: ['Fuel compatibility', 'Kecocokan bahan bakar'],
    body: [
      'Check which liquids a refinery accepts. Two equal volumes can produce different amounts of the fuel buyers need.',
      'Periksa jenis cairan yang bisa diolah kilang. Dua volume yang sama bisa menghasilkan jumlah BBM berbeda.',
    ],
  },
  electricity: {
    measured: ['Generation', 'Produksi listrik'],
    missing: ['Domestic use', 'Pemakaian domestik'],
    body: [
      'Follow power across interconnectors. Imports, exports and grid losses change how much reaches domestic users.',
      'Telusuri listrik di jaringan penghubung. Impor, ekspor, dan kehilangan daya mengubah jumlah yang sampai ke pengguna domestik.',
    ],
  },
  coal: {
    measured: ['Tonnes mined', 'Ton ditambang'],
    missing: ['Heat content', 'Kandungan energi'],
    body: [
      'A power plant needs energy. Compare heat per tonne and transport costs before treating two suppliers as interchangeable.',
      'Pembangkit perlu energi. Bandingkan panas per ton dan biaya angkut sebelum menganggap dua pemasok bisa saling menggantikan.',
    ],
  },
}
// Same rounded observations as the original story captions. Newer stories
// provide their own numeric fields, and timelines already carry their series.
type Observation = [number[], string, string?]
const observations: Record<string, Observation> = {
  'indonesia-nickel': [[2600000, 3900000], 't'],
  'hormuz-week': [[20.9, 62.7, 146.3], 'million barrels', 'juta barel'],
  'india-china-population': [[1414.2, 1412.4], 'million people', 'juta jiwa'],
  'singapore-norway-crude': [[0, 1.86], 'million b/d', 'juta barel/hari'],
  'congo-peru-copper': [[3200000, 2700000], 't'],
  'france-poland-power': [[41, 591], 'g CO₂e/kWh'],
  'mongolia-density': [[2, 8], 'people/km²', 'jiwa/km²'],
  'zimbabwe-lithium': [[28000, 56000], 't'],
  'central-asia-internet': [[88.4, 73.7], '%'],
  'central-asia-gold': [[130, 130], 't'],
  'australia-spain-solar': [[58.4, 63], 'TWh'],
  'philippines-nickel': [[270000, 45000], 't'],
  'argentina-growth': [[-1.4, 4.5], '%'],
  'bangladesh-density': [[1333, 488], 'people/km²', 'jiwa/km²'],
  'andes-lithium-stock': [[9200000, 4400000], 't'],
  'mexico-germany-exports': [[39.6, 40.1], '% GDP', '% PDB'],
  'indonesia-coal-exports': [[523.9, 356], 'million t', 'juta ton'],
  'japan-nigeria-growth': [[-0.5, 2.1], '%'],
  'south-asia-phones': [[82.4, 62.9], '%'],
  'finland-sweden-forest': [[74.2, 68.6], '%'],
  'nigeria-brazil': [[237.5, 212.8], 'million people', 'juta jiwa'],
  'japan-korea-coal': [[169.4, 110.5], 'million t', 'juta ton'],
  'bangladesh-pakistan-asylum': [[1178038, 1159038], 'people', 'orang'],
  'west-africa-gold': [[150, 90], 't'],
  'us-saudi-oil': [[13.66, 9.55], 'million b/d', 'juta barel/hari'],
  'australia-nickel-stock': [[25000000, 4800000], 't'],
  'india-brazil-imports': [[24.5, 17.5], '% GDP', '% PDB'],
  'egypt-ukraine-grain': [[7360, 5148], 'kg/ha'],
  'chad-ethiopia-asylum': [[1100921, 979846], 'people', 'orang'],
}
// A denominator or coverage note is more useful than a full-width bar
// when a story reports just one observation.
const singles: Record<string, [number, Pair, Pair]> = {
  'cambodia-border': [
    1,
    ['armed conflict', 'konflik bersenjata'],
    ['Cambodia and Thailand', 'Kamboja dan Thailand'],
  ],
  'kenya-phones': [92.7, ['%', '%'], ['Respondents aged 15+', 'Responden usia 15+']],
  'singapore-exports': [177.9, ['% GDP', '% PDB'], ['Goods and services', 'Barang dan jasa']],
  'ukraine-war': [1, ['war', 'perang'], ['Ukraine and Russia', 'Ukraina dan Rusia']],
  'mexico-migration': [
    -108037,
    ['people', 'orang'],
    ['Arrivals less departures', 'Masuk dikurangi keluar'],
  ],
  'uganda-asylum': [1936719, ['people', 'orang'], ['Hosted in Uganda', 'Ditampung di Uganda']],
  'qatar-income': [
    75019,
    ['USD', 'USD'],
    ['Per resident, current prices', 'Per penduduk, harga berlaku'],
  ],
  'pakistan-border': [
    5,
    ['armed conflicts', 'konflik bersenjata'],
    ['Government as primary party', 'Pemerintah sebagai pihak utama'],
  ],
  'syria-origin': [4865764, ['people', 'orang'], ['Originating in Syria', 'Berasal dari Suriah']],
  'mali-government': [
    3,
    ['armed conflicts', 'konflik bersenjata'],
    ['Government as primary party', 'Pemerintah sebagai pihak utama'],
  ],
  'kazakhstan-land': [79.2, ['%', '%'], ['Share of land area', 'Proporsi luas daratan']],
  'indonesia-internet': [
    70.5,
    ['%', '%'],
    ['Ages 15+, past three months', 'Usia 15+, tiga bulan terakhir'],
  ],
  'haiti-threshold': [
    1,
    ['war', 'perang'],
    ['Government and Viv Ansanm', 'Pemerintah dan Viv Ansanm'],
  ],
  'malaysia-imports': [66.8, ['% GDP', '% PDB'], ['Goods and services', 'Barang dan jasa']],
  'indonesia-power': [
    705,
    ['g CO₂e/kWh', 'g CO₂e/kWh'],
    ['Lifecycle estimate', 'Estimasi daur hidup'],
  ],
  'turkiye-prices': [36.5, ['%', '%'], ['Annual change', 'Perubahan tahunan']],
  'new-zealand-renewables': [
    39.1,
    ['TWh', 'TWh'],
    ['All renewable sources', 'Semua sumber terbarukan'],
  ],
  'philippines-medical-credit': [
    37.7,
    ['%', '%'],
    ['Ages 15+, past year', 'Usia 15+, setahun terakhir'],
  ],
  'yemen-red-sea': [
    4,
    ['armed conflicts', 'konflik bersenjata'],
    ['Government as primary party', 'Pemerintah sebagai pihak utama'],
  ],
}
export function readingLens(card: FeedCard) {
  return lenses[card.hash.slice(7).split('&')[0]]
}

export function panels(
  card: FeedCard,
  lang: Language,
  frame?: FeedScene,
  place: (key: string) => string = (key) => key,
): [Panel, Panel] {
  const i = lang === 'id' ? 1 : 0
  const lens = readingLens(card)
  const { id, field, year } = card
  const what = lens.measured[i],
    next = lens.missing[i]
  const record = observations[id]
  const values = field?.values ?? frame?.values ?? record?.[0]
  const unit = field?.unit[i] ?? frame?.unit ?? record?.[i + 1] ?? record?.[1]
  const labels = field
    ? card.format === 'compare'
      ? field.places.map((p) => p[i])
      : [field.start, year]
    : frame?.values
      ? frame.choices
      : id === 'indonesia-nickel'
        ? ['Indonesia', i ? 'Dunia' : 'World']
        : id === 'hormuz-week'
          ? [1, 3, 7].map((d) => d + (i ? ' hari' : d === 1 ? ' day' : ' days'))
          : id === 'argentina-growth'
            ? ['2024', '2025']
            : card.countries.map(place)
  const single = singles[id]
  const rows = single
    ? [
        {
          label: card.countries.map(place).join(' · ') + ' · ' + year,
          text:
            formatNumber(single[0], lang) +
            (single[1][i].startsWith('%') ? '' : ' ') +
            single[1][i],
          value: single[0],
        },
        { label: i ? 'Cakupan' : 'Coverage', text: single[2][i] },
      ]
    : values
      ? values.map((value, j) => ({
          label: labels[j],
          value,
          text: formatNumber(value, lang, field?.digits ?? 2) + (unit === '%' ? '' : ' ') + unit,
        }))
      : [
          { label: i ? 'Wilayah' : 'Place', text: card.countries.map(place).join(' · ') },
          { label: year, text: what },
          { label: i ? 'Sumber' : 'Source', text: card.source.split(' · ')[0] },
        ]
  return [
    { heading: what, body: card.insight[i].replace(/^(?:Yes|No|Ya|Tidak)\. /, ''), rows },
    {
      heading: next,
      body: lens.body[i],
      rows: [
        { label: i ? 'Yang diukur' : 'Measured here', text: what },
        { label: i ? 'Periksa juga' : 'Investigate next', text: next },
      ],
    },
  ]
}

// Bars share a zero axis, including when a growth rate turns negative.
export function chart(rows: Row[], esc: (s: string) => string) {
  const values = rows.flatMap((r) => (r.value === undefined ? [] : [r.value]))
  const min = Math.min(0, ...values),
    span = Math.max(0, ...values) - min || 1
  return `<dl data-chart>${rows.map(({ label, text, value }) => `<div><dt>${esc(label)}</dt><dd>${esc(text)}</dd>${value === undefined || values.length < 2 ? '' : `<div aria-hidden="true" class="barTrack"><i style="left:${(100 * (Math.min(0, value) - min)) / span}%;width:${(100 * Math.abs(value)) / span}%"></i><b style="left:${(-100 * min) / span}%"></b></div>`}</div>`).join('')}</dl>`
}
