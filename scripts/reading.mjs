// Editorial examples name the frozen vintages. Recheck them when replacing a pack.
const wdiLicence = ['WDI · CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']
const articles = [
  {
    id: 'nickel',
    topics: ['nickel', 'nickel-reserves'],
    title: 'How does nickel mine production differ from reserves?',
    heading: 'Apa bedanya produksi tambang nikel dan cadangan nikel?',
    lead: 'Indonesia mined an estimated 2.6 million tonnes of nickel in 2025, about two of every three tonnes worldwide. Does more mining mean larger reserves?',
    text: [
      'To find Indonesia’s share, divide its estimated output by the rounded USGS world total of 3.9 million tonnes. Both figures measure the nickel in the ore, not the weight of the rock.',
      'In the story, press Next. Use the Philippines and Australia buttons to compare each country’s 2024 mine output with its 2025 estimate. Both estimates fell below the previous year’s output, even as production rose in Indonesia.',
      'USGS estimates that the Philippines mined more nickel than Australia in 2025. Switch to reserves and the order reverses: Australia has the larger stock. Both measures use tonnes, but reserves describe a stock rather than a year’s production. For reserves, 2025 marks a reporting cycle. Survey dates can differ.',
    ],
    translation: [
      'Menurut perkiraan USGS, pada 2025 Indonesia menghasilkan 2,6 juta ton nikel dari total dunia sekitar 3,9 juta ton. Artinya, sekitar dua dari setiap tiga ton nikel yang ditambang di dunia berasal dari Indonesia. Angka ini mengukur kandungan nikel dalam bijih, bukan berat seluruh batuan.',
      'Di dalam cerita, tekan Lanjut. Gunakan tombol Filipina dan Australia untuk membandingkan produksi tambang tiap negara pada 2024 dengan perkiraan untuk 2025. Produksi kedua negara itu diperkirakan turun, sedangkan produksi Indonesia naik.',
      'Pada 2025, Filipina diperkirakan menghasilkan lebih banyak nikel daripada Australia. Namun, begitu beralih ke cadangan, urutannya terbalik. Cadangan Australia lebih besar. Angka ini menunjukkan persediaan nikel, bukan hasil tambang selama setahun. Tahun 2025 menandai siklus pelaporan, sedangkan waktu survei bisa berbeda antarnegara.',
    ],
  },
  {
    id: 'hormuz',
    topics: ['routes'],
    title: 'What would a pause at Hormuz interrupt?',
    heading: 'Apa yang terganggu jika Selat Hormuz ditutup?',
    lead: 'Oil shipments through the Strait of Hormuz averaged 20.9 million barrels a day in the first half of 2025. What if the strait closed for seven days?',
    text: [
      'Follow the narrow passage between Iran and Oman. Tankers leaving the Persian Gulf pass through it on their way to the Gulf of Oman. The EIA figure in Table 3 measures oil moving through the strait, not production in either country.',
      'At that rate, seven days of shipments would total 146.3 million barrels. Suppose shippers could reroute 10% of that oil. The remaining 131.67 million barrels would have to wait or find another route. The 10% is an assumption, not a measure of spare capacity.',
      'Pipelines have capacity limits. Cargoes may arrive later, and buyers may draw down stocks. A shipping delay alone does not tell us how much oil the world would lose or what petrol would cost.',
    ],
    translation: [
      'Kapal tanker dari Teluk Persia melewati selat di antara Iran dan Oman untuk menuju Teluk Oman. Menurut Tabel 3 EIA, rata-rata 20,9 juta barel minyak per hari melintasinya pada semester pertama 2025. Angka ini mengukur arus pengiriman, bukan produksi kedua negara.',
      'Pada laju itu, volume pengiriman selama tujuh hari mencapai 146,3 juta barel. Jika 10% bisa dialihkan saat selat ditutup, pengiriman 131,67 juta barel sisanya harus menunggu atau mencari jalur lain. Angka 10% itu hanya asumsi, bukan ukuran kapasitas cadangan.',
      'Kapasitas pipa terbatas. Kapal bisa tiba lebih lambat dan pembeli dapat memakai cadangan. Penundaan pengiriman saja tidak cukup untuk meramalkan harga bensin.',
    ],
  },
  {
    id: 'china',
    topics: ['gdp'],
    references: [
      [
        'World Bank · Manufacturing value added · NV.IND.MANF.CD',
        'https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&per_page=100',
      ],
      [
        'Metadata',
        'https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.CD/metadata?format=json',
      ],
      wdiLicence,
    ],
    credit:
      'The World Bank: World Development Indicators, 16 December 2026. Manufacturing: national statistical offices, central banks and World Bank staff estimates. Worlens selected and reformatted two observations and calculated the comparisons.',
    title: 'Why did manufacturing’s share of China’s GDP fall?',
    heading: 'Mengapa pangsa manufaktur dalam PDB Tiongkok turun?',
    lead: 'China’s manufacturing value added rose in current US dollars between 2016 and 2025. Yet manufacturing accounted for a smaller share of the economy.',
    text: [
      'To measure what a factory adds, start with the value of its output. Subtract the cost of the goods and services it used in production. The first chart shows that difference across China’s manufacturers.',
      'The globe shows GDP for the whole economy. Switch between 2016 and 2025 and divide manufacturing value added by GDP for the same year. The share fell from 27.5% to 24.7%.',
      'Compare the percentage increases in the last chart. GDP grew faster than manufacturing value added. Prices and exchange rates can affect both amounts, so the dollar figures alone cannot tell us how many more goods factories made.',
    ],
    translation: [
      'Nilai tambah manufaktur Tiongkok meningkat dari 2016 ke 2025 jika dihitung dalam dolar AS pada harga berlaku. Untuk menghitung nilai tambah sebuah pabrik, kurangi nilai hasil produksinya dengan biaya barang dan jasa yang dipakai dalam proses produksi.',
      'Peta di globe menunjukkan PDB Tiongkok secara keseluruhan. Pilih 2016, lalu 2025. Bagi nilai tambah manufaktur dengan PDB pada tahun yang sama. Pangsa manufaktur turun dari 27,5% menjadi 24,7%.',
      'Grafik terakhir menunjukkan bahwa PDB tumbuh lebih cepat daripada nilai tambah manufaktur. Harga dan kurs juga memengaruhi nilai dalam dolar AS. Jadi, angka ini saja tidak menunjukkan berapa banyak tambahan barang yang dihasilkan pabrik.',
    ],
  },
  {
    id: 'income',
    topics: ['gdp-per-capita', 'oil'],
    references: [
      [
        'World Bank · Country and Lending Groups · FY2027',
        'https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups',
      ],
      wdiLicence,
    ],
    title: 'Can a country have high income without producing crude oil?',
    heading: 'Bisakah suatu negara berpendapatan tinggi tanpa memproduksi minyak mentah?',
    lead: 'Norway and Singapore both belong to the World Bank’s high-income group for fiscal year 2027. Compare their domestic oil production in 2025.',
    text: [
      'The World Bank assigns income groups by gross national income (GNI) per person, calculated with its Atlas method. The globe opens with a different measure: GDP per person in 2025. That’s average domestic output per person, not a typical pay cheque.',
      'Select Norway, then Singapore, to compare average daily crude oil production, including lease condensate. Norway produced about 1,858,464 barrels a day. Singapore reported zero. A recorded zero is different from a missing observation.',
      'Singapore’s figure tells us nothing about how much oil it imported or refined. The contrast between these two countries cannot tell us how much oil production affects income or how much natural wealth either country has.',
    ],
    translation: [
      'Bank Dunia memasukkan Norwegia dan Singapura ke dalam kelompok negara berpendapatan tinggi untuk tahun fiskal 2027. Dasarnya adalah pendapatan nasional bruto per kapita yang dihitung dengan metode Atlas. Globe mula-mula menampilkan PDB per kapita pada 2025, yaitu rata-rata nilai produksi dalam negeri per orang, bukan gaji yang lazim diterima.',
      'Pilih Norwegia, lalu Singapura. Bandingkan rata-rata produksi minyak mentah per hari pada 2025, termasuk kondensat lapangan. Norwegia menghasilkan sekitar 1.858.464 barel per hari. Untuk Singapura, angka nol merupakan hasil pelaporan, bukan tanda bahwa data tidak tersedia.',
      'Angka nol itu tidak menunjukkan berapa banyak minyak yang diimpor atau diolah Singapura. Perbandingan kedua negara ini juga tidak cukup untuk mengukur pengaruh produksi minyak terhadap pendapatan atau menilai seluruh kekayaan alam masing-masing negara.',
    ],
  },
  {
    id: 'population',
    topics: ['population'],
    references: [wdiLicence],
    title: 'When did India move ahead of China in population?',
    heading: 'Kapan penduduk India mulai lebih banyak daripada penduduk Tiongkok?',
    lead: 'Compare the midyear population estimates for India and China in 2020 and 2021. Then see how India’s share of the world population changed from 2016 to 2025.',
    text: [
      'Start with the 2016 estimates. China had more residents than India. Press Next and compare the two years using the buttons. In 2020 China still leads. Switch to 2021 and India has the larger population.',
      'In this World Bank series, India first appears ahead in 2021. The estimates are a year apart. They cannot tell us the exact day the order changed.',
      'To find India’s share of the world population in 2016 and 2025, divide India’s population by the published world total for the same year. Both numbers grew. India’s share edged down even as it overtook China.',
    ],
    translation: [
      'Pada pertengahan 2016, penduduk Tiongkok lebih banyak daripada penduduk India. Tekan Lanjut, lalu pilih tombol 2020 untuk melihat selisihnya. Penduduk Tiongkok masih lebih banyak. Saat Anda beralih ke 2021, urutannya terbalik.',
      'Dalam seri data Bank Dunia ini, penduduk India pertama kali tercatat lebih banyak daripada penduduk Tiongkok pada 2021. Perkiraan jumlah penduduk pada pertengahan tahun tidak menunjukkan tanggal persis perubahan itu.',
      'Bandingkan proporsi penduduk India terhadap penduduk dunia pada 2016 dan 2025. Caranya, bagi jumlah penduduk India dengan total penduduk dunia menurut Bank Dunia pada tahun yang sama. Keduanya bertambah, tetapi proporsi penduduk India sedikit turun.',
    ],
  },
]
export function reading(add, catalog, attribution, esc, base) {
  const links = []
  function share(path, lang = 'en') {
    const id = lang === 'id'
    const url = esc(base + path + (id ? '#id' : ''))
    const label = id ? 'Bagikan panduan ini' : 'Share this guide'
    const hint = id ? 'Salin tautan publik ini:' : 'Copy this public link:'
    return `<details><summary>${label}</summary><p>${hint}<br><a href="${url}">${url}</a></p></details>`
  }
  const body = (paragraphs) => paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')
  for (const a of articles) {
    const path = `read/${a.id}/`
    // Both nickel measures come from the same USGS table.
    const groups = Map.groupBy(a.topics, (k) => attribution(catalog[k]))
    const sources = Array.from(groups, ([credit, topics]) => {
      const measures = topics.map((k) => `<a href="../../topic/${k}/">${esc(catalog[k].title)}</a>`)
      return `<p>${credit} · ${measures.join(' · ')}</p>`
    })
    if (a.references) {
      const references = a.references.map(
        ([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`,
      )
      sources.push(`<p>${references.join(' · ')}${a.credit ? ` ${esc(a.credit)}` : ''}</p>`)
    }
    links.push(
      `<li><a href="../../${path}">${esc(a.title)}</a> <a lang="id" href="../../${path}#id">Bahasa Indonesia</a></li>`,
    )
    add(
      path,
      a.title,
      a.lead,
      `<a lang="id" href="#id">Bahasa Indonesia ↓</a>${body(a.text)}<a class="open" href="../../?lang=en#story=${a.id}">Try it on the globe →</a>${share(path)}<section lang="id" id="id"><h2>${esc(a.heading)}</h2>${body(a.translation)}<a class="open" href="../../?lang=id#story=${a.id}">Coba di globe →</a>${share(path, 'id')}</section><h2>Sources · Sumber</h2>${sources.join('')}`,
    )
  }
  const example = `const api = new URL('${base}api/v1/')
async function read(path) {
  const response = await fetch(new URL(path, api))
  if (!response.ok) throw Error(String(response.status))
  return response.json()
}
const index = await read('index.json')
if (index.version !== 1) throw Error('Unsupported API')
const place = await read('places/IDN.json')
const oil = await read('oil.json')
const rate = oil.rows.IDN?.['2025']
console.log(Number.isFinite(rate) ? rate * 1000 : 'No data')`
  const apiPath = 'read/api/'
  add(
    apiPath,
    'Build with the Worlens API',
    'Read dated observations, reproduce a comparison and link back to its source. Static JSON, no login or API key.',
    `<p>Run this example as a JavaScript module in Node 24 or later. It returns Indonesia’s 2025 average daily crude oil production including lease condensate, converted from thousands of barrels a day to barrels a day.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>${esc(example)}</code></pre><h2>Resolve paths from the right file</h2><p>Start at <a href="../../api/v1/index.json">index.json</a>. Resolve topics[].path, places[].path and trade relative to the index. Resolve readings.oil.series relative to <a href="../../api/v1/places/IDN.json">the place JSON</a>. Each reading has its own year. Compare countries using the same topic, year and unit. Never fill gaps with zero. Text topics and sparse observations may have no numerical comparison.</p><h2>Trade and maps</h2><p>In <a href="../../api/v1/trade.json">trade.json</a>, each product’s edges contain exporter, importer and provisional 2024 FOB value in current USD. Use the product’s imports or exports totals, which include unmapped partners. A value share does not measure spare capacity. Where present, resolve a topic’s embed relative to the index. Copy the sandboxed iframe from its topic page.</p><h2>Reproducibility</h2><p>Cache a release together with its source credits. Keep definitions, estimate notes, period, attribution and licence terms when reusing the files. A website update can replace a vintage without changing the URL. This API has no write endpoints or live alerts.</p>${share(apiPath)}`,
  )
  return `<p><a href="../../${apiPath}">Developer guide and code example →</a></p><h2>World stories · Cerita dunia</h2><ul>${links.join('')}</ul>`
}
