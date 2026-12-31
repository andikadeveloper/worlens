import type { Pair } from './geopolitics.ts'
import { say } from './locale.ts'

interface Feature {
  // One question per rank, from locating an observation to testing an inference.
  prompts: readonly [Pair, Pair, Pair, Pair, Pair, Pair]
  headline: Pair
  intro: Pair
  measure: Pair
  heading: Pair
  body: Pair
  context: Pair
  ending: Pair
  payoff: Pair
  source: string
  url: string
  // Label, display text and optional comparable quantity for the closing graphic.
  graphic: 'yanbu' | [Pair, Pair, number?][]
}

// The map, observations and practice question stay with the original catalog ID.
const features: Record<string, Feature> = {
  'hormuz-week': {
    prompts: [
      ['Where is the tanker waiting?', 'Di mana tanker menunggu?'],
      ['Which buyers are waiting on the far side?', 'Pembeli mana yang menanti kiriman?'],
      [
        'How many barrels would need another route or more time?',
        'Berapa barel yang perlu dialihkan atau ditunda?',
      ],
      [
        'When would three days of oil leave the refinery short?',
        'Kapan stok minyak tiga hari tak cukup untuk kilang?',
      ],
      [
        'How much stock would cover a delay beyond reopening day?',
        'Berapa stok yang diperlukan jika antrean berlanjut setelah selat dibuka?',
      ],
      [
        'Whose sales would stall if an exporter blocked its own route?',
        'Penjualan siapa yang ikut macet jika eksportir menutup jalurnya sendiri?',
      ],
    ],
    headline: ['What if the Strait of Hormuz closed?', 'Bagaimana jika Selat Hormuz ditutup?'],
    measure: ['Oil to delay or divert', 'Minyak yang tertunda atau dialihkan'],
    intro: [
      'A tanker waits off Oman. Will the refinery in Japan run dry before it arrives?',
      'Tanker tertahan di lepas pantai Oman. Cukupkah stok kilang di Jepang sampai kapal tiba?',
    ],
    heading: ['Oil waiting for a way through', 'Minyak yang menunggu jalan keluar'],
    body: [
      'The tanker queue grows each day. When the strait reopens, the last ship still has to wait its turn.',
      'Antrean tanker makin panjang setiap hari. Saat selat dibuka kembali, kapal paling belakang masih harus menunggu giliran.',
    ],
    context: [
      'Crude oil and condensate · Jan–Jun 2025',
      'Minyak mentah dan kondensat · Jan–Jun 2025',
    ],
    ending: ['The other end of the queue', 'Ujung antrean di Asia'],
    payoff: [
      'Asian buyers took 89% of this crude and condensate. A closure could delay the exporter’s sales too.',
      'Sebanyak 89% minyak mentah dan kondensat ini menuju Asia. Penutupan selat juga bisa menunda penjualan eksportir.',
    ],
    graphic: [
      [['Share of Hormuz flows to Asia', 'Porsi arus Hormuz menuju Asia'], ['89%', '89%'], 89],
      [
        [
          'China, India, Japan and South Korea alone',
          'Tiongkok, India, Jepang, dan Korea Selatan saja',
        ],
        ['74%', '74%'],
        74,
      ],
    ],
    source: 'EIA · Hormuz',
    url: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
  },
  'us-saudi-oil': {
    prompts: [
      ['Which sea is Yanbu on?', 'Di laut mana letak Yanbu?'],
      [
        'Where does the pipeline take oil before it boards a ship?',
        'Ke mana pipa membawa minyak sebelum dimuat ke kapal?',
      ],
      [
        'Which crossing can a tanker from Yanbu avoid?',
        'Selat mana yang bisa dihindari tanker dari Yanbu?',
      ],
      [
        'Why would a buyer near Suez prefer this port?',
        'Mengapa pembeli dekat Suez memilih pelabuhan ini?',
      ],
      [
        'Could Yanbu gain share while shipping fewer barrels?',
        'Bisakah pangsa Yanbu naik saat jumlah barelnya turun?',
      ],
      [
        'What would you need to measure spare pipeline capacity?',
        'Data apa yang diperlukan untuk mengukur sisa kapasitas pipa?',
      ],
    ],
    headline: [
      'Why did a Red Sea port gain a bigger share of Saudi oil exports?',
      'Mengapa porsi ekspor minyak Saudi lewat pelabuhan di Laut Merah naik?',
    ],
    measure: ['Crude production including condensate', 'Produksi minyak mentah termasuk kondensat'],
    intro: [
      'In 2024, attacks on ships drove many tankers away from the Red Sea. Yet on its eastern shore, the port of Yanbu loaded a record share of Saudi Arabia’s seaborne crude exports.',
      'Pada 2024, banyak tanker menghindari Laut Merah akibat serangan terhadap kapal. Namun, porsi ekspor minyak mentah Saudi lewat laut yang berangkat dari pelabuhan Yanbu justru mencetak rekor.',
    ],
    heading: ['One oil field, two coasts', 'Satu ladang, dua pesisir'],
    body: [
      'The chart counts barrels at the well. A pipeline can change their destination without changing that count. In early 2024 Aramco began loading some Arab Heavy at Yanbu instead of its usual Gulf coast ports.',
      'Grafik ini menghitung minyak di sumur. Jalur pipa bisa mengubah tujuan minyak tanpa mengubah angka produksi. Pada awal 2024, Aramco mulai memuat sebagian minyak Arab Heavy di Yanbu, meski biasanya lewat pesisir Teluk.',
    ],
    context: ['Red Sea · April–June 2024', 'Laut Merah · April–Juni 2024'],
    ending: ['Look where the tanker starts', 'Letak pelabuhan menentukan rute'],
    payoff: [
      'Yanbu handled 18% of Saudi seaborne crude exports that quarter. A tanker loading there could sail north toward Suez without ever crossing Bab el-Mandeb, the dangerous southern entrance to the Red Sea.',
      'Pada triwulan itu, 18% ekspor minyak mentah Saudi lewat laut berangkat dari Yanbu. Tanker bisa langsung berlayar ke utara menuju Suez tanpa melewati Bab el-Mandeb, pintu selatan Laut Merah yang rawan serangan.',
    ],
    graphic: 'yanbu',
    source: 'EIA · Saudi Arabia',
    url: 'https://www.eia.gov/international/analysis/country/SAU',
  },
  'indonesia-nickel': {
    prompts: [
      [
        'What share of world nickel comes from Indonesia?',
        'Berapa bagian nikel dunia yang berasal dari Indonesia?',
      ],
      [
        'Which step must happen before the nickel can leave?',
        'Tahap apa yang harus dilalui sebelum nikel boleh diekspor?',
      ],
      [
        'What happens to global output if other mines hold steady?',
        'Bagaimana produksi dunia jika tambang lain tetap berproduksi seperti biasa?',
      ],
      [
        'Would building a local smelter shield a buyer from a mine cut?',
        'Apakah pabrik peleburan lokal melindungi pembeli dari penurunan produksi tambang?',
      ],
      [
        'How much extra nickel would other mines need to supply?',
        'Berapa tambahan nikel yang harus dipasok tambang lain?',
      ],
      [
        'Which stock figures could rule out an immediate shortage?',
        'Data stok apa yang bisa membantah dugaan kelangkaan dalam waktu dekat?',
      ],
    ],
    headline: [
      'What if Indonesia mined less nickel?',
      'Bagaimana jika produksi nikel Indonesia turun?',
    ],
    measure: ['Estimated nickel content', 'Estimasi kandungan nikel'],
    intro: [
      'A buyer abroad depends on a smelter in Indonesia. What happens to that order if the mines feeding the smelter slow down?',
      'Seorang pembeli di luar negeri mengandalkan pabrik peleburan di Indonesia. Bagaimana nasib pesanannya jika tambang pemasok mengurangi produksi?',
    ],
    heading: ['A cut at the mine', 'Produksi tambang turun'],
    body: [
      'Indonesia mined about two thirds of the world’s nickel in 2025.',
      'Pada 2025, Indonesia menghasilkan sekitar dua pertiga nikel dunia.',
    ],
    context: ['Indonesia · 2020', 'Indonesia · 2020'],
    ending: ['Can the buyer go straight to the mine?', 'Bisakah pembeli langsung ke tambang?'],
    payoff: [
      'In 2020 Indonesia ended the last export exception for low-grade ore. A buyer can buy processed nickel or invest in a local smelter. Both depend on ore. Stocks could protect the next order even if mining slows.',
      'Pada 2020 Indonesia mengakhiri pengecualian ekspor bijih kadar rendah. Pembeli bisa memesan nikel olahan atau berinvestasi di pabrik peleburan setempat. Keduanya butuh bijih. Stok bisa menjaga pengiriman berikutnya saat produksi tambang turun.',
    ],
    graphic: [
      [
        ['At the port', 'Di pelabuhan'],
        ['Raw ore stays', 'Bijih mentah tertahan'],
      ],
      [
        ['After processing', 'Setelah diolah'],
        ['Nickel can leave', 'Nikel bisa diekspor'],
      ],
    ],
    source: 'IEA · Indonesia',
    url: 'https://www.iea.org/policies/16084prohibition-of-the-export-of-nickel-ore',
  },
  'congo-peru-copper': {
    prompts: [
      ['Which ocean does the train reach?', 'Kereta itu menuju samudra mana?'],
      [
        'In which country did the first train reach port?',
        'Di negara mana kereta pertama itu tiba di pelabuhan?',
      ],
      [
        'How could a rail quote change a trucking negotiation?',
        'Bagaimana tarif kereta memengaruhi negosiasi ongkos truk?',
      ],
      [
        'Who gains bargaining power when a mine can use a second port?',
        'Siapa yang makin kuat dalam tawar-menawar saat tambang punya dua pilihan pelabuhan?',
      ],
      [
        'Could an eight-day journey still miss a monthly shipment?',
        'Bisakah perjalanan delapan hari tetap membuat pengiriman bulanan terlambat?',
      ],
      [
        'What would prove the trial can handle regular exports?',
        'Apa yang membuktikan jalur uji coba mampu melayani ekspor rutin?',
      ],
    ],
    headline: ['A copper train heads for a different ocean', 'Kereta tembaga berbelok ke Atlantik'],
    measure: ['Estimated copper mined', 'Estimasi produksi tambang tembaga'],
    intro: [
      'From the Kamoa-Kakula mine in DR Congo, trucks can head south to Durban on the Indian Ocean. For one shipment of copper concentrate, the mine tried going west.',
      'Dari tambang Kamoa-Kakula di RD Kongo, truk bisa menuju Durban di tepi Samudra Hindia. Untuk satu pengiriman konsentrat tembaga, pengelola tambang mencoba jalur ke barat.',
    ],
    heading: ['The bargaining starts at the mine', 'Daya tawar di mulut tambang'],
    body: [
      'DR Congo mined more copper than Peru in 2025, according to US estimates. Now imagine negotiating the cost of hauling that copper when every truck you can hire heads to the same port.',
      'Menurut estimasi AS, produksi tambang tembaga RD Kongo pada 2025 melampaui Peru. Bayangkan menawar ongkos angkut kalau semua truk yang bisa disewa menuju pelabuhan yang sama.',
    ],
    context: ['Kamoa-Kakula · January 2024 report', 'Kamoa-Kakula · Laporan Januari 2024'],
    ending: ['Eight days to the Atlantic', 'Delapan hari ke Atlantik'],
    payoff: [
      'Ivanhoe Mines clocked eight days by rail to Lobito in Angola. That first run gave the mine another route to price against the road to Durban. The next question for a buyer is how often a train can leave.',
      'Menurut Ivanhoe Mines, kereta pertama tiba di Lobito, Angola, dalam delapan hari. Kini tambang punya pembanding saat menawar tarif truk ke Durban. Bagi pembeli, jadwal kereta berikutnya juga penting.',
    ],
    graphic: [
      [['Lobito · first train', 'Lobito · kereta pertama'], ['8 days', '8 hari'], 8],
      [
        ['Durban · road estimate', 'Durban · perkiraan lewat darat'],
        ['About 25 days', 'Sekitar 25 hari'],
        25,
      ],
    ],
    source: 'Ivanhoe Mines · Lobito',
    url: 'https://www.ivanhoemines.com/wp-content/uploads/20240102-shipments-commence-along-Lobito-Corridor-VF-1.pdf#page=1',
  },
  'singapore-exports': {
    prompts: [
      [
        'What crosses the border inside the finished device?',
        'Apa yang ikut melintasi perbatasan di dalam perangkat jadi?',
      ],
      ['Where did the factory get its chip?', 'Dari mana pabrik memperoleh cipnya?'],
      [
        'How much of the export price was added in Singapore?',
        'Berapa bagian harga ekspor yang tercipta di Singapura?',
      ],
      [
        'Which missing part could stop the whole order?',
        'Komponen apa yang bisa menghentikan seluruh pesanan?',
      ],
      [
        'How would a more expensive imported chip change local value added at a fixed sale price?',
        'Jika harga jual tetap, apa dampak kenaikan harga cip impor pada nilai tambah lokal?',
      ],
      [
        'Could exports grow while the factory adds less value per device?',
        'Bisakah ekspor tumbuh saat nilai tambah per perangkat turun?',
      ],
    ],
    headline: [
      'How can Singapore export more than it makes?',
      'Kok bisa ekspor Singapura melebihi PDB?',
    ],
    measure: ['Exports as a share of GDP', 'Ekspor terhadap PDB'],
    intro: [
      'Imagine a chip arrives in Singapore with an $80 invoice. A factory fits it into a device, tests it and ships the device overseas for $100. How much of that sale belongs to Singapore?',
      'Bayangkan sebuah cip seharga 80 dolar tiba di Singapura. Pabrik memasangnya pada sebuah alat, mengujinya, lalu menjual alat itu ke luar negeri seharga 100 dolar. Berapa nilai yang tercipta di Singapura?',
    ],
    heading: ['One sale enters two sets of books', 'Satu penjualan, dua cara menghitung'],
    body: [
      'In 2025 Singapore’s exports of goods and services were worth nearly 1.8 times its GDP. The export ledger records the whole price of the device. The cost of the imported chip goes into that figure too.',
      'Pada 2025, nilai ekspor barang dan jasa Singapura hampir 1,8 kali PDB negara itu. Dalam catatan ekspor, seluruh harga jual alat tadi ikut dihitung, termasuk harga cip impor.',
    ],
    context: ['Illustration · US dollars', 'Ilustrasi · Dolar AS'],
    ending: ['Where the other $80 went', 'Ke mana 80 dolar sisanya?'],
    payoff: [
      'If the chip was the only input bought from elsewhere, the factory added $20 to Singapore’s GDP. A border closure could put the whole $100 order on hold over a single missing part.',
      'Jika cip itu satu-satunya bahan yang dibeli pabrik, nilai tambah bagi PDB Singapura sebesar 20 dolar. Saat perbatasan ditutup, pesanan senilai 100 dolar bisa tertunda hanya karena satu komponen belum tiba.',
    ],
    graphic: [
      [['Export invoice', 'Nilai ekspor'], ['$100', '100 dolar'], 100],
      [['Local value added', 'Nilai tambah lokal'], ['$20', '20 dolar'], 20],
    ],
    source: 'World Bank · WDI',
    url: 'https://api.worldbank.org/v2/sources/2/series/NE.EXP.GNFS.ZS/metadata?format=json',
  },
  'guyana-crude': {
    prompts: [
      ['Where does Guyana store oil at sea?', 'Di mana Guyana menyimpan minyak di laut?'],
      [
        'Which ship takes the oil away from the field?',
        'Kapal mana yang membawa minyak keluar dari ladang?',
      ],
      [
        'Why does a late tanker matter to a working well?',
        'Mengapa keterlambatan tanker memengaruhi sumur yang masih berproduksi?',
      ],
      [
        'Who needs warning before the storage tanks fill?',
        'Siapa yang perlu diberi tahu sebelum tangki penuh?',
      ],
      [
        'How would half-full tanks change the time available to wait?',
        'Bagaimana tangki yang sudah terisi separuh mengubah waktu tunggu?',
      ],
      [
        'Why would national output give a misleading estimate of this vessel’s filling time?',
        'Mengapa produksi nasional bisa menyesatkan saat menghitung waktu pengisian kapal ini?',
      ],
    ],
    headline: ['Guyana’s first oil factory floats', 'Pabrik minyak terapung Guyana'],
    measure: ['Crude production including condensate', 'Produksi minyak mentah termasuk kondensat'],
    intro: [
      'When Guyana started pumping oil in December 2019, the first barrels surfaced on a vessel called Liza Destiny. It could stay at sea while other ships carried its oil away.',
      'Saat Guyana mulai memproduksi minyak pada Desember 2019, minyak pertama naik ke kapal Liza Destiny. Kapal ini bisa tetap di lepas pantai sementara tanker lain mengangkut minyaknya.',
    ],
    heading: ['Ten times the oil in five years', 'Produksi melonjak dalam lima tahun'],
    body: [
      'By 2025 Guyana was pumping roughly ten times as much crude per day as in 2020, including condensate. A new offshore field needs somewhere to separate and store oil before the next tanker arrives.',
      'Pada 2025, rata-rata produksi harian minyak mentah Guyana termasuk kondensat naik sekitar sepuluh kali lipat dari 2020. Setiap ladang baru di laut perlu tempat untuk memisahkan dan menampung minyak sambil menunggu tanker.',
    ],
    context: ['Liza 1 · Offshore Guyana', 'Liza 1 · Lepas pantai Guyana'],
    ending: ['The storage tank is the ship', 'Kapal merangkap tangki'],
    payoff: [
      'Liza Destiny can store 1.6 million barrels. That buys time if a tanker runs late. Once the tanks fill up, even a well that could keep pumping may have to slow down.',
      'Liza Destiny bisa menampung 1,6 juta barel. Kalau tanker terlambat, produksi masih bisa berjalan. Begitu tangki penuh, aliran dari sumur mungkin perlu dikurangi meski minyak masih melimpah.',
    ],
    graphic: [
      [
        ['Liza Destiny · storage', 'Liza Destiny · daya tampung'],
        ['1.6 million barrels', '1,6 juta barel'],
      ],
      [
        ['Oil leaves on', 'Minyak diangkut oleh'],
        ['A second vessel', 'Kapal lain'],
      ],
    ],
    source: 'EIA · Guyana',
    url: 'https://www.eia.gov/international/analysis/country/GUY',
  },
  'vietnam-solar': {
    prompts: [
      [
        'What carries solar power away from the farm?',
        'Apa yang menyalurkan listrik dari pembangkit surya?',
      ],
      [
        'Where can electricity get stuck on a sunny day?',
        'Di mana aliran listrik bisa tersendat saat cuaca cerah?',
      ],
      [
        'How could the less sunny site deliver more power?',
        'Bagaimana lokasi yang kurang cerah bisa menyalurkan lebih banyak listrik?',
      ],
      [
        'Why might a government invite bids near a substation?',
        'Mengapa pemerintah mengundang penawaran di dekat gardu?',
      ],
      [
        'Which site would gain most from a new transmission line?',
        'Lokasi mana yang paling diuntungkan oleh saluran transmisi baru?',
      ],
      [
        'What hourly data would separate weak sunlight from a congested line?',
        'Data per jam apa yang membedakan kurangnya sinar matahari dari jaringan yang penuh?',
      ],
    ],
    headline: [
      'Too sunny for Vietnam’s power lines',
      'Saat listrik surya tak muat di jaringan Vietnam',
    ],
    measure: ['Solar electricity generated', 'Produksi listrik tenaga surya'],
    intro: [
      'On a clear afternoon a solar farm can get an order to turn down its output. In Vietnam, panels went up so quickly that the wires carrying their electricity fell behind.',
      'Saat matahari bersinar terik, pengelola pembangkit surya bisa diminta mengurangi produksi. Di Vietnam, pemasangan panel melaju lebih cepat daripada pembangunan jaringan listrik.',
    ],
    heading: ['The electricity that made it through', 'Listrik yang berhasil diproduksi'],
    body: [
      'Vietnam roughly tripled its solar generation in five years, according to Ember’s figures, which include estimates. An extra panel could still be worth very little at noon if the local line was already full.',
      'Dalam lima tahun, produksi listrik surya Vietnam menjadi sekitar tiga kali lipat menurut data Ember yang mencakup estimasi. Namun, tambahan satu panel nyaris tak berguna pada tengah hari jika jaringan setempat sudah penuh.',
    ],
    context: ['Vietnam · World Bank study, 2020', 'Vietnam · Kajian Bank Dunia, 2020'],
    ending: [
      'Where would you build the next farm?',
      'Di mana sebaiknya membangun pembangkit berikutnya?',
    ],
    payoff: [
      'The World Bank proposed inviting bids near substations with spare capacity. A less sunny site that can deliver its entire output might supply more electricity than a sunnier site stuck behind a crowded line.',
      'Bank Dunia mengusulkan lelang proyek di dekat gardu yang masih punya kapasitas. Lokasi yang lebih mendung bisa memasok lebih banyak listrik jika seluruh produksinya bisa disalurkan.',
    ],
    graphic: [
      [
        ['Site A · illustration', 'Lokasi A · ilustrasi'],
        ['More sun, full line', 'Terik, jaringan penuh'],
      ],
      [
        ['Site B · illustration', 'Lokasi B · ilustrasi'],
        ['Less sun, room on the grid', 'Lebih teduh, jaringan masih longgar'],
      ],
    ],
    source: 'World Bank · Vietnam',
    url: 'https://documents.worldbank.org/curated/en/949491579274083006/pdf/Vietnam-Solar-Competitive-Bidding-Strategy-and-Framework.pdf#page=11',
  },
  'kenya-power': {
    prompts: [
      ['What is the starting point for the 600 metres?', 'Dari mana jarak 600 meter diukur?'],
      ['Which house needs less cable?', 'Rumah mana yang butuh kabel lebih pendek?'],
      [
        'How can neighbours fall on opposite sides of an eligibility rule?',
        'Mengapa dua rumah bertetangga bisa berbeda status kelayakan?',
      ],
      [
        'Who is left out when connections start near existing equipment?',
        'Siapa yang tertinggal jika pemasangan dimulai dekat peralatan yang sudah ada?',
      ],
      [
        'What would moving the distance limit cost a rural utility?',
        'Apa dampak perubahan batas jarak pada biaya penyedia listrik desa?',
      ],
      [
        'What evidence would show whether eligible homes actually received power?',
        'Bukti apa yang menunjukkan rumah yang memenuhi syarat benar-benar mendapat listrik?',
      ],
    ],
    headline: ['The 600 metres that mattered in Kenya', 'Batas 600 meter di Kenya'],
    measure: ['People with access to electricity', 'Penduduk dengan akses listrik'],
    intro: [
      'Two neighbours can see the same transformer from their kitchens. One qualifies for a new electricity connection. For the other, the cable would have to go around a bend.',
      'Dua tetangga bisa melihat trafo yang sama dari dapur masing-masing. Yang satu memenuhi syarat untuk sambungan listrik baru. Ke rumah sebelah, kabel harus memutar.',
    ],
    heading: ['How far did the grid reach?', 'Seberapa jauh jangkauan listrik?'],
    body: [
      'In 2016 barely half of Kenya’s population had access to electricity. By 2024 more than three in four did. One way to reach more homes was to start with a transformer already in place.',
      'Pada 2016, baru sekitar separuh penduduk Kenya punya akses listrik. Pada 2024, angkanya melampaui tiga perempat. Salah satu cara menjangkau lebih banyak rumah adalah memanfaatkan trafo yang sudah terpasang.',
    ],
    context: ['Last Mile · Phase I · Example', 'Last Mile · Tahap I · Contoh'],
    ending: ['Follow the cable', 'Ikuti jalur kabelnya'],
    payoff: [
      'Kenya’s Last Mile project set a limit of 600 metres of cable from a transformer. A 20-metre detour could put one neighbour outside the rule. In practice, some homes beyond the limit still got connected.',
      'Proyek Last Mile di Kenya menetapkan batas panjang kabel 600 meter dari trafo. Tambahan 20 meter saja bisa membuat satu rumah melewati batas. Dalam praktiknya, sebagian rumah yang lebih jauh tetap mendapat sambungan.',
    ],
    graphic: [
      [
        ['First home · within limit', 'Rumah pertama · memenuhi syarat jarak'],
        ['590 m', '590 m'],
        590,
      ],
      [['Neighbour · over limit', 'Rumah sebelah · melewati batas'], ['610 m', '610 m'], 610],
    ],
    source: 'AfDB · Last Mile',
    url: 'https://idev.afdb.org/sites/default/files/documents/files/IE%20of%20the%20AfDB-supported%20Kenya%20Last%20Mile%20Connectivity%20Project%20Phase%20I%20-%20Report.pdf#page=28',
  },
  'japan-nigeria-growth': {
    prompts: [
      ['Which country’s population shrank?', 'Negara mana yang penduduknya berkurang?'],
      [
        'Which children will need a classroom next year?',
        'Anak mana yang perlu ruang kelas tahun depan?',
      ],
      [
        'How could a school empty in a growing country?',
        'Bagaimana sekolah bisa kosong saat penduduk negara bertambah?',
      ],
      [
        'Why list a village school in a national directory?',
        'Mengapa sekolah desa masuk daftar nasional?',
      ],
      [
        'When might a town keep an empty gym rather than rent it out?',
        'Kapan kota sebaiknya mempertahankan gedung olahraga kosong tanpa menyewakannya?',
      ],
      [
        'Which local records would test a forecast of falling enrolment?',
        'Catatan setempat apa yang bisa menguji ramalan penurunan murid?',
      ],
    ],
    headline: [
      'Japan has a directory of empty schools',
      'Jepang punya daftar sekolah yang sudah tutup',
    ],
    measure: ['Annual population growth', 'Pertumbuhan penduduk tahunan'],
    intro: [
      'Imagine you are a mayor with a school, a gym and a playground. The last class just graduated. Heating the building costs money, and the town still owns it.',
      'Bayangkan kamu memimpin kota yang punya gedung sekolah lengkap dengan aula olahraga dan lapangan. Angkatan terakhir baru saja lulus. Pemerintah kota masih harus merawat gedung itu.',
    ],
    heading: ['When does a town need another classroom?', 'Kapan sebuah kota butuh kelas baru?'],
    body: [
      'Japan’s population shrank in 2025 and Nigeria’s grew. Could a town in either country have an empty school? Families can move away even as a country grows. A mayor needs next year’s local enrolment figures.',
      'Penduduk Jepang berkurang pada 2025, sedangkan penduduk Nigeria bertambah. Bisakah sekolah di kedua negara sama-sama kosong? Keluarga bisa pindah meski penduduk negara bertambah. Wali kota perlu tahu berapa anak setempat yang akan masuk sekolah tahun depan.',
    ],
    context: ['Japan · Ministry of Education', 'Jepang · Kementerian Pendidikan'],
    ending: ['A second tenant for the school', 'Mencari penghuni baru untuk sekolah'],
    payoff: [
      'Japan’s education ministry lists closed schools so towns can find new tenants. Imagine a sports club looking for a gym. A national directory could put a village it has never heard of on its shortlist.',
      'Kementerian pendidikan Jepang mendata sekolah yang tutup agar pemerintah daerah bisa mencari pengguna baru. Bayangkan klub olahraga yang butuh gedung latihan. Lewat daftar nasional itu, klub bisa menemukan desa yang sebelumnya tak pernah mereka dengar.',
    ],
    graphic: [
      [
        ['Schools closed each year', 'Sekolah yang ditutup tiap tahun'],
        ['About 450', 'Sekitar 450'],
      ],
      [
        ['Reuse project launched', 'Program pemanfaatan kembali dimulai'],
        ['September 2010', 'September 2010'],
      ],
    ],
    source: 'MEXT · Japan',
    url: 'https://www.mext.go.jp/a_menu/shotou/zyosei/1296809.htm',
  },
  'chad-ethiopia-asylum': {
    prompts: [
      [
        'Where do families go after crossing into Chad?',
        'Ke mana keluarga pergi setelah masuk Chad?',
      ],
      [
        'Which well can families reach before the convoy leaves?',
        'Sumur mana yang bisa dijangkau sebelum konvoi berangkat?',
      ],
      [
        'Why can’t a national total tell you where to drill?',
        'Mengapa jumlah nasional tak cukup untuk menentukan lokasi sumur?',
      ],
      [
        'Who loses access to water if every crew goes to the camp?',
        'Siapa yang kesulitan mendapat air bila semua tim dikirim ke kamp?',
      ],
      [
        'How would a slower convoy change the need for water at the border?',
        'Apa dampak konvoi yang lebih lambat pada kebutuhan air di perbatasan?',
      ],
      [
        'Which daily counts could justify moving a drilling crew?',
        'Catatan harian apa yang bisa menjadi alasan memindahkan tim pengeboran?',
      ],
    ],
    headline: [
      'Where do you drill a well when families flee Sudan?',
      'Di mana harus mengebor sumur saat warga Sudan mengungsi?',
    ],
    measure: ['People under UNHCR’s refugee mandate', 'Orang di bawah mandat pengungsi UNHCR'],
    intro: [
      'When fighting broke out in Sudan in 2023, families crossed into eastern Chad. Aid teams had to find drinking water close to where people arrived, long before the year’s refugee figures were in.',
      'Ketika perang pecah di Sudan pada 2023, banyak keluarga menyeberang ke Chad timur. Tim bantuan harus segera mencari air minum di dekat tempat mereka tiba, jauh sebelum angka pengungsi tahunan tersedia.',
    ],
    heading: ['The count in Chad nearly doubled', 'Jumlah pengungsi di Chad hampir berlipat dua'],
    body: [
      'Chad hosted about 593,000 people under UNHCR’s refugee mandate in 2022. A year later it hosted more than Ethiopia. The figures include people in refugee-like situations and count everyone present, including earlier arrivals.',
      'Pada 2022, Chad menampung sekitar 593 ribu orang di bawah mandat pengungsi UNHCR. Setahun kemudian jumlahnya melampaui Etiopia. Hitungan ini mencakup orang dalam situasi serupa pengungsi dan mereka yang tiba pada tahun-tahun sebelumnya.',
    ],
    context: ['Eastern Chad · 2023', 'Chad timur · 2023'],
    ending: ['A well stays where you dig it', 'Sumur tak bisa ikut pindah'],
    payoff: [
      'UNHCR reported drilling wells and arranging convoys to move families to camps. A well at the border helps people today. One at the camp has to serve them after the convoy leaves. A national total can’t tell a team how to split the crews.',
      'UNHCR melaporkan pengeboran sumur dan pengangkutan keluarga ke kamp. Air dibutuhkan di perbatasan saat warga tiba dan di kamp setelah mereka pindah. Untuk membagi tim pengebor, petugas perlu tahu jadwal perpindahan itu.',
    ],
    graphic: [
      [
        ['Border crossing', 'Perbatasan'],
        ['Arrivals each day', 'Orang yang tiba per hari'],
      ],
      [
        ['Camp', 'Kamp'],
        ['People staying overnight', 'Orang yang menginap'],
      ],
    ],
    source: 'UNHCR · Chad',
    url: 'https://www.unhcr.org/africa/news/press-releases/unhcr-urges-urgent-support-chad-refugee-arrivals-exceed-100-000',
  },
  'egypt-ukraine-grain': {
    prompts: [
      [
        'Which country harvests more cereal per hectare?',
        'Negara mana yang memanen lebih banyak serealia per hektare?',
      ],
      [
        'What else grows in the fields counted here besides wheat?',
        'Selain gandum, apa lagi yang terhitung dalam hasil panen ini?',
      ],
      [
        'Why could a lower-yield country still sell wheat to Egypt?',
        'Mengapa negara dengan hasil per hektare lebih rendah bisa menjual gandum ke Mesir?',
      ],
      [
        'Why might a mill buy from several countries at once?',
        'Mengapa penggilingan membeli dari beberapa negara sekaligus?',
      ],
      [
        'How would a large domestic order affect wheat available for export?',
        'Bagaimana pesanan besar dalam negeri memengaruhi gandum yang bisa diekspor?',
      ],
      [
        'What evidence would tell you Ukraine’s share of the purchase?',
        'Bukti apa yang menunjukkan porsi Ukraina dalam pembelian itu?',
      ],
    ],
    headline: [
      'Why buy Ukrainian wheat when Egypt gets more grain per hectare?',
      'Hasil per hektare lebih tinggi, mengapa Mesir membeli gandum Ukraina?',
    ],
    measure: ['Cereal yield', 'Hasil panen serealia'],
    intro: [
      'On 4 November 2024, Egypt’s state buyer ordered 290,000 tonnes of milling wheat from three countries. One was Ukraine. Compare a hectare of farmland in the two countries and the order looks odd.',
      'Pada 4 November 2024, lembaga pangan Mesir membeli 290.000 ton gandum untuk digiling dari tiga negara, termasuk Ukraina. Jika hanya membandingkan hasil panen per hektare, pilihan itu terasa janggal.',
    ],
    heading: ['One hectare leaves out a lot', 'Satu hektare baru sebagian cerita'],
    body: [
      'Egypt harvested more grain per hectare in 2024. That average covers all dry cereals, including crops other than wheat. Even for the same crop, a smaller yield can add up to a bigger harvest across more fields.',
      'Hasil panen per hektare Mesir lebih tinggi pada 2024. Angka itu mencakup semua serealia kering, termasuk tanaman selain gandum. Untuk tanaman yang sama pun, lahan lebih luas bisa menghasilkan panen total lebih besar.',
    ],
    context: ['Egypt · Wheat purchase · November 2024', 'Mesir · Pembelian gandum · November 2024'],
    ending: ['What’s left for the ship?', 'Berapa yang bisa dikapalkan?'],
    payoff: [
      'A mill needs a seller with wheat to spare after local buyers have taken their share. Egypt spread this order across Ukraine, Romania and Bulgaria. The 290,000 tonnes were the combined purchase from all three.',
      'Pabrik tepung mencari pemasok yang masih punya gandum setelah memenuhi kebutuhan setempat. Mesir membagi pesanan antara Ukraina, Rumania, dan Bulgaria. Angka 290.000 ton adalah total pembelian dari ketiganya.',
    ],
    graphic: [
      [
        ['Buyer', 'Pembeli'],
        ['Egypt · GASC', 'Mesir · GASC'],
      ],
      [
        ['Suppliers', 'Pemasok'],
        ['Ukraine, Romania, Bulgaria', 'Ukraina, Rumania, Bulgaria'],
      ],
    ],
    source: 'USDA · Cairo',
    url: 'https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Cairo_Egypt_EG2025-0009.pdf#page=8',
  },
  'venezuela-liquids': {
    prompts: [
      ['Which liquid arrives from Iran?', 'Cairan apa yang datang dari Iran?'],
      [
        'Why mix another liquid into crude oil?',
        'Mengapa minyak mentah perlu dicampur cairan lain?',
      ],
      [
        'Where could a shipment stall if the thinner runs out?',
        'Di mana pengiriman bisa tersendat jika pengencer habis?',
      ],
      [
        'What leverage does a supplier of diluent have?',
        'Apa sumber daya tawar pemasok pengencer?',
      ],
      [
        'Would drilling another well help if the pipe cannot carry more crude?',
        'Apakah sumur baru membantu jika pipa tak sanggup mengalirkan lebih banyak minyak?',
      ],
      [
        'What would distinguish a shortage of diluent from a decline in well output?',
        'Apa yang membedakan kekurangan pengencer dari turunnya produksi sumur?',
      ],
    ],
    headline: [
      'Why did an oil exporter need deliveries from Iran?',
      'Mengapa negara pengekspor minyak perlu kiriman dari Iran?',
    ],
    measure: [
      'Estimated oil and other liquids output',
      'Estimasi produksi minyak bumi dan cairan lain',
    ],
    intro: [
      'Some Venezuelan crude is so thick that getting it out of the ground solves only half the problem. The next job is getting it to flow down a pipe.',
      'Sebagian minyak mentah Venezuela begitu kental sehingga pekerjaan baru separuh selesai saat minyak keluar dari sumur. Selanjutnya, bagaimana mengalirkannya lewat pipa?',
    ],
    heading: ['The slow climb back', 'Produksi berangsur pulih'],
    body: [
      'By 2025 Venezuela had nearly doubled its 2020 output, yet it still produced less than half as much as in 2016. These annual estimates include oil and other liquids. Part of the recovery depended on a much lighter liquid.',
      'Pada 2025, produksi Venezuela hampir dua kali lipat dari 2020, tetapi masih di bawah separuh angka 2016. Estimasi tahunan ini mencakup minyak bumi dan cairan lain. Salah satu kunci pemulihannya adalah cairan yang lebih encer.',
    ],
    context: ['Venezuela · Extra-heavy crude', 'Venezuela · Minyak mentah ekstra berat'],
    ending: [
      'The cargo that helps another cargo leave',
      'Satu kiriman membuka jalan bagi kiriman lain',
    ],
    payoff: [
      'Iran sent diluents that made Venezuela’s extra-heavy crude easier to transport and process. If a delivery runs late, the immediate constraint can be the stock of thinner at the terminal, even with plenty of crude in the ground.',
      'Iran memasok pengencer agar minyak mentah ekstra berat Venezuela lebih mudah diangkut dan diolah. Jika kiriman terlambat, stok pengencer bisa membatasi pengiriman meski cadangan minyak masih melimpah.',
    ],
    graphic: [
      [
        ['In from Iran', 'Kiriman dari Iran'],
        ['Diluent', 'Pengencer'],
      ],
      [
        ['After blending', 'Setelah dicampur'],
        ['Crude that flows more easily', 'Minyak lebih mudah dialirkan'],
      ],
    ],
    source: 'EIA · Venezuela',
    url: 'https://www.eia.gov/international/analysis/country/VEN',
  },
  'singapore-norway-crude': {
    prompts: [
      [
        'What arrives at the refinery and what leaves?',
        'Apa yang masuk ke kilang dan apa yang keluar?',
      ],
      [
        'Which country gets credit for the barrel in this example?',
        'Negara mana yang mencatat produksi barel dalam contoh ini?',
      ],
      [
        'How could both tankers sail while extraction stays at zero?',
        'Bagaimana kedua tanker bisa berlayar saat produksi sumur tetap nol?',
      ],
      [
        'Why put several oil companies on one island?',
        'Mengapa beberapa perusahaan minyak ditempatkan di satu pulau?',
      ],
      [
        'Which part of the refining business would suffer first if imports stopped?',
        'Bagian usaha kilang mana yang terdampak lebih dulu jika impor berhenti?',
      ],
      [
        'Which records would reveal dependence on a single crude supplier?',
        'Catatan apa yang menunjukkan ketergantungan pada satu pemasok minyak mentah?',
      ],
    ],
    headline: [
      'How can Singapore run refineries without pumping crude?',
      'Bagaimana kilang Singapura beroperasi tanpa sumur minyak?',
    ],
    intro: [
      'A tanker arrives in Singapore full of crude. Another leaves with fuel. Neither trip adds a barrel to Singapore’s oil production tally.',
      'Kapal tanker membawa minyak mentah ke Singapura. Kapal lain berangkat membawa bahan bakar. Kedua perjalanan itu tak menambah satu barel pun pada angka produksi minyak mentah Singapura.',
    ],
    measure: ['Crude oil including lease condensate', 'Minyak mentah termasuk kondensat lapangan'],
    heading: ['The barrel belongs to the well', 'Asal minyak mengikuti lokasi sumur'],
    body: [
      'Suppose a Singapore refinery buys a barrel pumped in Norway. Norway records the production. Singapore’s zero tells us how much crude it extracted at home. To find out who supplied the refinery, we’d need its purchase records.',
      'Misalnya, kilang Singapura membeli satu barel minyak dari sumur di Norwegia. Produksinya tercatat di Norwegia. Angka nol Singapura hanya menunjukkan hasil sumur dalam negeri. Untuk tahu siapa pemasok kilang, kita perlu melihat catatan pembeliannya.',
    ],
    context: ['Singapore · Industrial history', 'Singapura · Sejarah industri'],
    ending: ['Seven islands became one', 'Tujuh pulau menjadi satu'],
    payoff: [
      'Singapore was already a major refiner by the late 1970s. It later joined seven islands to form Jurong Island. The country could build a place for oil companies to cluster even though it couldn’t choose where oil lay underground.',
      'Pada akhir 1970-an, Singapura sudah menjadi pusat pengilangan besar. Kemudian, tujuh pulau disatukan menjadi Pulau Jurong. Singapura bisa menentukan tempat industri minyak berkumpul meski tak bisa memilih letak cadangan minyak.',
    ],
    graphic: [
      [
        ['Late 1970s', 'Akhir 1970-an'],
        ['Major refining centre', 'Pusat pengilangan'],
      ],
      [
        ['2009', '2009'],
        ['Jurong reclamation complete', 'Reklamasi Jurong selesai'],
      ],
    ],
    source: 'Singapore EDB',
    url: 'https://www.edb.gov.sg/en/business-insights/insights/made-in-singapore-60-years-of-manufacturing.html',
  },
  'us-crude-price': {
    prompts: [
      ['What did the trader need room for?', 'Ruang untuk apa yang dibutuhkan pedagang itu?'],
      ['Why would a buyer need an empty tank?', 'Mengapa pembeli memerlukan tangki kosong?'],
      [
        'How can one day’s price be negative when the annual average is positive?',
        'Bagaimana harga sehari bisa negatif saat rata-rata tahunan positif?',
      ],
      [
        'Who can negotiate hardest when storage fills up?',
        'Siapa yang paling kuat menawar saat tangki hampir penuh?',
      ],
      [
        'When could paying to exit a contract cost less than taking delivery?',
        'Kapan membayar untuk melepas kontrak lebih murah daripada menerima kiriman?',
      ],
      [
        'What would prove the negative price applied beyond that contract?',
        'Bukti apa yang menunjukkan harga negatif juga berlaku di luar kontrak itu?',
      ],
    ],
    headline: [
      'The day sellers paid to give oil away',
      'Hari ketika penjual membayar pembeli minyak',
    ],
    intro: [
      'On 20 April 2020, a US oil contract traded below zero. Anyone taking the deal had a practical problem. Where would the oil go?',
      'Pada 20 April 2020, harga sebuah kontrak minyak AS jatuh di bawah nol. Pembelinya menghadapi masalah sederhana. Minyaknya mau ditaruh di mana?',
    ],
    measure: [
      'First sale of US crude · Annual average',
      'Penjualan pertama minyak mentah AS · Rata-rata tahunan',
    ],
    heading: ['Why the chart stays above zero', 'Mengapa grafiknya tetap positif?'],
    body: [
      'The chart averages what first buyers paid for domestic crude over an entire year. The negative price belonged to a futures contract about to expire, with delivery in Cushing, Oklahoma.',
      'Grafik ini merata-ratakan harga yang dibayar pembeli pertama minyak mentah AS selama setahun. Harga negatif tadi berlaku untuk kontrak berjangka yang hampir jatuh tempo, dengan penyerahan di Cushing, Oklahoma.',
    ],
    context: ['Cushing · April 2020', 'Cushing · April 2020'],
    ending: ['Who had an empty tank?', 'Siapa punya tangki kosong?'],
    payoff: [
      'Storage was scarce and expensive. A trader facing delivery without space could lose less by paying someone to take the contract. An empty tank gave its owner a bargaining advantage that day.',
      'Ruang penyimpanan langka dan mahal. Pedagang yang tak punya tempat bisa memperkecil kerugian dengan membayar orang lain untuk mengambil alih kontrak. Hari itu, pemilik tangki kosong punya daya tawar.',
    ],
    graphic: [
      [
        ['Keep the contract', 'Pertahankan kontrak'],
        ['Arrange storage', 'Cari tangki'],
      ],
      [
        ['Exit before delivery', 'Lepas sebelum penyerahan'],
        ['Find a willing buyer', 'Cari pihak yang mau menerima'],
      ],
    ],
    source: 'EIA · WTI',
    url: 'https://www.eia.gov/todayinenergy/detail.php?id=43495',
  },
  'australia-spain-solar': {
    prompts: [
      ['Where did the surplus power come from?', 'Dari mana kelebihan listrik itu berasal?'],
      ['Which way did electricity flow at the meter?', 'Ke arah mana listrik mengalir di meteran?'],
      [
        'Why can’t a yearly solar total predict a midday surplus?',
        'Mengapa total listrik surya setahun tak bisa meramalkan surplus tengah hari?',
      ],
      [
        'Who has to find a use for the excess power?',
        'Siapa yang harus mencari cara memanfaatkan kelebihan listrik?',
      ],
      [
        'What changes if the neighbouring grid is full too?',
        'Apa yang berubah jika jaringan tetangga juga penuh?',
      ],
      [
        'Which readings would tell you how large a battery to build?',
        'Data apa yang diperlukan untuk menentukan kapasitas baterai?',
      ],
    ],
    headline: [
      'When South Australia needed less than zero from the grid',
      'Saat kebutuhan listrik dari jaringan Australia Selatan jadi negatif',
    ],
    intro: [
      'On the last Sunday of 2023, South Australian grid operators recorded demand of minus 30 megawatts. People were still using electricity.',
      'Pada Minggu terakhir 2023, pengelola jaringan Australia Selatan mencatat permintaan minus 30 megawatt. Warga tetap memakai listrik.',
    ],
    measure: [
      'Solar generation · Includes estimates',
      'Produksi listrik surya · Termasuk estimasi',
    ],
    heading: ['A year of sunshine hides the hour', 'Angka setahun menyamarkan kejadian siang itu'],
    body: [
      'Spain generated more solar energy over 2025. That annual total, in terawatt-hours, tells us little about a single afternoon. The Australian reading measured power flowing through the grid at one moment, in megawatts.',
      'Sepanjang 2025, Spanyol menghasilkan lebih banyak listrik surya. Total tahunan dalam terawatt-jam tak banyak menjelaskan kondisi pada suatu siang. Angka di Australia mengukur aliran daya sesaat dalam megawatt.',
    ],
    context: ['South Australia · 31 December 2023', 'Australia Selatan · 31 Desember 2023'],
    ending: ['The houses were sending power out', 'Rumah ikut memasok listrik'],
    payoff: [
      'In mild weather, rooftops supplied more than local customers drew from the network. The surplus flowed back into the grid. Operators still had to find somewhere for it to go, perhaps a battery or a neighbouring region.',
      'Saat cuaca sejuk, listrik dari atap yang masuk ke jaringan melebihi listrik yang diambil pelanggan setempat. Operator tetap harus menyalurkan kelebihan itu, misalnya ke baterai atau wilayah tetangga.',
    ],
    graphic: [
      [
        ['Behind the meter', 'Di sisi pelanggan'],
        ['Homes use rooftop power', 'Rumah memakai listrik sendiri'],
      ],
      [
        ['Grid reading', 'Catatan jaringan'],
        ['−30 MW', '−30 MW'],
      ],
    ],
    source: 'AEMO · South Australia',
    url: 'https://www.aemo.com.au/-/media/files/electricity/nem/planning_and_forecasting/sa_advisory/2024/2024-south-australian-electricity-report---combined.pdf#page=3',
  },
  'new-zealand-renewables': {
    prompts: [
      [
        'Which renewable source depends on water in lakes?',
        'Sumber energi terbarukan mana yang bergantung pada air danau?',
      ],
      [
        'Why might a dam operator save water for next week?',
        'Mengapa pengelola bendungan menyimpan air untuk pekan depan?',
      ],
      [
        'What filled the gap when hydro output fell?',
        'Apa yang menutup kekurangan saat listrik tenaga air berkurang?',
      ],
      [
        'Which fuel suppliers could benefit from a dry winter?',
        'Pemasok bahan bakar mana yang bisa diuntungkan oleh musim dingin yang kering?',
      ],
      [
        'Could a country add renewables and burn more coal at the same time?',
        'Bisakah energi terbarukan bertambah sementara pemakaian batu bara naik?',
      ],
      [
        'Which monthly records would separate drought from rising electricity demand?',
        'Data bulanan apa yang membedakan dampak kekeringan dari lonjakan permintaan listrik?',
      ],
    ],
    headline: [
      'A dry winter in a country full of water',
      'Musim dingin yang kering di negeri kaya air',
    ],
    intro: [
      'In 2024, New Zealand’s power system was waiting for rain. The water level in a lake could change how much coal a power station burned.',
      'Pada 2024, pasokan listrik Selandia Baru bergantung pada turunnya hujan. Tinggi air danau bisa menentukan berapa banyak batu bara yang dibakar pembangkit.',
    ],
    measure: [
      'Renewable electricity · Includes estimates',
      'Listrik terbarukan · Termasuk estimasi',
    ],
    heading: ['A lake can save power for later', 'Danau bisa menyimpan tenaga'],
    body: [
      'The 2025 total includes hydro, wind and other renewables. A reservoir gives its operator a choice. Release water to generate tonight, or hold it back in case next week is colder.',
      'Angka 2025 mencakup tenaga air, angin, dan sumber terbarukan lainnya. Pengelola waduk punya pilihan. Lepaskan air untuk menghasilkan listrik malam ini, atau simpan jika minggu depan lebih dingin.',
    ],
    context: ['New Zealand · May–July 2024', 'Selandia Baru · Mei–Juli 2024'],
    ending: ['What filled the gap?', 'Apa yang menutup kekurangan listrik?'],
    payoff: [
      'A dry stretch left hydro lakes low. New renewable plants covered part of the gap. Gas, coal and oil helped cover the rest. A country can add renewable plants and burn more fuel in the same year.',
      'Cuaca kering membuat air danau pembangkit surut. Pembangkit terbarukan baru menutup sebagian kekurangan. Gas, batu bara, dan minyak ikut menutup sisanya. Pembangkit terbarukan bisa bertambah sementara pemakaian bahan bakar juga naik.',
    ],
    graphic: [
      [
        ['Stored water', 'Cadangan air'],
        ['Less available', 'Berkurang'],
      ],
      [
        ['Backup generation', 'Pembangkit penopang'],
        ['More fuel burned', 'Lebih banyak bahan bakar'],
      ],
    ],
    source: 'MBIE · New Zealand',
    url: 'https://www.mbie.govt.nz/assets/energy_in_new_zealand_2025.pdf#page=12',
  },
  'indonesia-coal-exports': {
    prompts: [
      ['Who needs the cargo inside Indonesia?', 'Siapa yang membutuhkan muatan itu di Indonesia?'],
      [
        'Who can stop an export even after the mine is paid?',
        'Siapa yang bisa menghentikan ekspor meski tambang sudah dibayar?',
      ],
      [
        'Why can coal pile up while a foreign buyer waits?',
        'Mengapa batu bara bisa menumpuk sementara pembeli asing menunggu?',
      ],
      [
        'Whose lights does an export restriction protect first?',
        'Pasokan listrik siapa yang lebih dulu dilindungi pembatasan ekspor?',
      ],
      [
        'How would a larger domestic stockpile change the case for a ban?',
        'Bagaimana stok dalam negeri yang lebih besar memengaruhi alasan pelarangan ekspor?',
      ],
      [
        'Which figures would distinguish a mining shortfall from an export restriction?',
        'Data apa yang membedakan kekurangan produksi tambang dari pembatasan ekspor?',
      ],
    ],
    headline: [
      'Why did Indonesia hold back coal ships?',
      'Mengapa Indonesia menahan ekspor batu bara?',
    ],
    intro: [
      'Imagine you’ve booked a ship to collect Indonesian coal. The mine has enough to fill it. A power station in Indonesia is running low. Whose order comes first?',
      'Bayangkan kamu sudah menyewa kapal untuk mengangkut batu bara dari Indonesia. Stok tambang cukup untuk memenuhi kapal. Namun, persediaan sebuah pembangkit di Indonesia menipis. Pesanan siapa yang didahulukan?',
    ],
    measure: ['Estimated coal exports by weight', 'Estimasi berat ekspor batu bara'],
    heading: ['Two customers for one cargo', 'Dua pembeli untuk satu muatan'],
    body: [
      'Indonesia exported more coal than Australia in 2025. That shows how much can leave in a year. For a buyer with a ship at the dock, a government decision can change what leaves tomorrow.',
      'Ekspor batu bara Indonesia pada 2025 melampaui Australia. Itu jumlah yang bisa dikirim dalam setahun. Bagi pembeli yang kapalnya sudah bersandar, keputusan pemerintah bisa mengubah apa yang boleh dikirim besok.',
    ],
    context: ['Indonesia · January 2022', 'Indonesia · Januari 2022'],
    ending: ['A deadline at the power station', 'Berpacu dengan stok pembangkit'],
    payoff: [
      'On 1 January 2022 Indonesia announced an export ban to prioritise domestic power stations. A mine could keep producing while overseas customers waited. A buyer needs to check export permission as well as mine output.',
      'Pada 1 Januari 2022, Indonesia mengumumkan larangan ekspor demi mengutamakan pasokan pembangkit dalam negeri. Tambang bisa terus berproduksi sementara pembeli luar negeri menunggu. Pembeli juga perlu memeriksa izin ekspor.',
    ],
    graphic: [
      [
        ['1 January', '1 Januari'],
        ['Export ban announced', 'Larangan ekspor diumumkan'],
      ],
      [
        ['Priority', 'Prioritas'],
        ['Domestic power supply', 'Pasokan listrik dalam negeri'],
      ],
    ],
    source: 'IEA · Indonesia',
    url: 'https://www.iea.org/policies/18701-prohibition-of-coal-exports',
  },
  'japan-korea-coal': {
    prompts: [
      [
        'Which fuel can replace expensive gas here?',
        'Bahan bakar apa yang bisa menggantikan gas mahal di sini?',
      ],
      [
        'Which country imported more coal in this comparison?',
        'Negara mana yang mengimpor lebih banyak batu bara dalam perbandingan ini?',
      ],
      [
        'How can a gas shortage create a new bidder for coal?',
        'Bagaimana kelangkaan gas mendatangkan penawar baru untuk batu bara?',
      ],
      [
        'Why might an Australian seller choose the more distant buyer?',
        'Mengapa penjual Australia bisa memilih pembeli yang lebih jauh?',
      ],
      [
        'What if neither power plant can switch fuels?',
        'Bagaimana jika kedua pembangkit tak bisa berganti bahan bakar?',
      ],
      [
        'What would link a higher Japanese coal bid to gas prices abroad?',
        'Apa bukti bahwa kenaikan tawaran batu bara di Jepang terkait harga gas di luar negeri?',
      ],
    ],
    headline: [
      'When gas gets expensive, who bids for coal?',
      'Saat gas mahal, siapa ikut menawar batu bara?',
    ],
    intro: [
      'A gas shortage in Europe can change the price a buyer in Japan pays for a shipload of coal. The two buyers may never trade with each other.',
      'Kelangkaan gas di Eropa bisa mengubah harga batu bara yang dibayar pembeli di Jepang. Kedua pihak bahkan tak perlu berdagang satu sama lain.',
    ],
    measure: ['Estimated coal imports', 'Estimasi impor batu bara'],
    heading: ['Bidding for the same ship', 'Berebut muatan yang sama'],
    body: [
      'Japan imported about 59 million tonnes more coal than South Korea in 2025. Both face competition for cargoes. Imagine a seller at an Australian port choosing between a nearby customer and a higher bid farther away.',
      'Pada 2025 impor batu bara Jepang sekitar 59 juta ton di atas Korea Selatan. Keduanya menghadapi persaingan. Bayangkan pemasok di pelabuhan Australia memilih antara pembeli dekat dan tawaran lebih tinggi dari tempat jauh.',
    ],
    context: ['Thermal coal · 2022 energy crisis', 'Batu bara termal · Krisis energi 2022'],
    ending: ['How gas prices can lift coal bids', 'Saat harga gas mendorong tawaran batu bara'],
    payoff: [
      'During the 2022 energy crisis, soaring gas prices helped push thermal coal prices to records. Wherever power producers could switch fuels, the high price of gas made a more expensive coal shipment worth considering.',
      'Saat krisis energi 2022, lonjakan harga gas ikut mendorong harga batu bara termal ke rekor tertinggi. Bagi produsen listrik yang bisa beralih bahan bakar, batu bara yang lebih mahal pun mulai menarik.',
    ],
    graphic: [
      [
        ['Gas becomes costly', 'Harga gas melonjak'],
        ['Buyers seek alternatives', 'Pembeli mencari pengganti'],
      ],
      [
        ['Power stations with options', 'Pembangkit yang bisa beralih'],
        ['More bids for coal', 'Peminat batu bara bertambah'],
      ],
    ],
    source: 'IEA · Coal markets',
    url: 'https://www.iea.org/reports/coal-mid-year-update-july-2024/prices',
  },
  'france-poland-power': {
    prompts: [
      [
        'Which country generates the factory’s electricity?',
        'Negara mana yang menghasilkan listrik untuk pabrik itu?',
      ],
      [
        'Which side of the border uses the electricity?',
        'Di sisi perbatasan mana listrik itu dipakai?',
      ],
      [
        'Why do the emissions stay on the producer’s map?',
        'Mengapa emisi tetap tercatat di negara penghasil?',
      ],
      [
        'Whose footprint changes when you count electricity used instead of generated?',
        'Jejak emisi siapa yang berubah jika kita menghitung listrik yang dipakai?',
      ],
      [
        'What changes when a factory imports cleaner electricity?',
        'Apa yang berubah bila pabrik mengimpor listrik yang lebih bersih?',
      ],
      [
        'Which power flows would you check before comparing two factories?',
        'Aliran listrik mana yang perlu diperiksa sebelum membandingkan dua pabrik?',
      ],
    ],
    headline: [
      'Which country gets the emissions from an exported kilowatt-hour?',
      'Emisi listrik ekspor masuk hitungan negara mana?',
    ],
    intro: [
      'A French power station sends electricity across the border to a factory abroad. Which country gets the emissions on this map?',
      'Pembangkit di Prancis menyalurkan listrik ke pabrik di negeri tetangga. Di peta ini, emisi itu dicatat di negara mana?',
    ],
    measure: [
      'Lifecycle emissions per kWh generated',
      'Emisi sepanjang daur hidup per kWh yang dihasilkan',
    ],
    heading: ['Start at the generator', 'Mulai dari pembangkit'],
    body: [
      'For the same amount generated in 2025, Poland’s average footprint was roughly fourteen times France’s. These estimates follow power production. Switching on a machine doesn’t tell you which plant supplied it.',
      'Untuk jumlah listrik yang sama pada 2025, estimasi jejak emisi rata-rata Polandia sekitar 14 kali Prancis. Angka ini mengikuti lokasi produksi. Saat mesin menyala, kita belum tahu pembangkit mana yang memasoknya.',
    ],
    context: ['France · 2024 electricity trade', 'Prancis · Perdagangan listrik 2024'],
    ending: ['A border changes the ledger', 'Dua cara mencatat listrik'],
    payoff: [
      'France exported 89 TWh more than it imported in 2024. Its production figures include electricity made for customers abroad. To trace a factory’s footprint, you also need the power flowing into its grid.',
      'Pada 2024, ekspor listrik Prancis melebihi impornya sebesar 89 TWh. Angka produksi Prancis mencakup listrik untuk pelanggan luar negeri. Untuk menghitung jejak pabrik, periksa juga listrik yang masuk ke jaringannya.',
    ],
    graphic: [
      [
        ['Power plant', 'Pembangkit'],
        ['Country of generation', 'Negara penghasil'],
      ],
      [
        ['Factory', 'Pabrik'],
        ['Local supply plus imports', 'Pasokan lokal dan impor'],
      ],
    ],
    source: 'RTE · France',
    url: 'https://analysesetdonnees.rte-france.com/en/annual-review-2024/keyfindings',
  },
  'indonesia-power': {
    prompts: [
      ['Who has promised to buy power?', 'Siapa yang telah berjanji membeli listrik?'],
      [
        'Which payment is due even if the coal plant slows down?',
        'Pembayaran mana yang tetap wajib saat pembangkit batu bara mengurangi produksi?',
      ],
      [
        'How can the cheaper offer increase the bill?',
        'Bagaimana tawaran yang lebih murah bisa menambah tagihan?',
      ],
      [
        'Why might PLN negotiate a smaller guaranteed purchase?',
        'Mengapa PLN ingin merundingkan pembelian minimum yang lebih kecil?',
      ],
      [
        'How much must the old bill fall to offset the solar purchase?',
        'Berapa penurunan tagihan lama yang bisa menutup biaya pembelian listrik surya?',
      ],
      [
        'Which contract terms and meter readings would show both savings and emissions cuts?',
        'Ketentuan kontrak dan data meteran apa yang membuktikan penghematan sekaligus penurunan emisi?',
      ],
    ],
    headline: [
      'Why might cheap solar power cost PLN more?',
      'Mengapa listrik surya murah bisa menambah biaya PLN?',
    ],
    intro: [
      'At noon a solar farm offers Indonesia’s electricity company a lower price than a coal plant. Suppose PLN has already promised to pay for the coal power. Would you switch?',
      'Siang ini, pembangkit surya menawarkan listrik lebih murah kepada PLN daripada pembangkit batu bara. Misalkan PLN sudah berjanji membayar listrik dari batu bara. Apakah kamu akan beralih?',
    ],
    measure: ['Estimated lifecycle emissions per kWh', 'Estimasi emisi daur hidup per kWh'],
    heading: ['One switch, two calculations', 'Satu keputusan, dua hitungan'],
    body: [
      'The national average of 705 grams of CO₂ equivalent per kWh cannot tell us how much coal the switch would save. Ask which plant can reduce generation. Then ask which payments PLN can avoid.',
      'Rata-rata nasional 705 gram setara CO₂ per kWh belum menjawab berapa banyak batu bara yang bisa dihemat. Pembangkit mana yang bisa mengurangi produksi? Lalu, pembayaran mana yang bisa dikurangi PLN?',
    ],
    context: ['PLN contracts · Illustrative costs', 'Kontrak PLN · Contoh biaya'],
    ending: ['Paying for unused electricity', 'Membayar listrik yang tak dipakai'],
    payoff: [
      'The IEA describes minimum purchase guarantees in some PLN contracts. Suppose PLN owes 100 even if the coal plant cuts output. Buying solar for 40 brings the bill to 140. Burning less coal can still mean paying more.',
      'Menurut IEA, beberapa kontrak PLN menjamin pembelian minimum. Misalkan PLN tetap wajib membayar 100 meski pembangkit batu bara mengurangi produksi. Membeli listrik surya seharga 40 membuat tagihan jadi 140. Batu bara lebih hemat, tagihan malah naik.',
    ],
    graphic: [
      [
        ['Coal only', 'Batu bara saja'],
        ['100 due', 'Wajib bayar 100'],
      ],
      [
        ['Switch to solar', 'Beralih ke surya'],
        ['100 + 40 = 140', '100 + 40 = 140'],
      ],
    ],
    source: 'IEA · Indonesia',
    url: 'https://www.iea.org/reports/enhancing-indonesias-power-system/executive-summary',
  },
  'finland-sweden-forest': {
    prompts: [
      [
        'Which neighbour supplied timber to Finland?',
        'Tetangga mana yang memasok kayu ke Finlandia?',
      ],
      [
        'What can’t forest cover tell you about timber supply?',
        'Apa yang tak terlihat dari angka tutupan hutan tentang pasokan kayu?',
      ],
      [
        'Why could a mill need imports in a heavily forested country?',
        'Mengapa pabrik di negara berhutan luas tetap membutuhkan impor kayu?',
      ],
      [
        'Who gains bargaining power when Russian deliveries almost stop?',
        'Siapa yang makin kuat menawar saat kiriman dari Rusia hampir terhenti?',
      ],
      [
        'How quickly could another supplier replace timber from across the border?',
        'Seberapa cepat pemasok lain bisa menggantikan kayu dari seberang perbatasan?',
      ],
      [
        'Which trade records reveal whether mills found replacement suppliers?',
        'Catatan dagang apa yang menunjukkan apakah pabrik menemukan pemasok pengganti?',
      ],
    ],
    headline: ['Why would Finland need to import wood?', 'Mengapa Finlandia masih mengimpor kayu?'],
    intro: [
      'Nearly three quarters of Finland’s land is forest. In July 2022 a familiar source of timber across its eastern border all but disappeared.',
      'Hampir tiga perempat daratan Finlandia tertutup hutan. Pada Juli 2022, pasokan kayu yang biasanya datang dari seberang perbatasan timur nyaris terhenti.',
    ],
    measure: ['Forest share of land area', 'Persentase daratan berhutan'],
    heading: ['The forest a mill can use', 'Hutan mana yang bisa memasok pabrik?'],
    body: [
      'Finland had a higher forest share than Sweden in 2024. A mill buying logs needs a different map. Which trees are ready to cut, can legally be harvested and are close enough to truck in?',
      'Pada 2024 persentase hutan Finlandia lebih tinggi daripada Swedia. Pabrik kayu perlu peta lain. Pohon mana yang siap ditebang, boleh dipanen, dan cukup dekat untuk diangkut dengan truk?',
    ],
    context: ['Finland · 2022', 'Finlandia · 2022'],
    ending: ['When Russian deliveries almost stopped', 'Kiriman dari Rusia nyaris terhenti'],
    payoff: [
      'Finland’s natural resources institute says sanctions brought wood imports from Russia almost to a halt in July. Total wood imports from all countries fell by more than half that year. A border can close faster than a forest grows.',
      'Menurut lembaga sumber daya alam Finlandia, sanksi membuat impor kayu dari Rusia nyaris terhenti pada Juli. Total impor kayu dari semua negara turun lebih dari separuh tahun itu. Hutan pengganti butuh waktu untuk tumbuh.',
    ],
    graphic: [
      [
        ['July', 'Juli'],
        ['Russian supply nearly stops', 'Pasokan Rusia nyaris berhenti'],
      ],
      [
        ['Full year · All origins', 'Setahun · Semua negara asal'],
        ['5.8 million m³ imported', 'Impor 5,8 juta m³'],
      ],
    ],
    source: 'Luke · Finland',
    url: 'https://www.luke.fi/en/statistics/foreign-trade-in-roundwood-and-forest-industry-products-statistics-discontinued/foreign-trade-in-roundwood-and-forest-industry-products-by-country-2022',
  },
  'brazil-forest': {
    prompts: [
      [
        'Which part of Brazil does Prodes track here?',
        'Wilayah Brasil mana yang dipantau Prodes dalam contoh ini?',
      ],
      [
        'What counts as forest in the national total?',
        'Apa yang terhitung sebagai hutan dalam angka nasional?',
      ],
      [
        'How does planting elsewhere change the net loss?',
        'Bagaimana penanaman di tempat lain mengubah luas hutan yang hilang secara neto?',
      ],
      [
        'Why might an inspector ask for satellite images of one site?',
        'Mengapa pemeriksa meminta citra satelit satu lokasi?',
      ],
      [
        'Could forest share stay level as old forest disappears?',
        'Bisakah persentase hutan tetap sama saat hutan tua menghilang?',
      ],
      [
        'What would you compare to verify a claim that a particular clearing recovered?',
        'Apa yang perlu dibandingkan untuk menguji klaim pemulihan lahan yang dibuka?',
      ],
    ],
    headline: [
      'Can a new plantation hide a disappearing forest?',
      'Bisakah hutan tanaman menyamarkan hilangnya hutan alam?',
    ],
    intro: [
      'Picture two satellite images of Brazil. On one, a patch of native forest disappears. On the other, a timber plantation takes root. A national total can blend the two changes together.',
      'Bayangkan dua citra satelit Brasil. Di satu lokasi, hutan alam hilang. Di lokasi lain, hutan tanaman mulai tumbuh. Kedua perubahan itu bisa melebur jadi satu angka nasional.',
    ],
    measure: ['Forest cover · Share of land', 'Tutupan hutan · Persentase daratan'],
    heading: ['A loss of 2.9 percentage points', 'Turun 2,9 poin persentase'],
    body: [
      'Brazil’s forest share fell between 2016 and 2024. The total includes planted forests. If ten hectares were cleared and four newly counted as forest elsewhere, the net loss would be six hectares.',
      'Porsi hutan Brasil menyusut dari 2016 hingga 2024. Hutan tanaman ikut dihitung. Jika sepuluh hektare dibuka dan empat hektare di tempat lain baru masuk hitungan hutan, penurunan bersihnya enam hektare.',
    ],
    context: ['Brazil · Prodes since 1988', 'Brasil · Prodes sejak 1988'],
    ending: ['Go back to the clearing', 'Kembali ke lokasi pembukaan'],
    payoff: [
      'Brazil’s space research institute set up Prodes to map clearings in the Brazilian Legal Amazon each year. A new plantation hundreds of kilometres away can change the national balance. It can’t erase a clearing on that map.',
      'Lembaga riset antariksa Brasil memulai Prodes untuk memetakan pembukaan hutan setiap tahun di wilayah Amazônia Legal. Hutan tanaman baru di tempat lain bisa mengubah total nasional. Bekas pembukaan tetap terlihat di peta.',
    ],
    graphic: [
      [
        ['National inventory', 'Inventaris nasional'],
        ['How much forest remains?', 'Berapa luas hutan tersisa?'],
      ],
      [
        ['Satellite comparison', 'Perbandingan citra satelit'],
        ['Where did trees disappear?', 'Di mana hutan hilang?'],
      ],
    ],
    source: 'INPE · Prodes',
    url: 'https://data.inpe.br/biomasbr/prodes-monitoramento-anual-da-supressao-de-vegetacao-nativa/',
  },
  'mongolia-density': {
    prompts: [
      [
        'What can the family take to the next pasture?',
        'Apa yang bisa dibawa keluarga ke padang rumput berikutnya?',
      ],
      [
        'Which part of a grid connection stays behind?',
        'Bagian sambungan listrik mana yang tertinggal saat pindah?',
      ],
      [
        'Why can the same national density hide different wiring costs?',
        'Mengapa kepadatan nasional yang sama bisa menyembunyikan perbedaan biaya jaringan?',
      ],
      [
        'Whose needs could a fixed village grid miss?',
        'Kebutuhan siapa yang bisa terlewat oleh jaringan listrik desa?',
      ],
      [
        'When would a permanent line become a better investment than a portable system?',
        'Kapan jaringan tetap lebih layak dibangun daripada membeli perangkat portabel?',
      ],
      [
        'Which seasonal travel patterns would change your electrification plan?',
        'Pola perjalanan musiman apa yang akan mengubah rencana penyediaan listrik?',
      ],
    ],
    headline: [
      'How do you wire a home that moves?',
      'Bagaimana memasang listrik di rumah yang berpindah?',
    ],
    intro: [
      'A herding family packs its home and leaves for fresh pasture. The nearest power pole stays behind. In Mongolia, even the electricity supply can travel with the family.',
      'Keluarga penggembala membongkar rumah dan mencari padang rumput baru. Tiang listrik tetap di tempatnya. Di Mongolia, sumber listrik bisa ikut pindah bersama keluarga.',
    ],
    measure: ['Residents per km² of land · Rounded', 'Penduduk per km² daratan · Dibulatkan'],
    heading: ['The cost of one more pole', 'Biaya satu tiang tambahan'],
    body: [
      'In 2024 Mongolia averaged about two residents per square kilometre, Kazakhstan about eight. The cost of a power line depends on the distance between customers, especially when families move with the seasons.',
      'Pada 2024, rata-rata ada dua penduduk per km² di Mongolia dan delapan di Kazakhstan. Biaya menarik kabel bergantung pada jarak antarpelanggan, apalagi jika mereka berpindah mengikuti musim.',
    ],
    context: ['Mongolia · Rural electrification', 'Mongolia · Listrik pedesaan'],
    ending: ['Pack the power station', 'Bawa pembangkit saat pindah'],
    payoff: [
      'Mongolia’s solar home programme helped herders get small portable systems. A panel and battery could travel with a ger, the family’s round tent. The investment followed the household to its next grazing ground.',
      'Program listrik surya rumahan Mongolia membantu penggembala memperoleh perangkat portabel. Panel dan baterai bisa diangkut bersama ger, tenda bundar tempat tinggal mereka. Manfaatnya ikut berpindah ke padang berikutnya.',
    ],
    graphic: [
      [
        ['Fixed connection', 'Sambungan tetap'],
        ['Tied to a site', 'Menetap di satu lokasi'],
      ],
      [
        ['Solar home system', 'Perangkat surya rumahan'],
        ['Travels with the ger', 'Ikut bersama ger'],
      ],
    ],
    source: 'World Bank · Mongolia',
    url: 'https://documents.worldbank.org/curated/en/718091468323710464/pdf/726830REVISED00olar0Paper0v2-3FINAL.pdf#page=3',
  },
  'kazakhstan-land': {
    prompts: [
      [
        'Which livestock land counts as farmland?',
        'Lahan ternak mana yang termasuk lahan pertanian?',
      ],
      [
        'Why can a green field yield no wheat?',
        'Mengapa lahan hijau bisa sama sekali tak menghasilkan gandum?',
      ],
      [
        'Which two figures give you the size of the wheat harvest?',
        'Dua angka apa yang diperlukan untuk menghitung panen gandum?',
      ],
      [
        'Why would a grain buyer check local sales before booking wagons?',
        'Mengapa pembeli gandum memeriksa penjualan lokal sebelum memesan gerbong?',
      ],
      [
        'What if yields rise but farmers sell less to exporters?',
        'Bagaimana jika hasil per hektare naik tetapi penjualan ke eksportir turun?',
      ],
      [
        'Which records would let you challenge a forecast based on farmland alone?',
        'Catatan apa yang bisa menguji ramalan yang hanya berdasar luas lahan pertanian?',
      ],
    ],
    headline: [
      'Do crops cover nearly four fifths of Kazakhstan’s land area?',
      'Apakah tanaman pertanian menutupi hampir empat perlima luas daratan Kazakhstan?',
    ],
    intro: [
      'A buyer booking grain wagons sees that nearly four fifths of Kazakhstan is agricultural land. Fly over the steppe and you may see only grass. How many wagons should the buyer reserve?',
      'Pembeli gandum hendak memesan gerbong. Hampir empat perlima wilayah Kazakhstan adalah lahan pertanian. Namun, dari udara, yang terlihat bisa saja hanya padang rumput. Berapa gerbong yang perlu dipesan?',
    ],
    measure: ['Agricultural share of land', 'Porsi lahan pertanian'],
    heading: ['The livestock are the clue', 'Petunjuknya ada pada ternak'],
    body: [
      'The 79.2% includes permanent pasture. A hectare that feeds a flock and a hectare planted with wheat both go into the same national total. Only one supplies a flour mill directly.',
      'Angka 79,2% mencakup padang penggembalaan permanen. Sehektare lahan pakan domba dan sehektare ladang gandum sama-sama dihitung. Hanya satu yang langsung memasok pabrik tepung.',
    ],
    context: ['Kazakhstan · A wheat order', 'Kazakhstan · Pesanan gandum'],
    ending: ['Before booking a grain train', 'Sebelum memesan kereta gandum'],
    payoff: [
      'First multiply the area harvested for wheat by its yield. Then ask how much of the harvest farmers will sell to this buyer. Only those tonnes need space on the train. Starting with all farmland would turn pasture into imaginary grain.',
      'Kalikan luas panen gandum dengan hasil per hektare. Lalu cari tahu berapa ton yang akan dijual petani kepada pembeli ini. Hanya sebanyak itulah muatan kereta. Memakai seluruh lahan pertanian berarti ikut menghitung padang rumput sebagai ladang gandum.',
    ],
    graphic: [
      [
        ['Pasture', 'Padang rumput'],
        ['Counts as farmland', 'Termasuk lahan pertanian'],
      ],
      [
        ['Wheat harvest', 'Panen gandum'],
        ['Area harvested × yield', 'Luas panen × hasil per hektare'],
      ],
    ],
    source: 'World Bank · WDI',
    url: 'https://api.worldbank.org/v2/sources/2/series/AG.LND.AGRI.ZS/metadata?format=json',
  },
  'philippines-nickel': {
    prompts: [
      ['Which country mined more nickel?', 'Negara mana yang menambang lebih banyak nikel?'],
      ['Where are the larger nickel reserves?', 'Di mana cadangan nikel lebih besar?'],
      [
        'Why does the leader change between slides?',
        'Mengapa negara yang unggul berganti pada slide berikutnya?',
      ],
      [
        'Which measure would matter more to a battery factory opening next year?',
        'Ukuran mana yang lebih penting bagi pabrik baterai yang buka tahun depan?',
      ],
      [
        'What happens if the mine expands before the processing plant does?',
        'Apa yang terjadi jika tambang diperluas lebih dulu daripada pabrik pengolahan?',
      ],
      [
        'What evidence would justify signing a ten-year nickel contract?',
        'Bukti apa yang cukup untuk menandatangani kontrak nikel sepuluh tahun?',
      ],
    ],
    headline: [
      'Who leads in nickel, the Philippines or Australia?',
      'Siapa yang unggul dalam nikel, Filipina atau Australia?',
    ],
    intro: [
      'A battery maker wants nickel next year and a supplier for the next decade. Which country mined more in 2025? Which had larger reserves?',
      'Pabrik baterai butuh nikel tahun depan dan pemasok untuk sepuluh tahun mendatang. Negara mana yang menambang lebih banyak pada 2025? Mana yang cadangannya lebih besar?',
    ],
    measure: [
      'Estimated nickel mined · Metal content',
      'Estimasi nikel yang ditambang · Kandungan logam',
    ],
    heading: ['Six tonnes for every one', 'Enam ton berbanding satu'],
    body: [
      'In 2025 Philippine mines produced six times as much nickel as Australian mines. Those tonnes tell a buyer where production was running, although some may already have been promised to other customers.',
      'Pada 2025 tambang Filipina menghasilkan enam kali lipat nikel Australia. Angka itu menunjukkan di mana produksi berjalan, meski sebagian hasilnya mungkin sudah dipesan pelanggan lain.',
    ],
    context: ['USGS · 2025 reserve estimates', 'USGS · Estimasi cadangan 2025'],
    ending: ['The lead changes hands underground', 'Di bawah tanah, Australia unggul'],
    payoff: [
      'Australia led on reserves, the Philippines on output. Before promising ten years of deliveries, either supplier needs a mining schedule and space at a processing plant. Ask to see both before signing.',
      'Australia unggul dalam cadangan, Filipina dalam produksi. Untuk menjamin pengiriman selama sepuluh tahun, pemasok di kedua negara perlu jadwal penambangan dan kapasitas pengolahan. Periksa keduanya sebelum meneken kontrak.',
    ],
    graphic: [
      [['Australia · Reserves', 'Australia · Cadangan'], ['25 million t', '25 juta ton'], 25],
      [['Philippines · Reserves', 'Filipina · Cadangan'], ['4.8 million t', '4,8 juta ton'], 4.8],
    ],
    source: 'USGS · Nickel',
    url: 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf',
  },
  'australia-nickel-stock': {
    prompts: [
      ['Where did BHP pause production?', 'Di mana BHP menghentikan produksi sementara?'],
      [
        'What kept costing money during the pause?',
        'Apa yang masih memerlukan biaya saat produksi berhenti?',
      ],
      [
        'How can large reserves coexist with an idle mine?',
        'Mengapa tambang dengan cadangan besar bisa menganggur?',
      ],
      [
        'Who benefits from keeping idle equipment ready?',
        'Siapa yang diuntungkan jika peralatan yang menganggur tetap siap pakai?',
      ],
      [
        'How would a longer slump affect the case for maintenance?',
        'Bagaimana kemerosotan harga yang lebih lama memengaruhi keputusan merawat alat?',
      ],
      [
        'Which costs would you compare before dismantling the plant?',
        'Biaya apa yang perlu dibandingkan sebelum membongkar pabrik?',
      ],
    ],
    headline: [
      'Why pause production at a mine that still has nickel?',
      'Mengapa tambang yang masih menyimpan nikel berhenti berproduksi?',
    ],
    intro: [
      'In 2024 BHP announced a pause at its Western Australian nickel business. The company also planned to spend money keeping the idle facilities in working order.',
      'Pada 2024 BHP mengumumkan penghentian sementara bisnis nikelnya di Australia Barat. Perusahaan itu tetap menganggarkan biaya untuk merawat fasilitas yang menganggur.',
    ],
    measure: [
      'Estimated nickel reserves · Metal content',
      'Estimasi cadangan nikel · Kandungan logam',
    ],
    heading: ['A huge deposit can still lose money', 'Cadangan besar pun bisa merugi'],
    body: [
      'Australia’s reported reserves were more than five times those of the Philippines in the 2025 tables. The arithmetic for one mine depends on what a customer pays for the next tonne and what that tonne costs to produce.',
      'Dalam tabel 2025, cadangan Australia lebih dari lima kali cadangan Filipina. Bagi pengelola satu tambang, yang menentukan untung rugi adalah harga jual dan biaya produksi setiap ton berikutnya.',
    ],
    context: ['Western Australia · 2024', 'Australia Barat · 2024'],
    ending: ['Buying the option to restart', 'Menjaga peluang beroperasi lagi'],
    payoff: [
      'BHP cited a global glut of nickel. Maintaining the site costs money, but dismantling it would make a restart harder. By keeping the equipment serviceable, the company left itself a choice if prices recovered.',
      'BHP menyebut kelebihan pasokan nikel dunia. Merawat fasilitas butuh biaya, tetapi membongkarnya akan mempersulit pembukaan kembali. Jika harga pulih, peralatan yang terawat memberi BHP pilihan untuk kembali berproduksi.',
    ],
    graphic: [
      [
        ['October 2024', 'Oktober 2024'],
        ['Operations suspended', 'Operasi dihentikan sementara'],
      ],
      [
        ['During the pause', 'Selama jeda'],
        ['Maintenance continues', 'Perawatan berlanjut'],
      ],
    ],
    source: 'BHP · Western Australia',
    url: 'https://www.bhp.com/about/our-businesses/western-australia-nickel',
  },
  'zimbabwe-lithium': {
    prompts: [
      ['What is in the truck at the border?', 'Apa isi truk di perbatasan?'],
      [
        'Which stage does Zimbabwe want to keep at home?',
        'Tahap mana yang ingin dipertahankan Zimbabwe di dalam negeri?',
      ],
      [
        'How could an export rule change where a plant is built?',
        'Bagaimana aturan ekspor mengubah lokasi pembangunan pabrik?',
      ],
      [
        'Who bears the cost while the processing plant is built?',
        'Siapa yang menanggung biaya selama pabrik pengolahan dibangun?',
      ],
      [
        'What if a buyer can source processed lithium elsewhere?',
        'Bagaimana jika pembeli bisa memperoleh litium olahan dari tempat lain?',
      ],
      [
        'What evidence would separate more local processing from fewer ore sales?',
        'Bukti apa yang membedakan kenaikan pengolahan lokal dari penurunan penjualan bijih?',
      ],
    ],
    headline: [
      'Where should Zimbabwe’s lithium ore be processed?',
      'Di mana bijih litium Zimbabwe sebaiknya diolah?',
    ],
    intro: [
      'A truck carrying lithium ore reaches a border. To the mine, the load is a sale. To Zimbabwe’s government, it could be work for a processing plant down the road.',
      'Truk bermuatan bijih litium tiba di perbatasan. Bagi tambang, muatan itu siap dijual. Bagi pemerintah Zimbabwe, bijih itu bisa menjadi bahan baku pabrik di dalam negeri.',
    ],
    measure: [
      'Estimated lithium mined · Metal content',
      'Estimasi hasil tambang · Kandungan litium',
    ],
    heading: ['Half as much lithium as Chile', 'Separuh hasil tambang Cile'],
    body: [
      'Zimbabwe mined an estimated 28,000 tonnes of lithium in 2025. That’s the lithium inside the material. The map gives the mine credit wherever the next stage of processing takes place.',
      'Pada 2025 Zimbabwe diperkirakan menambang 28.000 ton litium. Angka ini menghitung kandungan litium dalam bahan tambang. Hasilnya tetap tercatat di Zimbabwe di mana pun pengolahan berikutnya berlangsung.',
    ],
    context: ['Zimbabwe · December 2022', 'Zimbabwe · Desember 2022'],
    ending: ['Changing what can cross the border', 'Mengubah syarat ekspor'],
    payoff: [
      'Zimbabwe restricted exports of unprocessed lithium ore to encourage local processing. That gives a mine a reason to build a plant nearby. If the plant takes years to finish, the mine still needs a buyer in the meantime.',
      'Zimbabwe membatasi ekspor bijih litium mentah untuk mendorong pengolahan lokal. Tambang jadi punya alasan membangun pabrik di dekatnya. Jika pembangunan makan waktu bertahun-tahun, siapa yang akan membeli bijih selama itu?',
    ],
    graphic: [
      [
        ['Policy lever', 'Instrumen kebijakan'],
        ['Restrict raw exports', 'Batasi ekspor mentah'],
      ],
      [
        ['Race against time', 'Tantangan waktu'],
        ['Build local capacity', 'Bangun fasilitas pengolahan'],
      ],
    ],
    source: 'IEA · Zimbabwe',
    url: 'https://www.iea.org/policies/28974-export-control-on-lithium-ore-in-zimbabwe',
  },
  'andes-lithium-stock': {
    prompts: [
      [
        'What does it cost to recover a tonne in the example?',
        'Berapa biaya memperoleh satu ton dalam contoh ini?',
      ],
      [
        'Which price leaves room to cover that cost?',
        'Harga mana yang cukup untuk menutup biaya itu?',
      ],
      [
        'Why can reserves shrink while the deposit stays intact?',
        'Mengapa cadangan bisa menyusut meski endapannya tetap utuh?',
      ],
      [
        'Who needs a new estimate before financing the mine?',
        'Siapa yang memerlukan estimasi baru sebelum membiayai tambang?',
      ],
      [
        'How far must costs fall to break even at the lower price?',
        'Berapa penurunan biaya yang diperlukan agar impas pada harga rendah?',
      ],
      [
        'What would distinguish a price revision from physical depletion?',
        'Apa yang membedakan revisi akibat harga dari berkurangnya mineral secara fisik?',
      ],
    ],
    headline: [
      'Can lithium reserves shrink without a single truck leaving?',
      'Bisakah cadangan litium menyusut tanpa ada yang ditambang?',
    ],
    intro: [
      'A geologist draws a line around a deposit. A fall in the lithium price can move that line even if nobody has touched the ground.',
      'Ahli geologi menarik garis batas cadangan. Harga litium yang jatuh bisa menggeser garis itu meski tak ada yang menggali tanahnya.',
    ],
    measure: ['Estimated lithium reserves', 'Estimasi cadangan litium'],
    heading: ['The price is inside the estimate', 'Harga ikut menentukan hitungan'],
    body: [
      'Chile reported over twice Argentina’s reserves in the 2025 tables. Reserves describe the portion considered economical to extract under the conditions used in the estimate. Countries may assess those conditions differently.',
      'Dalam tabel 2025, cadangan Cile lebih dari dua kali Argentina. Cadangan adalah bagian yang dinilai layak ditambang secara ekonomi menurut kondisi saat penilaian. Cara menilainya bisa berbeda antarnegara.',
    ],
    context: ['Illustration · One tonne of lithium', 'Ilustrasi · Satu ton litium'],
    ending: ['The same deposit at two prices', 'Endapan yang sama, dua harga'],
    payoff: [
      'Suppose recovery costs $8,000 a tonne. At $10,000 the project has room to cover that cost. At $7,000 it doesn’t. The metal remains a resource even if an updated assessment removes it from reserves.',
      'Misalkan biaya mengambil satu ton litium 8.000 dolar. Pada harga 10.000 dolar biaya itu tertutup. Pada 7.000 dolar, tidak. Logamnya masih ada sebagai sumber daya meski penilaian baru mengeluarkannya dari cadangan.',
    ],
    graphic: [
      [['Sale at $10,000', 'Harga jual 10.000 dolar'], ['+$2,000', '+2.000 dolar'], 2000],
      [['Sale at $7,000', 'Harga jual 7.000 dolar'], ['−$1,000', '−1.000 dolar'], -1000],
    ],
    source: 'USGS · Lithium',
    url: 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-lithium.pdf',
  },
  'argentina-lithium': {
    prompts: [
      ['Where is the lithium before processing?', 'Di mana litium berada sebelum diolah?'],
      [
        'Which part of the cargo is the buyer paying for?',
        'Bagian muatan mana yang dibayar pembeli?',
      ],
      [
        'Why can a heavier shipment contain less lithium?',
        'Mengapa muatan lebih berat bisa mengandung lebih sedikit litium?',
      ],
      [
        'What should Argentina’s customer ask both suppliers to quote?',
        'Angka apa yang perlu diminta pembeli dari kedua pemasok litium?',
      ],
      [
        'How would you compare a brine project with a hard-rock mine?',
        'Bagaimana membandingkan proyek air garam dengan tambang batuan keras?',
      ],
      [
        'Which test would settle a dispute over the value of a shipment?',
        'Uji apa yang bisa menyelesaikan sengketa nilai muatan?',
      ],
    ],
    headline: ['How do you mine a liquid?', 'Bagaimana cara menambang cairan?'],
    intro: [
      'At Argentina’s Fénix operation, lithium arrives at the plant dissolved in salty water. A buyer wants to know how much metal is in the shipment. Weighing the liquid won’t settle the bill.',
      'Di fasilitas Fénix di Argentina, litium tiba dalam bentuk larutan air garam. Pembeli ingin tahu berapa banyak litium dalam kiriman. Menimbang cairannya saja tak cukup.',
    ],
    measure: ['Lithium mined · Metal content', 'Hasil tambang · Kandungan litium'],
    heading: ['What the scales leave out', 'Yang luput dari timbangan'],
    body: [
      'Argentina’s estimated mine output rose by 9,200 tonnes in a year. The unit lets buyers compare lithium recovered from brine with lithium mined from rock, even though the raw materials look nothing alike.',
      'Estimasi hasil tambang Argentina naik 9.200 ton dalam setahun. Satuan kandungan litium memungkinkan pembeli membandingkan hasil dari air garam dengan batuan meski bahan asalnya sangat berbeda.',
    ],
    context: ['Fénix · Argentina', 'Fénix · Argentina'],
    ending: ['Two offers, one unit', 'Dua penawaran, satu satuan'],
    payoff: [
      'At Fénix the plant separates lithium from brine. A rival might offer a heavier shipment of a different compound. Ask both suppliers how many tonnes of lithium each cargo contains before comparing prices.',
      'Pabrik Fénix memisahkan litium dari air garam. Pemasok lain mungkin menawarkan muatan yang lebih berat dalam bentuk senyawa berbeda. Sebelum membandingkan harga, tanyakan berapa ton litium dalam setiap muatan.',
    ],
    graphic: [
      [
        ['Plant intake', 'Bahan masuk'],
        ['Lithium in brine', 'Litium dalam air garam'],
      ],
      [
        ['After separation', 'Setelah pemisahan'],
        ['Lithium concentrate', 'Konsentrat litium'],
      ],
    ],
    source: 'Rio Tinto · Fénix',
    url: 'https://www.riotinto.com/en/operations/south-america/fenix',
  },
  'central-asia-gold': {
    prompts: [
      [
        'Which two countries report the same gold output?',
        'Dua negara mana yang melaporkan produksi emas yang sama?',
      ],
      [
        'How much pure gold can one qualifying bar contain?',
        'Berapa kandungan emas murni dalam satu batang yang memenuhi standar?',
      ],
      [
        'What difference might disappear when tonnes are rounded?',
        'Selisih apa yang bisa hilang ketika angka ton dibulatkan?',
      ],
      [
        'Why would a dealer weigh each bar before paying?',
        'Mengapa pedagang menimbang tiap batang sebelum membayar?',
      ],
      [
        'How wide is the range of possible gold weights for 100 bars?',
        'Seberapa besar rentang berat emas murni untuk 100 batang?',
      ],
      [
        'Could a shipment settle which country mined more gold that year?',
        'Bisakah satu pengiriman membuktikan negara mana yang menambang lebih banyak emas tahun itu?',
      ],
    ],
    headline: [
      'Two countries, 130 tonnes each. An exact tie?',
      'Dua negara sama-sama 130 ton. Benarkah seri?',
    ],
    intro: [
      'A buyer has offers from Uzbekistan and Kazakhstan. Each country reports the same estimated mine output. If both suppliers offer 100 gold bars, are the offers equal?',
      'Seorang pembeli mendapat tawaran dari Uzbekistan dan Kazakhstan. Estimasi produksi emas kedua negara sama. Jika masing-masing pemasok menawarkan 100 batang emas, apakah nilainya sama?',
    ],
    measure: ['Estimated mine production', 'Estimasi hasil tambang'],
    heading: ['A tie at the scale of a country', 'Seri dalam angka nasional'],
    body: [
      'USGS put Uzbekistan and Kazakhstan at 130 tonnes each in 2025. The two estimates match at the published precision. Even a difference of several gold bars could disappear in that rounding.',
      'USGS memperkirakan hasil tambang Uzbekistan dan Kazakhstan masing-masing 130 ton pada 2025. Pada tingkat pembulatan itu, selisih beberapa batang emas pun bisa tak terlihat.',
    ],
    context: ['London · Gold delivery rules', 'London · Standar penyerahan emas'],
    ending: ['Even the bars vary', 'Batangan pun berbeda berat'],
    payoff: [
      'A London Good Delivery bar can contain 350 to 430 fine troy ounces. A hundred bars could therefore contain 35,000 to 43,000 ounces of pure gold. The buyer needs the actual fine weight before comparing bids.',
      'Satu batang emas standar London Good Delivery bisa mengandung 350 hingga 430 ons troy emas murni. Seratus batang bisa berisi 35.000 hingga 43.000 ons troy. Pembeli perlu tahu berat emas murni yang sebenarnya sebelum membandingkan harga.',
    ],
    graphic: [
      [['Minimum gold content', 'Kandungan minimum'], ['350 troy oz', '350 ons troy'], 350],
      [['Maximum gold content', 'Kandungan maksimum'], ['430 troy oz', '430 ons troy'], 430],
    ],
    source: 'LBMA · Good Delivery',
    url: 'https://www.lbma.org.uk/publications/good-delivery-rules/technical-specifications',
  },
  'west-africa-gold': {
    prompts: [
      ['Who buys gold for Ghana’s reserves?', 'Siapa yang membeli emas untuk cadangan Ghana?'],
      [
        'Where might a bar go after it leaves a mine?',
        'Ke mana emas batangan bisa dikirim setelah keluar dari tambang?',
      ],
      [
        'Why can national holdings stay flat as mining grows?',
        'Mengapa simpanan emas negara bisa tetap saat produksi naik?',
      ],
      [
        'Who competes with foreign buyers for Ghanaian gold?',
        'Siapa yang bersaing dengan pembeli asing untuk memperoleh emas Ghana?',
      ],
      [
        'What changes if the central bank buys a larger share of output?',
        'Apa yang berubah jika bank sentral membeli porsi yang lebih besar dari hasil tambang?',
      ],
      [
        'Which records would prove that locally mined gold entered official reserves?',
        'Catatan apa yang membuktikan emas lokal masuk cadangan resmi?',
      ],
    ],
    headline: [
      'Who gets the gold after it leaves a Ghanaian mine?',
      'Ke mana emas Ghana pergi setelah keluar dari tambang?',
    ],
    intro: [
      'A shipment can add to Ghana’s exports or wind up in the vaults of its own central bank. The decision comes after the gold has already been counted on this map.',
      'Kiriman emas bisa menambah ekspor Ghana atau masuk ke brankas bank sentralnya sendiri. Saat pilihan itu dibuat, emasnya sudah dihitung di peta ini.',
    ],
    measure: ['Estimated gold mined', 'Estimasi emas yang ditambang'],
    heading: ['A 60-tonne lead at the mine', 'Unggul 60 ton di tambang'],
    body: [
      'Ghana’s mines produced an estimated 60 tonnes more than South Africa’s in 2025. If every extra bar went to a buyer overseas, the lead would add nothing directly to Ghana’s official gold holdings.',
      'Pada 2025 hasil tambang Ghana diperkirakan 60 ton lebih banyak daripada Afrika Selatan. Jika semua kelebihan itu dibeli pihak luar negeri, simpanan emas resmi Ghana tak otomatis bertambah.',
    ],
    context: ['Ghana · 2021', 'Ghana · 2021'],
    ending: ['The central bank enters the market', 'Bank sentral ikut membeli'],
    payoff: [
      'In 2021 the Bank of Ghana launched a programme to buy locally produced gold for its reserves. A sale to the bank changes who owns the bar. The mine’s output figure stays exactly where it was.',
      'Pada 2021 Bank of Ghana memulai program pembelian emas lokal untuk menambah cadangan devisa. Penjualan ke bank mengubah pemilik emas. Angka produksi tambang tetap sama.',
    ],
    graphic: [
      [
        ['Mine statistics', 'Statistik tambang'],
        ['Metal produced this year', 'Emas yang dihasilkan tahun ini'],
      ],
      [
        ['Central bank accounts', 'Neraca bank sentral'],
        ['Metal held in reserve', 'Emas yang disimpan'],
      ],
    ],
    source: 'Bank of Ghana',
    url: 'https://www.bog.gov.gh/wp-content/uploads/2022/06/AnnRep-2021.pdf#page=30',
  },
  'cambodia-border': {
    prompts: [
      ['Who is sleeping in the classrooms?', 'Siapa yang tidur di ruang kelas?'],
      [
        'Why does the same dispute appear under both countries?',
        'Mengapa sengketa yang sama tercatat di kedua negara?',
      ],
      [
        'How can one conflict interrupt classes in many villages?',
        'Bagaimana satu konflik mengganggu sekolah di banyak desa?',
      ],
      [
        'Who needs a new place to stay before pupils return?',
        'Siapa yang memerlukan tempat tinggal baru sebelum murid kembali?',
      ],
      [
        'Would a ceasefire alone let the school reopen tomorrow?',
        'Apakah gencatan senjata saja cukup agar sekolah buka besok?',
      ],
      [
        'Which local reports would justify reopening one school ahead of another?',
        'Laporan setempat apa yang mendukung pembukaan satu sekolah lebih dulu?',
      ],
    ],
    headline: [
      'When a classroom becomes a shelter',
      'Ketika ruang kelas menjadi tempat pengungsian',
    ],
    intro: [
      'A head teacher wants to reopen a school near the Cambodia–Thailand border. In August 2025 UNICEF reported that displaced families were sheltering in schools and pagodas. Where will they sleep when classes resume?',
      'Seorang kepala sekolah ingin membuka kembali sekolah di perbatasan Kamboja dan Thailand. Pada Agustus 2025, UNICEF melaporkan bahwa warga mengungsi di sekolah dan pagoda. Di mana mereka akan tidur saat pelajaran dimulai lagi?',
    ],
    measure: [
      'Armed conflicts involving Cambodia’s government',
      'Konflik bersenjata yang melibatkan pemerintah Kamboja',
    ],
    heading: ['Two governments, one dispute', 'Dua pemerintah, satu sengketa'],
    body: [
      'The same border conflict appears under both governments in the Uppsala conflict data. It counts once worldwide. Yet fighting along one border can send families from several villages into several different schools.',
      'Dalam data konflik Uppsala, sengketa perbatasan yang sama tercatat untuk kedua pemerintah dan dihitung sekali dalam total dunia. Namun, pertempuran di satu perbatasan bisa membuat warga dari banyak desa mengungsi ke beberapa sekolah.',
    ],
    context: ['Cambodia · August 2025', 'Kamboja · Agustus 2025'],
    ending: ['What a ceasefire leaves to do', 'Pekerjaan setelah gencatan senjata'],
    payoff: [
      'An agreement can stop the shooting before families feel safe going home. To set a reopening date, a head teacher needs to know which classrooms are free and which families still need shelter.',
      'Tembakan bisa berhenti sebelum warga merasa aman untuk pulang. Saat menentukan tanggal masuk sekolah, kepala sekolah perlu tahu ruang mana yang kosong dan siapa yang masih membutuhkan tempat berlindung.',
    ],
    graphic: [
      [
        ['At the border', 'Di perbatasan'],
        ['Is it safe to return?', 'Sudah aman untuk pulang?'],
      ],
      [
        ['At the school', 'Di sekolah'],
        ['Is there room for pupils?', 'Ada ruang untuk belajar?'],
      ],
    ],
    source: 'UNICEF · Cambodia',
    url: 'https://www.unicef.org/cambodia/km/media/10086/file/UNICEF%20Cambodia%20SITREP%2020250808.pdf.pdf#page=1',
  },
  'ukraine-war': {
    prompts: [
      ['Which sea did the grain ships cross?', 'Laut mana yang dilalui kapal pengangkut gandum?'],
      [
        'Which parties shared the Istanbul centre?',
        'Pihak mana saja yang bekerja di pusat koordinasi Istanbul?',
      ],
      [
        'How could a ship leave port while the war continued?',
        'Bagaimana kapal bisa keluar dari pelabuhan saat perang berlanjut?',
      ],
      [
        'Why would a captain want all parties to recognise the corridor?',
        'Mengapa nakhoda perlu kepastian bahwa semua pihak mengakui koridor?',
      ],
      [
        'What if one party stopped recognising the agreed route?',
        'Bagaimana jika satu pihak tak lagi mengakui rute yang disepakati?',
      ],
      [
        'What would prove a passage agreement still applied on a later sailing date?',
        'Bukti apa yang menunjukkan kesepakatan pelayaran masih berlaku pada tanggal keberangkatan berikutnya?',
      ],
    ],
    headline: [
      'How did grain ships sail during a war?',
      'Bagaimana kapal gandum bisa berlayar saat perang?',
    ],
    intro: [
      'In July 2022, Russia and Ukraine were fighting. Their representatives would soon be working in the same coordination centre in Istanbul to keep grain moving.',
      'Pada Juli 2022, Rusia dan Ukraina sedang berperang. Tak lama kemudian, perwakilan keduanya bekerja di pusat koordinasi yang sama di Istanbul untuk memperlancar pengiriman biji-bijian.',
    ],
    measure: ['Wars involving Ukraine’s government', 'Perang yang melibatkan pemerintah Ukraina'],
    heading: ['A deal with a narrow purpose', 'Kesepakatan untuk satu keperluan'],
    body: [
      'The 2025 entry still records a war involving both governments. The earlier grain initiative addressed a smaller problem. How could a merchant captain know which route the parties had agreed to keep open?',
      'Catatan 2025 masih menunjukkan perang yang melibatkan kedua pemerintah. Kesepakatan biji-bijian sebelumnya menjawab persoalan yang lebih sempit. Bagaimana nakhoda kapal dagang tahu rute mana yang disepakati tetap terbuka?',
    ],
    context: ['Black Sea · 2022 agreement', 'Laut Hitam · Kesepakatan 2022'],
    ending: ['A shared desk in Istanbul', 'Satu meja di Istanbul'],
    payoff: [
      'Ukraine, Russia, Türkiye and the UN staffed the centre. Ukrainian vessels guided ships into international waters. A designated corridor gave captains a way to move cargo while the wider political dispute continued.',
      'Ukraina, Rusia, Turki, dan PBB menempatkan perwakilan di pusat itu. Kapal Ukraina memandu kapal dagang ke perairan internasional. Koridor khusus memungkinkan pengangkutan barang meski sengketa politik terus berlangsung.',
    ],
    graphic: [
      [
        ['Ukrainian ports', 'Pelabuhan Ukraina'],
        ['Guided passage to sea', 'Pemanduan menuju laut'],
      ],
      [
        ['Istanbul', 'Istanbul'],
        ['Four parties coordinate', 'Empat pihak berkoordinasi'],
      ],
    ],
    source: 'UN · Black Sea Grain Initiative',
    url: 'https://www.un.org/black-sea-grain-initiative',
  },
  'pakistan-border': {
    prompts: [
      ['Where does the food shipment reach land?', 'Di mana muatan pangan tiba di darat?'],
      [
        'Which two crossings did the aid agency use as routes?',
        'Dua perlintasan mana yang menjadi jalur bantuan?',
      ],
      [
        'Why doesn’t delivery to Karachi complete the journey?',
        'Mengapa tiba di Karachi belum berarti pengiriman selesai?',
      ],
      [
        'Who must clear a truck before it can cross the border?',
        'Siapa yang perlu mengizinkan truk melintasi perbatasan?',
      ],
      [
        'Would switching to Torkham help if the permit names Chaman?',
        'Apakah beralih ke Torkham membantu jika izin hanya berlaku di Chaman?',
      ],
      [
        'What local evidence could overturn a claim that all aid routes are blocked?',
        'Bukti setempat apa yang bisa membantah klaim bahwa semua jalur bantuan tertutup?',
      ],
    ],
    headline: [
      'One route for food aid to Afghanistan',
      'Salah satu jalur bantuan pangan ke Afghanistan',
    ],
    intro: [
      'A ship unloads food in Karachi for people in Afghanistan. The cargo has reached land. Now it needs permission to leave Pakistan.',
      'Kapal membongkar bantuan pangan di Karachi untuk warga Afghanistan. Muatan sudah tiba di darat. Kini perlu izin untuk keluar dari Pakistan.',
    ],
    measure: [
      'Conflicts with Pakistan’s government as a primary party',
      'Konflik dengan pemerintah Pakistan sebagai pihak utama',
    ],
    heading: ['Which border matters to this truck?', 'Perbatasan mana yang dilalui truk ini?'],
    body: [
      'UCDP lists five conflicts in 2025. Kashmir involved India and the Durand Line involved Afghanistan. A truck bound for Afghanistan depends on the conditions at its own crossing. The count says nothing about today’s queue.',
      'UCDP mencatat lima konflik pada 2025. Kashmir melibatkan India dan Garis Durand melibatkan Afghanistan. Truk tujuan Afghanistan bergantung pada kondisi di pos yang dilaluinya. Jumlah konflik tak menunjukkan antrean hari ini.',
    ],
    context: ['World Food Programme · November 2021', 'Program Pangan Dunia · November 2021'],
    ending: ['A second customs desk', 'Pemeriksaan berikutnya'],
    payoff: [
      'In 2021 the World Food Programme described routes from Karachi via Chaman and Torkham. If a truck bound for Chaman had to switch to Torkham, its driver would need a new route and permission to cross there. A second road helps only if it can be used.',
      'Pada 2021, Program Pangan Dunia mencatat jalur dari Karachi lewat Chaman dan Torkham. Jika truk tujuan Chaman harus beralih ke Torkham, sopir perlu jalur baru dan izin melintas di sana. Jalan kedua hanya berguna jika boleh dilalui.',
    ],
    graphic: [
      [
        ['Seaport', 'Pelabuhan laut'],
        ['Karachi', 'Karachi'],
      ],
      [
        ['Land crossings', 'Pos perbatasan darat'],
        ['Chaman or Torkham', 'Chaman atau Torkham'],
      ],
    ],
    source: 'World Food Programme · Pakistan',
    url: 'https://www.wfp.org/news/pakistan-supporting-wfp-it-ramps-humanitarian-operations-afghanistan',
  },
  'yemen-red-sea': {
    prompts: [
      ['How often does a ship have to leave?', 'Seberapa sering kapal harus berangkat?'],
      [
        'When does the first ship return on the shorter route?',
        'Kapan kapal pertama kembali lewat rute pendek?',
      ],
      [
        'Why does the detour cost an extra ship?',
        'Mengapa memutar membuat perusahaan butuh kapal tambahan?',
      ],
      [
        'Who waits longer if the line can’t charter a ninth ship?',
        'Siapa yang menunggu lebih lama jika kapal kesembilan tak bisa disewa?',
      ],
      [
        'Could eight ships keep a weekly schedule on a 60-day circuit?',
        'Bisakah delapan kapal menjaga jadwal mingguan untuk perjalanan 60 hari?',
      ],
      [
        'Which extra delays could undo a nine-ship plan?',
        'Penundaan apa lagi yang bisa menggagalkan rencana sembilan kapal?',
      ],
    ],
    headline: [
      'Why would a shipping line need a ninth ship?',
      'Mengapa perusahaan pelayaran perlu kapal kesembilan?',
    ],
    intro: [
      'A shipping line promises a departure every Friday. Eight ships are enough until a detour around Africa adds a week to the round trip.',
      'Perusahaan pelayaran menjanjikan keberangkatan setiap Jumat. Delapan kapal cukup sampai rute memutar lewat Afrika menambah waktu pulang pergi satu minggu.',
    ],
    measure: [
      'Conflicts with Yemen’s government as a primary party',
      'Konflik dengan pemerintah Yaman sebagai pihak utama',
    ],
    heading: ['One dispute can change a timetable', 'Satu sengketa mengubah jadwal'],
    body: [
      'Among the disputes in Yemen’s 2025 record, the Red Sea case lists the US and UK governments. Israel appears in a separate case. For a shipper, the costly part can be the extra distance taken to avoid the area.',
      'Dalam catatan Yaman tahun 2025, sengketa Laut Merah melibatkan pemerintah AS dan Inggris. Israel tercantum di kasus lain. Bagi perusahaan pelayaran, biaya bisa muncul dari jarak tambahan untuk menghindari kawasan itu.',
    ],
    context: ['UNCTAD example · India–Europe', 'Contoh UNCTAD · India–Eropa'],
    ending: ['Eight Fridays become nine', 'Delapan Jumat menjadi sembilan'],
    payoff: [
      'On a 56-day round trip, the first ship gets back in time to sail again after eight weeks. Stretch the trip to 63 days and it misses its slot. Keeping the weekly promise now takes one more ship.',
      'Dengan perjalanan 56 hari, kapal pertama kembali tepat waktu setelah delapan minggu. Jika perlu 63 hari, kapal itu melewatkan gilirannya. Agar jadwal mingguan terjaga, perusahaan perlu satu kapal lagi.',
    ],
    graphic: [
      [['56 days', '56 hari'], ['8 ships', '8 kapal'], 8],
      [['63 days', '63 hari'], ['9 ships', '9 kapal'], 9],
    ],
    source: 'UN Trade and Development',
    url: 'https://unctad.org/system/files/official-document/osginf2024d2_en.pdf#page=10',
  },
  'haiti-threshold': {
    prompts: [
      [
        'Who fought Haiti’s government in this record?',
        'Siapa yang berhadapan dengan pemerintah Haiti dalam catatan ini?',
      ],
      ['What does the war threshold count?', 'Apa yang dihitung untuk menentukan ambang perang?'],
      [
        'Why can a conflict qualify without crossing a border?',
        'Mengapa konflik bisa tergolong perang tanpa melintasi perbatasan?',
      ],
      [
        'What risk does a school principal face even away from the fighting?',
        'Risiko apa yang dihadapi kepala sekolah jauh dari pertempuran?',
      ],
      [
        'Would falling below the war threshold make the journey to school safe?',
        'Apakah angka di bawah ambang perang menjamin perjalanan ke sekolah aman?',
      ],
      [
        'Why would comparing school closures and deaths require matching dates and locations?',
        'Mengapa perbandingan penutupan sekolah dan kematian perlu waktu dan lokasi yang sepadan?',
      ],
    ],
    headline: [
      'How can a war involve just one government?',
      'Mengapa perang bisa melibatkan satu pemerintah saja?',
    ],
    intro: [
      'The other party in Haiti’s 2025 war record is Viv Ansanm, a coalition of gangs. Looking for a second country on the globe would miss the conflict entirely.',
      'Dalam catatan perang Haiti pada 2025, pihak yang berhadapan dengan pemerintah adalah Viv Ansanm, gabungan sejumlah geng. Mencari negara kedua di peta tak akan menjelaskan konflik ini.',
    ],
    measure: ['Wars involving Haiti’s government', 'Perang yang melibatkan pemerintah Haiti'],
    heading: ['Where the threshold lies', 'Di mana batasnya?'],
    body: [
      'The Uppsala Conflict Data Program (UCDP) classifies a state-based conflict as a war at 1,000 battle-related deaths in a year. An organised group can fight a government inside one country. What does that threshold tell a school principal?',
      'Program Data Konflik Uppsala (UCDP) menggolongkan konflik yang melibatkan negara sebagai perang jika kematian akibat pertempuran mencapai 1.000 dalam setahun. Lawannya bisa kelompok terorganisasi di dalam negeri. Apa arti ambang itu bagi kepala sekolah?',
    ],
    context: ['Haiti · 2024–25 school year', 'Haiti · Tahun ajaran 2024–25'],
    ending: ['A school year interrupted', 'Tahun ajaran yang terputus'],
    payoff: [
      'UNICEF reported 1,606 schools closed during the school year. That figure covers a different period and a different harm. A school can close because the journey is unsafe even when no fighting takes place inside it.',
      'UNICEF melaporkan 1.606 sekolah tutup selama tahun ajaran itu. Angka tersebut mencakup periode dan dampak yang berbeda. Sekolah bisa tutup karena perjalanan ke sana berbahaya meski tak ada pertempuran di gedungnya.',
    ],
    graphic: [
      [
        ['Schools closed', 'Sekolah tutup'],
        ['1,606', '1.606'],
      ],
      [
        ['Children deprived of learning', 'Anak kehilangan kesempatan belajar'],
        ['243,000', '243.000'],
      ],
    ],
    source: 'UNICEF · Haiti',
    url: 'https://www.unicef.org/media/178391/file/Haiti-Humanitarian-Situation-Report-No.8%2C-31-December-2025.pdf#page=3',
  },
  'myanmar-conflicts': {
    prompts: [
      ['Where are the displaced families staying?', 'Di mana keluarga yang mengungsi tinggal?'],
      [
        'Which count includes people who cannot return home yet?',
        'Angka mana yang mencakup orang yang belum bisa pulang?',
      ],
      [
        'How can displacement rise while the number of conflicts falls?',
        'Mengapa jumlah pengungsi bisa naik ketika jumlah konflik turun?',
      ],
      [
        'Who needs beds after fighting near their homes stops?',
        'Siapa yang masih butuh ranjang setelah pertempuran dekat rumah berhenti?',
      ],
      [
        'What happens if fewer people flee but even fewer return?',
        'Bagaimana jika lebih sedikit orang mengungsi tetapi yang pulang lebih sedikit lagi?',
      ],
      [
        'What evidence would support closing a shelter despite a rising national total?',
        'Bukti apa yang mendukung penutupan satu penampungan meski jumlah pengungsi nasional naik?',
      ],
    ],
    headline: [
      'Fewer conflicts, more people displaced inside Myanmar',
      'Konflik berkurang, pengungsi dalam negeri di Myanmar bertambah',
    ],
    intro: [
      'Imagine running a shelter in Myanmar. You hear that the number of conflicts fell. Can you send spare beds elsewhere if the families who arrived last year still can’t go home?',
      'Bayangkan kamu mengelola tempat pengungsian di Myanmar. Jumlah konflik turun. Bisakah kamu mengirim ranjang ke tempat lain jika keluarga yang datang tahun lalu masih belum bisa pulang?',
    ],
    measure: [
      'Conflicts with Myanmar’s government as a primary party',
      'Konflik dengan pemerintah Myanmar sebagai pihak utama',
    ],
    heading: ['What disappeared from the tally?', 'Apa yang berkurang?'],
    body: [
      'The Uppsala Conflict Data Program counted six armed conflicts involving Myanmar’s government in 2024 and five in 2025. One conflict can still force families out of many towns.',
      'Program Data Konflik Uppsala mencatat enam konflik bersenjata yang melibatkan pemerintah Myanmar pada 2024 dan lima pada 2025. Satu konflik saja bisa memaksa keluarga dari banyak kota mengungsi.',
    ],
    context: [
      'Myanmar · Estimated internal displacement',
      'Myanmar · Estimasi pengungsi dalam negeri',
    ],
    ending: ['Who still needs a place to stay?', 'Siapa yang masih butuh tempat tinggal?'],
    payoff: [
      'UNHCR estimated that 3.6 million people were displaced inside Myanmar by the end of 2025. If more people flee than find a lasting home, the number still displaced can rise even as the conflict count falls.',
      'Menurut estimasi UNHCR, 3,6 juta orang masih mengungsi di dalam Myanmar pada akhir 2025. Jika jumlah orang yang baru mengungsi melebihi jumlah yang bisa menetap kembali, pengungsi bisa bertambah meski konflik berkurang.',
    ],
    graphic: [
      [['2024', '2024'], ['3.5 million people', '3,5 juta orang'], 3.5],
      [['2025', '2025'], ['3.6 million people', '3,6 juta orang'], 3.6],
    ],
    source: 'UNHCR · Myanmar',
    url: 'https://www.unhcr.org/br/sites/default/files/2026-06/unhcr-annual-results-report-2025-myanmar.pdf#page=4',
  },
  'mali-government': {
    prompts: [
      ['Which part of Mali is under discussion?', 'Bagian Mali mana yang sedang dibahas?'],
      ['What do the two labels on Azawad describe?', 'Apa arti kedua label pada sengketa Azawad?'],
      [
        'Why would adding both labels count a dispute twice?',
        'Mengapa menjumlahkan kedua label membuat satu sengketa terhitung dua kali?',
      ],
      [
        'Who decides where a local official has authority?',
        'Siapa yang menentukan wilayah kewenangan pejabat setempat?',
      ],
      [
        'What remains unsettled after agreement on appointments?',
        'Apa yang belum selesai setelah ada kesepakatan tentang penunjukan pejabat?',
      ],
      [
        'Which clauses would you check before saying the territorial dispute was settled?',
        'Pasal mana yang perlu diperiksa sebelum menyatakan sengketa wilayah sudah selesai?',
      ],
    ],
    headline: [
      'Does naming an official settle a boundary in Mali?',
      'Apakah penunjukan pejabat menentukan batas wilayah di Mali?',
    ],
    intro: [
      'Imagine talks about Azawad in northern Mali. The parties agree on who appoints a local official. Have they also agreed on which towns that official can govern?',
      'Bayangkan perundingan tentang Azawad di Mali utara. Para pihak sepakat soal siapa yang menunjuk pejabat setempat. Apakah mereka juga sudah sepakat kota mana saja yang boleh diatur pejabat itu?',
    ],
    measure: [
      'Conflicts with Mali’s government as a primary party',
      'Konflik dengan pemerintah Mali sebagai pihak utama',
    ],
    heading: ['Three disputes in the register', 'Tiga sengketa dalam catatan'],
    body: [
      'The Uppsala conflict data list three armed conflicts with Mali’s government as a primary party in 2025. The dispute over Azawad concerns both government and territory. Counting each label separately would add a fourth conflict by mistake.',
      'Data konflik Uppsala mencatat tiga konflik bersenjata dengan pemerintah Mali sebagai pihak utama pada 2025. Sengketa Azawad menyangkut pemerintahan sekaligus wilayah. Menghitung kedua hal ini secara terpisah akan membuat jumlahnya keliru menjadi empat.',
    ],
    context: ['Mali · Reading the 2025 record', 'Mali · Membaca catatan 2025'],
    ending: ['What would an agreement cover?', 'Apa yang perlu disepakati?'],
    payoff: [
      'An appointment settles who holds office. A boundary decides where that authority applies. In our example the negotiators still need a map both sides accept before two towns know whose orders to follow.',
      'Penunjukan menentukan siapa yang menjabat. Batas wilayah menentukan di mana ia berwenang. Dalam contoh ini, perunding masih perlu menyepakati peta agar warga tahu perintah siapa yang berlaku di kota mereka.',
    ],
    graphic: [
      [
        ['Government', 'Pemerintahan'],
        ['Who makes the decisions?', 'Siapa yang mengambil keputusan?'],
      ],
      [
        ['Territory', 'Wilayah'],
        ['Where do they apply?', 'Di mana keputusan berlaku?'],
      ],
    ],
    source: 'UCDP · Armed Conflict Dataset',
    url: 'https://ucdp.uu.se/downloads/#armedconflict',
  },
  'india-china-population': {
    prompts: [
      ['Which country leads in the 2021 figures?', 'Negara mana yang unggul dalam angka 2021?'],
      ['Which date came from the UN projection?', 'Tanggal mana yang berasal dari proyeksi PBB?'],
      [
        'Why can a later estimate put the crossover earlier?',
        'Mengapa estimasi yang lebih baru bisa menempatkan pergantian posisi lebih awal?',
      ],
      [
        'Which estimate was available to a reporter in 2023?',
        'Perkiraan mana yang tersedia bagi wartawan pada 2023?',
      ],
      [
        'How could a small revision change the year of the crossover?',
        'Bagaimana revisi kecil bisa mengubah tahun pergantian posisi?',
      ],
      [
        'What would you check before calling the original headline wrong?',
        'Apa yang perlu diperiksa sebelum menyebut judul berita lama keliru?',
      ],
    ],
    headline: [
      'Did India pass China in 2021 or 2023?',
      'India menyalip Tiongkok pada 2021 atau 2023?',
    ],
    intro: [
      'In April 2023 the UN expected India to overtake China that month. Move the atlas back to 2021 and India is already ahead. How can both dates appear in print?',
      'Pada April 2023 PBB memperkirakan penduduk India akan melampaui Tiongkok bulan itu. Geser atlas ke 2021 dan India sudah unggul. Mengapa ada dua tanggal?',
    ],
    measure: ['Midyear population estimates', 'Estimasi penduduk pertengahan tahun'],
    heading: ['A narrow gap among billions', 'Selisih tipis di antara miliaran orang'],
    body: [
      'In this World Bank series, China led in 2020. A year later the gap was about 1.8 million in India’s favour, barely more than one person per thousand residents of India.',
      'Dalam seri Bank Dunia ini, Tiongkok unggul pada 2020. Setahun kemudian India unggul sekitar 1,8 juta jiwa, hanya sedikit di atas satu orang per seribu penduduk India.',
    ],
    context: ['Two estimates of the crossover', 'Dua perkiraan waktu pergantian'],
    ending: ['A headline freezes an estimate', 'Perkiraan bisa berubah setelah berita terbit'],
    payoff: [
      'The UN warned that revisions could change its projection. The 2023 headline captured what analysts expected then. The atlas uses a later series. Neither tells us the exact day India passed China.',
      'PBB mengingatkan bahwa proyeksinya bisa berubah. Berita pada 2023 memuat perkiraan saat itu. Atlas memakai seri yang terbit belakangan. Keduanya tak bisa memastikan kapan persis jumlah penduduk India melampaui Tiongkok.',
    ],
    graphic: [
      [
        ['UN projection in 2023', 'Proyeksi PBB pada 2023'],
        ['April 2023', 'April 2023'],
      ],
      [
        ['Atlas series', 'Seri atlas'],
        ['India ahead by mid-2021', 'India unggul pada pertengahan 2021'],
      ],
    ],
    source: 'UN DESA · Population',
    url: 'https://www.un.org/en/desa/india-overtake-china-world-most-populous-country-april-2023-united-nations-projects',
  },
  'nigeria-brazil': {
    prompts: [
      [
        'Which country has more residents in this estimate?',
        'Negara mana yang penduduknya lebih banyak menurut estimasi ini?',
      ],
      [
        'Which record identifies a particular child?',
        'Dokumen mana yang menunjukkan identitas seorang anak?',
      ],
      [
        'How could a survey count an unregistered baby?',
        'Bagaimana survei bisa menghitung bayi yang kelahirannya belum terdaftar?',
      ],
      [
        'Why offer registration at a clinic?',
        'Mengapa layanan pencatatan kelahiran disediakan di klinik?',
      ],
      [
        'Would more certificates prove that more babies were born?',
        'Apakah bertambahnya akta membuktikan lebih banyak bayi lahir?',
      ],
      [
        'What data would reveal which children a clinic-based programme still misses?',
        'Data apa yang menunjukkan anak mana yang belum terjangkau program di klinik?',
      ],
    ],
    headline: [
      'Can a child be counted before getting a birth certificate?',
      'Bisakah anak terhitung sebelum punya akta lahir?',
    ],
    intro: [
      'A population estimate can include a baby whose parents haven’t registered the birth. Years later the family may still need a document with that child’s name on it.',
      'Estimasi penduduk bisa mencakup bayi yang kelahirannya belum didaftarkan. Bertahun-tahun kemudian, keluarganya mungkin masih perlu dokumen yang mencantumkan nama anak itu.',
    ],
    measure: ['Estimated midyear residents', 'Estimasi penduduk pertengahan tahun'],
    heading: ['How many doses should a clinic order?', 'Berapa dosis yang perlu dipesan klinik?'],
    body: [
      'Nigeria has more residents than Brazil. Neither national figure tells a clinic how many babies live nearby. A household survey can count a child whose parents report that the birth was never registered.',
      'Penduduk Nigeria lebih banyak daripada Brasil. Kedua angka nasional itu belum menunjukkan berapa bayi yang tinggal di dekat klinik. Dalam survei rumah tangga, bayi tetap bisa terhitung meski orang tuanya mengatakan kelahirannya belum didaftarkan.',
    ],
    context: [
      'Nigeria · Electronic birth registration',
      'Nigeria · Pencatatan kelahiran elektronik',
    ],
    ending: ['One visit can do two jobs', 'Dua urusan dalam satu kunjungan'],
    payoff: [
      'Nigeria has linked birth registration to health services. A clinic can use local population estimates to order vaccines, then help a family register a child during a visit. Only the second step creates an individual birth record.',
      'Nigeria menghubungkan pendaftaran kelahiran dengan layanan kesehatan. Klinik bisa memesan vaksin berdasarkan estimasi penduduk setempat, lalu membantu orang tua mendaftarkan anak saat berkunjung. Baru pada tahap kedua kelahiran anak itu tercatat.',
    ],
    graphic: [
      [
        ['Population estimate', 'Estimasi penduduk'],
        ['Plan for a community', 'Merencanakan layanan warga'],
      ],
      [
        ['Birth record', 'Catatan kelahiran'],
        ['Document one child’s birth', 'Mencatat kelahiran satu anak'],
      ],
    ],
    source: 'UNICEF · Nigeria',
    url: 'https://data.unicef.org/wp-content/uploads/2026/06/A-Statistical-Profile-of-Birth-Registration-in-Nigeria_final-June-2026.pdf#page=13',
  },
  'mexico-migration': {
    prompts: [
      [
        'Were there more arrivals or departures in Mexico?',
        'Di Meksiko, mana yang lebih banyak, orang yang datang atau pergi?',
      ],
      ['What does a negative migration balance tell you?', 'Apa arti migrasi neto negatif?'],
      [
        'How many people would have to leave if a million arrived?',
        'Berapa orang yang harus pergi jika sejuta orang datang?',
      ],
      [
        'Which arrivals matter to a local school director?',
        'Pendatang mana yang perlu diperhitungkan kepala sekolah setempat?',
      ],
      [
        'What if arrivals and departures both doubled instead of rising by equal numbers?',
        'Bagaimana jika jumlah yang datang dan pergi sama-sama menjadi dua kali lipat?',
      ],
      [
        'What would disprove a claim that nobody moved into Mexico that year?',
        'Apa yang membantah klaim bahwa tak ada orang yang pindah ke Meksiko tahun itu?',
      ],
    ],
    headline: [
      'Could a million people have moved to Mexico?',
      'Mungkinkah sejuta orang pindah ke Meksiko?',
    ],
    intro: [
      'Mexico’s estimated net loss to migration was 108,037 people in 2025. A school director might still need more classrooms for newcomers. How could both be true?',
      'Pada 2025, jumlah orang yang meninggalkan Meksiko diperkirakan melebihi jumlah pendatang sebanyak 108.037 orang. Mengapa sekolah masih mungkin perlu menambah kelas untuk murid pendatang?',
    ],
    measure: ['Net migration · People', 'Migrasi neto · Orang'],
    heading: ['A negative number with two sides', 'Dua sisi angka negatif'],
    body: [
      'Subtract departures from arrivals to get the balance. Add a hundred people to each side and the balance stays exactly the same. The school has to plan for arrivals in its own district.',
      'Migrasi neto adalah jumlah pendatang dikurangi jumlah yang pergi. Tambahkan seratus orang pada masing-masing angka, selisihnya tetap sama. Sekolah perlu tahu jumlah pendatang di wilayahnya sendiri.',
    ],
    context: ['Illustration · Same migration balance', 'Ilustrasi · Selisih migrasi yang sama'],
    ending: ['Two very different years on paper', 'Dua gambaran yang jauh berbeda'],
    payoff: [
      'Yes. A million arrivals and 1,108,037 departures would fit. So would 100,000 arrivals and 208,037 departures. To plan classrooms, ask how many school-age children settled nearby.',
      'Bisa. Sejuta pendatang dan 1.108.037 orang yang pergi cocok dengan angka itu. Begitu pula 100.000 pendatang dan 208.037 orang yang pergi. Untuk merencanakan kelas, cari tahu berapa anak usia sekolah yang menetap di sekitar sekolah.',
    ],
    graphic: [
      [
        ['100,000 arrivals', '100.000 pendatang'],
        ['208,037 departures', '208.037 orang pergi'],
        208037,
      ],
      [
        ['1,000,000 arrivals', '1.000.000 pendatang'],
        ['1,108,037 departures', '1.108.037 orang pergi'],
        1108037,
      ],
    ],
    source: 'World Bank · Net migration',
    url: 'https://data.worldbank.org/indicator/SM.POP.NETM',
  },
  'uganda-asylum': {
    prompts: [
      ['What does the family need a plot for?', 'Untuk apa keluarga memerlukan lahan?'],
      [
        'Who can arrange land outside the settlement scheme?',
        'Siapa yang bisa membantu memperoleh lahan di luar skema permukiman?',
      ],
      [
        'Why would one plot per person overstate demand?',
        'Mengapa satu bidang tanah per orang bisa melebihkan kebutuhan?',
      ],
      [
        'Which local agreement could help a newly arrived family?',
        'Kesepakatan setempat apa yang bisa membantu keluarga pendatang baru?',
      ],
      [
        'What changes if more families arrive but plot sizes shrink?',
        'Apa yang berubah jika lebih banyak keluarga datang tetapi ukuran lahan mengecil?',
      ],
      [
        'What would show that available land can legally be allocated?',
        'Bukti apa yang menunjukkan lahan yang tersedia boleh dibagikan?',
      ],
    ],
    headline: [
      'Who can offer a refugee family land in Uganda?',
      'Siapa yang bisa menyediakan tanah bagi keluarga pengungsi di Uganda?',
    ],
    intro: [
      'A new family arrives in a Ugandan settlement. They need space for a home and a garden. Would the national refugee count tell you how many plots to set aside?',
      'Keluarga baru tiba di permukiman pengungsi di Uganda. Mereka perlu tanah untuk rumah dan kebun. Bisakah jumlah pengungsi nasional menentukan berapa bidang tanah yang harus disiapkan?',
    ],
    measure: ['People under UNHCR’s refugee mandate', 'Orang di bawah mandat pengungsi UNHCR'],
    heading: ['Almost two million people hosted', 'Hampir dua juta orang ditampung'],
    body: [
      'Uganda’s 2025 total includes earlier arrivals and people in refugee-like situations. Some families already have land. A planner needs to count households still waiting for a plot, then find out which land is available.',
      'Angka Uganda pada 2025 mencakup pendatang lama dan orang dalam situasi serupa pengungsi. Sebagian keluarga sudah punya lahan. Perencana perlu menghitung keluarga yang masih menunggu dan memeriksa lahan yang tersedia.',
    ],
    context: ['Uganda · 2024 settlement report', 'Uganda · Laporan permukiman 2024'],
    ending: ['Two ways to find a plot', 'Dua cara memperoleh lahan'],
    payoff: [
      'Uganda’s Office of the Prime Minister oversees land allocation in designated settlements. Some families also arrange access with local communities. Those arrangements matter when a national promise of protection meets the limits of a village’s land.',
      'Kantor Perdana Menteri Uganda mengatur pembagian lahan di permukiman resmi. Sebagian keluarga juga mendapat akses lewat kesepakatan dengan warga setempat. Di tingkat desa, luas lahan yang tersedia ikut menentukan cara menerima pengungsi.',
    ],
    graphic: [
      [
        ['Designated settlement', 'Permukiman resmi'],
        ['Government allocation', 'Pembagian oleh pemerintah'],
      ],
      [
        ['Community land', 'Tanah masyarakat'],
        ['Local agreements', 'Kesepakatan setempat'],
      ],
    ],
    source: 'UNHCR · Uganda',
    url: 'https://www.unhcr.org/uk/sites/uk/files/2025-06/Uganda%20ARR%202024_15.pdf#page=26',
  },
  'syria-origin': {
    prompts: [
      ['Which country did these families leave?', 'Negara mana yang ditinggalkan keluarga ini?'],
      [
        'Which map shows where people found protection?',
        'Peta mana yang menunjukkan tempat orang memperoleh perlindungan?',
      ],
      [
        'Why can a family know the way home and still struggle to return?',
        'Mengapa keluarga yang tahu jalan pulang tetap bisa kesulitan kembali?',
      ],
      [
        'Who might hold another copy of a property record?',
        'Siapa yang mungkin menyimpan salinan dokumen kepemilikan?',
      ],
      [
        'What if a safe road reopens before the land registry does?',
        'Bagaimana jika jalan sudah aman tetapi kantor pertanahan belum buka?',
      ],
      [
        'Which evidence helps establish ownership beyond a family’s country of origin?',
        'Bukti apa yang membantu menunjukkan kepemilikan selain asal negara keluarga?',
      ],
    ],
    headline: ['What if the deed to your home is gone?', 'Bagaimana kalau surat rumah hilang?'],
    intro: [
      'A Syrian family can remember every turn on the road home and still struggle to prove the house is theirs. The document that settled the question may have been lost during the journey.',
      'Sebuah keluarga Suriah mungkin hafal setiap belokan menuju rumah, tetapi kesulitan membuktikan rumah itu milik mereka. Surat kepemilikannya bisa hilang saat mengungsi.',
    ],
    measure: [
      'People from Syria under UNHCR’s refugee mandate',
      'Orang asal Suriah di bawah mandat pengungsi UNHCR',
    ],
    heading: ['Why Syria lights up on the map', 'Mengapa Suriah disorot di peta?'],
    body: [
      'The 2025 figure groups people by origin, including those in refugee-like situations. The mark on Syria tells you where they came from. The asylum map answers a different question about where people found protection.',
      'Angka 2025 mengelompokkan orang menurut asal, termasuk mereka dalam situasi serupa pengungsi. Sorotan pada Suriah menunjukkan tempat asal. Peta negara suaka menunjukkan tempat orang mendapat perlindungan.',
    ],
    context: ['Syria · Housing and property', 'Suriah · Rumah dan kepemilikan'],
    ending: ['The journey through the land registry', 'Perjalanan ke kantor pertanahan'],
    payoff: [
      'UNHCR describes helping returnees obtain replacement deeds and copies of sale contracts. A border can reopen in a day. Reconstructing a paper trail for one house can take much longer.',
      'UNHCR menjelaskan bantuan bagi warga yang pulang untuk mendapatkan pengganti bukti kepemilikan dan salinan akta jual beli. Perbatasan bisa dibuka dalam sehari. Menelusuri kembali dokumen satu rumah bisa jauh lebih lama.',
    ],
    graphic: [
      [
        ['Missing proof', 'Bukti yang hilang'],
        ['Ownership deed', 'Bukti kepemilikan'],
      ],
      [
        ['Another record to look for', 'Dokumen lain yang bisa ditelusuri'],
        ['Copy of the sale contract', 'Salinan akta jual beli'],
      ],
    ],
    source: 'UNHCR · Syria',
    url: 'https://help.unhcr.org/syria/where-to-find-help/legal-assistance/legal-idp-returnee/',
  },
  'bangladesh-density': {
    prompts: [
      [
        'Which existing site could shelter neighbours?',
        'Lokasi mana yang sudah ada dan bisa menjadi tempat pengungsian?',
      ],
      [
        'How would the building be used on an ordinary day?',
        'Untuk apa bangunan itu dipakai pada hari biasa?',
      ],
      [
        'Why does a second use for a school save land?',
        'Mengapa fungsi tambahan sekolah bisa menghemat lahan?',
      ],
      [
        'Who might have to move if the village chose a new site?',
        'Siapa yang mungkin perlu pindah jika desa memilih lokasi baru?',
      ],
      [
        'What happens to classes if floods last several weeks?',
        'Bagaimana nasib pelajaran jika banjir berlangsung beberapa pekan?',
      ],
      [
        'What local evidence would show that families can safely reach the proposed shelter?',
        'Bukti setempat apa yang menunjukkan keluarga bisa mencapai calon tempat pengungsian dengan aman?',
      ],
    ],
    headline: [
      'Where do you put a flood shelter when every plot is in use?',
      'Di mana membangun tempat evakuasi jika lahan sudah penuh?',
    ],
    intro: [
      'In a riverside community in Bangladesh, building a shelter on fresh land could mean moving a household. One proposal starts with a site children already visit every day.',
      'Di desa tepi sungai di Bangladesh, membangun tempat evakuasi di lahan baru bisa berarti memindahkan keluarga. Salah satu usulan memanfaatkan tempat yang didatangi anak-anak setiap hari.',
    ],
    measure: ['Residents per km² of land', 'Penduduk per km² daratan'],
    heading: ['The land left after water', 'Daratan di luar perairan'],
    body: [
      'Bangladesh averaged nearly three times India’s population density in 2024. The calculation leaves out inland water. It also says little about which roads will still connect a village to high ground after a flood.',
      'Pada 2024 kepadatan penduduk Bangladesh hampir tiga kali India. Luas perairan darat dikeluarkan dari hitungan. Angka itu juga tak menunjukkan jalan mana yang masih bisa dilalui menuju tempat tinggi saat banjir.',
    ],
    context: ['Bangladesh · Flood shelter proposal', 'Bangladesh · Usulan tempat evakuasi banjir'],
    ending: ['Replace the old school', 'Mengganti gedung sekolah lama'],
    payoff: [
      'A World Bank project proposed replacing worn-out primary schools with buildings that could double as flood shelters. The village could keep a school on the same plot and gain a refuge without acquiring another site.',
      'Proyek Bank Dunia mengusulkan penggantian gedung SD yang rusak dengan bangunan yang juga bisa menampung warga saat banjir. Desa tetap punya sekolah dan memperoleh tempat evakuasi tanpa membebaskan lahan baru.',
    ],
    graphic: [
      [
        ['Ordinary school day', 'Hari biasa'],
        ['Primary classrooms', 'Ruang kelas SD'],
      ],
      [
        ['When the river rises', 'Saat sungai meluap'],
        ['Shelter for neighbours', 'Tempat evakuasi warga'],
      ],
    ],
    source: 'World Bank · Bangladesh',
    url: 'https://documents1.worldbank.org/curated/en/099405001282225580/pdf/Project0Information0Document010Resilient0Infrastructure0for0Adaptation0and0Vulnerability0Reduction010P173312.pdf#page=9',
  },
  'bangladesh-pakistan-asylum': {
    prompts: [
      ['What fuel is the agency dividing?', 'Bahan bakar apa yang dibagikan lembaga bantuan?'],
      [
        'Which total counts people rather than kitchens?',
        'Angka mana yang menghitung orang dan bukan dapur?',
      ],
      [
        'How does sharing a stove change the order?',
        'Bagaimana pemakaian satu kompor bersama mengubah pesanan?',
      ],
      [
        'Who could run out of gas under an equal split?',
        'Siapa yang bisa kehabisan gas jika pasokan dibagi rata?',
      ],
      [
        'Would twice as many kitchens always need twice as many cylinders?',
        'Apakah dua kali jumlah dapur selalu membutuhkan dua kali jumlah tabung?',
      ],
      [
        'Which refill records would justify changing next year’s allocation?',
        'Catatan isi ulang mana yang mendukung perubahan jatah tahun depan?',
      ],
    ],
    headline: [
      'Should two refugee programmes split a fuel order in half?',
      'Haruskah jatah gas dibagi rata antara dua negara?',
    ],
    intro: [
      'Bangladesh and Pakistan host nearly equal numbers of refugees in this dataset. An aid agency has a year’s supply of cooking gas to divide between them. What should it count first?',
      'Dalam data ini, jumlah pengungsi yang ditampung Bangladesh dan Pakistan hampir sama. Sebuah badan bantuan hendak membagi pasokan gas untuk memasak selama setahun. Apa yang perlu dihitung dulu?',
    ],
    measure: [
      'People hosted under UNHCR’s refugee mandate',
      'Orang yang ditampung di bawah mandat pengungsi UNHCR',
    ],
    heading: ['Only 19,000 apart', 'Selisihnya hanya 19.000 orang'],
    body: [
      'Both 2025 counts include people in refugee-like situations. Fuel is delivered to kitchens. Five people sharing one stove need a different delivery plan from five people living in separate homes.',
      'Kedua angka 2025 mencakup orang dalam situasi serupa pengungsi. Gas dikirim ke dapur. Lima orang yang memakai satu kompor bersama perlu jadwal pengiriman berbeda dari lima orang di rumah masing-masing.',
    ],
    context: ['Bangladesh · Rohingya response', 'Bangladesh · Bantuan bagi pengungsi Rohingya'],
    ending: ['Count kitchens and refills', 'Hitung dapur dan isi ulang'],
    payoff: [
      'A UNHCR agreement in Bangladesh planned a year of cooking gas for over 35,000 refugees. To split an order fairly, multiply the number of kitchens by the refills each needs. Equal populations alone can’t justify equal shares.',
      'Kesepakatan UNHCR di Bangladesh mencakup rencana pasokan gas setahun untuk lebih dari 35.000 pengungsi. Agar adil, hitung jumlah dapur dan kebutuhan isi ulang tiap dapur. Jumlah pengungsi yang sama belum tentu berarti jatah yang sama.',
    ],
    graphic: [
      [
        ['Planned coverage', 'Sasaran penerima'],
        ['Over 35,000 people', 'Lebih dari 35.000 orang'],
      ],
      [
        ['Planned duration', 'Lama bantuan'],
        ['12 months', '12 bulan'],
      ],
    ],
    source: 'UNHCR · Bangladesh',
    url: 'https://www.unhcr.org/kw/en/news/unhcr-and-kfaed-sign-us-2-million-agreement-support-rohingya-refugees-bangladesh',
  },
  'sudan-displacement': {
    prompts: [
      ['Which country is the transit centre in?', 'Di negara mana pusat transit berada?'],
      [
        'Who is still at the centre when the next bus arrives?',
        'Siapa yang masih berada di pusat transit ketika bus berikutnya tiba?',
      ],
      [
        'Why can a bus delay double the need for beds?',
        'Mengapa keterlambatan bus bisa menggandakan kebutuhan ranjang?',
      ],
      [
        'When might an extra bus help more than extra beds?',
        'Kapan bus tambahan lebih bermanfaat daripada ranjang tambahan?',
      ],
      [
        'How many beds would cover three nights at the same arrival rate?',
        'Berapa ranjang untuk tiga malam jika jumlah pendatang per hari tetap?',
      ],
      [
        'Which logs would separate an arrival surge from a transport delay?',
        'Catatan mana yang membedakan lonjakan pendatang dari keterlambatan angkutan?',
      ],
    ],
    headline: [
      'How many beds does a border town need tonight?',
      'Berapa tempat tidur yang dibutuhkan di perbatasan malam ini?',
    ],
    intro: [
      'At Renk in South Sudan, families fleeing Sudan can stop at a transit centre before moving on. A delayed bus can change the number sleeping there overnight.',
      'Di Renk, Sudan Selatan, keluarga yang mengungsi dari Sudan bisa singgah di pusat transit. Satu bus yang terlambat bisa mengubah jumlah orang yang menginap malam itu.',
    ],
    measure: [
      'People from Sudan under UNHCR’s refugee mandate',
      'Orang asal Sudan di bawah mandat pengungsi UNHCR',
    ],
    heading: ['A count across many borders', 'Angka dari banyak perbatasan'],
    body: [
      'The number from Sudan rose by about 1.32 million between 2023 and 2025, including people in refugee-like situations. They were spread across host countries. Only some journeys passed through Renk.',
      'Jumlah orang asal Sudan naik sekitar 1,32 juta dari 2023 hingga 2025, termasuk mereka dalam situasi serupa pengungsi. Mereka tersebar di berbagai negara penerima. Hanya sebagian yang melewati Renk.',
    ],
    context: ['Transit centre · Illustration', 'Pusat transit · Ilustrasi'],
    ending: ['The bus timetable matters', 'Jadwal bus ikut menentukan'],
    payoff: [
      'UNHCR describes families travelling onward from Renk by road. Suppose 100 people arrive each day. If the journey onward takes two nights of waiting instead of one, twice as many people may need beds at once.',
      'UNHCR mencatat keluarga melanjutkan perjalanan darat dari Renk. Misalkan 100 orang tiba setiap hari. Jika masa tunggu bertambah dari satu menjadi dua malam, kebutuhan tempat tidur bisa menjadi dua kali lipat.',
    ],
    graphic: [
      [['One night at the centre', 'Menginap satu malam'], ['100 beds', '100 tempat tidur'], 100],
      [['Two nights at the centre', 'Menginap dua malam'], ['200 beds', '200 tempat tidur'], 200],
    ],
    source: 'UNHCR · South Sudan',
    url: 'https://www.unhcr.org/africa/news/stories/sudan-s-conflict-enters-second-year-hundreds-flee-south-daily',
  },
  'kenya-phones': {
    prompts: [
      ['Where does the father collect his cash?', 'Di mana sang ayah mengambil uang tunai?'],
      [
        'What changed on his phone before he went to the shop?',
        'Apa yang berubah di ponselnya sebelum ia pergi ke warung?',
      ],
      [
        'Why might a successful transfer still leave him unable to shop?',
        'Mengapa ia bisa gagal berbelanja meski transfer berhasil?',
      ],
      ['When would the agent need more cash?', 'Kapan agen perlu tambahan uang tunai?'],
      [
        'Would a second SIM help if the agent ran out of cash?',
        'Apakah kartu SIM kedua membantu jika agen kehabisan uang tunai?',
      ],
      [
        'Which records would show whether the problem was the network or the cash supply?',
        'Catatan apa yang membedakan gangguan jaringan dari kekurangan uang tunai?',
      ],
    ],
    headline: [
      'The shopkeeper who makes a transfer possible',
      'Pemilik warung di balik kiriman uang',
    ],
    intro: [
      'A daughter sends money home by phone. The balance on her father’s screen changes instantly. He still needs banknotes for the market.',
      'Seorang anak mengirim uang lewat ponsel. Saldo di layar ayahnya langsung bertambah. Untuk belanja di pasar, sang ayah masih perlu uang tunai.',
    ],
    measure: ['Phone ownership · Ages 15 and up', 'Kepemilikan ponsel · Usia 15 tahun ke atas'],
    heading: ['Who can receive the transfer?', 'Siapa yang bisa menerima kiriman uang?'],
    body: [
      'In Kenya, 92.7% of those surveyed in 2024 owned a phone for personal calls. A second SIM doesn’t add another owner. And a phone alone can’t guarantee there’s cash within walking distance.',
      'Di Kenya, 92,7% responden pada 2024 memiliki ponsel untuk panggilan pribadi. Dua kartu SIM tetap dihitung satu pemilik. Punya ponsel juga belum menjamin uang tunai bisa diambil di dekat rumah.',
    ],
    context: ['Kenya · M-PESA since 2007', 'Kenya · M-PESA sejak 2007'],
    ending: ['The last step happens across a counter', 'Langkah terakhir ada di warung'],
    payoff: [
      'M-PESA enlisted retailers to exchange electronic balances for cash. In our example the father visits a local agent. If that shop runs out of notes, the transfer can succeed while his shopping still has to wait.',
      'M-PESA melibatkan pedagang sebagai agen penukaran saldo elektronik dan uang tunai. Dalam contoh tadi, sang ayah mendatangi agen setempat. Jika kas agen habis, transfer sudah berhasil tetapi belanja tetap tertunda.',
    ],
    graphic: [
      [
        ['On the phone', 'Di ponsel'],
        ['Balance received', 'Saldo masuk'],
      ],
      [
        ['At the shop', 'Di warung'],
        ['Agent needs cash', 'Agen perlu uang tunai'],
      ],
    ],
    source: 'World Bank · M-PESA',
    url: 'https://documents1.worldbank.org/curated/en/638851468048259219/pdf/543380WP0M1PES1BOX0349405B01PUBLIC1.pdf#page=1',
  },
  'central-asia-internet': {
    prompts: [
      [
        'Which country recorded more internet users per hundred respondents?',
        'Negara mana yang memiliki lebih banyak pengguna internet per seratus responden?',
      ],
      [
        'How recently must someone have connected to count?',
        'Seberapa baru seseorang harus mengakses internet agar terhitung?',
      ],
      [
        'Why might a village clinic still struggle with video calls?',
        'Mengapa klinik desa mungkin tetap kesulitan melakukan panggilan video?',
      ],
      [
        'Who could benefit from better broadband without becoming a new user?',
        'Siapa yang merasakan manfaat jaringan lebih baik tanpa menjadi pengguna baru?',
      ],
      [
        'Would a year of reliable calls change the answer of an occasional user?',
        'Apakah setahun panggilan yang lancar mengubah jawaban pengguna sesekali?',
      ],
      [
        'Which clinic records would show an improvement missed by the survey?',
        'Catatan klinik apa yang bisa menunjukkan perbaikan yang luput dari survei?',
      ],
    ],
    headline: [
      'Who lives in the gap on a broadband map?',
      'Siapa yang luput dari peta internet cepat?',
    ],
    intro: [
      'Kazakhstan’s internet use looks high beside Uzbekistan’s. In 2024 a new broadband project still aimed to reach over a million people in rural Kazakhstan.',
      'Dibandingkan Uzbekistan, penggunaan internet di Kazakhstan terlihat tinggi. Namun pada 2024, proyek internet cepat di pedesaan Kazakhstan masih menyasar lebih dari satu juta orang.',
    ],
    measure: [
      'Internet use in past three months · Ages 15+',
      'Penggunaan internet tiga bulan terakhir · Usia 15+',
    ],
    heading: ['A single connection counts', 'Sekali terhubung sudah dihitung'],
    body: [
      'The survey gap was 14.7 percentage points. Someone who connected once in a town could answer yes even if the network at home cut out during every video call.',
      'Selisih hasil surveinya 14,7 poin persentase. Orang yang pernah terhubung di kota bisa menjawab ya meski setiap panggilan video dari rumah selalu terputus.',
    ],
    context: ['Kazakhstan · 2024 broadband project', 'Kazakhstan · Proyek internet cepat 2024'],
    ending: ['How would a village judge success?', 'Bagaimana desa menilai hasilnya?'],
    payoff: [
      'The project targeted underserved areas. A village might already have plenty of internet users. If its clinic could finally hold a full video consultation, that improvement could be invisible in a survey asking only whether people went online in the past three months.',
      'Proyek ini menyasar wilayah yang belum terlayani dengan baik. Sebuah desa mungkin sudah punya banyak pengguna internet. Jika klinik akhirnya bisa menuntaskan konsultasi video, perbaikan itu bisa luput dari survei yang hanya menanyakan apakah warga memakai internet dalam tiga bulan terakhir.',
    ],
    graphic: [
      [
        ['Survey question', 'Pertanyaan survei'],
        [
          'Did you go online in the past three months?',
          'Pakai internet dalam tiga bulan terakhir?',
        ],
      ],
      [
        ['Clinic’s test', 'Uji coba di klinik'],
        ['Did the call last?', 'Sambungan bertahan sampai selesai?'],
      ],
    ],
    source: 'World Bank · Kazakhstan',
    url: 'https://www.worldbank.org/en/news/press-release/2024/02/22/world-bank-to-help-expand-digital-infrastructure-for-underserved-areas-in-kazakhstan',
  },
  'indonesia-internet': {
    prompts: [
      [
        'What connects the islands over long distances?',
        'Apa yang menghubungkan pulau-pulau yang berjauhan?',
      ],
      [
        'Which link takes the signal into the village?',
        'Sambungan apa yang membawa sinyal ke desa?',
      ],
      [
        'How can the cable pass a home with no service?',
        'Mengapa kabel bisa melewati rumah yang belum mendapat layanan?',
      ],
      [
        'Where should the next tower go to help the family?',
        'Di mana menara berikutnya perlu dibangun untuk membantu keluarga itu?',
      ],
      [
        'Would a longer undersea cable fix a weak local signal?',
        'Apakah kabel bawah laut yang lebih panjang memperbaiki sinyal setempat?',
      ],
      [
        'Which measurements would locate a fault between the backbone and the house?',
        'Pengukuran apa yang bisa menemukan gangguan antara jaringan utama dan rumah?',
      ],
    ],
    headline: [
      'A cable reaches the island. Who gets online?',
      'Kabel tiba di pulau. Siapa yang bisa terhubung?',
    ],
    intro: [
      'A fibre cable can pass a village on its way to the next island. A family watching the installation might still have to walk uphill for a signal.',
      'Kabel serat optik bisa melewati desa dalam perjalanan ke pulau berikutnya. Keluarga yang menyaksikan pemasangannya mungkin masih harus naik bukit untuk mencari sinyal.',
    ],
    measure: [
      'Internet use in past three months · Ages 15+',
      'Penggunaan internet tiga bulan terakhir · Usia 15+',
    ],
    heading: ['One connection is enough to count', 'Sekali terhubung sudah terhitung'],
    body: [
      'Seven in ten Indonesians surveyed had used the internet in the past three months. That includes a parent who only gets a signal at the market. Where should the next stretch of network go?',
      'Tujuh dari sepuluh responden di Indonesia memakai internet dalam tiga bulan terakhir. Orang tua yang hanya dapat sinyal di pasar pun ikut terhitung. Ke mana jaringan perlu diperluas?',
    ],
    context: ['Indonesia · Palapa Ring', 'Indonesia · Palapa Ring'],
    ending: ['The missing stretch to the front door', 'Sambungan terakhir ke rumah'],
    payoff: [
      'The eastern Palapa Ring carries traffic over 8,450 km of fibre. Imagine a tower linked to that cable but too far from the village. Extending the undersea cable alone won’t bring a signal to the family’s house.',
      'Palapa Ring bagian timur membentang sepanjang 8.450 km. Bayangkan menara yang terhubung dengan kabel serat optik itu terlalu jauh dari desa. Menambah panjang kabel bawah laut saja tak akan membuat sinyal sampai ke rumah keluarga tadi.',
    ],
    graphic: [
      [
        ['Eastern backbone', 'Jaringan utama timur'],
        ['8,450 km of fibre', '8.450 km serat optik'],
      ],
      [
        ['Local access', 'Akses setempat'],
        ['Tower or fixed line', 'Menara atau kabel pelanggan'],
      ],
    ],
    source: 'Bank Dunia · Palapa Ring',
    url: 'https://documents1.worldbank.org/curated/en/170951593183541508/pdf/Disclosable-Restructuring-Paper-Indonesias-Infrastructure-Finance-Development-IIFD-RE-P157490.pdf#page=3',
  },
  'south-asia-phones': {
    prompts: [
      [
        'Which country had the lower phone ownership rate?',
        'Negara mana yang tingkat kepemilikan ponselnya lebih rendah?',
      ],
      [
        'Can every phone in the survey run an app?',
        'Bisakah semua ponsel dalam survei menjalankan aplikasi?',
      ],
      [
        'Why might a text reach more people than an app?',
        'Mengapa SMS bisa menjangkau lebih banyak orang daripada aplikasi?',
      ],
      [
        'Who could be turned away by an app-only subsidy?',
        'Siapa yang bisa tersisih jika subsidi hanya bisa diakses lewat aplikasi?',
      ],
      [
        'How would shared handsets change demand for a help desk?',
        'Bagaimana ponsel bersama memengaruhi kebutuhan layanan di loket?',
      ],
      [
        'What trial would reveal who can complete registration without help?',
        'Uji coba apa yang menunjukkan siapa yang bisa mendaftar tanpa bantuan?',
      ],
    ],
    headline: [
      'What if a public benefit requires an app?',
      'Bagaimana jika bantuan hanya bisa diakses lewat aplikasi?',
    ],
    intro: [
      'Suppose Bangladesh and Pakistan both offer a subsidy by phone. A text message and an app may reach very different groups, even if they carry the same instructions.',
      'Bayangkan Bangladesh dan Pakistan menyalurkan subsidi lewat ponsel. SMS dan aplikasi bisa menjangkau kelompok yang berbeda meski isi petunjuknya sama.',
    ],
    measure: ['Phone ownership · Ages 15 and up', 'Kepemilikan ponsel · Usia 15 tahun ke atas'],
    heading: ['The basic handset in the count', 'Ponsel sederhana ikut dihitung'],
    body: [
      'The survey asked about owning a phone for personal calls. Bangladesh led by 19.5 percentage points. In either country a keypad phone can put someone on the ownership map without letting them install an app.',
      'Survei menanyakan kepemilikan ponsel untuk panggilan pribadi. Bangladesh unggul 19,5 poin persentase. Di kedua negara, pemilik ponsel dengan tombol fisik bisa masuk hitungan meski tak bisa memasang aplikasi.',
    ],
    context: ['Illustration · Benefit registration', 'Ilustrasi · Pendaftaran bantuan'],
    ending: ['Who needs help at the counter?', 'Siapa yang perlu bantuan di loket?'],
    payoff: [
      'At Pakistan’s survey rate, about 37 in 100 lack a personal phone. Some could borrow one. Others own a phone that can’t run the app. Before staffing a help desk, test who can complete the application unaided.',
      'Dengan tingkat kepemilikan seperti di Pakistan, sekitar 37 dari 100 orang tak punya ponsel pribadi. Sebagian bisa meminjam. Ada juga pemilik ponsel yang tak bisa memasang aplikasi itu. Sebelum menambah petugas loket, uji siapa yang bisa mendaftar sendiri.',
    ],
    graphic: [
      [
        ['Bangladesh · No personal phone', 'Bangladesh · Tanpa ponsel pribadi'],
        ['About 18 in 100', 'Sekitar 18 dari 100'],
        18,
      ],
      [
        ['Pakistan · No personal phone', 'Pakistan · Tanpa ponsel pribadi'],
        ['About 37 in 100', 'Sekitar 37 dari 100'],
        37,
      ],
    ],
    source: 'World Bank · Global Findex',
    url: 'https://api.worldbank.org/v2/sources/28/series/con1/metadata?format=json',
  },
  'philippines-medical-credit': {
    prompts: [
      ['Which patient borrowed money?', 'Pasien mana yang meminjam uang?'],
      [
        'How far back does the borrowing question reach?',
        'Berapa lama periode yang dicakup pertanyaan tentang pinjaman?',
      ],
      ['Why does a repaid loan still count?', 'Mengapa pinjaman yang sudah lunas masih terhitung?'],
      [
        'Who needs cash before reimbursement arrives?',
        'Siapa yang butuh uang sebelum penggantian biaya cair?',
      ],
      [
        'Would a direct hospital payment change borrowing without changing the budget?',
        'Bisakah pembayaran langsung ke rumah sakit mengubah kebutuhan pinjaman dengan anggaran yang sama?',
      ],
      [
        'How could you distinguish fewer medical debts from more people going without care?',
        'Bagaimana membedakan berkurangnya utang berobat dari bertambahnya orang yang tak jadi berobat?',
      ],
    ],
    headline: [
      'The hospital bill that comes before payday',
      'Tagihan rumah sakit datang sebelum gajian',
    ],
    intro: [
      'Two adults in the Philippines get the same hospital bill. One pays from savings. The other takes a loan and repays it on Friday. Both answer the survey. Who reports borrowing?',
      'Dua orang dewasa di Filipina mendapat tagihan rumah sakit yang sama. Yang satu memakai tabungan. Yang lain meminjam uang dan melunasinya pada Jumat. Keduanya ikut survei. Siapa yang menjawab pernah meminjam?',
    ],
    measure: [
      'Borrowing for medical needs in the past year · Ages 15+',
      'Meminjam untuk berobat setahun terakhir · Usia 15+',
    ],
    heading: ['A short loan still counts', 'Pinjaman singkat tetap dihitung'],
    body: [
      'In 2024, 37.7% of respondents said they had borrowed for medical needs in the previous year. Even a debt already repaid counts. Someone who couldn’t borrow and went without treatment might never appear in that percentage.',
      'Pada 2024, 37,7% responden mengatakan mereka meminjam untuk kebutuhan medis dalam setahun terakhir. Utang yang sudah lunas tetap dihitung. Orang yang gagal mendapat pinjaman lalu batal berobat justru bisa luput dari persentase itu.',
    ],
    context: ['Philippines · Policy illustration', 'Filipina · Ilustrasi kebijakan'],
    ending: ['When would help arrive?', 'Kapan bantuan cair?'],
    payoff: [
      'Only the second adult reports a loan. If the government reimburses the bill next month, that patient still has to find cash today. Paying the hospital directly could spare the patient a loan even at the same public cost.',
      'Hanya pasien kedua yang menjawab pernah meminjam. Jika pemerintah mengganti biaya bulan depan, pasien itu tetap perlu mencari uang hari ini. Dengan anggaran yang sama, pembayaran langsung ke rumah sakit bisa membuatnya tak perlu berutang.',
    ],
    graphic: [
      [
        ['Reimbursement', 'Penggantian biaya'],
        ['Patient pays first', 'Pasien menalangi dulu'],
      ],
      [
        ['Direct payment', 'Pembayaran langsung'],
        ['Hospital bills the programme', 'Rumah sakit menagih pengelola'],
      ],
    ],
    source: 'World Bank · Global Findex',
    url: 'https://api.worldbank.org/v2/sources/28/series/fin22d/metadata?format=json',
  },
  'malaysia-imports': {
    prompts: [
      [
        'What is unfinished when it arrives in Malaysia?',
        'Barang apa yang tiba di Malaysia dalam keadaan setengah jadi?',
      ],
      [
        'Which steps happen between the two border crossings?',
        'Tahap apa yang berlangsung di antara dua kali melintasi perbatasan?',
      ],
      [
        'Why might fewer imports delay an export order?',
        'Mengapa berkurangnya impor bisa menunda pesanan ekspor?',
      ],
      [
        'Which jobs could advanced packaging bring to a local plant?',
        'Pekerjaan apa yang bisa dilakukan pabrik lokal dengan teknologi pengemasan canggih?',
      ],
      [
        'Could local earnings rise without a third border crossing?',
        'Bisakah pendapatan lokal naik tanpa perlu melintasi perbatasan untuk ketiga kalinya?',
      ],
      [
        'Which factory accounts would show whether more value stayed in Malaysia?',
        'Catatan pabrik apa yang menunjukkan apakah nilai tambah di Malaysia meningkat?',
      ],
    ],
    headline: [
      'A chip can cross Malaysia’s border twice',
      'Sebuah cip bisa dua kali melintasi perbatasan Malaysia',
    ],
    intro: [
      'Picture a shipment of unfinished chips arriving at a Malaysian plant. A customs officer records an import. After packaging and testing, the chips leave again as exports.',
      'Bayangkan kiriman cip setengah jadi tiba di pabrik Malaysia. Petugas bea cukai mencatat impor. Setelah dikemas dan diuji, cip itu keluar lagi sebagai ekspor.',
    ],
    measure: [
      'Imports of goods and services relative to GDP',
      'Impor barang dan jasa terhadap PDB',
    ],
    heading: ['What if the first truck never comes?', 'Bagaimana kalau truk pertama tak datang?'],
    body: [
      'Malaysia’s imports equalled 66.8% of GDP in 2025. Cutting those purchases might sound like a way to rely less on foreign suppliers. In this factory the same cut could leave an export order unfinished.',
      'Nilai impor Malaysia setara dengan 66,8% PDB pada 2025. Mengurangi pembelian dari luar mungkin terdengar seperti cara mengurangi ketergantungan. Di pabrik ini, akibatnya pesanan ekspor pun bisa terbengkalai.',
    ],
    context: ['Malaysia · Semiconductor strategy', 'Malaysia · Strategi semikonduktor'],
    ending: ['A more valuable step in the middle', 'Menambah nilai di tengah rantai pasok'],
    payoff: [
      'Malaysia’s semiconductor strategy calls for moving into advanced packaging. If a plant can handle a more complex job locally, it can earn more from each chip even when the shipment still crosses the border twice.',
      'Strategi semikonduktor Malaysia mendorong pengemasan cip yang lebih canggih. Jika pabrik mampu mengerjakan tahap yang lebih rumit, pendapatan per cip bisa naik meski kirimannya tetap melintasi perbatasan dua kali.',
    ],
    graphic: [
      [
        ['At entry', 'Saat masuk'],
        ['Unfinished chip', 'Cip setengah jadi'],
      ],
      [
        ['At exit', 'Saat keluar'],
        ['Packaged and tested', 'Sudah dikemas dan diuji'],
      ],
    ],
    source: 'MITI · Malaysia',
    url: 'https://www.miti.gov.my/miti/resources/NSS_141024.pdf#page=16',
  },
  'vietnam-exports': {
    prompts: [
      [
        'Where is the supplier trying to sell a component?',
        'Ke mana pemasok ingin menjual komponennya?',
      ],
      [
        'Whose participation fell between 2009 and 2023?',
        'Kelompok mana yang partisipasinya turun antara 2009 dan 2023?',
      ],
      [
        'How can exports grow while local suppliers lose ground?',
        'Bagaimana ekspor bisa meningkat saat pemasok lokal makin tersisih?',
      ],
      [
        'Who pays for materials before the factory pays its invoice?',
        'Siapa yang membiayai bahan sebelum pabrik membayar tagihan?',
      ],
      [
        'How might an advance payment change which supplier wins?',
        'Bagaimana uang muka memengaruhi pemasok mana yang menang?',
      ],
      [
        'Which rejected bids would help test whether finance was the real barrier?',
        'Penawaran yang ditolak seperti apa yang bisa menguji apakah kendalanya benar-benar modal?',
      ],
    ],
    headline: [
      'Why can an export boom pass a local supplier by?',
      'Mengapa ekspor yang melonjak belum tentu menguntungkan pemasok lokal?',
    ],
    intro: [
      'A Vietnamese supplier can see finished goods leaving a factory down the road and still struggle to sell it a single component. The factory may already buy from a supplier abroad.',
      'Pemasok lokal di Vietnam bisa melihat barang jadi keluar dari pabrik dekat rumahnya, tetapi sulit menjual satu komponen pun ke sana. Pabrik itu mungkin sudah punya pemasok di luar negeri.',
    ],
    measure: [
      'Exports of goods and services relative to GDP',
      'Ekspor barang dan jasa terhadap PDB',
    ],
    heading: ['Exports nearly match GDP', 'Nilai ekspor hampir menyamai PDB'],
    body: [
      'In 2025 Vietnam exported goods and services worth 98.2% of GDP. The export value includes the cost of any imported parts used. GDP measures the value created inside Vietnam, including local assembly work.',
      'Pada 2025 nilai ekspor barang dan jasa Vietnam setara dengan 98,2% PDB. Nilai ekspor mencakup biaya komponen impor yang digunakan. PDB menghitung nilai yang tercipta di Vietnam, termasuk pekerjaan perakitan lokal.',
    ],
    context: ['Viet Nam 2045 · World Bank study', 'Viet Nam 2045 · Kajian Bank Dunia'],
    ending: ['An order takes money up front', 'Pesanan butuh modal di muka'],
    payoff: [
      'Local firms’ participation fell from 35% to 18% between 2009 and 2023. The World Bank recommends better supply chain finance. Imagine a factory that pays after delivery. A supplier unable to finance materials today could lose the order despite offering a lower price.',
      'Keterlibatan perusahaan lokal turun dari 35% ke 18% pada 2009–2023. Bank Dunia menyarankan perbaikan pembiayaan rantai pasok. Misalkan pabrik membayar setelah barang tiba. Pemasok yang tak punya modal untuk membeli bahan bisa kalah meski harganya lebih murah.',
    ],
    graphic: [
      [
        ['Local firms in global chains · 2009', 'Perusahaan lokal di rantai global · 2009'],
        ['35%', '35%'],
        35,
      ],
      [
        ['Local firms in global chains · 2023', 'Perusahaan lokal di rantai global · 2023'],
        ['18%', '18%'],
        18,
      ],
    ],
    source: 'World Bank · Viet Nam 2045',
    url: 'https://www.worldbank.org/en/country/vietnam/publication/viet-nam-2045-trading-up-in-a-changing-world',
  },
  'china-gdp': {
    prompts: [
      [
        'What did the frame maker pay for the steel?',
        'Berapa harga baja yang dibayar pembuat rangka?',
      ],
      ['Which price already includes the steel?', 'Harga mana yang sudah mencakup baja?'],
      [
        'How much value does the frame maker add?',
        'Berapa nilai tambah yang dihasilkan pembuat rangka?',
      ],
      [
        'Why might two frame suppliers share the same risk?',
        'Mengapa dua pemasok rangka bisa menghadapi risiko yang sama?',
      ],
      [
        'If steel costs 70 yuan and the frame price stays fixed, what changes?',
        'Jika baja seharga 70 yuan dan harga rangka tetap, apa yang berubah?',
      ],
      [
        'Which purchase records would prove the backup factory uses a different mill?',
        'Catatan pembelian apa yang membuktikan pabrik cadangan memakai pemasok baja berbeda?',
      ],
    ],
    headline: [
      'Who made the steel in a Chinese bicycle?',
      'Siapa yang membuat baja untuk sepeda dari Tiongkok?',
    ],
    intro: [
      'A bicycle company wants a second source of steel. Its Chinese supplier buys steel for 60 yuan and sells a finished frame for 100. Can the buyer trace the steel from the frame maker’s invoice?',
      'Produsen sepeda mencari pemasok baja cadangan. Pabrik di Tiongkok membeli baja seharga 60 yuan lalu menjual rangka seharga 100 yuan. Bisakah pembeli melacak asal baja dari faktur rangka itu?',
    ],
    measure: ['GDP in current US dollars', 'PDB dalam dolar AS harga berlaku'],
    heading: ['What China’s GDP can tell us', 'Apa yang bisa kita baca dari PDB Tiongkok?'],
    body: [
      'China’s GDP reached US$19.5 trillion in 2025. It counts the value each producer adds. The price of the frame already includes the steel, even if the frame maker imported it.',
      'PDB Tiongkok mencapai 19,5 triliun dolar AS pada 2025. PDB menghitung nilai tambah setiap produsen. Harga rangka sudah mencakup baja, sekalipun pabrik rangka mengimpornya.',
    ],
    context: ['Factory example · Yuan', 'Contoh pabrik · Yuan'],
    ending: ['The frame maker adds 40 yuan', 'Pembuat rangka menambah 40 yuan'],
    payoff: [
      'If steel is the only intermediate input, the factory adds 40 yuan in China. Two frame factories could still depend on the same mill. Ask each to name its steel supplier before treating one as a backup.',
      'Jika baja satu-satunya input antara, pabrik menambah nilai 40 yuan di Tiongkok. Dua pabrik rangka bisa saja bergantung pada pabrik baja yang sama. Tanyakan asal baja masing-masing sebelum memilih pemasok cadangan.',
    ],
    graphic: [
      [['Steel purchased', 'Baja yang dibeli'], ['60 yuan', '60 yuan'], 60],
      [
        ['Value added at the frame factory', 'Nilai tambah di pabrik rangka'],
        ['40 yuan', '40 yuan'],
        40,
      ],
    ],
    source: 'World Bank · Manufacturing',
    url: 'https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NV.IND.MANF.CN',
  },
  'us-defense': {
    prompts: [
      ['Which two fiscal years are compared?', 'Dua tahun anggaran mana yang dibandingkan?'],
      ['When does the audit start its clock?', 'Kapan penghitungan waktu dalam audit dimulai?'],
      [
        'How can spending rise before equipment enters service?',
        'Bagaimana belanja bisa naik sebelum peralatan siap digunakan?',
      ],
      [
        'Why would an ally ask for its own delivery schedule?',
        'Mengapa sekutu meminta jadwal pengiriman tersendiri?',
      ],
      [
        'What if most new spending goes to operations already under way?',
        'Bagaimana jika sebagian besar tambahan belanja membiayai operasi yang sudah berjalan?',
      ],
      [
        'Why can’t an average for 17 programmes predict one ally’s delivery date?',
        'Mengapa rata-rata 17 program tak bisa meramalkan tanggal pengiriman ke satu sekutu?',
      ],
    ],
    headline: [
      'When does a defence dollar reach the field?',
      'Kapan belanja pertahanan terasa di lapangan?',
    ],
    intro: [
      'A defence budget can rise this year while a system it pays for is still years away from service. A finance ministry and an ally waiting for delivery are watching different clocks.',
      'Anggaran pertahanan bisa naik tahun ini meski peralatan yang dibiayainya baru siap bertahun-tahun lagi. Kementerian keuangan dan sekutu yang menunggu kiriman punya tenggat berbeda.',
    ],
    measure: [
      'US Defense Department military outlays · Fiscal years',
      'Belanja militer Departemen Pertahanan AS · Tahun fiskal',
    ],
    heading: ['What Washington paid out', 'Dana yang sudah dibayarkan'],
    body: [
      'Military outlays at the department rose by US$303 billion between fiscal 2016 and 2025, in current dollars. Some of that spending runs existing operations. A payment on a new project can also arrive long before delivery.',
      'Belanja militer departemen itu naik 303 miliar dolar AS antara tahun fiskal 2016 dan 2025 dalam harga berlaku. Sebagian untuk operasi yang berjalan. Pembayaran proyek baru juga bisa mendahului penyerahan barang bertahun-tahun.',
    ],
    context: [
      'US audit · 2026 estimates for 17 programmes',
      'Audit AS · Estimasi 2026 untuk 17 program',
    ],
    ending: ['A wait measured in years', 'Menunggu lebih dari satu dasawarsa'],
    payoff: [
      'For 17 programmes still awaiting initial operational capability, US auditors estimated an average wait of 149 months from the start. That’s over 12 years just to reach initial use. An ally would still need a delivery date of its own.',
      'Untuk 17 program yang belum mencapai kesiapan operasional awal, auditor AS memperkirakan waktu rata-rata 149 bulan sejak program dimulai. Lebih dari 12 tahun hanya untuk siap digunakan pertama kali. Sekutu masih perlu memastikan jadwal pengirimannya sendiri.',
    ],
    graphic: [
      [
        ['Clock starts', 'Awal perhitungan'],
        ['Programme begins', 'Program dimulai'],
      ],
      [
        ['Initial operational capability', 'Kesiapan operasional awal'],
        ['149 months on average', 'Rata-rata 149 bulan'],
      ],
    ],
    source: 'GAO · 2026 assessment',
    url: 'https://www.gao.gov/assets/gao-26-108457.pdf#page=30',
  },
  'qatar-income': {
    prompts: [
      [
        'Who is counted alongside workers in Qatar?',
        'Siapa yang ikut dihitung selain pekerja di Qatar?',
      ],
      [
        'Which amount describes a monthly wage floor?',
        'Angka mana yang menunjukkan upah minimum bulanan?',
      ],
      [
        'Why can’t GDP per resident predict one worker’s pay?',
        'Mengapa PDB per penduduk tak bisa meramalkan gaji seorang pekerja?',
      ],
      [
        'When would the employer owe a housing allowance?',
        'Kapan pemberi kerja wajib memberi tunjangan tempat tinggal?',
      ],
      [
        'How would free meals change the cash allowance in the example?',
        'Bagaimana makan gratis mengubah tunjangan tunai dalam contoh ini?',
      ],
      [
        'What contract details would let you compare the full value of both offers?',
        'Rincian kontrak apa yang diperlukan untuk membandingkan nilai keseluruhan kedua tawaran?',
      ],
    ],
    headline: [
      'What would a payslip in Qatar actually say?',
      'Apa yang tertera di slip gaji pekerja Qatar?',
    ],
    intro: [
      'A job seeker spots a figure above US$75,000 beside Qatar’s name. Before comparing two job offers, she checks the calculation. Who gets counted?',
      'Seorang pencari kerja melihat angka di atas 75.000 dolar AS di samping nama Qatar. Sebelum membandingkan dua tawaran kerja, ia memeriksa cara menghitungnya. Siapa saja yang ikut dihitung?',
    ],
    measure: ['GDP per resident · Current US dollars', 'PDB per penduduk · Dolar AS harga berlaku'],
    heading: ['Children count too', 'Anak-anak ikut dihitung'],
    body: [
      'Divide the value of Qatar’s 2025 output by everyone living there, including children and people without jobs. The result is about US$75,019. The calculation tells us nothing about the salary on an individual contract.',
      'Bagi nilai produksi Qatar pada 2025 dengan seluruh penduduknya, termasuk anak-anak dan orang yang tidak bekerja. Hasilnya sekitar 75.019 dolar AS. Dari angka itu saja, kita tak tahu berapa gaji seorang pekerja.',
    ],
    context: ['Qatar · Wage policy introduced in 2021', 'Qatar · Kebijakan upah pada 2021'],
    ending: ['Who pays for the room?', 'Siapa yang membayar tempat tinggal?'],
    payoff: [
      'When Qatar’s wage floor took effect in March 2021, the terms distinguished basic pay from meals and housing. Workers who didn’t receive those in kind were due allowances. Two offers with identical basic pay could put different amounts of cash in a worker’s pocket.',
      'Saat upah minimum Qatar berlaku pada Maret 2021, aturannya memisahkan gaji pokok dari makan dan tempat tinggal. Pekerja yang tak mendapat fasilitas itu berhak atas tunjangan. Gaji pokok yang sama bisa menghasilkan uang tunai yang berbeda.',
    ],
    graphic: [
      [
        ['Monthly basic minimum in 2021', 'Gaji pokok minimum per bulan pada 2021'],
        ['QAR 1,000', '1.000 riyal Qatar'],
      ],
      [
        [
          'Minimum allowances if neither benefit is provided',
          'Tunjangan minimum jika keduanya tak disediakan',
        ],
        ['QAR 300 food + 500 housing', '300 riyal makan + 500 hunian'],
      ],
    ],
    source: 'ILO · Qatar',
    url: 'https://www.ilo.org/resource/news/qatars-new-minimum-wage-enters-force',
  },
  'argentina-growth': {
    prompts: [
      ['Which year saw output shrink?', 'Pada tahun berapa produksi menyusut?'],
      ['What value does the index start from?', 'Berapa nilai awal indeks?'],
      [
        'Why apply the rebound to a smaller base?',
        'Mengapa pertumbuhan saat pulih dihitung dari angka dasar yang lebih kecil?',
      ],
      [
        'Which producers might prefer a year before the drought as their benchmark?',
        'Produsen mana yang mungkin memilih tahun sebelum kekeringan sebagai patokan?',
      ],
      [
        'Would growth of 1.4% exactly undo a fall of 1.4%?',
        'Apakah pertumbuhan 1,4% tepat menutup penurunan 1,4%?',
      ],
      [
        'What would show whether farms recovered as quickly as the whole economy?',
        'Apa yang menunjukkan apakah pertanian pulih secepat ekonomi nasional?',
      ],
    ],
    headline: [
      'Did Argentina recover the ground it lost?',
      'Apakah ekonomi Argentina sudah kembali ke titik awal?',
    ],
    intro: [
      'Argentina’s economy shrank one year and grew the next. Start with an economy worth 100 and follow what happens to it through both years.',
      'Ekonomi Argentina menyusut lalu tumbuh pada tahun berikutnya. Bayangkan nilai awal ekonominya 100. Berapa nilainya setelah dua tahun itu?',
    ],
    measure: ['Annual real GDP growth', 'Pertumbuhan PDB riil tahunan'],
    heading: ['The rebound starts at 98.6', 'Pemulihan dimulai dari 98,6'],
    body: [
      'The 2024 contraction took our index down to 98.6. Apply 2025 growth to that smaller base and it reaches about 103. The national economy had recovered the loss. A particular household might still be behind.',
      'Kontraksi pada 2024 menurunkan indeks menjadi 98,6. Pertumbuhan 2025 dihitung dari titik itu sehingga hasilnya sekitar 103. Secara nasional penurunan tadi sudah terpulihkan. Sebagian keluarga mungkin masih tertinggal.',
    ],
    context: ['Output index · 2023 = 100', 'Indeks produksi · 2023 = 100'],
    ending: ['Why start in 2023?', 'Mengapa mulai dari 2023?'],
    payoff: [
      'Our starting year had its own history. The World Bank reports that Argentina’s 2023 drought coincided with a drop of more than 30% in agricultural output. A farmer comparing with the year before the drought would start from a different place.',
      'Tahun awal tadi pun punya cerita. Menurut Bank Dunia, produksi pertanian Argentina merosot lebih dari 30% saat kekeringan 2023. Petani yang membandingkan dengan tahun sebelum kekeringan memakai titik awal berbeda.',
    ],
    graphic: [
      [['2024 · Real GDP index', '2024 · Indeks PDB riil'], ['98.6', '98,6'], 98.6],
      [['2025 · Real GDP index', '2025 · Indeks PDB riil'], ['≈103.0', '≈103,0'], 103],
    ],
    source: 'World Bank · Argentina',
    url: 'https://documents1.worldbank.org/curated/en/099040324174519077/pdf/P179104-88cfab4d-2be5-418f-a9b5-25f5b15df9cc.pdf#page=9',
  },
  'mexico-germany-exports': {
    prompts: [
      ['Where is the car assembled?', 'Di mana mobil dirakit?'],
      [
        'Which three countries count toward regional content?',
        'Tiga negara mana yang termasuk kawasan dalam aturan kandungan regional?',
      ],
      [
        'Why can’t the badge settle the tariff question?',
        'Mengapa logo mobil tak menentukan tarif bea masuk?',
      ],
      [
        'Which suppliers could gain if the assembler needs more regional parts?',
        'Pemasok mana yang diuntungkan jika perakit perlu lebih banyak komponen dari kawasan itu?',
      ],
      [
        'What if the factory stays in Mexico but changes its source of parts?',
        'Bagaimana jika pabrik tetap di Meksiko tetapi mengganti asal komponennya?',
      ],
      [
        'What other evidence would customs need beyond the 75% calculation?',
        'Bukti apa lagi yang diperlukan petugas bea cukai selain hasil hitungan 75%?',
      ],
    ],
    headline: [
      'When does a car count as North American?',
      'Kapan mobil dianggap buatan Amerika Utara?',
    ],
    intro: [
      'Imagine a German company assembling a car in Mexico for a US customer. At the border, the badge on the bonnet tells a customs officer very little about whether the car qualifies for a lower tariff.',
      'Bayangkan perusahaan Jerman merakit mobil di Meksiko untuk pembeli di AS. Saat mobil tiba di perbatasan, logo di kap mesin tak cukup untuk menentukan apakah tarif bea masuknya bisa lebih rendah.',
    ],
    measure: [
      'Exports of goods and services relative to GDP',
      'Ekspor barang dan jasa terhadap PDB',
    ],
    heading: ['Half a percentage point apart', 'Hanya terpaut setengah poin persentase'],
    body: [
      'Mexico and Germany had almost identical export ratios in 2025. A supplier deciding where to open a parts plant needs to know which market the car will enter and which trade agreement applies there.',
      'Pada 2025 rasio ekspor Meksiko dan Jerman hampir sama. Pemasok yang memilih lokasi pabrik suku cadang perlu tahu pasar tujuan mobil serta perjanjian dagang yang berlaku di sana.',
    ],
    context: [
      'North America · USMCA passenger cars',
      'Amerika Utara · Mobil penumpang dalam USMCA',
    ],
    ending: ['A parts list becomes a trade document', 'Daftar komponen jadi dokumen dagang'],
    payoff: [
      'Under the standard USMCA rules, passenger cars face a 75% regional value threshold using the net cost method. Meeting it is one of several conditions for preferential treatment. Changing a supplier can matter even when the assembly line stays put.',
      'Dalam aturan standar USMCA, mobil penumpang perlu memenuhi ambang kandungan regional 75% dengan metode biaya bersih. Itu satu dari beberapa syarat tarif preferensial. Berganti pemasok bisa berpengaruh meski lokasi perakitan tetap.',
    ],
    graphic: [
      [
        ['Region', 'Kawasan'],
        ['Mexico, Canada and the US', 'Meksiko, Kanada, dan AS'],
      ],
      [
        ['Regional value threshold', 'Ambang kandungan regional'],
        ['75% of net cost', '75% dari biaya bersih'],
      ],
    ],
    source: 'USMCA · Rules of origin',
    url: 'https://ustr.gov/sites/default/files/files/agreements/FTA/USMCA/Text/04%20Rules%20of%20Origin.pdf#page=242',
  },
  'turkiye-prices': {
    prompts: [
      ['Which towel was woven in Türkiye?', 'Handuk mana yang ditenun di Turki?'],
      [
        'Which towel could appear in an Ankara household’s shopping basket?',
        'Handuk mana yang bisa masuk keranjang belanja keluarga di Ankara?',
      ],
      [
        'Why does the exported towel affect domestic output prices?',
        'Mengapa handuk ekspor memengaruhi harga produksi dalam negeri?',
      ],
      [
        'Which price measure matters to a family buying an imported towel?',
        'Ukuran harga mana yang relevan bagi keluarga yang membeli handuk impor?',
      ],
      [
        'What changes if only the local shop’s fee rises?',
        'Apa yang berubah jika hanya biaya jasa toko setempat yang naik?',
      ],
      [
        'Which prices would explain a gap between the GDP deflator and household inflation?',
        'Harga apa saja yang bisa menjelaskan selisih deflator PDB dan inflasi rumah tangga?',
      ],
    ],
    headline: ['Two towels cross Türkiye’s border', 'Dua handuk melintasi perbatasan Turki'],
    intro: [
      'One towel made in Türkiye goes to a hotel overseas. Another, woven abroad, lands on a shelf in Ankara. Which price belongs in a measure of Turkish production?',
      'Handuk buatan Turki dikirim ke hotel di luar negeri. Handuk lain, tenunan luar negeri, dijual di Ankara. Harga mana yang ikut mengukur produksi Turki?',
    ],
    measure: ['Annual change in the GDP deflator', 'Perubahan tahunan deflator PDB'],
    heading: ['A price index that follows the producer', 'Indeks harga yang mengikuti produsen'],
    body: [
      'Türkiye’s GDP deflator rose 36.5% in 2025. It covers prices across domestic output. The exported towel belongs in that measure even though no Turkish household bought it.',
      'Deflator PDB Turki naik 36,5% pada 2025. Indeks ini mencakup harga hasil produksi dalam negeri. Handuk ekspor ikut dihitung meski tak dibeli satu pun rumah tangga Turki.',
    ],
    context: ['Illustration · Two price indexes', 'Ilustrasi · Dua indeks harga'],
    ending: ['A different answer at the checkout', 'Jawaban berbeda di kasir'],
    payoff: [
      'The imported towel can affect a consumer price index if households buy it. Its foreign production price is outside domestic GDP, though the local shop’s service adds value at home. A shopper and an exporter can both see prices rising at quite different rates.',
      'Handuk impor bisa memengaruhi indeks harga konsumen jika dibeli rumah tangga. Nilai produksi di luar negeri tak masuk PDB Turki, tetapi jasa toko lokal memberi nilai tambah. Kenaikan harga bagi pembeli dan eksportir bisa berbeda jauh.',
    ],
    graphic: [
      [
        ['GDP deflator', 'Deflator PDB'],
        ['Made here, sold abroad', 'Dibuat di sini, dijual ke luar'],
      ],
      [
        ['Consumer basket', 'Keranjang konsumen'],
        ['Imported and bought locally', 'Diimpor, dibeli di sini'],
      ],
    ],
    source: 'BEA · GDP price index',
    url: 'https://www.bea.gov/help/glossary/gross-domestic-product-gdp-price-index',
  },
  'india-brazil-imports': {
    prompts: [
      [
        'Which country imported more relative to GDP?',
        'Negara mana yang nilai impornya lebih besar terhadap PDB?',
      ],
      [
        'Where could an importer’s country earn dollars?',
        'Dari mana negara pengimpor bisa memperoleh dolar?',
      ],
      [
        'Why does the larger fictional importer have a surplus?',
        'Mengapa pengimpor yang lebih besar dalam contoh justru surplus?',
      ],
      [
        'Who needs to finance a gap between exports and imports?',
        'Siapa yang perlu membiayai selisih ekspor dan impor?',
      ],
      [
        'What happens to the surplus if export earnings fall by six units?',
        'Apa yang terjadi pada surplus jika pendapatan ekspor turun enam unit?',
      ],
      [
        'Which reserve and debt figures would you compare before ranking currency risk?',
        'Data cadangan dan utang mana yang perlu dibandingkan sebelum mengurutkan risiko kekurangan devisa?',
      ],
    ],
    headline: [
      'Does importing more mean a bigger dollar gap?',
      'Apakah impor lebih besar berarti kekurangan dolar lebih besar?',
    ],
    intro: [
      'Suppose an importer in India and another in Brazil each need dollars to pay a supplier. A glance at their countries’ import bills might make India look more exposed.',
      'Bayangkan importir di India dan Brasil sama-sama perlu dolar untuk membayar pemasok. Sekilas, nilai impor kedua negara bisa membuat India tampak lebih rentan.',
    ],
    measure: [
      'Imports of goods and services relative to GDP',
      'Impor barang dan jasa terhadap PDB',
    ],
    heading: ['The money coming back in', 'Devisa yang masuk'],
    body: [
      'India imported more relative to GDP in 2025. But exporters also bring in foreign currency. To see whether trade alone leaves a gap, compare imports with exports over the same period.',
      'Dibandingkan dengan PDB, impor India lebih besar pada 2025. Namun eksportir juga mendatangkan devisa. Untuk mengetahui apakah perdagangan menyisakan kekurangan, bandingkan impor dan ekspor pada periode yang sama.',
    ],
    context: ['Illustration · Two fictional economies', 'Ilustrasi · Dua ekonomi rekaan'],
    ending: ['The bigger importer has a surplus', 'Importir yang lebih besar justru surplus'],
    payoff: [
      'The bigger importer in this example earns more from exports than it spends on imports. The smaller one runs a deficit. We can’t tell whether India or Brazil would run short of dollars first without knowing their reserves, debts and access to credit.',
      'Dalam contoh ini, negara yang impornya lebih besar justru surplus. Negara satunya defisit. Untuk menilai apakah India atau Brasil lebih dulu kehabisan dolar, kita juga perlu tahu cadangan devisa, utang, dan akses pinjaman masing-masing.',
    ],
    graphic: [
      [['Exports 30, imports 25', 'Ekspor 30, impor 25'], ['+5 units', '+5 unit'], 5],
      [['Exports 15, imports 18', 'Ekspor 15, impor 18'], ['−3 units', '−3 unit'], -3],
    ],
    source: 'World Bank · Exports',
    url: 'https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS',
  },
}

export function featureFor(id: string): Feature | undefined {
  return Object.hasOwn(features, id) ? features[id] : undefined
}

// Hypothetical inventory, separate from the observed oil flows.
export function refineryExample(days: 1 | 3 | 7) {
  switch (days) {
    case 1:
      return say(
        'With a delay of 1 day, a refinery holding three days of oil has two days left.',
        'Jika kapal terlambat 1 hari, kilang dengan stok tiga hari masih punya cadangan untuk dua hari.',
      )
    case 3:
      return say(
        'A delay of 3 days uses up a refinery’s three-day stock. Another late tanker could force a slowdown.',
        'Jika kapal terlambat 3 hari, stok untuk tiga hari habis. Bila tanker berikutnya juga terlambat, kilang mungkin perlu mengurangi produksi.',
      )
    case 7:
      return say(
        'If the tanker is 7 days late, a refinery with three days of stock needs four more days of oil. One holding ten days can wait.',
        'Jika kapal terlambat 7 hari, kilang dengan stok tiga hari perlu tambahan untuk empat hari. Kilang dengan stok sepuluh hari bisa menunggu.',
      )
  }
}

export function yanbuDiagram() {
  return `<svg class="storyDiagram" viewBox="0 0 360 240" role="img" aria-label="${say('Route sketch. A pipeline brings oil west to Yanbu. Ships sail north to Suez, away from Bab el-Mandeb.', 'Skema rute. Pipa membawa minyak ke barat menuju Yanbu. Kapal menuju utara ke Suez, menjauhi Bab el-Mandeb.')}">
 <path fill="#174756" d="M0 0H65L64 24 86 65 99 94 120 122 130 151 167 177 181 205 159 240H0ZM96 0H360V163L270 191 227 192 197 206 193 183 171 144 150 107 128 90 117 63Z"/>
 <path d="M301 70H230L187 94H133" fill="none" stroke="#ffce75" stroke-width="5"/>
 <path d="M133 94L98 75 70 25" fill="none" stroke="#92eee1" stroke-width="3" stroke-dasharray="6 4"/>
 <path d="M68 23L70 39 81 32Z" fill="#92eee1"/>
 <circle cx="133" cy="94" r="5" fill="white"/><circle cx="301" cy="70" r="5" fill="#ffce75"/>
 <path d="M178 191l16 15m-16 0 16-15" stroke="#ffa97e" stroke-width="3"/>
 <text x="18" y="25">Suez</text><text x="210" y="55">${say('Saudi oil fields', 'Ladang minyak Saudi')}</text>
 <text x="151" y="117">Yanbu</text><text x="201" y="221">Bab el-Mandeb</text>
 <text x="24" y="137">${say('Red Sea', 'Laut Merah')}</text><path d="M101 132H143" stroke="#92eee1"/>
 </svg>`
}
