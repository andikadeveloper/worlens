import type { Pair } from './geopolitics.ts'
import { say } from './locale.ts'

interface Feature {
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
    headline: ['What if the Strait of Hormuz closed?', 'Bagaimana jika Selat Hormuz ditutup?'],
    measure: ['Oil to delay or divert', 'Minyak yang tertunda atau dialihkan'],
    intro: [
      'A tanker waits off Oman. Will the refinery in Japan run dry before it arrives?',
      'Tanker tertahan di lepas pantai Oman. Cukupkah stok kilang di Jepang sampai kapal tiba?',
    ],
    heading: ['Seven days of ships waiting', 'Tujuh hari antre di selat'],
    body: [
      'In the first half of 2025, 20.9 million barrels of oil passed through each day. Even if the strait reopened on day eight, the last ship in line would still have to wait its turn.',
      'Pada paruh pertama 2025, rata-rata 20,9 juta barel minyak melewati selat ini setiap hari. Jika selat dibuka lagi pada hari kedelapan, kapal paling belakang masih harus menunggu giliran.',
    ],
    context: [
      'Crude oil and condensate · Jan–Jun 2025',
      'Minyak mentah dan kondensat · Jan–Jun 2025',
    ],
    ending: ['The other end of the queue', 'Ujung antrean di Asia'],
    payoff: [
      'Asian buyers took 89% of the crude and condensate that passed through Hormuz. A refinery with ten days of supply could ride out a week’s delay. One with three days would need another cargo or have to slow down.',
      'Sebanyak 89% minyak mentah dan kondensat yang lewat Hormuz menuju Asia. Kilang dengan stok sepuluh hari bisa menunggu seminggu. Jika stoknya hanya cukup tiga hari, kilang perlu pasokan pengganti atau harus mengurangi produksi.',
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
    headline: [
      'Why did Saudi Arabia ship more oil from the Red Sea?',
      'Mengapa Arab Saudi justru mengirim lebih banyak minyak dari Laut Merah?',
    ],
    measure: ['Crude production including condensate', 'Produksi minyak mentah termasuk kondensat'],
    intro: [
      'In 2024, attacks on ships drove many tankers away from the Red Sea. Yet on its eastern shore, the port of Yanbu loaded a record share of Saudi Arabia’s seaborne crude exports.',
      'Pada 2024, banyak tanker menghindari Laut Merah akibat serangan terhadap kapal. Namun, porsi ekspor minyak mentah Saudi lewat laut yang berangkat dari pelabuhan Yanbu justru mencetak rekor.',
    ],
    heading: ['One oil field, two coasts', 'Satu ladang, dua pesisir'],
    body: [
      'Aramco usually loaded a crude called Arab Heavy on the Gulf coast. In early 2024 it began shipping some from Yanbu instead. A pipeline across the desert gave the same oil a choice of two seas.',
      'Biasanya Aramco memuat minyak jenis Arab Heavy di pesisir Teluk. Pada awal 2024, sebagian mulai dikapalkan dari Yanbu. Berkat pipa yang melintasi gurun, minyak yang sama bisa dikirim lewat dua laut.',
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
    headline: [
      'What if Indonesia mined less nickel?',
      'Bagaimana jika produksi nikel Indonesia turun?',
    ],
    measure: ['Estimated nickel content', 'Estimasi kandungan nikel'],
    intro: [
      'Suppose an overseas smelter needs more ore. The world’s largest nickel miner is close by. There’s a catch. Indonesia bans exports of the raw ore.',
      'Sebuah pabrik peleburan di luar negeri butuh bijih nikel. Produsen terbesar di dunia ada di dekatnya. Masalahnya, Indonesia melarang ekspor bijih nikel mentah.',
    ],
    heading: ['A quarter here, a sixth worldwide', 'Seperempat di Indonesia, seperenam di dunia'],
    body: [
      'Indonesia mined about two thirds of the world’s nickel in 2025, measured by estimated metal content. If its mines cut output by a quarter and others held steady, the world would be short 650,000 tonnes.',
      'Sekitar dua pertiga nikel dunia pada 2025 ditambang di Indonesia, berdasarkan estimasi kandungan logam. Jika produksi Indonesia turun seperempat dan negara lain tetap, pasokan dunia berkurang 650.000 ton.',
    ],
    context: ['Indonesia · 2020', 'Indonesia · 2020'],
    ending: ['What if the smelter moves instead?', 'Bagaimana kalau pabriknya yang pindah?'],
    payoff: [
      'In 2020 Indonesia closed the last exception for low-grade ore. To keep buying Indonesian nickel, a foreign firm could buy processed metal or invest in a local smelter. Either way, the processing work stays in Indonesia.',
      'Pada 2020, Indonesia menutup pengecualian untuk ekspor bijih berkadar rendah. Perusahaan asing bisa membeli nikel olahan atau membangun pabrik di Indonesia. Dengan kedua pilihan itu, pekerjaan mengolah bijih tetap ada di dalam negeri.',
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
      'Japan’s population shrank in 2025 while Nigeria’s grew. A mayor budgeting for first grade needs a more local figure. How many children born six years ago still live within walking distance?',
      'Penduduk Jepang berkurang pada 2025, sementara penduduk Nigeria bertambah. Untuk menyusun anggaran kelas satu, wali kota perlu tahu berapa anak yang lahir enam tahun lalu dan masih tinggal di sekitar sekolah.',
    ],
    context: ['Japan · Ministry of Education', 'Jepang · Kementerian Pendidikan'],
    ending: ['A second tenant for the school', 'Mencari penghuni baru untuk sekolah'],
    payoff: [
      'Japan’s education ministry lists closed schools for towns seeking new uses for them. A national directory lets a small town reach people who might never have heard of it, let alone its empty gym.',
      'Kementerian Pendidikan Jepang menghimpun daftar sekolah yang sudah tutup dan bisa dimanfaatkan kembali. Lewat daftar nasional ini, tawaran memakai sebuah aula bisa sampai ke orang yang bahkan belum pernah mendengar nama kotanya.',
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
    headline: [
      'How did Singapore become a refining hub without pumping oil?',
      'Bagaimana Singapura jadi pusat kilang tanpa memompa minyak?',
    ],
    intro: [
      'A tanker arrives in Singapore full of crude. Another leaves with fuel. Neither trip adds a barrel to Singapore’s oil production tally.',
      'Kapal tanker membawa minyak mentah ke Singapura. Kapal lain berangkat membawa bahan bakar. Kedua perjalanan itu tak menambah satu barel pun pada angka produksi minyak mentah Singapura.',
    ],
    measure: ['Crude oil including lease condensate', 'Minyak mentah termasuk kondensat lapangan'],
    heading: ['The barrel belongs to the well', 'Asal minyak mengikuti lokasi sumur'],
    body: [
      'If Norway pumps a barrel and a Singapore refinery buys it, Norway gets the production credit. Singapore’s zero tells us where the oil came from. It leaves the refinery out of the picture.',
      'Jika sebuah kilang Singapura membeli satu barel minyak dari sumur di Norwegia, produksinya tercatat di Norwegia. Angka nol Singapura hanya berlaku untuk pengambilan minyak dari bumi.',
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
      'Spain generated more solar electricity than Australia across 2025. The strange reading came from one Australian state in a single interval. A rooftop panel can serve a home before the grid sees any demand.',
      'Sepanjang 2025, listrik surya Spanyol lebih banyak daripada Australia. Angka negatif tadi hanya terjadi di satu negara bagian pada satu waktu. Panel atap bisa memenuhi kebutuhan rumah sebelum rumah menarik listrik dari jaringan.',
    ],
    context: ['South Australia · 31 December 2023', 'Australia Selatan · 31 Desember 2023'],
    ending: ['The houses were sending power out', 'Rumah ikut memasok listrik'],
    payoff: [
      'Mild weather kept air conditioners quiet. Rooftops supplied so much electricity that local customers together sent more into the network than they drew. The minus sign tells you which way power flowed.',
      'Cuaca sejuk membuat kebutuhan pendingin udara rendah. Panel atap menghasilkan begitu banyak listrik sehingga pelanggan secara keseluruhan memasok lebih banyak ke jaringan daripada yang mereka ambil. Tanda minus menunjukkan arah alirannya.',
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
    headline: [
      'Why did Indonesia hold back coal ships?',
      'Mengapa Indonesia menahan ekspor batu bara?',
    ],
    intro: [
      'In January 2022, Indonesia announced a coal export ban. Power stations at home needed fuel.',
      'Pada Januari 2022, Indonesia mengumumkan larangan ekspor batu bara. Pembangkit di dalam negeri butuh pasokan.',
    ],
    measure: ['Estimated coal exports by weight', 'Estimasi berat ekspor batu bara'],
    heading: ['Two customers for one cargo', 'Dua pembeli untuk satu muatan'],
    body: [
      'Indonesia shipped more tonnes overseas than Australia in 2025. Yet even a huge annual trade leaves a question for the operator of a power station. How long until the next ship reaches this particular dock?',
      'Pada 2025 Indonesia mengekspor lebih banyak batu bara daripada Australia. Bagi pengelola pembangkit, ada satu pertanyaan yang tak terjawab oleh angka tahunan. Kapan kapal berikutnya merapat di dermaga ini?',
    ],
    context: ['Indonesia · January 2022', 'Indonesia · Januari 2022'],
    ending: ['A deadline at the power station', 'Berpacu dengan stok pembangkit'],
    payoff: [
      'The government intervened to put domestic supply first. For an overseas buyer, the risk came from a decision in Jakarta. A mine could keep producing while a customer abroad waited for permission to ship.',
      'Pemerintah turun tangan untuk mendahulukan pasokan dalam negeri. Bagi pembeli di luar negeri, risikonya datang dari keputusan di Jakarta. Tambang bisa terus berproduksi sementara pembeli menunggu izin pengiriman.',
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
    ending: ['A second fuel sets the price', 'Harga gas ikut menentukan'],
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
    headline: [
      'Which country gets the emissions from an exported kilowatt-hour?',
      'Emisi listrik ekspor masuk hitungan negara mana?',
    ],
    intro: [
      'A power station in France sends electricity across the border. The factory using it stands abroad. Where should the carbon show up on a map?',
      'Pembangkit di Prancis menyalurkan listrik ke pabrik di negeri tetangga. Di peta, ke negara mana emisinya dicatat?',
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
    headline: [
      'Can a contract keep a power plant running?',
      'Bisakah kontrak membuat pembangkit terus menyala?',
    ],
    intro: [
      'At noon a solar farm offers cheap power. The utility already owes another generator money, even if it turns down the electricity. Which offer costs less now?',
      'Siang hari, pembangkit surya menawarkan listrik murah. Perusahaan listrik sudah terikat kontrak dengan pemasok lain dan tetap harus membayar meski listriknya tak diambil. Mana yang lebih murah?',
    ],
    measure: ['Estimated lifecycle emissions per kWh', 'Estimasi emisi daur hidup per kWh'],
    heading: ['The average hides the decision', 'Keputusan di balik angka rata-rata'],
    body: [
      'Indonesia averaged 705 grams of CO₂ equivalent per kilowatt-hour generated in 2025. To work out what a new solar farm saves, find the generator that would actually turn down when the sun comes out.',
      'Setiap kWh listrik yang dihasilkan di Indonesia pada 2025 rata-rata terkait dengan 705 gram setara CO₂. Untuk menaksir penghematan emisi dari listrik surya, cari pembangkit yang mengurangi produksi saat matahari bersinar.',
    ],
    context: ['Indonesia · PLN contracts', 'Indonesia · Kontrak PLN'],
    ending: ['Paying for unused electricity', 'Membayar listrik yang tak dipakai'],
    payoff: [
      'The IEA found that some PLN contracts guarantee purchases from independent producers. Below that minimum, buying cheaper electricity elsewhere may mean paying two suppliers for the same hour.',
      'Menurut IEA, sebagian kontrak PLN menjamin pembelian dari produsen listrik swasta. Jika pemakaian di bawah batas minimum, mengambil listrik murah dari tempat lain bisa berarti membayar dua pemasok pada jam yang sama.',
    ],
    graphic: [
      [
        ['Supplier with a guarantee', 'Pemasok dengan jaminan'],
        ['Minimum payment due', 'Pembayaran minimum'],
      ],
      [
        ['New solar supplier', 'Pemasok surya baru'],
        ['A second bill', 'Tagihan tambahan'],
      ],
    ],
    source: 'IEA · Indonesia',
    url: 'https://www.iea.org/reports/enhancing-indonesias-power-system/executive-summary',
  },
  'finland-sweden-forest': {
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
    ending: ['The missing deliveries from Russia', 'Kiriman dari Rusia terhenti'],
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
    headline: [
      'Do crops cover nearly four fifths of Kazakhstan’s land area?',
      'Apakah tanaman pertanian menutupi hampir empat perlima luas daratan Kazakhstan?',
    ],
    intro: [
      'Fly over a patch of open grass in Kazakhstan. There may be no wheat in sight. The entire stretch can still appear as agricultural land in a trade briefing.',
      'Dari udara, padang rumput Kazakhstan tampak kosong tanpa sebatang gandum pun. Seluruh hamparan itu tetap bisa masuk hitungan lahan pertanian dalam laporan perdagangan.',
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
      'A buyer estimating how many wagons to book needs the area actually harvested for wheat and the yield on those fields. Start with all farmland and the calculation turns grazing land into imaginary grain.',
      'Untuk memperkirakan jumlah gerbong, pembeli perlu luas panen gandum dan hasil per hektare. Kalau seluruh lahan pertanian dipakai sebagai dasar, padang penggembalaan pun seolah menghasilkan gandum.',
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
    headline: ['The nickel buyer’s two maps', 'Dua peta untuk pembeli nikel'],
    intro: [
      'A battery maker needs nickel next year and wants a supplier for the next decade. Put the Philippines beside Australia. The preferred country changes when you switch maps.',
      'Produsen baterai perlu nikel tahun depan sekaligus pemasok untuk sepuluh tahun ke depan. Bandingkan Filipina dan Australia. Begitu petanya berganti, negara yang unggul pun berganti.',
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
    context: ['USGS · Reserve estimates', 'USGS · Estimasi cadangan'],
    ending: ['The lead changes hands underground', 'Di bawah tanah, Australia unggul'],
    payoff: [
      'Australia held the larger reported reserves. To turn those reserves into an order for next year, someone still has to run a mine and book processing capacity. A purchasing team would ask for a delivery date before signing.',
      'Cadangan Australia yang dilaporkan jauh lebih besar. Agar nikel itu bisa dipesan tahun depan, tambang perlu beroperasi dan tempat pengolahan harus tersedia. Sebelum meneken kontrak, pembeli perlu kepastian waktu pengiriman.',
    ],
    graphic: [
      [['Australia · Reserves', 'Australia · Cadangan'], ['25 million t', '25 juta ton'], 25],
      [['Philippines · Reserves', 'Filipina · Cadangan'], ['4.8 million t', '4,8 juta ton'], 4.8],
    ],
    source: 'USGS · Nickel',
    url: 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf',
  },
  'australia-nickel-stock': {
    headline: [
      'Why close a mine that still has nickel?',
      'Mengapa tambang yang masih berisi nikel berhenti beroperasi?',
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
    headline: ['Where should a rock become a chemical?', 'Di mana batuan sebaiknya diolah?'],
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
    headline: ['How do you mine a liquid?', 'Bagaimana cara menambang cairan?'],
    intro: [
      'At Argentina’s Fénix operation, lithium arrives at the plant dissolved in salty water. A buyer wants to know how much metal is in the shipment. Weighing the liquid won’t settle the bill.',
      'Di fasilitas Fénix di Argentina, litium tiba dalam bentuk larutan air garam. Pembeli ingin tahu berapa banyak litium dalam kiriman. Menimbang cairannya saja tak cukup.',
    ],
    measure: ['Lithium content · 2025 estimate', 'Kandungan litium · Estimasi 2025'],
    heading: ['What the scales leave out', 'Yang luput dari timbangan'],
    body: [
      'Argentina’s estimated mine output rose by 9,200 tonnes in a year. The unit lets buyers compare lithium recovered from brine with lithium mined from rock, even though the raw materials look nothing alike.',
      'Estimasi hasil tambang Argentina naik 9.200 ton dalam setahun. Satuan kandungan litium memungkinkan pembeli membandingkan hasil dari air garam dengan batuan meski bahan asalnya sangat berbeda.',
    ],
    context: ['Fénix · Argentina', 'Fénix · Argentina'],
    ending: ['The plant picks out one ingredient', 'Memisahkan satu unsur'],
    payoff: [
      'At Fénix a material captures lithium from the brine on its surface. Further processing turns the concentrate into a saleable product. Counting the other elements in a lithium compound would inflate the apparent supply of lithium.',
      'Di Fénix, permukaan bahan penyerap menangkap litium dari air garam. Hasil pekatnya diolah lagi menjadi produk siap jual. Jika unsur lain dalam senyawa ikut ditimbang, pasokan litium akan tampak lebih besar.',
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
    headline: [
      'Two countries, 130 tonnes each. An exact tie?',
      'Dua negara sama-sama 130 ton. Benarkah seri?',
    ],
    intro: [
      'A gold dealer would weigh a bar before paying. An atlas can put two countries level without knowing which produced the last kilogram.',
      'Pedagang menimbang emas sebelum membayar. Di atlas, dua negara bisa terlihat seri tanpa kita tahu negara mana yang menghasilkan satu kilogram lebih banyak.',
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
      'Under London’s Good Delivery rules a bar can contain between 350 and 430 fine troy ounces of gold. Even if both countries shipped the same number of qualifying bars, a buyer would still need the fine weight of each.',
      'Menurut standar Good Delivery London, sebatang emas bisa berisi 350 sampai 430 ons troy emas murni. Meski kedua negara mengirim jumlah batang yang sama, pembeli tetap perlu berat emas murni tiap batang.',
    ],
    graphic: [
      [['Minimum gold content', 'Kandungan minimum'], ['350 troy oz', '350 ons troy'], 350],
      [['Maximum gold content', 'Kandungan maksimum'], ['430 troy oz', '430 ons troy'], 430],
    ],
    source: 'LBMA · Good Delivery',
    url: 'https://www.lbma.org.uk/publications/good-delivery-rules/technical-specifications',
  },
  'west-africa-gold': {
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
    headline: [
      'When a classroom becomes a shelter',
      'Ketika ruang kelas menjadi tempat pengungsian',
    ],
    intro: [
      'In August 2025 UNICEF reported families sheltering in schools and pagodas near the Cambodia–Thailand border. Opening a school again meant finding somewhere else for people to sleep.',
      'Pada Agustus 2025 UNICEF melaporkan keluarga mengungsi di sekolah dan pagoda dekat perbatasan Kamboja dan Thailand. Untuk membuka sekolah kembali, perlu tempat lain bagi mereka untuk bermalam.',
    ],
    measure: [
      'Armed conflicts involving Cambodia’s government',
      'Konflik bersenjata yang melibatkan pemerintah Kamboja',
    ],
    heading: ['Two governments, one dispute', 'Dua pemerintah, satu sengketa'],
    body: [
      'Thailand’s record includes the same border dispute. UCDP counts the dispute once in the world total. Counting the flags instead would double this conflict.',
      'Sengketa perbatasan yang sama juga tercatat di Thailand. Dalam total dunia, UCDP menghitung sengketa itu sekali. Menjumlahkan kedua catatan negara akan menggandakannya.',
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
    headline: [
      'Afghanistan’s food route starts at a Pakistani port',
      'Jalur pangan Afghanistan berawal di pelabuhan Pakistan',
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
    context: ['WFP · Afghan aid corridor', 'WFP · Jalur bantuan Afghanistan'],
    ending: ['A second customs desk', 'Pemeriksaan berikutnya'],
    payoff: [
      'The World Food Programme identified two crossings for supplies moving inland from Karachi. If paperwork holds up a truck at one, switching to the other means changing the land journey even though the ocean voyage is over.',
      'Program Pangan Dunia menyebut dua pintu perbatasan untuk pasokan dari Karachi. Kalau dokumen menghambat truk di satu pos, beralih ke pos lain berarti mengubah rute darat meski pelayaran sudah selesai.',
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
    headline: [
      'How can a war involve just one government?',
      'Mengapa perang bisa melibatkan satu pemerintah saja?',
    ],
    intro: [
      'Haiti’s 2025 record pairs its government with Viv Ansanm. Searching for a second country on the map would miss the other party entirely.',
      'Catatan Haiti tahun 2025 memasangkan pemerintah dengan Viv Ansanm. Mencari negara kedua di peta justru membuat kita melewatkan pihak lawannya.',
    ],
    measure: ['Wars involving Haiti’s government', 'Perang yang melibatkan pemerintah Haiti'],
    heading: ['Where the threshold lies', 'Di mana batasnya?'],
    body: [
      'UCDP classifies a state-based conflict as a war at 1,000 battle-related deaths in one year. An organised group fighting over control of government can be the opposing party. No international border has to be crossed.',
      'UCDP menggolongkan konflik bersenjata yang melibatkan negara sebagai perang jika kematian terkait pertempuran mencapai 1.000 dalam setahun. Lawannya bisa kelompok terorganisasi yang memperebutkan kekuasaan di dalam negeri.',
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
    headline: ['Fewer conflicts, more people displaced', 'Konflik berkurang, pengungsi bertambah'],
    intro: [
      'Read Myanmar’s conflict count from left to right. It falls. Now follow the number of people forced from their homes who stayed inside the country. It rises.',
      'Jumlah konflik di Myanmar turun. Namun, jumlah warga yang terpaksa meninggalkan rumah dan masih berada di dalam negeri justru naik.',
    ],
    measure: [
      'Conflicts with Myanmar’s government as a primary party',
      'Konflik dengan pemerintah Myanmar sebagai pihak utama',
    ],
    heading: ['What disappeared from the tally?', 'Apa yang berkurang?'],
    body: [
      'UCDP counted one fewer qualifying dispute in 2025. A dispute can affect many towns and last for years. A family that fled last year may still be unable to return even if the fighting near home subsides.',
      'Pada 2025 jumlah sengketa yang memenuhi kriteria UCDP berkurang satu. Satu sengketa bisa melanda banyak kota selama bertahun-tahun. Keluarga yang mengungsi tahun lalu belum tentu bisa pulang meski pertempuran mereda.',
    ],
    context: [
      'Myanmar · Estimated internal displacement',
      'Myanmar · Estimasi pengungsi dalam negeri',
    ],
    ending: ['Who still needs a place to stay?', 'Siapa yang masih butuh tempat tinggal?'],
    payoff: [
      'UNHCR put internal displacement at about 3.6 million people by the end of 2025. A shelter coordinator must make room for families who arrived earlier as well as people who left home this week.',
      'Menurut UNHCR, sekitar 3,6 juta orang masih mengungsi di dalam negeri pada akhir 2025. Pengelola tempat pengungsian perlu menyediakan ruang bagi keluarga yang sudah lama di sana maupun warga yang baru tiba.',
    ],
    graphic: [
      [['2024', '2024'], ['3.5 million people', '3,5 juta orang'], 3.5],
      [['2025', '2025'], ['3.6 million people', '3,6 juta orang'], 3.6],
    ],
    source: 'UNHCR · Myanmar',
    url: 'https://www.unhcr.org/br/sites/default/files/2026-06/unhcr-annual-results-report-2025-myanmar.pdf#page=4',
  },
  'mali-government': {
    headline: ['One dispute in Mali needs two labels', 'Satu sengketa di Mali punya dua label'],
    intro: [
      'A negotiator setting an agenda for talks on Azawad has two questions. Who should exercise power? Over which territory? Putting them on separate pages can make one dispute look like two.',
      'Penyusun agenda perundingan soal Azawad menghadapi dua pertanyaan. Siapa yang berkuasa? Di wilayah mana? Jika dipisah ke dua halaman, satu sengketa bisa terlihat seperti dua.',
    ],
    measure: [
      'Conflicts with Mali’s government as a primary party',
      'Konflik dengan pemerintah Mali sebagai pihak utama',
    ],
    heading: ['Three disputes in the register', 'Tiga sengketa dalam catatan'],
    body: [
      'In 2025 UCDP counted three armed conflicts involving Mali’s government as a primary party. The Azawad entry carries both the government and territory labels. It keeps the same identity under either heading.',
      'Pada 2025 UCDP mencatat tiga konflik bersenjata dengan pemerintah Mali sebagai pihak utama. Entri Azawad memiliki label pemerintahan sekaligus wilayah. Keduanya merujuk pada sengketa yang sama.',
    ],
    context: ['Mali · Reading the 2025 record', 'Mali · Membaca catatan 2025'],
    ending: ['What would an agreement cover?', 'Apa yang perlu disepakati?'],
    payoff: [
      'Imagine negotiators agree on who appoints local officials. They could still disagree over the area those officials administer. The two labels help explain why a deal on one point might leave another unresolved.',
      'Bayangkan para perunding sepakat siapa yang mengangkat pejabat lokal. Mereka masih bisa berbeda pendapat soal batas wilayah kerja pejabat itu. Dua label tadi membantu menjelaskan mengapa satu kesepakatan belum menyelesaikan semua persoalan.',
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
      'The UN warned that its date could change as estimates were revised. The headline preserves what analysts projected then. The atlas uses a later series. Neither observed the moment when one population passed the other.',
      'PBB mengingatkan bahwa revisi estimasi bisa mengubah tanggalnya. Berita merekam proyeksi saat itu. Atlas memakai seri yang terbit belakangan. Tak satu pun menyaksikan saat persis jumlah penduduk keduanya berbalik.',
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
    headline: [
      'Can a child be counted before getting a birth certificate?',
      'Bisakah anak terhitung sebelum punya akta lahir?',
    ],
    intro: [
      'A population estimate can include a baby whose parents haven’t registered the birth. Years later the family may still need a document with that child’s name on it.',
      'Estimasi penduduk bisa mencakup bayi yang kelahirannya belum didaftarkan. Bertahun-tahun kemudian, keluarganya mungkin masih perlu dokumen yang mencantumkan nama anak itu.',
    ],
    measure: ['Estimated midyear residents', 'Estimasi penduduk pertengahan tahun'],
    heading: ['The difference is 24.7 million people', 'Selisihnya 24,7 juta jiwa'],
    body: [
      'Nigeria had more residents than Brazil in 2025. A government can use estimates like these to plan vaccine supplies. It can’t use a national total to establish an individual child’s date of birth.',
      'Penduduk Nigeria lebih banyak daripada Brasil pada 2025. Pemerintah bisa memakai estimasi ini untuk merencanakan pasokan vaksin. Untuk membuktikan tanggal lahir seorang anak, keluarga perlu catatan perorangan.',
    ],
    context: [
      'Nigeria · Electronic birth registration',
      'Nigeria · Pencatatan kelahiran elektronik',
    ],
    ending: ['One visit can do two jobs', 'Dua urusan dalam satu kunjungan'],
    payoff: [
      'Nigeria has linked electronic birth registration with health services. Reaching families through a clinic gives officials a chance to record a birth without asking parents to make a separate trip to a registry office.',
      'Nigeria menghubungkan pencatatan kelahiran elektronik dengan layanan kesehatan. Lewat klinik, petugas bisa menjangkau keluarga dan mencatat kelahiran tanpa meminta orang tua datang lagi ke kantor pencatatan sipil.',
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
    headline: ['How many people moved into Mexico?', 'Berapa orang yang pindah ke Meksiko?'],
    intro: [
      'The map shows a minus sign beside Mexico. Could a million people still have moved there that year? Try balancing the arrivals and departures.',
      'Angka Meksiko bertanda minus. Mungkinkah satu juta orang tetap pindah ke sana tahun itu? Coba cocokkan jumlah pendatang dan orang yang pergi.',
    ],
    measure: ['Net migration · People', 'Migrasi neto · Orang'],
    heading: ['A negative number with two sides', 'Dua sisi angka negatif'],
    body: [
      'Mexico recorded 108,037 more departures than arrivals in 2025. Add any number of people to both sides and the balance stays the same. Even the direction of the busiest route is still a mystery.',
      'Pada 2025 jumlah orang yang pergi dari Meksiko melebihi pendatang sebanyak 108.037 orang. Tambahkan jumlah yang sama pada kedua sisi dan selisihnya tetap. Kita bahkan belum tahu rute mana yang paling ramai.',
    ],
    context: ['Illustration · Same migration balance', 'Ilustrasi · Selisih migrasi yang sama'],
    ending: ['Two very different years on paper', 'Dua gambaran yang jauh berbeda'],
    payoff: [
      'A million arrivals would fit the figure if 1,108,037 people left. So would a tenth as many arrivals with 208,037 departures. A city planning language classes needs to know who arrived and where they settled.',
      'Satu juta pendatang sesuai dengan angka tadi jika 1.108.037 orang pergi. Seratus ribu pendatang juga cocok jika 208.037 orang pergi. Untuk menyiapkan kelas bahasa, kota perlu tahu siapa yang datang dan di mana mereka menetap.',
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
    headline: ['Who gets the next plot of land?', 'Siapa mendapat petak lahan berikutnya?'],
    intro: [
      'In a Ugandan refugee settlement, a plot may have to hold both a home and a garden. Another family arrives. How much land is still free?',
      'Di permukiman pengungsi di Uganda, sebidang tanah bisa dipakai untuk rumah sekaligus kebun. Ketika keluarga berikutnya tiba, berapa lahan yang masih tersedia?',
    ],
    measure: ['People under UNHCR’s refugee mandate', 'Orang di bawah mandat pengungsi UNHCR'],
    heading: ['Almost two million people hosted', 'Hampir dua juta orang ditampung'],
    body: [
      'Uganda’s 2025 count includes people in refugee-like situations and people who arrived in earlier years. Multiplying the total by the size of a new plot would allocate land all over again to families already settled.',
      'Hitungan Uganda pada 2025 mencakup orang dalam situasi serupa pengungsi serta mereka yang datang pada tahun sebelumnya. Mengalikan total itu dengan luas petak baru berarti menjatah lahan lagi bagi keluarga yang sudah menetap.',
    ],
    context: ['Uganda · 2024 settlement report', 'Uganda · Laporan permukiman 2024'],
    ending: ['Who can offer a plot?', 'Siapa yang bisa menyediakan tanah?'],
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
    headline: [
      'How many gas cylinders does a refugee camp need?',
      'Berapa tabung gas yang dibutuhkan satu kamp pengungsi?',
    ],
    intro: [
      'A relief agency is planning a year of cooking fuel. Bangladesh and Pakistan host almost the same number of refugees in this dataset. Should each country get half the order?',
      'Sebuah lembaga bantuan menyiapkan bahan bakar memasak untuk setahun. Jumlah pengungsi di Bangladesh dan Pakistan dalam data ini hampir sama. Perlukah pesanannya dibagi rata?',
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
    ending: ['A year of cooking without firewood', 'Setahun memasak tanpa kayu bakar'],
    payoff: [
      'A UNHCR agreement in Bangladesh planned twelve months of cooking gas for more than 35,000 refugees. Replacing firewood can ease pressure on nearby forests. The order depends on how often families need a refill.',
      'Kesepakatan bantuan UNHCR di Bangladesh menyiapkan gas untuk lebih dari 35.000 pengungsi selama setahun. Pemakaian gas mengurangi kebutuhan kayu dari hutan sekitar. Jumlah pesanan bergantung pada seberapa sering keluarga perlu isi ulang.',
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
    headline: [
      'The shopkeeper who makes a transfer possible',
      'Pemilik warung di balik kiriman uang',
    ],
    intro: [
      'A daughter sends money home by phone. The balance on her father’s screen changes instantly. He still needs banknotes for the market.',
      'Seorang anak mengirim uang lewat ponsel. Saldo di layar ayahnya langsung bertambah. Untuk belanja di pasar, sang ayah masih perlu uang tunai.',
    ],
    measure: ['Phone ownership · Ages 15 and up', 'Kepemilikan ponsel · Usia 15 tahun ke atas'],
    heading: ['Almost everyone has the first ingredient', 'Hampir semua punya alatnya'],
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
        ['Cash withdrawn', 'Uang tunai diambil'],
      ],
    ],
    source: 'World Bank · M-PESA',
    url: 'https://documents1.worldbank.org/curated/en/638851468048259219/pdf/543380WP0M1PES1BOX0349405B01PUBLIC1.pdf#page=1',
  },
  'central-asia-internet': {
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
      'The project targeted underserved areas. A village might already have plenty of internet users. If its clinic could finally hold a full video consultation, that improvement could be invisible in a survey asking only whether people went online.',
      'Proyek ini menyasar wilayah yang belum terlayani dengan baik. Sebuah desa mungkin sudah punya banyak pengguna internet. Jika klinik akhirnya bisa menuntaskan konsultasi video, perbaikan itu bisa luput dari survei yang hanya menanyakan pernah tidaknya warga memakai internet.',
    ],
    graphic: [
      [
        ['Survey question', 'Pertanyaan survei'],
        ['Did you go online?', 'Pernah memakai internet?'],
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
    heading: ['What 70.5% means in Indonesia', 'Arti angka 70,5% di Indonesia'],
    body: [
      'In 2024 seven in ten respondents reported using the internet. A single visit to a Wi-Fi hotspot and a home connection used every evening both count. The survey can’t draw the path of a cable.',
      'Pada 2024 tujuh dari sepuluh responden mengaku memakai internet. Sekali terhubung ke Wi-Fi umum dan rutin memakai internet di rumah setiap malam sama-sama dihitung. Jalur kabel tak terlihat dari survei ini.',
    ],
    context: ['Indonesia · Palapa Ring', 'Indonesia · Palapa Ring'],
    ending: ['The missing stretch to the front door', 'Sambungan terakhir ke rumah'],
    payoff: [
      'The eastern section of the Palapa Ring spans 8,450 kilometres of fibre. It carries traffic over long distances. Reaching a household still takes a local connection, a device and a plan the family can afford.',
      'Palapa Ring Timur membentang sepanjang 8.450 kilometer dengan serat optik. Jaringan itu membawa data jarak jauh. Untuk sampai ke rumah, masih perlu sambungan lokal, perangkat, dan paket yang terjangkau.',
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
      'Survei menanyakan kepemilikan ponsel untuk panggilan pribadi. Bangladesh unggul 19,5 poin persentase. Di kedua negara, pemilik ponsel berkancing bisa masuk hitungan meski tak bisa memasang aplikasi.',
    ],
    context: ['Illustration · Benefit registration', 'Ilustrasi · Pendaftaran bantuan'],
    ending: ['A paper form still has a job', 'Formulir kertas masih berguna'],
    payoff: [
      'In a group of 100 people with Pakistan’s survey rate, roughly 37 would lack a personal phone. A help desk could serve them and people with incompatible handsets. Counting smartphone users would help size the desk.',
      'Dalam kelompok 100 orang dengan tingkat kepemilikan seperti di Pakistan, sekitar 37 orang tak punya ponsel pribadi. Loket bisa melayani mereka serta pemilik ponsel yang tak mendukung aplikasi. Jumlah pengguna ponsel pintar membantu menentukan kapasitas loket.',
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
    headline: [
      'The hospital bill that comes before payday',
      'Tagihan rumah sakit datang sebelum gajian',
    ],
    intro: [
      'Imagine two families in the Philippines with identical medical bills. One has savings. The other borrows for a week and pays the loan off on Friday. Only one appears in this measure.',
      'Bayangkan dua keluarga di Filipina mendapat tagihan berobat yang sama. Keluarga pertama punya tabungan. Keluarga kedua meminjam selama seminggu lalu melunasi utang pada Jumat. Hanya satu yang masuk hitungan.',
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
      'Compare two ways of covering the same bill. Reimbursement next month leaves the second family looking for a lender today. A payment straight to the hospital could remove that need even if the public cost were identical.',
      'Bandingkan dua cara membayar tagihan tadi. Jika biaya diganti bulan depan, keluarga kedua tetap perlu mencari pinjaman hari ini. Pembayaran langsung ke rumah sakit bisa menghindarkan mereka dari utang meski biaya bagi pemerintah sama.',
    ],
    graphic: [
      [
        ['Reimbursement', 'Penggantian biaya'],
        ['Family pays first', 'Keluarga menalangi dulu'],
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
    headline: [
      'Who gets the next factory order in Vietnam?',
      'Siapa mendapat pesanan pabrik berikutnya di Vietnam?',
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
    ending: ['The order that stayed out of reach', 'Pesanan yang belum terjangkau'],
    payoff: [
      'The World Bank reports that foreign firms accounted for 73% of exports. Meanwhile, the share of local firms participating in global supply chains fell. Winning a new export customer and winning a place on that customer’s supplier list are separate achievements.',
      'Bank Dunia melaporkan perusahaan asing menyumbang 73% ekspor. Sementara itu, porsi perusahaan lokal yang ikut dalam rantai pasok global menyusut. Mendatangkan pembeli luar negeri belum menjamin perusahaan lokal masuk daftar pemasoknya.',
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
    headline: [
      'How much of a factory sale belongs to China’s GDP?',
      'Berapa bagian penjualan pabrik yang masuk PDB Tiongkok?',
    ],
    intro: [
      'A factory buys steel for 60 yuan and turns it into a bicycle frame worth 100. A second factory buys the frame. How many times should the steel count?',
      'Sebuah pabrik membeli baja seharga 60 yuan lalu membuat rangka sepeda senilai 100 yuan. Pabrik lain membeli rangka itu. Berapa kali nilai bajanya perlu dihitung?',
    ],
    measure: ['GDP in current US dollars', 'PDB dalam dolar AS harga berlaku'],
    heading: ['Why adding sales goes wrong', 'Mengapa menjumlahkan penjualan bisa keliru?'],
    body: [
      'China’s GDP reached US$19.5 trillion in 2025. Adding up every factory invoice would count the steel again in the frame and again in the bicycle. GDP instead tracks what each producer adds.',
      'PDB Tiongkok mencapai 19,5 triliun dolar AS pada 2025. Menjumlahkan semua faktur pabrik akan menghitung baja lagi dalam rangka, lalu sekali lagi dalam sepeda. PDB menghitung nilai tambah tiap produsen.',
    ],
    context: ['Factory example · Yuan', 'Contoh pabrik · Yuan'],
    ending: ['The frame maker adds 40 yuan', 'Pembuat rangka menambah 40 yuan'],
    payoff: [
      'If steel is the only intermediate input, the frame maker adds 40 yuan. If the steel came from abroad, that 40 still counts in China. A buyer trying to move the whole supply chain needs to find the steel mill too.',
      'Jika baja satu-satunya bahan antara, pembuat rangka menambah 40 yuan. Meski bajanya diimpor, 40 yuan itu tetap masuk PDB Tiongkok. Pembeli yang ingin memindahkan seluruh rantai pasok perlu mencari tahu juga lokasi pabrik bajanya.',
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
      'US audit · 17 programmes still in development',
      'Audit AS · 17 program dalam pengembangan',
    ],
    ending: ['A wait measured in years', 'Menunggu lebih dari satu dasawarsa'],
    payoff: [
      'US auditors estimated an average of 149 months from programme start to initial operational capability for 17 programmes still awaiting that milestone. For a partner planning next year’s commitments, the delivery schedule matters as much as the budget.',
      'Auditor AS memperkirakan rata-rata 149 bulan dari awal program sampai siap digunakan untuk pertama kali pada 17 program yang belum mencapai tahap itu. Bagi mitra yang menyusun rencana tahun depan, jadwal penyerahan sama pentingnya dengan anggaran.',
    ],
    graphic: [
      [
        ['Estimated average cycle', 'Estimasi waktu rata-rata'],
        ['149 months', '149 bulan'],
      ],
      [
        ['In calendar years', 'Dalam hitungan tahun'],
        ['12 years and 5 months', '12 tahun 5 bulan'],
      ],
    ],
    source: 'GAO · 2026 assessment',
    url: 'https://www.gao.gov/assets/gao-26-108457.pdf#page=30',
  },
  'qatar-income': {
    headline: [
      'What would a payslip in Qatar actually say?',
      'Apa yang tertera di slip gaji pekerja Qatar?',
    ],
    intro: [
      'A job seeker sees a figure above US$75,000 beside Qatar’s name. Before using it to compare two job offers, it helps to know who gets counted in the division.',
      'Seorang pencari kerja melihat angka di atas 75.000 dolar AS di samping nama Qatar. Sebelum membandingkan dua tawaran kerja, ia perlu tahu siapa saja yang masuk dalam pembaginya.',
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
    ending: ['What happened before 100?', 'Apa yang terjadi sebelum angka 100?'],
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
    headline: [
      'When does a car count as North American?',
      'Kapan mobil dianggap buatan Amerika Utara?',
    ],
    intro: [
      'A German company assembles a car in Mexico for a customer in the United States. At the border, the badge on the bonnet tells the customs officer very little.',
      'Perusahaan Jerman merakit mobil di Meksiko untuk pembeli di Amerika Serikat. Saat mobil tiba di perbatasan, logo di kap mesin tak banyak membantu petugas bea cukai.',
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
    headline: ['A Turkish towel takes two journeys', 'Dua perjalanan handuk Turki'],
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
    headline: [
      'Who would run out of foreign currency first?',
      'Negara mana yang lebih dulu kehabisan devisa?',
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
      'Imagine one country imports 25 units and exports 30. Another imports 18 and exports 15. Only the second has a trade deficit. How long it can keep paying also depends on reserves and access to financing.',
      'Negara pertama mengimpor 25 unit dan mengekspor 30. Negara kedua mengimpor 18 unit dan mengekspor 15. Hanya negara kedua yang defisit perdagangan. Berapa lama negara itu mampu membayar juga bergantung pada cadangan devisa dan akses pembiayaan.',
    ],
    graphic: [
      [['30 out, 25 in', 'Ekspor 30, impor 25'], ['+5 units', '+5 unit'], 5],
      [['15 out, 18 in', 'Ekspor 15, impor 18'], ['−3 units', '−3 unit'], -3],
    ],
    source: 'World Bank · Exports',
    url: 'https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS',
  },
}

export function featureFor(id: string): Feature | undefined {
  return Object.hasOwn(features, id) ? features[id] : undefined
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
