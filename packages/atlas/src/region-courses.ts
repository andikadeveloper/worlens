import type { Course, CourseLesson } from './course-types.ts'
import type { Pair } from './geopolitics.ts'

function lesson(
  id: string,
  minutes: 3 | 4,
  source: CourseLesson['source'],
  title: Pair,
  hook: Pair,
  first: [title: Pair, body: Pair],
  second: [title: Pair, body: Pair],
  [href, label]: [string, Pair],
  [question, options, correct, why]: [Pair, Pair[], number, Pair],
  [front, back]: [Pair, Pair],
): CourseLesson {
  return {
    id,
    minutes,
    source,
    title,
    hook,
    sections: [first, second].map(([title, body]) => ({ title, body })),
    activity: { href, label },
    quiz: [{ question, options, correct, why }],
    cards: [{ front, back }],
  }
}

const oilRoutes = {
  name: 'US EIA · World oil transit chokepoints (2026)',
  url: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
}
const russianEnergy = {
  name: 'US EIA · Russia (2025)',
  url: 'https://www.eia.gov/international/analysis/country/RUS',
}
const quadSummit = {
  name: 'White House archive · Quad summit (2024)',
  url: 'https://bidenwhitehouse.archives.gov/briefing-room/statements-releases/2024/09/21/fact-sheet-2024-quad-leaders-summit/',
}

export const regionCourses = /* @__PURE__ */ buildRegions()
function buildRegions(): Course[] {
  // The United States
  const reserves = lesson(
    'reserves',
    3,
    {
      name: 'Federal Reserve · International role of the dollar (2025)',
      url: 'https://www.federalreserve.gov/econres/notes/feds-notes/the-international-role-of-the-u-s-dollar-2025-edition-20250718.html',
    },
    ['Why hold dollars?', 'Mengapa menyimpan dolar?'],
    [
      'Two firms outside the United States agree on a dollar price. Who else needs dollars?',
      'Dua perusahaan di luar AS menyepakati harga dalam dolar. Siapa lagi yang butuh dolar?',
    ],
    [
      ['A bill comes due', 'Saat tagihan jatuh tempo'],
      [
        'Imagine an importer who earns pesos but must pay a supplier in dollars. When many businesses face similar bills, a central bank has a reason to keep dollars in reserve. It can supply them if local buyers struggle to find enough.',
        'Bayangkan importir yang menerima peso tetapi harus membayar pemasok dalam dolar. Jika banyak usaha punya tagihan serupa, bank sentral punya alasan untuk menyimpan cadangan dolar. Saat pembeli di dalam negeri kesulitan mendapat dolar, bank sentral bisa memasoknya.',
      ],
    ],
    [
      ['A lead can shrink', 'Keunggulan bisa menyusut'],
      [
        'The Federal Reserve put the dollar at 58% of disclosed global official foreign reserves in 2024, down from a peak of 72% in 2001. Other currencies together gained ground, but none drew close to the dollar. The euro came second at 20%.',
        'Menurut Federal Reserve, pada 2024 dolar mencakup 58% cadangan devisa resmi dunia yang komposisinya dilaporkan, turun dari puncak 72% pada 2001. Pangsa gabungan mata uang lain naik, tetapi tak satu pun mendekati dolar. Euro berada di urutan kedua dengan pangsa 20%.',
      ],
    ],
    [
      '#lesson=foundations.power',
      [
        'Find a form of power that needs no troops.',
        'Cari bentuk kekuasaan yang tidak memerlukan pasukan.',
      ],
    ],
    [
      ['What did that 58% measure?', 'Apa yang diukur oleh angka 58% tadi?'],
      [
        ['Trade invoiced in dollars', 'Perdagangan dengan tagihan dalam dolar'],
        ['Dollar loans to firms', 'Pinjaman dolar kepada perusahaan'],
        [
          'The dollar share of reported reserves',
          'Pangsa dolar dalam cadangan devisa yang dilaporkan',
        ],
      ],
      2,
      [
        'Reserves are assets held by monetary authorities. Invoices record sales.',
        'Otoritas moneter menyimpan aset cadangan. Faktur mencatat penjualan.',
      ],
    ],
    [
      [
        'Why might a central bank keep foreign currency?',
        'Mengapa bank sentral menyimpan valuta asing?',
      ],
      [
        'To meet demand when importers need to pay overseas bills.',
        'Untuk memenuhi kebutuhan importir saat membayar tagihan luar negeri.',
      ],
    ],
  )

  const commitments = lesson(
    'commitments',
    4,
    {
      name: 'NATO · North Atlantic Treaty, arts. 4–6',
      url: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/1949/04/04/the-north-atlantic-treaty',
    },
    ['What does Washington promise?', 'Apa janji Washington?'],
    [
      'An ally calls an urgent meeting. Has the United States just agreed to send troops?',
      'Sekutu meminta pertemuan darurat. Apakah AS sudah sepakat mengirim pasukan?',
    ],
    [
      ['Consulting over a threat', 'Berunding saat terancam'],
      [
        'Under Article 4 of the North Atlantic Treaty, allies consult when one considers the security, territorial integrity or political independence of any member threatened. Suppose a NATO member reports threatening troop movements near its border. It can seek consultations before anyone crosses the line.',
        'Menurut Pasal 4 Perjanjian Atlantik Utara, para sekutu berunding bila satu anggota menilai keamanan, keutuhan wilayah, atau kemerdekaan politik anggota mana pun terancam. Misalnya, anggota NATO melihat pergerakan pasukan yang mengancam di dekat perbatasannya. Ia bisa meminta perundingan sebelum ada yang melintas.',
      ],
    ],
    [
      ['Assistance after attack', 'Bantuan setelah serangan'],
      [
        'Article 5 goes further. After an armed attack covered by the treaty, each ally must assist. The United States, like each partner, chooses the action it considers necessary. That can include armed force, but the treaty prescribes no identical military response.',
        'Pasal 5 mengatur lebih jauh. Jika terjadi serangan bersenjata yang tercakup dalam perjanjian, tiap sekutu wajib membantu. Seperti sekutu lainnya, AS memilih tindakan yang dianggap perlu. Kekuatan militer bisa digunakan, tetapi bentuk tanggapan tiap negara tidak harus sama.',
      ],
    ],
    [
      '#lesson=foundations.alliances',
      [
        'Separate the promise of aid from the choice of aid.',
        'Bedakan janji untuk membantu dari pilihan bentuk bantuannya.',
      ],
    ],
    [
      [
        'What can an ally seek under Article 4 alone?',
        'Apa yang bisa diminta sekutu berdasarkan Pasal 4 saja?',
      ],
      [
        ['Consultation about a threat', 'Perundingan tentang ancaman'],
        ['A specified US troop deployment', 'Pengerahan pasukan AS dalam jumlah tertentu'],
      ],
      0,
      [
        'Article 4 brings allies to the table. Even Article 5 leaves the form of assistance to each ally.',
        'Pasal 4 mengajak sekutu berunding. Bahkan dalam Pasal 5, tiap sekutu memilih bentuk bantuannya.',
      ],
    ],
    [
      ['What choice remains under Article 5?', 'Pilihan apa yang tersisa menurut Pasal 5?'],
      [
        'Each ally decides how to fulfil its duty to assist.',
        'Tiap sekutu menentukan cara memenuhi kewajiban membantu.',
      ],
    ],
  )

  const swaps = lesson(
    'swaps',
    4,
    {
      name: 'Federal Reserve · Central bank liquidity swaps',
      url: 'https://www.federalreserve.gov/monetarypolicy/bst_liquidityswaps.htm',
    },
    ['A dollar shortage abroad', 'Saat dolar langka di luar negeri'],
    [
      'A bank in Europe needs dollars by Friday. Does it call Washington directly?',
      'Bank di Eropa membutuhkan dolar paling lambat Jumat. Apakah bank itu langsung menghubungi Washington?',
    ],
    [
      ['Two central banks', 'Dua bank sentral'],
      [
        'In 2007 the US Federal Reserve authorized dollar swap lines with the European Central Bank and the Swiss National Bank. Under such an arrangement, a partner central bank exchanges its currency for dollars and agrees to reverse the exchange at a later date.',
        'Pada 2007, Federal Reserve AS menyetujui fasilitas pertukaran mata uang dengan Bank Sentral Eropa dan Bank Nasional Swiss. Melalui fasilitas ini, bank sentral mitra menukar mata uangnya dengan dolar dan berjanji menukarnya kembali di kemudian hari.',
      ],
    ],
    [
      ['Who bears the loss?', 'Siapa menanggung kerugian?'],
      [
        'The partner can then lend those dollars to banks at home. If a local borrower fails to repay, the partner bears that credit risk. Washington can help relieve a shortage abroad without choosing which individual banks deserve a loan.',
        'Bank sentral mitra lalu bisa meminjamkan dolar itu kepada bank di wilayahnya. Bila peminjam gagal melunasi utang, bank sentral mitralah yang menanggung risiko kredit. Washington bisa membantu mengatasi kelangkaan dolar tanpa memilih bank mana yang layak menerima pinjaman.',
      ],
    ],
    [
      '#lesson=foundations.crisis',
      [
        'Identify the first decision in a funding crisis.',
        'Tentukan keputusan pertama saat dana sulit diperoleh.',
      ],
    ],
    [
      [
        'Who bears the risk on the loan to the local bank?',
        'Siapa yang menanggung risiko pinjaman kepada bank setempat?',
      ],
      [
        ['The US Federal Reserve', 'Federal Reserve AS'],
        ['The central bank making that loan', 'Bank sentral yang memberikan pinjaman itu'],
      ],
      1,
      [
        'The Fed deals with another central bank, which separately lends to local institutions.',
        'Mitra transaksi Federal Reserve adalah bank sentral lain. Pinjaman kepada bank setempat merupakan transaksi tersendiri.',
      ],
    ],
    [
      [
        'What makes a currency swap temporary?',
        'Mengapa pertukaran mata uang ini bersifat sementara?',
      ],
      [
        'Both sides agree in advance to reverse the exchange.',
        'Kedua pihak sejak awal sepakat untuk menukar kembali mata uangnya.',
      ],
    ],
  )

  // China’s trade routes
  const coal = lesson(
    'coal',
    3,
    {
      name: 'US EIA · China (2025)',
      url: 'https://www.eia.gov/international/analysis/country/CHN',
    },
    ['More coal, less market share', 'Kiriman bertambah, pangsa menyusut'],
    [
      'Can Indonesian miners sell more coal to China and still lose ground to competitors?',
      'Bisakah penambang Indonesia menjual lebih banyak batu bara ke Tiongkok tetapi kehilangan pangsa pasar?',
    ],
    [
      ['Two true headlines', 'Dua berita yang sama benarnya'],
      [
        'In 2023 Indonesia remained the largest foreign supplier of coal to China. China bought more Indonesian coal than the year before, yet Indonesia’s share of Chinese coal imports fell to 46%. Purchases from other sources grew faster as a group.',
        'Pada 2023 Indonesia tetap menjadi pemasok batu bara asing terbesar bagi Tiongkok. Tiongkok membeli lebih banyak batu bara Indonesia dibanding tahun sebelumnya, tetapi pangsa Indonesia dalam impor batu bara Tiongkok turun menjadi 46%. Secara keseluruhan, pembelian dari negara lain tumbuh lebih cepat.',
      ],
    ],
    [
      ['Whose dependence?', 'Siapa bergantung pada siapa?'],
      [
        'A buyer with several sources may have more room to negotiate. To judge how much the seller depends on this customer, turn the question around. How much of Indonesia’s coal exports went to China, and who else might buy them?',
        'Pembeli yang punya beberapa pemasok mungkin lebih leluasa menawar. Untuk menilai ketergantungan penjual pada pembeli ini, balik pertanyaannya. Berapa bagian ekspor batu bara Indonesia yang menuju Tiongkok, dan siapa lagi yang bersedia membelinya?',
      ],
    ],
    [
      '#read=indonesia-coal-exports',
      [
        'Can you rank export earnings from tonnes alone?',
        'Bisakah tonase saja menentukan peringkat pendapatan ekspor?',
      ],
    ],
    [
      [
        'Which total belongs under Indonesia’s 46% share?',
        'Total apa yang menjadi penyebut pangsa 46% tadi?',
      ],
      [
        ['All Chinese coal imports', 'Seluruh impor batu bara Tiongkok'],
        ['All Indonesian coal exports', 'Seluruh ekspor batu bara Indonesia'],
      ],
      0,
      [
        'The statistic compares sellers in one import market, not customers of one exporter.',
        'Angka itu membandingkan pemasok di satu pasar impor, bukan pembeli dari satu negara pengekspor.',
      ],
    ],
    [
      ['When can rising sales mean a falling share?', 'Kapan penjualan naik tetapi pangsa turun?'],
      [
        'When the whole market grows faster than those sales.',
        'Saat pasar secara keseluruhan tumbuh lebih cepat daripada penjualan itu.',
      ],
    ],
  )

  const rail = lesson(
    'rail',
    4,
    {
      name: 'World Bank · Lao–China Railway (2020)',
      url: 'https://www.worldbank.org/en/country/lao/publication/transforming-lao-pdr-from-a-land-locked-to-a-land-linked-economy',
    },
    ['The road to the railway', 'Jalan menuju rel kereta'],
    [
      'A train can reach the Chinese border faster. Will a Lao farmer earn more?',
      'Kereta bisa lebih cepat mencapai perbatasan Tiongkok. Apakah pendapatan petani Laos akan naik?',
    ],
    [
      ['A route inland', 'Jalur darat baru'],
      [
        'The World Bank’s 2020 assessment of the Lao–China railway considered a line from Vientiane to Boten on the Chinese border. As part of China’s Belt and Road Initiative, it could give landlocked Laos a closer connection to buyers across the border in China.',
        'Kajian Bank Dunia pada 2020 membahas jalur kereta Laos–Tiongkok dari Vientiane ke Boten di perbatasan Tiongkok. Sebagai bagian dari Prakarsa Sabuk dan Jalan Tiongkok, jalur ini berpotensi memperluas akses ke pembeli di Tiongkok bagi Laos yang tak punya akses langsung ke laut.',
      ],
    ],
    [
      ['Before the train departs', 'Sebelum kereta berangkat'],
      [
        'Imagine crates of fruit waiting for a truck on a poor road. A faster train cannot recover fruit already spoiled. Better roads and quicker customs clearance figured in the Bank’s analysis. The projected savings depended on changes beyond the tracks.',
        'Bayangkan peti buah menunggu truk di jalan rusak. Kereta yang lebih cepat tak bisa menyelamatkan buah yang telanjur busuk. Perbaikan jalan dan percepatan pemeriksaan bea cukai masuk dalam kajian Bank Dunia. Perkiraan penghematan bergantung pula pada pembenahan di luar jalur rel.',
      ],
    ],
    [
      '#lesson=foundations.borders',
      [
        'Locate a delay that a new border crossing cannot fix.',
        'Cari hambatan yang tak teratasi dengan pos perbatasan baru.',
      ],
    ],
    [
      [
        'Which measure best tests a grower’s transport savings?',
        'Ukuran mana yang paling tepat untuk menilai penghematan ongkos angkut petani?',
      ],
      [
        ['Maximum train speed', 'Kecepatan maksimum kereta'],
        ['Cost per crate delivered to the buyer', 'Biaya per peti yang sampai ke pembeli'],
        ['Rail fare between the two stations', 'Tarif kereta antara kedua stasiun'],
      ],
      1,
      [
        'Delivery costs include the trip to the station and losses along the way.',
        'Biaya pengiriman mencakup perjalanan ke stasiun dan kerugian selama perjalanan.',
      ],
    ],
    [
      [
        'Why do customs procedures matter for a railway?',
        'Mengapa prosedur bea cukai penting bagi angkutan kereta?',
      ],
      [
        'Waiting at the border can erase time saved on the rails.',
        'Waktu tunggu di perbatasan bisa menghabiskan waktu yang dihemat di perjalanan.',
      ],
    ],
  )

  const malacca = lesson(
    'malacca',
    3,
    oilRoutes,
    ['China at Malacca', 'Tiongkok dan Selat Malaka'],
    [
      'A tanker bound for China passes through Malacca. Which shipments belong in the comparison?',
      'Kapal tanker menuju Tiongkok melewati Selat Malaka. Kiriman mana yang perlu dibandingkan?',
    ],
    [
      ['Stand beside the strait', 'Amati dari tepi selat'],
      [
        'Imagine watching oil tankers pass through the Strait of Malacca and sorting their cargo by destination. In the first half of 2025, China accounted for 48% of the import volume through the strait, according to the US energy agency’s analysis of crude oil traffic.',
        'Bayangkan mengelompokkan muatan kapal tanker yang melewati Selat Malaka menurut negara tujuan. Menurut kajian Badan Informasi Energi AS tentang arus minyak mentah, pada semester pertama 2025 Tiongkok menyerap 48% volume impor yang melintasi selat itu.',
      ],
    ],
    [
      ['Stand at the destination', 'Lihat dari negara tujuan'],
      [
        'Now ask what fraction of Chinese imports used Malacca. That requires counting cargo arriving by other routes too. A large customer of a particular passage may still have alternatives, though changing routes can cost time and money.',
        'Sekarang tanyakan berapa bagian impor Tiongkok yang melewati Malaka. Untuk menjawabnya, hitung juga kiriman yang tiba lewat jalur lain. Pembeli besar yang memakai suatu selat mungkin punya jalur alternatif, meski beralih rute bisa memakan waktu dan biaya.',
      ],
    ],
    [
      '#lesson=foundations.straits',
      [
        'Draw an alternative route and name its cost.',
        'Gambar rute alternatif dan sebutkan biayanya.',
      ],
    ],
    [
      [
        'Can the 48% alone tell us China’s reliance on Malacca?',
        'Apakah angka 48% saja menunjukkan ketergantungan Tiongkok pada Malaka?',
      ],
      [
        [
          'No, it starts with traffic through Malacca.',
          'Tidak, acuannya adalah arus lewat Malaka.',
        ],
        ['Yes, it starts with all imports into China.', 'Ya, acuannya seluruh impor Tiongkok.'],
      ],
      0,
      [
        'Cargo that reaches China another way is outside the strait count.',
        'Muatan yang tiba di Tiongkok lewat jalur lain tidak masuk hitungan selat.',
      ],
    ],
    [
      [
        'How would you measure exposure to a passage?',
        'Bagaimana mengukur ketergantungan pada satu jalur?',
      ],
      [
        'Divide imports using it by total imports of the same product and period.',
        'Bagi impor yang melewatinya dengan seluruh impor produk yang sama pada periode yang sama.',
      ],
    ],
  )

  // Russia, war and trade
  const buyers = lesson(
    'buyers',
    3,
    russianEnergy,
    ['Where did the oil go?', 'Ke mana minyak itu dijual?'],
    [
      'If buyers turn away from Russian oil, must the same barrels stay underground?',
      'Jika pembeli berpaling dari minyak Rusia, apakah minyak itu pasti tidak jadi dipompa?',
    ],
    [
      ['A different customer', 'Pembeli berganti'],
      [
        'After Russia launched its full-scale invasion of Ukraine in 2022, several governments imposed sanctions on Russia’s energy sector. Trade shifted toward Asia. India took 34% of Russian crude exports in 2024, up from 30% the previous year, according to US energy analysts.',
        'Setelah Rusia melancarkan invasi skala penuh ke Ukraina pada 2022, sejumlah pemerintah menjatuhkan sanksi terhadap sektor energi Rusia. Perdagangan bergeser ke Asia. Menurut kajian energi AS, India menyerap 34% ekspor minyak mentah Rusia pada 2024, naik dari 30% tahun sebelumnya.',
      ],
    ],
    [
      ['Follow the money too', 'Telusuri juga uangnya'],
      [
        'Finding a buyer can keep oil moving. Yet a seller might offer a discount or pay more for shipping to reach that buyer. To assess pressure on earnings, ask what the seller kept per barrel and how many barrels it sold.',
        'Pembeli baru bisa membuat ekspor terus mengalir. Namun, penjual mungkin harus memberi potongan harga atau menanggung ongkos kirim yang lebih tinggi. Untuk menilai tekanan pada pendapatan, cari tahu berapa yang diterima penjual per barel dan berapa barel yang terjual.',
      ],
    ],
    [
      '#lesson=foundations.sanctions',
      [
        'Choose a measure for the aim of a sanction.',
        'Pilih ukuran yang sesuai dengan tujuan suatu sanksi.',
      ],
    ],
    [
      [
        'Which finding could explain lower earnings on unchanged sales volume?',
        'Apa yang bisa menjelaskan turunnya pendapatan jika volume penjualan tetap?',
      ],
      [
        ['A higher share going to India', 'Pangsa kiriman ke India meningkat'],
        [
          'Lower receipts per barrel after freight',
          'Turunnya penerimaan bersih per barel setelah dipotong ongkos angkut',
        ],
      ],
      1,
      [
        'A destination share says where crude went. A lower net price changes earnings directly.',
        'Pangsa tujuan menunjukkan ke mana minyak dikirim. Harga bersih yang lebih rendah langsung memengaruhi pendapatan.',
      ],
    ],
    [
      ['What did India’s 34% refer to in 2024?', 'Apa arti pangsa India sebesar 34% pada 2024?'],
      [
        'India received that share of Russia’s crude exports.',
        'Itulah bagian ekspor minyak mentah Rusia yang diterima India.',
      ],
    ],
  )

  const pipelines = lesson(
    'pipelines',
    3,
    russianEnergy,
    ['A pipeline has an address', 'Pipa punya tujuan tetap'],
    [
      'A buyer in China offers a better price. Can a Russian gas exporter simply switch customers?',
      'Pembeli di Tiongkok menawarkan harga lebih tinggi. Bisakah eksportir gas Rusia langsung berganti pelanggan?',
    ],
    [
      ['Where the pipes end', 'Ujung pipa menentukan tujuan'],
      [
        'In 2024 Europe remained Russia’s main market for natural gas even as more energy trade moved toward Asia. Existing pipelines helped sustain that relationship. Europe here includes countries outside the European Union, so the two markets are easy to confuse.',
        'Pada 2024 Eropa masih menjadi pasar utama gas alam Rusia meski perdagangan energi makin mengarah ke Asia. Jaringan pipa yang ada turut mempertahankan hubungan itu. Eropa di sini juga mencakup negara di luar Uni Eropa. Kedua pasar ini mudah tertukar.',
      ],
    ],
    [
      ['A separate connection', 'Sambungan tersendiri'],
      [
        'Power of Siberia 1 carries Russian gas to China. Its existence gives Russia another customer, but a pipeline serving Europe does not automatically connect to that route. To estimate how much gas could move east, check connections and unused capacity first.',
        'Pipa Power of Siberia 1 mengalirkan gas Rusia ke Tiongkok. Rusia pun punya pembeli lain, tetapi pipa ke Eropa belum tentu tersambung ke jalur itu. Untuk memperkirakan volume gas yang bisa dialihkan ke timur, periksa sambungan dan kapasitas yang masih tersedia.',
      ],
    ],
    [
      '#lesson=foundations.leverage',
      ['Test who can switch partners sooner.', 'Bandingkan siapa yang lebih cepat berganti mitra.'],
    ],
    [
      [
        'What should an exporter check before promising extra pipeline gas to China?',
        'Apa yang perlu diperiksa sebelum menjanjikan tambahan pasokan gas pipa ke Tiongkok?',
      ],
      [
        ['A connected route with spare capacity', 'Jalur tersambung dengan sisa kapasitas'],
        ['The length of every pipe to Europe', 'Panjang semua pipa menuju Eropa'],
      ],
      0,
      [
        'Only connected pipes with room for extra gas can carry that additional flow.',
        'Hanya pipa yang tersambung dan masih punya ruang yang bisa menyalurkan tambahan gas.',
      ],
    ],
    [
      [
        'Why might a buyer and seller both depend on a pipeline?',
        'Mengapa pembeli dan penjual bisa sama-sama bergantung pada pipa?',
      ],
      [
        'Replacing either endpoint can require a new connection.',
        'Mengganti salah satu ujung jalur bisa membutuhkan sambungan baru.',
      ],
    ],
  )

  const grain = lesson(
    'grain',
    4,
    {
      name: 'IMO · Port of Odesa (2022)',
      url: 'https://www.imo.org/en/mediacentre/pressbriefings/pages/imovisitsodessa2022.aspx',
    },
    ['A grain corridor during war', 'Koridor pangan saat perang'],
    [
      'How could ships leave Ukrainian ports while Russia and Ukraine were still at war?',
      'Bagaimana kapal bisa berangkat dari pelabuhan Ukraina ketika Rusia dan Ukraina masih berperang?',
    ],
    [
      ['A narrow agreement', 'Kesepakatan terbatas'],
      [
        'Under the Black Sea Grain Initiative in 2022, representatives of Ukraine, Russia and Türkiye worked at a coordination centre in Istanbul under UN auspices. They coordinated safe passage for merchant vessels entering and leaving three Ukrainian ports to transport food.',
        'Dalam Prakarsa Ekspor Biji-bijian Laut Hitam pada 2022, wakil Ukraina, Rusia, dan Turki bekerja di pusat koordinasi di Istanbul di bawah naungan PBB. Mereka mengatur pelayaran aman bagi kapal niaga yang keluar masuk tiga pelabuhan Ukraina untuk mengangkut pangan.',
      ],
    ],
    [
      ['Count the right voyages', 'Pilah pelayaran yang dihitung'],
      [
        'By 1 September the International Maritime Organization reported 146 voyages, including ships arriving as well as departing. The count shows cooperation on shipping despite the war. It cannot tell a wheat buyer how much grain arrived at any particular destination.',
        'Hingga 1 September, Organisasi Maritim Internasional mencatat 146 pelayaran, termasuk kapal yang masuk maupun keluar. Angka ini menunjukkan adanya kerja sama pelayaran di tengah perang. Namun, pembeli gandum belum bisa mengetahui berapa banyak gandum yang tiba di tujuan tertentu.',
      ],
    ],
    [
      '#read=egypt-ukraine-grain',
      [
        'Test whether grain yield tells you how much a country can ship.',
        'Periksa apakah hasil panen per hektare menunjukkan volume yang bisa dikirim.',
      ],
    ],
    [
      [
        'Why would 146 overstate the number of outbound voyages?',
        'Mengapa angka 146 terlalu besar untuk jumlah pelayaran keluar?',
      ],
      [
        ['It covers one port only.', 'Angka itu hanya mencakup satu pelabuhan.'],
        ['It counts tonnes instead of trips.', 'Yang dihitung tonase, bukan perjalanan.'],
        ['It includes inbound trips too.', 'Pelayaran masuk juga dihitung.'],
      ],
      2,
      [
        'Ships entering port were part of the operation but had yet to depart with cargo.',
        'Kapal yang masuk pelabuhan ikut dalam operasi itu, tetapi belum berangkat membawa muatan.',
      ],
    ],
    [
      [
        'What could the Istanbul centre coordinate without a peace agreement?',
        'Apa yang bisa diatur pusat di Istanbul tanpa perjanjian damai?',
      ],
      [
        'Safe passage under the grain initiative.',
        'Pelayaran aman dalam prakarsa pengiriman pangan.',
      ],
    ],
  )

  // India’s international ties
  const remittances = lesson(
    'remittances',
    3,
    {
      name: 'World Bank · Remittance estimates (December 2023)',
      url: 'https://www.worldbank.org/en/news/press-release/2023/12/18/remittance-flows-grow-2023-slower-pace-migration-development-brief',
    },
    ['Money sent home', 'Uang kiriman dari perantauan'],
    [
      'What can a pay cut abroad mean for a family in India?',
      'Apa dampak pemotongan upah di luar negeri bagi keluarga di India?',
    ],
    [
      ['Income across borders', 'Penghasilan lintas negara'],
      [
        'A migrant worker can pay part of a parent’s rent by sending money home. Economists call that transfer a remittance. In December 2023 the World Bank estimated that India would receive US$125 billion in remittances that year, more than any other country.',
        'Seorang pekerja migran bisa ikut membayar sewa rumah orang tuanya dengan mengirim uang ke kampung halaman. Ekonom menyebut kiriman itu remitansi. Pada Desember 2023, Bank Dunia memperkirakan India akan menerima remitansi sebesar 125 miliar dolar AS tahun itu, tertinggi di dunia.',
      ],
    ],
    [
      ['A shock can travel', 'Guncangan bisa merambat'],
      [
        'Strong job markets in host countries can support these payments. A downturn there could also reach households in India. A large national total need not mean widespread dependence: the money might be crucial for some families and absent from many others.',
        'Lapangan kerja yang melimpah di negara tujuan bisa menopang kiriman ini. Perlambatan ekonomi di sana juga bisa terasa di rumah tangga India. Total nasional yang besar belum tentu berarti banyak keluarga bergantung padanya. Sebagian mungkin sangat membutuhkannya, sementara yang lain tidak menerima apa pun.',
      ],
    ],
    [
      '#lesson=foundations.geopolitics',
      [
        'Trace a cross-border link that moves no goods.',
        'Telusuri hubungan lintas negara tanpa perpindahan barang.',
      ],
    ],
    [
      [
        'How could you test one family’s reliance on these transfers?',
        'Bagaimana mengukur ketergantungan satu keluarga pada kiriman ini?',
      ],
      [
        [
          'Compare transfers with its total income.',
          'Bandingkan kiriman dengan seluruh pendapatan keluarga.',
        ],
        [
          'Check India’s rank among recipients.',
          'Lihat peringkat India di antara negara penerima.',
        ],
      ],
      0,
      [
        'A household budget reveals how much income that family could lose if transfers stopped.',
        'Anggaran rumah tangga menunjukkan berapa banyak pendapatan yang bisa hilang jika kiriman terhenti.',
      ],
    ],
    [
      [
        'What is a remittance in this example?',
        'Apa yang dimaksud dengan remitansi dalam contoh ini?',
      ],
      [
        'Money a worker abroad sends to family at home.',
        'Uang yang dikirim pekerja di luar negeri kepada keluarganya di kampung halaman.',
      ],
    ],
  )

  const reactors = lesson(
    'reactors',
    4,
    {
      name: 'US EIA · India (2025)',
      url: 'https://www.eia.gov/international/analysis/country/IND',
    },
    ['Who designed the reactors?', 'Siapa yang merancang reaktornya?'],
    [
      'Can India build domestic expertise while using Russian designs at the same time?',
      'Bisakah India mengembangkan keahlian sendiri sambil memakai rancangan Rusia?',
    ],
    [
      ['Look across projects', 'Lihat beberapa proyek'],
      [
        'In a February 2025 review, the US Energy Information Administration listed seven nuclear reactors under development in India. Four at Kudankulam used Russian designs. The other three used Indian designs. Looking at just one site would give a misleading picture of India’s choices.',
        'Dalam tinjauan Februari 2025, Badan Informasi Energi AS mencatat tujuh reaktor nuklir yang sedang dikembangkan di India. Empat reaktor di Kudankulam memakai rancangan Rusia. Tiga lainnya memakai rancangan India. Melihat satu lokasi saja bisa memberi gambaran keliru tentang pilihan India.',
      ],
    ],
    [
      ['Design is one link', 'Rancangan baru satu bagian'],
      [
        'A foreign design suggests a technical relationship worth investigating. To judge how easily India could change partners, ask who supplies replacement parts and trains operators. A design label alone cannot answer either question or tell you who runs the plant.',
        'Penggunaan rancangan asing menunjukkan adanya hubungan teknis yang layak ditelusuri. Untuk menilai kemudahan India berganti mitra, cari tahu siapa pemasok suku cadang dan pelatih operator. Asal rancangan saja tak menjawab kedua pertanyaan itu ataupun menunjukkan siapa pengelola pembangkit.',
      ],
    ],
    [
      '#lesson=foundations.power',
      [
        'Identify a capability that takes time to replace.',
        'Cari keahlian yang butuh waktu untuk digantikan.',
      ],
    ],
    [
      [
        'What does the seven-reactor list establish?',
        'Apa yang bisa dipastikan dari daftar tujuh reaktor tadi?',
      ],
      [
        ['Foreign firms ran all seven reactors.', 'Perusahaan asing mengelola ketujuh reaktor.'],
        ['One country supplied every component.', 'Satu negara memasok semua komponen.'],
        [
          'India pursued projects with different design origins.',
          'India mengembangkan proyek dengan rancangan dari negara berbeda.',
        ],
      ],
      2,
      [
        'The review distinguishes Russian and Indian designs without tracing every part.',
        'Tinjauan itu membedakan rancangan Rusia dan India tanpa menelusuri setiap komponen.',
      ],
    ],
    [
      [
        'Why check maintenance contracts as well as designs?',
        'Mengapa perlu memeriksa kontrak perawatan selain asal rancangan?',
      ],
      [
        'They can reveal which suppliers the plant still needs.',
        'Kontrak bisa menunjukkan pemasok yang masih dibutuhkan pembangkit.',
      ],
    ],
  )

  const relief = lesson(
    'relief',
    3,
    quadSummit,
    ['The Quad and disaster relief', 'Quad dan bantuan bencana'],
    [
      'After a tsunami, should partners wait for a request before deciding where to store supplies?',
      'Haruskah mitra menunggu permintaan bantuan setelah tsunami untuk menentukan lokasi penyimpanan logistik?',
    ],
    [
      ['Cooperation after a disaster', 'Kerja sama usai bencana'],
      [
        'India, Australia, Japan and the United States coordinated relief after the 2004 Indian Ocean earthquake and tsunami. Their 2024 Quad summit statement described efforts to store essential relief supplies in advance across the wider region.',
        'India, Australia, Jepang, dan Amerika Serikat mengoordinasikan bantuan setelah gempa dan tsunami Samudra Hindia pada 2004. Pernyataan KTT Quad pada 2024 menguraikan upaya menyiapkan persediaan bantuan penting di kawasan itu sebelum bencana terjadi.',
      ],
    ],
    [
      ['From warehouse to village', 'Dari gudang ke desa'],
      [
        'Supplies stored nearby could shorten a journey. But a damaged road or a missing truck could still delay distribution. A joint announcement tells us what governments intend to prepare. Delivery records would show how quickly aid actually reached a community.',
        'Persediaan yang disimpan di dekat lokasi bisa memangkas perjalanan. Namun, jalan rusak atau ketiadaan truk tetap bisa menghambat penyaluran. Pengumuman bersama menjelaskan rencana persiapan pemerintah. Catatan pengiriman akan menunjukkan seberapa cepat bantuan benar-benar sampai ke warga.',
      ],
    ],
    [
      '#lesson=foundations.alliances',
      [
        'Compare relief cooperation with a defence pledge.',
        'Bandingkan kerja sama bantuan bencana dengan janji pertahanan.',
      ],
    ],
    [
      [
        'Which evidence best measures the speed of relief?',
        'Bukti mana yang paling tepat mengukur kecepatan bantuan?',
      ],
      [
        ['Number of governments at the summit', 'Jumlah pemerintah yang hadir di KTT'],
        ['Time until residents received supplies', 'Waktu hingga warga menerima bantuan'],
      ],
      1,
      [
        'Counting partners leaves out the journey from storage to the people waiting.',
        'Menghitung mitra mengabaikan perjalanan dari gudang ke warga yang menunggu.',
      ],
    ],
    [
      [
        'What drew the four Quad partners together in 2004?',
        'Apa yang mempertemukan empat mitra Quad pada 2004?',
      ],
      [
        'Relief after the Indian Ocean earthquake and tsunami.',
        'Bantuan setelah gempa dan tsunami Samudra Hindia.',
      ],
    ],
  )

  // European Union
  const market = lesson(
    'market',
    3,
    {
      name: 'European Union · Single market',
      url: 'https://european-union.europa.eu/priorities-and-actions/actions-topic/single-market_en',
    },
    ['Can a qualification travel?', 'Apakah kualifikasi diakui di negara lain?'],
    [
      'An electrician moves between two EU countries. Can she start work the next morning?',
      'Seorang teknisi listrik pindah antarnegara Uni Eropa. Bisakah ia langsung bekerja besok pagi?',
    ],
    [
      ['An open market', 'Pasar terbuka'],
      [
        'The EU single market promotes free movement of people, goods, services and capital. For an electrician that can mean a wider choice of employers. For a building contractor it can mean a larger pool of applicants when local workers are scarce.',
        'Pasar tunggal Uni Eropa mendukung kebebasan pergerakan orang, barang, jasa, dan modal. Bagi teknisi listrik, pilihannya untuk mencari pekerjaan bisa lebih luas. Bagi kontraktor bangunan, jumlah calon pekerja bisa bertambah saat tenaga setempat sulit dicari.',
      ],
    ],
    [
      ['A second hurdle', 'Hambatan berikutnya'],
      [
        'Recognizing professional qualifications can still involve complicated national rules. Suppose the destination requires proof of training. Checking credentials may protect customers, yet a long review can delay a job. Crossing the border and getting permission to practise are separate steps.',
        'Pengakuan kualifikasi profesi masih bisa terbentur aturan nasional yang rumit. Misalkan negara tujuan meminta bukti pelatihan. Pemeriksaan bisa melindungi pelanggan, tetapi proses panjang dapat menunda pekerjaan. Melintasi perbatasan dan mendapat izin menjalankan profesi merupakan dua tahap berbeda.',
      ],
    ],
    [
      '#lesson=foundations.borders',
      [
        'Name a barrier that survives an open crossing.',
        'Sebutkan hambatan yang tersisa setelah perbatasan dibuka.',
      ],
    ],
    [
      [
        'Which check matters before accepting a start date?',
        'Apa yang perlu diperiksa sebelum menyepakati tanggal mulai kerja?',
      ],
      [
        ['Whether both countries use the euro', 'Apakah kedua negara memakai euro'],
        [
          'Whether the destination recognizes her training',
          'Apakah negara tujuan mengakui pelatihannya',
        ],
      ],
      1,
      [
        'Currency affects pay comparisons. Recognition can determine whether she may do the work.',
        'Mata uang memengaruhi perbandingan upah. Pengakuan pelatihan bisa menentukan boleh tidaknya ia bekerja.',
      ],
    ],
    [
      [
        'What moves freely in the EU single market in principle?',
        'Secara prinsip, apa saja yang bebas bergerak dalam pasar tunggal Uni Eropa?',
      ],
      ['People, goods, services and capital.', 'Orang, barang, jasa, dan modal.'],
    ],
  )

  const votes = lesson(
    'votes',
    4,
    {
      name: 'European Union · Council voting',
      url: 'https://european-union.europa.eu/institutions-law-budget/institutions-and-bodies/search-all-eu-institutions-and-bodies/council-european-union_en',
    },
    ['Counting votes twice', 'Menghitung suara dengan dua ukuran'],
    [
      'A proposal wins support from 15 of 27 governments. Has it cleared the Council?',
      'Usulan didukung 15 dari 27 pemerintah. Apakah sudah lolos di Dewan Uni Eropa?',
    ],
    [
      ['Two thresholds', 'Dua ambang batas'],
      [
        'Under the usual qualified majority rule in the Council of the EU, supporters need at least 55% of member countries and at least 65% of the Union’s population. A coalition can clear the first threshold and still fall short on the second.',
        'Menurut aturan mayoritas berkualifikasi yang lazim di Dewan Uni Eropa, pendukung perlu mencakup sedikitnya 55% negara anggota dan mewakili setidaknya 65% penduduk Uni Eropa. Koalisi bisa lolos ambang pertama tetapi gagal memenuhi ambang kedua.',
      ],
    ],
    [
      ['Room for smaller states', 'Peran negara kecil'],
      [
        'The country count gives smaller members a voice that population alone would dilute. The population test gives larger members weight. Before counting either, check the policy area: sensitive decisions such as certain foreign policy choices can require unanimity instead.',
        'Hitungan negara memberi anggota kecil suara yang akan lebih lemah bila hanya jumlah penduduk yang dihitung. Syarat jumlah penduduk memberi bobot kepada anggota besar. Sebelum menghitung, periksa bidang kebijakannya. Keputusan sensitif seperti urusan tertentu dalam politik luar negeri bisa memerlukan persetujuan bulat.',
      ],
    ],
    [
      '#lesson=foundations.order',
      [
        'Compare two ways of sharing decision power.',
        'Bandingkan dua cara membagi wewenang dalam pengambilan keputusan.',
      ],
    ],
    [
      [
        'Fifteen of 27 back a proposal, representing 60% of residents. What falls short under the usual rule?',
        'Lima belas dari 27 negara mendukung usulan dan mewakili 60% penduduk. Syarat umum mana yang belum terpenuhi?',
      ],
      [
        ['The population share', 'Pangsa penduduk'],
        ['The number of countries', 'Jumlah negara'],
        ['Both thresholds', 'Kedua ambang batas'],
      ],
      0,
      [
        'Fifteen clears the country threshold, but 60% is below the required 65% of the population.',
        'Lima belas negara sudah cukup, tetapi 60% masih di bawah syarat 65% penduduk.',
      ],
    ],
    [
      ['Why check the voting rule first?', 'Mengapa aturan pemungutan suara perlu diperiksa dulu?'],
      [
        'Some decisions need agreement from every member government.',
        'Keputusan tertentu memerlukan persetujuan semua pemerintah anggota.',
      ],
    ],
  )

  const prices = lesson(
    'prices',
    3,
    {
      name: 'European Union · Benefits of the euro',
      url: 'https://european-union.europa.eu/institutions-law-budget/euro/benefits_en',
    },
    ['Two quotes in euros', 'Dua penawaran dalam euro'],
    [
      'A bakery gets two flour quotes in euros from different countries. What becomes easier?',
      'Toko roti menerima dua penawaran tepung dalam euro dari negara berbeda. Apa yang jadi lebih mudah?',
    ],
    [
      ['One unit of account', 'Satu satuan harga'],
      [
        'A bakery earning euros can compare those prices without converting currencies. If payment falls due in a month, the bakery need not worry about its own currency losing value against the one on the invoice. This removes one risk from trade within the euro area.',
        'Toko roti yang menerima pembayaran dalam euro bisa membandingkan harga tanpa konversi mata uang. Jika tagihan jatuh tempo sebulan lagi, pemilik toko tak perlu khawatir mata uangnya melemah terhadap mata uang yang tertera di tagihan. Satu risiko perdagangan di kawasan euro pun hilang.',
      ],
    ],
    [
      ['Two delivery bills', 'Dua ongkos kirim'],
      [
        'A distant mill may still charge more for delivery. Comparing the final cost could reverse the ranking on the flour alone. A common currency makes a rival offer easier to judge, which can help the bakery negotiate with its usual supplier.',
        'Pabrik yang lebih jauh mungkin membebankan ongkos kirim lebih tinggi. Setelah ongkos itu dihitung, urutan penawaran termurah bisa terbalik. Mata uang bersama memudahkan toko menilai tawaran pesaing saat menawar harga dengan pemasok langganan.',
      ],
    ],
    [
      '#lesson=foundations.leverage',
      [
        'Find how a second offer changes bargaining power.',
        'Cari tahu pengaruh penawaran kedua pada daya tawar.',
      ],
    ],
    [
      [
        'What risk disappears when both sides earn and settle in euros?',
        'Risiko apa yang hilang jika kedua pihak berpenghasilan dan bertransaksi dalam euro?',
      ],
      [
        ['A fuel surcharge for delivery', 'Tambahan ongkos kirim akibat biaya bahan bakar'],
        ['A currency conversion loss on the invoice', 'Kerugian kurs saat membayar tagihan'],
      ],
      1,
      [
        'A euro bill paid from euro income requires no exchange. Transport costs can still move.',
        'Tagihan euro yang dibayar dari pendapatan euro tidak memerlukan penukaran mata uang. Biaya angkut masih bisa berubah.',
      ],
    ],
    [
      [
        'Why might the cheaper flour cost more at the bakery?',
        'Mengapa tepung yang lebih murah bisa jadi lebih mahal saat tiba di toko?',
      ],
      [
        'Freight can exceed the saving on the quoted price.',
        'Ongkos angkut bisa melebihi selisih harga yang dihemat.',
      ],
    ],
  )

  // Middle East
  const bypass = lesson(
    'bypass',
    4,
    oilRoutes,
    ['How much can bypass Hormuz?', 'Berapa banyak minyak bisa menghindari Hormuz?'],
    [
      'Two pipelines offer a way around the Strait of Hormuz. Are they enough?',
      'Dua pipa menawarkan jalur tanpa melewati Selat Hormuz. Apakah kapasitasnya cukup?',
    ],
    [
      ['Traffic on the water', 'Arus lewat laut'],
      [
        'Oil flows through Hormuz averaged 20.9 million barrels a day in the first half of 2025, including crude and petroleum products. That historical average gives a sense of the scale facing Gulf exporters if ships cannot use the route.',
        'Pada semester pertama 2025, rata-rata 20,9 juta barel minyak per hari melewati Hormuz, termasuk minyak mentah dan produk olahan. Angka historis ini memberi gambaran besarnya tantangan bagi eksportir Teluk jika kapal tak bisa melewati jalur tersebut.',
      ],
    ],
    [
      ['What can go overland?', 'Apa yang bisa lewat darat?'],
      [
        'In its March 3, 2026 update, the US Energy Information Administration estimated that Saudi and Emirati pipelines together could offer about 4.7 million barrels a day of bypass capacity in a disruption. That helps some exporters. But pipelines have specific starting points and cannot take every cargo that a tanker carries.',
        'Dalam pembaruan tertanggal 3 Maret 2026, Badan Informasi Energi AS memperkirakan pipa Arab Saudi dan Uni Emirat Arab bersama-sama bisa menyediakan jalur alternatif berkapasitas sekitar 4,7 juta barel per hari saat terjadi gangguan. Sebagian eksportir terbantu. Namun, titik awal pipa sudah tertentu dan tak semua muatan kapal tanker bisa masuk.',
      ],
    ],
    [
      '#read=hormuz-week',
      [
        'Try a week of disruption and check the units.',
        'Coba skenario gangguan sepekan dan periksa satuannya.',
      ],
    ],
    [
      [
        'Why avoid calling the difference an exact shortage?',
        'Mengapa selisih kedua angka itu bukan ukuran pasti kekurangan pasokan?',
      ],
      [
        ['The two figures use different time units.', 'Kedua angka memakai satuan waktu berbeda.'],
        [
          'Potential capacity and historical flows describe different things.',
          'Potensi kapasitas berbeda dari arus yang pernah tercatat.',
        ],
      ],
      1,
      [
        'Both are daily rates, but actual diversion depends on which cargoes can enter the pipelines.',
        'Keduanya dihitung per hari, tetapi pengalihan bergantung pada muatan mana yang bisa masuk pipa.',
      ],
    ],
    [
      [
        'What makes a bypass useful to a particular exporter?',
        'Apa yang menentukan manfaat jalur alternatif bagi eksportir tertentu?',
      ],
      [
        'Access to the route and space for its product.',
        'Akses ke jalur itu dan kapasitas untuk produknya.',
      ],
    ],
  )

  const detour = lesson(
    'detour',
    3,
    oilRoutes,
    ['When ships avoid the Red Sea', 'Saat kapal menghindari Laut Merah'],
    [
      'A ship misses its usual passage near Yemen. Why might Egypt feel the effect?',
      'Kapal menghindari jalur biasanya di dekat Yaman. Mengapa dampaknya bisa terasa di Mesir?',
    ],
    [
      ['Two passages in sequence', 'Dua lintasan berurutan'],
      [
        'Imagine a vessel sailing from the Indian Ocean to the Mediterranean through the Red Sea. It passes Bab el-Mandeb near Yemen before reaching Egypt’s Suez Canal. An operator worried about the first passage has reason to reconsider the whole itinerary.',
        'Bayangkan kapal berlayar dari Samudra Hindia ke Laut Tengah melalui Laut Merah. Kapal melewati Bab el-Mandeb dekat Yaman sebelum mencapai Terusan Suez di Mesir. Jika lintasan pertama dianggap berbahaya, operator punya alasan untuk meninjau ulang seluruh rute.',
      ],
    ],
    [
      ['Around southern Africa', 'Memutari selatan Afrika'],
      [
        'In response to a wave of Houthi attacks on commercial shipping in the Red Sea from November 2023, some ships took the longer and more expensive route around the Cape of Good Hope. This avoided both passages. Fewer ships at Suez need not mean the canal itself closed.',
        'Menanggapi gelombang serangan Houthi terhadap kapal niaga di Laut Merah sejak November 2023, sebagian kapal memilih rute yang lebih panjang dan mahal mengitari Tanjung Harapan. Dengan begitu, kapal menghindari kedua lintasan tadi. Berkurangnya kapal di Suez belum tentu berarti terusan itu ditutup.',
      ],
    ],
    [
      '#read=yemen-red-sea',
      [
        'Distinguish the Red Sea conflict parties from its location.',
        'Bedakan pihak yang terlibat dalam konflik Laut Merah dari lokasi konflik.',
      ],
    ],
    [
      [
        'Which route avoids both Bab el-Mandeb and Suez?',
        'Rute mana yang menghindari Bab el-Mandeb sekaligus Suez?',
      ],
      [
        ['North through the Red Sea', 'Ke utara melalui Laut Merah'],
        ['Past Yemen toward Egypt', 'Melewati Yaman menuju Mesir'],
        ['Around the Cape of Good Hope', 'Memutari Tanjung Harapan'],
      ],
      2,
      [
        'The Cape route goes around Africa rather than entering the Red Sea from the south.',
        'Jalur Tanjung Harapan mengitari Afrika tanpa memasuki Laut Merah dari selatan.',
      ],
    ],
    [
      [
        'Why can trouble at one passage affect another?',
        'Mengapa gangguan di satu lintasan bisa berdampak pada lintasan lain?',
      ],
      [
        'A detour can skip both links in the same voyage.',
        'Kapal yang memutar bisa menghindari kedua lintasan sekaligus.',
      ],
    ],
  )

  const permits = lesson(
    'permits',
    4,
    {
      name: 'World Bank · Jordan Compact (2016)',
      url: 'https://www.worldbank.org/en/country/jordan/brief/economic-opportunities-for-jordanians-and-syrian-refugees-questions-and-answers',
    },
    ['A permit or a new job?', 'Izin kerja atau pekerjaan baru?'],
    [
      'A Syrian tailor in Jordan gets a work permit. Did the economy gain a job?',
      'Penjahit asal Suriah di Yordania mendapat izin kerja. Apakah jumlah pekerjaan bertambah?',
    ],
    [
      ['A bargain over access', 'Kesepakatan membuka akses'],
      [
        'The 2016 Jordan Compact linked opportunities for Syrian refugees with support for Jordan’s economy. The World Bank described plans to ease access to formal work for Syrians while encouraging investment that could also benefit Jordanians. Employers still had to find customers.',
        'Kesepakatan Yordania pada 2016 mengaitkan peluang bagi pengungsi Suriah dengan dukungan bagi ekonomi Yordania. Bank Dunia menjelaskan rencana mempermudah akses warga Suriah ke pekerjaan formal sambil mendorong investasi yang juga bisa menguntungkan warga Yordania. Pengusaha tetap harus mencari pelanggan.',
      ],
    ],
    [
      ['The same sewing machine', 'Mesin jahit yang sama'],
      [
        'Suppose the tailor already worked informally in the same shop. A permit could bring that work into the formal economy without adding a position. Ask how many permit holders were already working before using permits to estimate new employment.',
        'Misalkan penjahit tadi sudah bekerja secara informal di toko yang sama. Izin kerja bisa mengubah statusnya menjadi formal tanpa menambah posisi. Sebelum memakai jumlah izin untuk memperkirakan tambahan pekerjaan, cari tahu berapa penerima yang sudah bekerja sebelumnya.',
      ],
    ],
    [
      '#read=syria-origin',
      [
        'Distinguish a refugee’s origin from the host country.',
        'Bedakan negara asal pengungsi dari negara penampungnya.',
      ],
    ],
    [
      [
        'Which question separates formalization from new hiring?',
        'Pertanyaan mana yang membedakan perubahan status dari perekrutan baru?',
      ],
      [
        [
          'Did the worker already hold this job?',
          'Apakah pekerja itu sudah menjalani pekerjaan ini?',
        ],
        ['Where was the worker born?', 'Di mana pekerja itu lahir?'],
      ],
      0,
      [
        'An existing job can become formal regardless of the worker’s birthplace.',
        'Pekerjaan lama bisa berubah status menjadi formal terlepas dari tempat lahir pekerja.',
      ],
    ],
    [
      [
        'What could a permit count overstate?',
        'Apa yang bisa ditaksir terlalu tinggi dari jumlah izin kerja?',
      ],
      ['The number of newly created positions.', 'Jumlah posisi yang benar-benar baru.'],
    ],
  )

  // Southeast Asia
  const hub = lesson(
    'hub',
    3,
    {
      name: 'Singapore Ministry of Transport · Global maritime hub',
      url: 'https://www.mot.gov.sg/what-we-do/maritime/global-maritime-hub/',
    },
    ['A box changes ships', 'Peti kemas pindah kapal'],
    [
      'A container lands in Singapore. Must someone in Singapore have bought its contents?',
      'Peti kemas tiba di Singapura. Apakah isinya pasti dibeli orang di Singapura?',
    ],
    [
      ['A port between markets', 'Pelabuhan penghubung pasar'],
      [
        'Imagine a small ship bringing furniture to Singapore. A crane lifts the container onto a larger vessel bound for another country. This transfer between ships is called transhipment. Singapore’s transport ministry describes connections with more than 600 ports around the world.',
        'Bayangkan kapal kecil membawa perabot ke Singapura. Derek memindahkan peti kemas ke kapal lebih besar yang menuju negara lain. Perpindahan antarkapal ini disebut alih muat. Menurut Kementerian Perhubungan Singapura, pelabuhannya terhubung dengan lebih dari 600 pelabuhan di dunia.',
      ],
    ],
    [
      ['What the port sells', 'Apa yang dijual pelabuhan?'],
      [
        'A ship can buy fuel, take on supplies or change crews while calling at Singapore. The port earns business even when local shoppers never see the furniture. Counting containers alone tells us little about where their contents were made or consumed.',
        'Saat singgah di Singapura, kapal bisa membeli bahan bakar, mengisi perbekalan, atau mengganti awak. Pelabuhan tetap mendapat pemasukan meski pembeli setempat tak pernah melihat perabot tadi. Jumlah peti kemas saja tak banyak menjelaskan tempat produksi dan konsumsi barang.',
      ],
    ],
    [
      '#read=singapore-exports',
      [
        'Compare the value of exports with domestic production.',
        'Bandingkan nilai ekspor dengan produksi dalam negeri.',
      ],
    ],
    [
      [
        'Which record best identifies a transfer in Singapore?',
        'Catatan mana yang paling jelas menunjukkan alih muat di Singapura?',
      ],
      [
        [
          'The same container leaving on another ship',
          'Peti kemas yang sama berangkat dengan kapal lain',
        ],
        ['The ship’s fuel receipt', 'Tanda terima pembelian bahan bakar kapal'],
      ],
      0,
      [
        'Refuelling shows a port call. Following the box reveals a change of vessel.',
        'Pengisian bahan bakar menandakan kapal singgah. Menelusuri peti kemas menunjukkan perpindahan kapal.',
      ],
    ],
    [
      [
        'How can a port earn from goods that pass through?',
        'Bagaimana pelabuhan memperoleh penghasilan dari barang yang hanya transit?',
      ],
      [
        'It sells handling and other services to visiting ships.',
        'Pelabuhan menyediakan jasa bongkar muat dan layanan lain bagi kapal yang singgah.',
      ],
    ],
  )

  const smelters = lesson(
    'smelters',
    4,
    { name: 'US EIA · Indonesia', url: 'https://www.eia.gov/international/analysis/country/IDN' },
    ['Beyond the nickel mine', 'Setelah nikel ditambang'],
    [
      'Indonesia wants to process more nickel at home. What else must it secure?',
      'Indonesia ingin mengolah lebih banyak nikel di dalam negeri. Apa lagi yang harus disiapkan?',
    ],
    [
      ['A different stage', 'Tahap yang berbeda'],
      [
        'A nickel smelter separates the metal from other materials in ore. By early 2025 Indonesia had 44 nickel smelters operating and another 21 under construction. Chinese investment helped expand the industry. Processing locally can therefore go hand in hand with closer ties to foreign firms.',
        'Pabrik peleburan memisahkan nikel dari bahan lain dalam bijih. Pada awal 2025, Indonesia punya 44 pabrik peleburan nikel yang beroperasi dan 21 lagi dalam pembangunan. Investasi Tiongkok turut mendorong pertumbuhan industri ini. Pengolahan di dalam negeri bisa sekaligus mempererat hubungan dengan perusahaan asing.',
      ],
    ],
    [
      ['An energy bill', 'Kebutuhan energi'],
      [
        'Indonesia’s growing demand for coal partly reflected the expansion of mineral smelting, especially nickel. A province considering a new plant has to ask where its energy will come from. More processing can create another demand for resources alongside new industrial jobs.',
        'Salah satu pendorong kenaikan kebutuhan batu bara Indonesia adalah bertambahnya fasilitas peleburan mineral, terutama nikel. Pemerintah provinsi yang mempertimbangkan pabrik baru perlu menanyakan sumber energinya. Selain membuka lapangan kerja, pengolahan tambahan bisa meningkatkan kebutuhan sumber daya lain.',
      ],
    ],
    [
      '#read=indonesia-nickel',
      [
        'Check what the nickel story actually measures.',
        'Periksa apa yang sebenarnya diukur dalam kisah nikel.',
      ],
    ],
    [
      [
        'Which count describes plants already operating in early 2025?',
        'Angka mana yang menunjukkan pabrik yang sudah beroperasi pada awal 2025?',
      ],
      [
        ['21 smelters', '21 pabrik peleburan'],
        ['44 smelters', '44 pabrik peleburan'],
        ['65 smelters', '65 pabrik peleburan'],
      ],
      1,
      [
        'Adding construction sites would count facilities that were not yet processing ore.',
        'Jika proyek pembangunan ikut dihitung, pabrik yang belum mengolah bijih akan masuk juga.',
      ],
    ],
    [
      [
        'What new demand can domestic smelting create?',
        'Kebutuhan baru apa yang bisa muncul akibat peleburan dalam negeri?',
      ],
      [
        'Energy for processing the ore, including demand for coal.',
        'Energi untuk mengolah bijih, termasuk kebutuhan batu bara.',
      ],
    ],
  )

  const river = lesson(
    'river',
    3,
    {
      name: 'Mekong River Commission · Flood and drought forecasting',
      url: 'https://www.mrcmekong.org/flood-and-drought-forecasting/',
    },
    ['A warning travels downstream', 'Peringatan mengalir ke hilir'],
    [
      'Why would a Vietnamese farmer want to know the river level in Cambodia?',
      'Mengapa petani Vietnam perlu tahu tinggi muka air sungai di Kamboja?',
    ],
    [
      ['Upstream information', 'Informasi dari hulu'],
      [
        'The Mekong River Commission brings Cambodia, Laos, Thailand and Vietnam together. Monitoring at Phnom Penh in Cambodia helps track flows toward Vietnam’s delta. A reading taken before water reaches a border can give communities downstream more time to prepare for flooding.',
        'Komisi Sungai Mekong mempertemukan Kamboja, Laos, Thailand, dan Vietnam. Pemantauan di Phnom Penh, Kamboja, membantu melacak aliran menuju delta di Vietnam. Pengukuran sebelum air melintasi perbatasan bisa memberi warga di hilir lebih banyak waktu untuk bersiap menghadapi banjir.',
      ],
    ],
    [
      ['The last message', 'Pesan sampai ke warga'],
      [
        'The commission prepares forecasts that national agencies pass on to wider audiences. A good forecast sitting in an office is little help on a farm. Ask when residents heard the warning and what they could still do before the water rose.',
        'Komisi menyusun prakiraan yang disebarluaskan oleh instansi nasional. Prakiraan akurat yang hanya tersimpan di kantor tak banyak membantu petani. Tanyakan kapan warga menerima peringatan dan apa yang masih sempat mereka lakukan sebelum air naik.',
      ],
    ],
    [
      '#lesson=foundations.security',
      [
        'Name a shared risk that warrants cooperation.',
        'Sebutkan risiko bersama yang perlu ditangani lewat kerja sama.',
      ],
    ],
    [
      [
        'Which time interval matters most to a farmer moving livestock?',
        'Selang waktu mana yang paling penting bagi petani yang hendak memindahkan ternak?',
      ],
      [
        ['Time between regional meetings', 'Jarak waktu antarrapat kawasan'],
        [
          'Time from receiving the warning to flooding',
          'Waktu sejak menerima peringatan hingga banjir tiba',
        ],
      ],
      1,
      [
        'Time between warning and flood determines how long the farmer has to act.',
        'Waktu antara peringatan dan banjir menentukan berapa lama petani bisa bersiap.',
      ],
    ],
    [
      ['Why share river readings across a border?', 'Mengapa berbagi data sungai lintas batas?'],
      [
        'An upstream change can signal danger before water reaches communities downstream.',
        'Perubahan di hulu bisa menandakan bahaya sebelum air mencapai permukiman di hilir.',
      ],
    ],
  )

  // Indo-Pacific waters
  const fishing = lesson(
    'fishing',
    4,
    {
      name: 'Parties to the Nauru Agreement · Vessel Day Scheme',
      url: 'https://www.pnatuna.com/content/pna-vessel-day-scheme',
    },
    ['Selling days at sea', 'Jual beli jatah hari melaut'],
    [
      'Two fishing boats work for a day. Must they bring home the same catch?',
      'Dua kapal menangkap ikan selama sehari. Apakah hasil tangkapan keduanya pasti sama?',
    ],
    [
      ['A shared limit', 'Batas bersama'],
      [
        'Pacific island partners in the Nauru Agreement use a Vessel Day Scheme. Together they limit how many days vessels may be licensed to fish in their exclusive economic zones each year. Each participating country receives a share to use in its own waters.',
        'Negara-negara kepulauan Pasifik dalam Perjanjian Nauru memakai skema hari penangkapan ikan per kapal. Mereka bersama-sama membatasi jumlah hari yang bisa diizinkan untuk menangkap ikan di zona ekonomi eksklusif mereka setiap tahun. Tiap negara peserta mendapat jatah untuk perairannya sendiri.',
      ],
    ],
    [
      ['Trading flexibility', 'Jatah bisa dipindahtangankan'],
      [
        'A country that uses up its allocation can obtain spare days from another participant. This lets fishing activity shift without raising the combined limit. Yet more efficient boats could catch more fish in the same time. Catch records still matter.',
        'Negara yang kehabisan jatah bisa memperoleh sisa hari dari peserta lain. Kegiatan penangkapan bisa berpindah tanpa menaikkan batas keseluruhan. Namun, kapal yang lebih efisien bisa menangkap lebih banyak ikan dalam waktu yang sama. Catatan hasil tangkapan tetap penting.',
      ],
    ],
    [
      '#lesson=foundations.order',
      [
        'Identify who sets a rule and who can trade rights.',
        'Tentukan siapa pembuat aturan dan siapa yang bisa memperjualbelikan hak.',
      ],
    ],
    [
      [
        'What stays fixed when two participants trade unused days?',
        'Apa yang tetap saat dua peserta memperjualbelikan sisa hari?',
      ],
      [
        ['Their combined catch in tonnes', 'Jumlah ton ikan tangkapan keduanya'],
        ['Their combined allocation of days', 'Jumlah jatah hari keduanya'],
      ],
      1,
      [
        'A day changes hands. The number of fish caught in it can vary.',
        'Jatah sehari berpindah tangan. Jumlah ikan yang tertangkap hari itu bisa berbeda.',
      ],
    ],
    [
      [
        'What does the Vessel Day Scheme limit directly?',
        'Apa yang dibatasi langsung dalam skema hari penangkapan ikan?',
      ],
      [
        'Time licensed for fishing, rather than the weight landed.',
        'Waktu penangkapan yang diizinkan, bukan berat ikan yang didaratkan.',
      ],
    ],
  )

  const cables = lesson(
    'cables',
    3,
    quadSummit,
    ['Who can fix a cable?', 'Siapa yang bisa memperbaiki kabel?'],
    [
      'An island gains an undersea cable. Who will restore service if it breaks?',
      'Sebuah pulau kini terhubung kabel bawah laut. Siapa yang memulihkan layanan bila kabel putus?',
    ],
    [
      ['Different jobs for partners', 'Pembagian peran mitra'],
      [
        'At the 2024 Quad summit, partners described two kinds of work on undersea links. Australia had launched a centre offering policy advice and workshops. India had commissioned a study on expanding capacity to maintain and repair cables across the Indo-Pacific.',
        'Pada KTT Quad 2024, para mitra menjelaskan dua jenis upaya terkait sambungan bawah laut. Australia telah membuka pusat yang menawarkan saran kebijakan dan lokakarya. India telah menugaskan kajian tentang peningkatan kemampuan merawat dan memperbaiki kabel di Indo-Pasifik.',
      ],
    ],
    [
      ['Ask for a repair time', 'Tanyakan waktu perbaikan'],
      [
        'Advice can help governments plan, and a study can reveal gaps. Neither puts a repair crew on a ship. To judge a particular island’s readiness, ask whether equipment is available, who can dispatch a crew and how long the journey takes.',
        'Saran membantu pemerintah menyusun rencana, sedangkan kajian bisa mengungkap kekurangan. Keduanya belum menjamin ada tim perbaikan di kapal. Untuk menilai kesiapan suatu pulau, periksa ketersediaan alat, siapa yang bisa memberangkatkan tim, dan lama perjalanannya.',
      ],
    ],
    [
      '#lesson=foundations.crisis',
      [
        'Pick the first call after a cable failure.',
        'Tentukan siapa yang dihubungi pertama kali saat kabel putus.',
      ],
    ],
    [
      [
        'What would show that repair capacity went beyond planning?',
        'Apa bukti bahwa kemampuan perbaikan sudah melampaui tahap perencanaan?',
      ],
      [
        ['A policy workshop for ministers', 'Lokakarya kebijakan bagi para menteri'],
        ['A study on the need for crews', 'Kajian kebutuhan petugas'],
        [
          'A crew completing a repair exercise',
          'Tim yang berhasil menyelesaikan latihan perbaikan',
        ],
      ],
      2,
      [
        'A drill demonstrates an ability to act, though a real break could be harder to reach.',
        'Latihan menunjukkan kemampuan bertindak, meski lokasi kerusakan sebenarnya mungkin lebih sulit dijangkau.',
      ],
    ],
    [
      [
        'What had India commissioned by the 2024 Quad summit?',
        'Kajian apa yang sudah diminta India saat KTT Quad 2024?',
      ],
      [
        'A feasibility study on expanding maintenance and repair capacity.',
        'Kajian kelayakan untuk meningkatkan kemampuan perawatan dan perbaikan.',
      ],
    ],
  )

  const lng = lesson(
    'lng',
    3,
    { name: 'US EIA · Japan', url: 'https://www.eia.gov/international/analysis/country/JPN' },
    ['Japan’s gas suppliers', 'Pemasok gas Jepang'],
    [
      'Australia’s share of Japan’s imports of liquefied natural gas rose. Did Japan buy more in total?',
      'Pangsa Australia dalam impor gas alam cair Jepang naik. Apakah total pembelian Jepang juga naik?',
    ],
    [
      ['A shift between suppliers', 'Pergeseran antarpemasok'],
      [
        'Australia supplied 36% of Japan’s imports of liquefied natural gas, or LNG, in 2021 and 42% in 2022. Over the same period Qatar’s share slipped from 13% to 4%. These shares show a change in the balance between two suppliers.',
        'Australia memasok 36% impor gas alam cair atau LNG Jepang pada 2021 dan 42% pada 2022. Selama periode yang sama, pangsa Qatar turun dari 13% menjadi 4%. Angka ini menunjukkan pergeseran peran dua pemasok.',
      ],
    ],
    [
      ['How much was at stake?', 'Berapa volume yang dipertaruhkan?'],
      [
        'Suppose total imports fell sharply. A larger Australian share could then represent fewer cargoes of the same size. Before judging how much Japan might need to replace after a disruption in Australia, check the volume imported from Australia that year.',
        'Misalkan total impor merosot tajam. Pangsa Australia yang lebih besar bisa saja berarti lebih sedikit kiriman dengan ukuran yang sama. Untuk menaksir pasokan pengganti yang dibutuhkan Jepang bila terjadi gangguan di Australia, periksa volume impor dari Australia pada tahun itu.',
      ],
    ],
    [
      '#read=japan-korea-coal',
      [
        'Compare another fuel and check the unit used.',
        'Bandingkan dengan bahan bakar lain dan periksa satuannya.',
      ],
    ],
    [
      [
        'What can the two Australian percentages establish alone?',
        'Apa yang bisa disimpulkan hanya dari dua persentase Australia tadi?',
      ],
      [
        [
          'Australia gained share in Japanese LNG imports.',
          'Pangsa Australia dalam impor LNG Jepang naik.',
        ],
        ['Japan imported more LNG in total.', 'Total impor LNG Jepang meningkat.'],
      ],
      0,
      [
        'The percentages split each year’s imports among suppliers without giving the size of either total.',
        'Persentase membagi impor tiap tahun menurut pemasok tanpa menunjukkan total volume masing-masing tahun.',
      ],
    ],
    [
      [
        'Which imports count toward the total behind Japan’s 42%?',
        'Impor apa saja yang dihitung sebagai total untuk angka 42% tadi?',
      ],
      [
        'All Japan’s LNG imports in 2022, excluding other fuels.',
        'Seluruh impor LNG Jepang tahun 2022, tanpa bahan bakar lain.',
      ],
    ],
  )

  // African cooperation
  const customs = lesson(
    'customs',
    3,
    {
      name: 'World Bank · African Continental Free Trade Area (2020)',
      url: 'https://www.worldbank.org/en/news/press-release/2020/07/27/african-continental-free-trade-area',
    },
    ['A cheaper border crossing', 'Melintasi perbatasan dengan biaya lebih rendah'],
    [
      'A tariff falls to zero. Why might a truckload of tomatoes still lose money?',
      'Bea masuk turun menjadi nol. Mengapa pengiriman satu truk tomat masih bisa merugi?',
    ],
    [
      ['A fee and a queue', 'Pungutan dan antrean'],
      [
        'A tariff adds to the price of goods crossing a border. A long wait can cost just as much if produce spoils. For a trader shipping tomatoes to a neighbouring country, a shorter queue could matter more than a smaller customs bill.',
        'Bea masuk menambah biaya barang yang melintasi perbatasan. Menunggu lama bisa sama mahalnya jika hasil panen membusuk. Bagi pedagang yang mengirim tomat ke negara tetangga, antrean lebih pendek mungkin lebih berarti daripada pengurangan bea masuk.',
      ],
    ],
    [
      ['What the study projected', 'Perkiraan dalam kajian'],
      [
        'In its 2020 analysis of the African Continental Free Trade Area, the World Bank projected large gains from simplifying procedures. Those gains depended on implementation. Compare clearance times before and after reform to learn whether a particular crossing improved.',
        'Dalam kajian Kawasan Perdagangan Bebas Benua Afrika pada 2020, Bank Dunia memperkirakan manfaat besar dari penyederhanaan prosedur. Manfaat itu bergantung pada pelaksanaannya. Bandingkan waktu pengurusan kepabeanan sebelum dan sesudah reformasi untuk menilai perubahan di suatu pos.',
      ],
    ],
    [
      '#lesson=foundations.borders',
      [
        'Separate a border fee from a border delay.',
        'Bedakan pungutan di perbatasan dari waktu tunggu.',
      ],
    ],
    [
      [
        'What would directly test whether paperwork got faster?',
        'Apa yang langsung menguji apakah pengurusan dokumen menjadi lebih cepat?',
      ],
      [
        [
          'Time from filing documents to release',
          'Waktu sejak dokumen diajukan hingga barang boleh keluar',
        ],
        ['The new tariff schedule', 'Daftar tarif bea masuk baru'],
      ],
      0,
      [
        'A tariff lists charges. Time stamps can reveal whether clearance actually sped up.',
        'Tarif menunjukkan biaya. Catatan waktu menunjukkan apakah proses pengeluaran barang benar-benar lebih cepat.',
      ],
    ],
    [
      [
        'Why might a tomato seller value faster clearance?',
        'Mengapa proses kepabeanan yang lebih cepat berharga bagi penjual tomat?',
      ],
      [
        'More of the load can reach buyers before spoiling.',
        'Lebih banyak tomat bisa sampai ke pembeli sebelum membusuk.',
      ],
    ],
  )

  const asylum = lesson(
    'asylum',
    4,
    {
      name: 'World Bank · Refugee policy in Uganda (2016)',
      url: 'https://www.worldbank.org/en/topic/fragilityconflictviolence/brief/ugandas-progressive-approach-refugee-management',
    },
    ['A right to work in Uganda', 'Hak bekerja di Uganda'],
    [
      'A refugee has permission to take a job. Can she get to the workplace?',
      'Seorang pengungsi boleh bekerja. Apakah ia bisa menjangkau tempat kerja?',
    ],
    [
      ['What the rules allow', 'Apa yang diizinkan aturan?'],
      [
        'A 2016 World Bank assessment of Uganda’s refugee policy described the right to seek work and access to services such as education and health care. This gave refugees options beyond receiving aid, including earning a living in the local economy.',
        'Kajian Bank Dunia pada 2016 tentang kebijakan pengungsi Uganda menjelaskan hak mencari pekerjaan dan akses layanan seperti pendidikan dan kesehatan. Pengungsi pun punya pilihan selain menerima bantuan, termasuk mencari nafkah dalam perekonomian setempat.',
      ],
    ],
    [
      ['What a road can change', 'Manfaat sebuah jalan'],
      [
        'The same assessment noted poor infrastructure and limited markets in areas hosting refugees. Imagine a shop hiring workers beyond walking distance. Better transport could help both refugees and long-time residents apply. The legal right alone cannot bring that shop closer.',
        'Kajian yang sama mencatat buruknya infrastruktur dan terbatasnya pasar di wilayah penerima pengungsi. Bayangkan sebuah toko membuka lowongan, tetapi terlalu jauh untuk ditempuh dengan berjalan kaki. Transportasi yang lebih baik bisa membantu pengungsi maupun warga lama melamar. Hak bekerja saja tak memperpendek jarak.',
      ],
    ],
    [
      '#read=uganda-asylum',
      [
        'Check whether Uganda is the origin or the host.',
        'Periksa apakah Uganda merupakan negara asal atau penampung.',
      ],
    ],
    [
      [
        'Which change could widen access for both groups in the example?',
        'Perubahan mana yang bisa memperluas akses kedua kelompok tadi?',
      ],
      [
        ['A count of work permits', 'Penghitungan jumlah izin kerja'],
        ['Restating the right to work', 'Menegaskan kembali hak bekerja'],
        ['A bus route to the shops', 'Trayek bus ke pertokoan'],
      ],
      2,
      [
        'The obstacle here is distance from vacancies, which local residents can face too.',
        'Hambatannya adalah jarak ke lokasi lowongan, yang juga bisa dialami warga setempat.',
      ],
    ],
    [
      [
        'What can a right to seek work leave unresolved?',
        'Masalah apa yang bisa tersisa meski ada hak mencari kerja?',
      ],
      [
        'Whether suitable jobs are available and within reach.',
        'Apakah pekerjaan yang cocok tersedia dan terjangkau.',
      ],
    ],
  )

  const grid = lesson(
    'grid',
    3,
    {
      name: 'US EIA · South Africa (2024)',
      url: 'https://www.eia.gov/international/analysis/country/ZAF',
    },
    ['Electricity across southern Africa', 'Listrik lintas batas di Afrika bagian selatan'],
    [
      'How can South Africa export electricity and still need to import it?',
      'Bagaimana Afrika Selatan bisa mengekspor listrik sekaligus perlu mengimpornya?',
    ],
    [
      ['A connected grid', 'Jaringan yang tersambung'],
      [
        'The Southern African Power Pool links national electricity systems and lets members trade power. South Africa has both bought and sold electricity through this network. Its utility Eskom has supplied neighbours including Botswana and Namibia. Trading can help match supply to demand.',
        'Southern African Power Pool menghubungkan sistem kelistrikan nasional agar para anggotanya bisa berdagang listrik. Afrika Selatan pernah membeli dan menjual listrik melalui jaringan ini. Perusahaan listriknya, Eskom, memasok negara tetangga termasuk Botswana dan Namibia. Perdagangan membantu menyesuaikan pasokan dengan kebutuhan.',
      ],
    ],
    [
      ['An evening shortage', 'Kekurangan pada malam hari'],
      [
        'Imagine surplus power at noon but a shortage after sunset. An annual export balance hides those hours. A neighbour might cover the evening gap if its own plants have spare output and the connecting lines can carry the extra electricity.',
        'Bayangkan pasokan berlebih saat siang tetapi kurang selepas matahari terbenam. Neraca ekspor tahunan menyamarkan perbedaan antarjam. Negara tetangga mungkin bisa menutup kekurangan malam hari jika pembangkitnya punya cadangan daya dan jaringan penghubung sanggup menyalurkannya.',
      ],
    ],
    [
      '#lesson=foundations.leverage',
      [
        'Identify a backup supplier and its limits.',
        'Tentukan pemasok cadangan dan batas kemampuannya.',
      ],
    ],
    [
      [
        'Which data best test whether imports can fill an evening gap?',
        'Data mana yang paling berguna untuk menilai apakah impor bisa menutup kekurangan malam hari?',
      ],
      [
        ['Last year’s net exports alone', 'Ekspor bersih tahun lalu saja'],
        [
          'Spare generation and line capacity that evening',
          'Cadangan pembangkitan dan kapasitas jaringan malam itu',
        ],
      ],
      1,
      [
        'Power must be available and deliverable when demand peaks.',
        'Listrik harus tersedia dan bisa disalurkan saat permintaan memuncak.',
      ],
    ],
    [
      [
        'What can an annual electricity balance hide?',
        'Apa yang bisa luput dari neraca listrik tahunan?',
      ],
      [
        'Periods when an exporter needs power from neighbours.',
        'Saat negara pengekspor membutuhkan listrik dari tetangga.',
      ],
    ],
  )

  // Latin America
  const canal = lesson(
    'canal',
    3,
    oilRoutes,
    ['When Panama runs short of water', 'Saat Panama kekurangan air'],
    [
      'How can a drought in Panama raise the cost of shipping fuel between oceans?',
      'Bagaimana kekeringan di Panama bisa menaikkan ongkos pengiriman bahan bakar antarsamudra?',
    ],
    [
      ['Fewer ships through', 'Lebih sedikit kapal melintas'],
      [
        'The Panama Canal connects the Pacific Ocean with the Caribbean and the Atlantic. Its locks need water from Lake Gatún. Drought restricted ship traffic, and oil flows through the canal fell in fiscal year 2024. Vessels carrying liquefied petroleum gas faced delays and higher freight rates as space became scarce.',
        'Terusan Panama menghubungkan Samudra Pasifik dengan Laut Karibia dan Samudra Atlantik. Pintu airnya memerlukan pasokan air dari Danau Gatún. Kekeringan membatasi lalu lintas kapal sehingga arus minyak lewat terusan turun pada tahun fiskal 2024. Kapal pengangkut elpiji mengalami penundaan dan kenaikan ongkos angkut karena kesempatan melintas makin terbatas.',
      ],
    ],
    [
      ['Wait or sail farther?', 'Menunggu atau memutar?'],
      [
        'Some cargoes went through Suez or around southern Africa instead. A carrier paying for extra days at sea might still prefer a detour to an uncertain wait. A drop in canal traffic alone cannot show whether customers bought less fuel.',
        'Sebagian muatan dialihkan lewat Suez atau mengitari selatan Afrika. Meski harus membayar tambahan hari pelayaran, pengangkut mungkin memilih memutar daripada menunggu tanpa kepastian. Turunnya lalu lintas terusan saja tak menunjukkan apakah pembeli mengurangi pembelian bahan bakar.',
      ],
    ],
    [
      '#lesson=foundations.straits',
      [
        'Compare waiting at a bottleneck with taking a detour.',
        'Bandingkan menunggu di titik sempit dengan mengambil jalan memutar.',
      ],
    ],
    [
      [
        'Which observation would distinguish rerouting from a lost sale?',
        'Pengamatan mana yang membedakan perubahan rute dari batalnya penjualan?',
      ],
      [
        ['Fewer tankers seen at Panama', 'Lebih sedikit kapal tanker terlihat di Panama'],
        [
          'The original cargo reaching its buyer via another route',
          'Muatan semula tiba di pembeli lewat jalur lain',
        ],
        ['A longer queue at the canal', 'Antrean yang lebih panjang di terusan'],
      ],
      1,
      [
        'A delivery confirms the sale survived even though the canal lost traffic.',
        'Barang yang sampai ke pembeli membuktikan transaksi tetap berjalan meski lalu lintas terusan turun.',
      ],
    ],
    [
      [
        'What did drought restrict in this case?',
        'Apa yang dibatasi oleh kekeringan dalam kasus ini?',
      ],
      [
        'The movement of ships through the Panama Canal.',
        'Lalu lintas kapal melalui Terusan Panama.',
      ],
    ],
  )

  const mexicoGas = lesson(
    'mexico-gas',
    4,
    {
      name: 'US EIA · Mexico (2023)',
      url: 'https://www.eia.gov/international/analysis/country/MEX',
    },
    ['Gas crossing into Mexico', 'Gas yang mengalir ke Meksiko'],
    [
      'A new pipeline offers Mexico another way to import gas. Is that another supplier?',
      'Pipa baru memberi Meksiko jalur tambahan untuk mengimpor gas. Apakah pemasoknya juga bertambah?',
    ],
    [
      ['A connection across the border', 'Sambungan lintas batas'],
      [
        'In its 2023 review of Mexico, the US energy agency described expanded gas pipeline capacity between the United States and Mexico. One connection joined Valley Crossing to Sur de Texas–Tuxpan. Such links can make more gas available to users across the border.',
        'Dalam tinjauan Meksiko tahun 2023, Badan Informasi Energi AS mencatat peningkatan kapasitas pipa gas antara AS dan Meksiko. Salah satu sambungan menghubungkan Valley Crossing dengan Sur de Texas–Tuxpan. Jalur seperti ini bisa menambah pasokan gas bagi pengguna di seberang perbatasan.',
      ],
    ],
    [
      ['Two kinds of backup', 'Dua jenis cadangan'],
      [
        'Suppose two pipelines draw from the same supply area. If one pipe needs repairs, the other could help. If production in that area stops, both may lose supply. Count independent sources as well as routes before judging how much protection the investment buys.',
        'Misalkan dua pipa mengambil gas dari satu wilayah produksi. Saat salah satu pipa diperbaiki, pipa lain bisa membantu. Jika produksi di wilayah itu terhenti, keduanya bisa kehilangan pasokan. Hitung sumber yang terpisah serta jumlah jalur untuk menilai perlindungan dari investasi tersebut.',
      ],
    ],
    [
      '#lesson=foundations.security',
      [
        'Name a supply shock that two pipes could share.',
        'Sebutkan gangguan pasokan yang bisa menimpa kedua pipa.',
      ],
    ],
    [
      [
        'What does a new cross-border pipe establish by itself?',
        'Apa yang pasti bertambah dengan adanya pipa lintas batas baru?',
      ],
      [
        ['An additional transport link', 'Jalur angkut'],
        ['An independent source of gas', 'Sumber gas yang terpisah'],
      ],
      0,
      [
        'A second pipe may carry gas from the same production area as the first.',
        'Pipa kedua mungkin menyalurkan gas dari daerah produksi yang sama dengan pipa pertama.',
      ],
    ],
    [
      [
        'How do you check whether two routes share a risk?',
        'Bagaimana memeriksa apakah dua jalur menghadapi risiko yang sama?',
      ],
      ['Trace each route back to its source.', 'Telusuri setiap jalur sampai ke sumbernya.'],
    ],
  )

  const forest = lesson(
    'forest',
    3,
    {
      name: 'World Bank · Amazon Sustainable Landscapes',
      url: 'https://www.worldbank.org/en/programs/amazon-sustainable-landscapes-program',
    },
    ['Who works on restoring the Amazon?', 'Siapa yang memulihkan hutan Amazon?'],
    [
      'A crew collects seeds for a forest project. Will a national forest map show their work?',
      'Sebuah tim mengumpulkan benih untuk proyek pemulihan hutan. Apakah pekerjaan mereka terlihat di peta hutan nasional?',
    ],
    [
      ['Looking beyond Brazil', 'Melihat ke luar Brasil'],
      [
        'The Amazon Sustainable Landscapes program examined employment linked to four restoration projects in Brazil, Colombia and Peru. Comparing work across borders helps governments learn from different approaches. A project can create jobs directly and also generate demand for supplies from nearby businesses.',
        'Program Amazon Sustainable Landscapes meneliti pekerjaan terkait empat proyek pemulihan di Brasil, Kolombia, dan Peru. Perbandingan lintas negara membantu pemerintah mempelajari beragam pendekatan. Proyek bisa langsung membuka lapangan kerja sekaligus menambah permintaan barang dari usaha setempat.',
      ],
    ],
    [
      ['Two ways to check progress', 'Dua cara menilai kemajuan'],
      [
        'Payroll records could tell us how many people collected seeds and for how long. To find out whether trees survived, we would need to revisit the planted sites. A growing workforce and a recovering forest are related goals with different tests.',
        'Catatan upah bisa menunjukkan jumlah pengumpul benih dan lama mereka bekerja. Untuk mengetahui apakah pohon bertahan hidup, kita perlu kembali ke lokasi penanaman. Bertambahnya pekerja dan pulihnya hutan adalah tujuan yang berkaitan, tetapi cara mengukurnya berbeda.',
      ],
    ],
    [
      '#read=brazil-forest',
      [
        'Check what Brazil’s forest measure leaves out.',
        'Periksa apa yang luput dari ukuran hutan Brasil.',
      ],
    ],
    [
      [
        'Which evidence best tests whether new trees survived?',
        'Bukti mana yang paling tepat untuk menilai apakah pohon baru bertahan hidup?',
      ],
      [
        ['A later count at the planting sites', 'Penghitungan ulang di lokasi penanaman'],
        ['Seed collectors’ wages', 'Upah pengumpul benih'],
      ],
      0,
      [
        'Wages document paid work. A follow-up survey can identify living trees.',
        'Upah mencatat pekerjaan berbayar. Survei lanjutan bisa mendata pohon yang masih hidup.',
      ],
    ],
    [
      [
        'Why compare projects across the Amazon region?',
        'Mengapa membandingkan proyek di kawasan Amazon?',
      ],
      [
        'Countries can compare ways to restore forests and support local livelihoods.',
        'Negara-negara bisa membandingkan cara memulihkan hutan sekaligus mendukung penghidupan warga.',
      ],
    ],
  )

  return [
    {
      id: 'usa',
      title: ['The United States', 'Amerika Serikat'],
      summary: [
        'Trace US influence through central bank reserves, treaty obligations and emergency loans.',
        'Telusuri pengaruh AS lewat cadangan devisa, kewajiban perjanjian, dan pinjaman darurat.',
      ],
      lessons: [reserves, commitments, swaps],
    },
    {
      id: 'china',
      title: ['China’s trade routes', 'Jalur dagang Tiongkok'],
      summary: [
        'Follow Indonesian coal, a railway through Laos and oil bound for China.',
        'Ikuti perjalanan batu bara Indonesia, jalur kereta melintasi Laos, dan minyak menuju Tiongkok.',
      ],
      lessons: [coal, rail, malacca],
    },
    {
      id: 'russia',
      title: ['Russia, war and trade', 'Rusia, perang, dan perdagangan'],
      summary: [
        'Compare the paths open to oil, gas and grain after Russia’s full-scale invasion of Ukraine in 2022.',
        'Bandingkan jalur minyak, gas, dan gandum setelah invasi skala penuh Rusia ke Ukraina pada 2022.',
      ],
      lessons: [buyers, pipelines, grain],
    },
    {
      id: 'india',
      title: ['India’s international ties', 'Hubungan internasional India'],
      summary: [
        'See how workers, reactor designers and relief teams connect India to different partners.',
        'Lihat bagaimana pekerja, perancang reaktor, dan tim bantuan menghubungkan India dengan beragam mitra.',
      ],
      lessons: [remittances, reactors, relief],
    },
    {
      id: 'eu',
      title: ['European Union', 'Uni Eropa'],
      summary: [
        'Follow a worker, a Council vote and a price tag across Europe.',
        'Ikuti perjalanan pekerja, pemungutan suara di Dewan Uni Eropa, dan harga barang lintas negara.',
      ],
      lessons: [market, votes, prices],
    },
    {
      id: 'middle-east',
      title: ['Middle East', 'Timur Tengah'],
      summary: [
        'Explore Gulf oil routes, Red Sea detours and work permits for Syrian refugees in Jordan.',
        'Telusuri jalur minyak di Teluk, rute memutar di Laut Merah, dan izin kerja pengungsi Suriah di Yordania.',
      ],
      lessons: [bypass, detour, permits],
    },
    {
      id: 'southeast-asia',
      title: ['Southeast Asia', 'Asia Tenggara'],
      summary: [
        'Visit Singapore’s docks, Indonesia’s nickel industry and a river monitoring station in Cambodia.',
        'Kunjungi dermaga Singapura, industri nikel Indonesia, dan pos pemantauan sungai di Kamboja.',
      ],
      lessons: [hub, smelters, river],
    },
    {
      id: 'indo-pacific',
      title: ['Indo-Pacific waters', 'Perairan Indo-Pasifik'],
      summary: [
        'Follow fishing rights, undersea cables and gas shipments across the region.',
        'Telusuri hak penangkapan ikan, kabel bawah laut, dan kiriman gas di kawasan ini.',
      ],
      lessons: [fishing, cables, lng],
    },
    {
      id: 'africa',
      title: ['African cooperation', 'Kerja sama di Afrika'],
      summary: [
        'Test what trade rules, refugee rights and a shared power grid change for people.',
        'Kaji dampak aturan dagang, hak pengungsi, dan jaringan listrik bersama bagi masyarakat.',
      ],
      lessons: [customs, asylum, grid],
    },
    {
      id: 'latin-america',
      title: ['Latin America', 'Amerika Latin'],
      summary: [
        'Explore a drought in Panama, pipelines in Mexico and work restoring the Amazon.',
        'Telusuri dampak kekeringan di Panama, jaringan pipa di Meksiko, dan pekerjaan memulihkan hutan Amazon.',
      ],
      lessons: [canal, mexicoGas, forest],
    },
  ]
}
