import type { Course, CourseLesson } from './course-types.ts'
import type { Pair } from './geopolitics.ts'

type Source = CourseLesson['source']
function lesson(
  id: string,
  minutes: 3 | 4,
  title: Pair,
  hook: Pair,
  firstHeading: Pair,
  firstBody: Pair,
  secondHeading: Pair,
  secondBody: Pair,
  source: Source,
  href: string,
  label: Pair,
  question: Pair,
  options: [Pair, Pair] | [Pair, Pair, Pair],
  correct: 0 | 1 | 2,
  why: Pair,
  front: Pair,
  back: Pair,
  ...more: Source[]
): CourseLesson {
  return {
    id,
    minutes,
    title,
    hook,
    sections: [
      { title: firstHeading, body: firstBody },
      { title: secondHeading, body: secondBody },
    ],
    source,
    ...(more.length ? { more } : {}),
    activity: { href, label },
    quiz: [{ question, options, correct, why }],
    cards: [{ front, back }],
  }
}

export const strategyCourses = /* @__PURE__ */ buildStrategy()
function buildStrategy(): Course[] {
  const sources = {
    oil: {
      name: 'EIA · OPEC supply and spare capacity',
      url: 'https://www.eia.gov/finance/markets/crudeoil/supply-opec.php',
    },
    stock: {
      name: 'IEA · Emergency response to the Libyan disruption (2011)',
      url: 'https://www.iea.org/news/iea-makes-60-million-barrels-of-oil-available-to-market-to-offset-libyan-disruption',
    },
    route: {
      name: 'EIA · Strait of Hormuz and pipeline alternatives (2025)',
      url: 'https://www.eia.gov/todayinenergy/detail.php?id=65504',
    },
    chips: {
      name: 'OECD · Mapping the Semiconductor Value Chain (2025)',
      url: 'https://www.oecd.org/content/dam/oecd/en/publications/reports/2025/06/mapping-the-semiconductor-value-chain_5ba52971/4154cdbf-en.pdf',
    },
    fab: {
      name: 'NIST · CHIPS award: TSMC Arizona',
      url: 'https://www.nist.gov/chips/tsmc-arizona-phoenix',
    },
    npt: {
      name: 'UN · Non-Proliferation Treaty, Articles II, IV and VI',
      url: 'https://www.un.org/en/conf/npt/2005/npttreaty.htm',
    },
    supply: {
      name: 'OECD · Supply Chain Resilience Review (2025)',
      url: 'https://www.oecd.org/en/about/news/press-releases/2025/06/elevated-risks-require-co-ordinated-efforts-to-strengthen-supply-chains-oecd-evidence-shows.html',
    },
    canal: {
      name: 'IMF · Red Sea Attacks Disrupt Global Trade (2024)',
      url: 'https://www.imf.org/en/Blogs/Articles/2024/03/07/red-sea-attacks-disrupt-global-trade',
    },
    water: {
      name: 'World Bank · Jordan: As-Samra Wastewater Plant Expansion',
      url: 'https://ppp.worldbank.org/sites/default/files/2022-06/P3Briefs_JordanAsSamraWastewaterPlantExpansion.pdf',
    },
    rice: {
      name: 'World Bank · Food Security Update (12 October 2023)',
      url: 'https://thedocs.worldbank.org/en/doc/40ebbf38f5a6b68bfc11e5273e1405d4-0090012022/related/Food-Security-Update-XCIII-Oct-12-2023.pdf',
    },
    grain: {
      name: 'UN · Black Sea Grain Initiative FAQ',
      url: 'https://www.un.org/en/black-sea-grain-initiative/faq',
    },
    nickel: {
      name: 'IMF · Indonesia: 2023 Article IV consultation, Box 1',
      url: 'https://www.imf.org/-/media/files/publications/cr/2023/english/1idnea2023002.pdf',
    },
    dispute: {
      name: 'European Commission · Nickel export dispute (July 2023)',
      url: 'https://policy.trade.ec.europa.eu/news/eu-launches-consultation-use-enforcement-regulation-indonesian-nickel-export-restrictions-2023-07-07_en',
    },
    asean: {
      name: 'ASEAN Charter · Articles 20, 31 and 32',
      url: 'https://asean.org/wp-content/uploads/2024/07/17th-reprint_July-2014-The-ASEAN-Charter-17th-Reprint.pdf',
    },
    sea: {
      name: 'UN · Law of the Sea Convention, Part IV',
      url: 'https://www.un.org/depts/los/convention_agreements/texts/unclos/part4.htm',
    },
    eez: {
      name: 'UN · Law of the Sea Convention, Part V',
      url: 'https://www.un.org/depts/los/convention_agreements/texts/unclos/part5.htm',
    },
    china: {
      name: 'Chinese Foreign Ministry · Han Zheng and Joko Widodo (2024)',
      url: 'https://www.mfa.gov.cn/eng/xw/zyxw/202412/t20241217_11495083.html',
    },
    g20: {
      name: 'Sekretariat Kabinet RI · Bali summit (2022)',
      url: 'https://setkab.go.id/en/press-statement-of-president-of-the-republic-of-indonesia-on-the-g20-summit-conclusion-the-apurva-kempinski-hotel-badung-regency-bali-province-november-16-2022/',
    },
    outlook: {
      name: 'ASEAN Outlook on the Indo-Pacific',
      url: 'https://asean.org/wp-content/uploads/2021/01/ASEAN-Outlook-on-the-Indo-Pacific_FINAL_22062019.pdf',
    },
    chair: {
      name: 'ASEAN · Review of the Five-Point Consensus (2023)',
      url: 'https://asean.org/wp-content/uploads/2023/09/01.FINAL-ASEAN-LEADERS-REVIEW-AND-DECISION-ON-THE-IMPLEMENTATION-OF-THE-5PC-1.pdf',
    },
    powers: {
      name: 'US–Indonesia joint statement (13 November 2023)',
      url: 'https://bidenwhitehouse.archives.gov/briefing-room/statements-releases/2023/11/13/joint-statement-from-the-leaders-of-the-united-states-and-the-republic-of-indonesia-elevating-relations-to-a-comprehensive-strategic-partnership/',
    },
    summary: {
      name: 'IEA · Global Critical Minerals Outlook 2025',
      url: 'https://www.iea.org/reports/global-critical-minerals-outlook-2025/executive-summary',
    },
    free: {
      name: 'Sekretariat Kabinet RI · Independent and active foreign policy (2026)',
      url: 'https://setkab.go.id/en/indonesias-strength-lies-in-unity-independent-and-active-foreign-policy-president-prabowo-subianto/',
    },
    djuanda: {
      name: 'Sekretariat Kabinet RI · Eko Sulistyo on Deklarasi Djuanda',
      url: 'https://setkab.go.id/deklarasi-djuanda-dan-visi-mochtar-kusumaatmadja/',
    },
    bandung: {
      name: 'Museum Konperensi Asia Afrika · KAA 1955',
      url: 'https://mkaa.kemlu.go.id/halaman/KAA-1955',
    },
    bali: {
      name: 'G20 Bali Leaders’ Declaration · Paragraph 3 (2022)',
      url: 'https://www.consilium.europa.eu/media/60201/2022-11-16-g20-declaration-data.pdf',
    },
    nukes: {
      name: 'UN · Tenth NPT Review Conference (2022)',
      url: 'https://press.un.org/en/2022/dc3850.doc.htm',
    },
    zones: {
      name: 'ASEAN · Southeast Asia Nuclear Weapon-Free Zone',
      url: 'https://asean.org/our-communities/asean-political-security-community/peaceful-secure-and-stable-region/southeast-asia-nuclear-weapon-free-zone-seanwfz/',
    },
  } satisfies Record<string, Source>

  const spare = lesson(
    'spare',
    3,
    ['Who can pump more tomorrow?', 'Siapa yang bisa menambah produksi besok?'],
    [
      'A minister promises extra oil. Would you rather see last year’s output or a list of wells ready to produce?',
      'Seorang menteri menjanjikan tambahan minyak. Mana yang ingin kamu lihat: produksi tahun lalu atau daftar sumur yang siap berproduksi?',
    ],
    ['Room to move', 'Peluang menambah pasokan'],
    [
      'Saudi production plans can move prices before a tanker sails. Traders pay attention to spare capacity: how much extra crude a producer can bring to market quickly and keep supplying.',
      'Rencana produksi Arab Saudi bisa menggerakkan harga sebelum kapal berangkat. Pedagang memperhatikan kapasitas cadangan, yaitu seberapa banyak tambahan minyak mentah yang bisa segera dipasok secara berkelanjutan.',
    ],
    ['A promise meets a market', 'Janji diuji di pasar'],
    [
      'OPEC members agree on production targets, yet actual output can differ. Even a credible promise to increase supply may do little for buyers if demand grows faster than producers expect.',
      'Anggota OPEC menyepakati target produksi, tetapi hasilnya bisa berbeda. Janji penambahan pasokan yang meyakinkan sekalipun mungkin tak banyak membantu pembeli bila permintaan tumbuh lebih cepat dari perkiraan produsen.',
    ],
    sources.oil,
    '#read=us-saudi-oil',
    [
      'Compare US and Saudi output. Can you tell who could add more?',
      'Bandingkan produksi AS dan Arab Saudi. Siapa yang bisa menambah lebih banyak?',
    ],
    [
      'A large producer runs flat out. A smaller rival has idle wells ready. Who can most readily cover a sudden shortfall?',
      'Produsen besar sudah berproduksi penuh. Pesaing kecil punya sumur yang siap diaktifkan. Siapa yang paling siap menutup kekurangan mendadak?',
    ],
    [
      ['The larger producer', 'Produsen besar'],
      ['The smaller rival', 'Pesaing kecil'],
    ],
    1,
    [
      'The rival can add barrels without first building new capacity. The larger producer has already committed its output.',
      'Pesaing kecil bisa menambah pasokan tanpa membangun fasilitas baru. Seluruh kapasitas produsen besar sudah terpakai.',
    ],
    [
      'What separates spare capacity from current output?',
      'Apa beda kapasitas cadangan dan produksi saat ini?',
    ],
    [
      'It measures how much more a producer could supply at short notice and sustain.',
      'Kapasitas cadangan mengukur tambahan pasokan yang bisa segera tersedia dan dipertahankan.',
    ],
  )

  const bypass = lesson(
    'bypass',
    4,
    ['A pipeline around Hormuz', 'Pipa yang memintas Hormuz'],
    [
      'A map shows a second way out of the Gulf. How much oil could actually take it?',
      'Di peta ada jalur kedua untuk keluar dari Teluk Persia. Berapa banyak minyak yang bisa melewatinya?',
    ],
    ['Another coast', 'Lewat pesisir lain'],
    [
      'Saudi Arabia can send crude west by pipeline to Yanbu on the Red Sea. The United Arab Emirates also has a route around the Strait of Hormuz. Both give exporters options during disruption.',
      'Arab Saudi bisa menyalurkan minyak mentah ke arah barat melalui pipa ke Yanbu di Laut Merah. Uni Emirat Arab juga punya jalur yang memintas Selat Hormuz. Keduanya memberi eksportir pilihan saat pengiriman terganggu.',
    ],
    ['Count the free space', 'Hitung kapasitas yang tersisa'],
    [
      'Some oil already travels through those pipes. Only the space left over can absorb diverted cargoes. Even that estimate helps little for a producer whose fields have no connection to either system.',
      'Sebagian minyak sudah mengalir melalui kedua pipa itu. Hanya sisa kapasitasnya yang bisa menampung pengalihan pasokan. Angka itu pun kurang berguna bagi produsen yang ladangnya tidak terhubung ke jaringan mana pun.',
    ],
    sources.route,
    '#read=hormuz-week',
    [
      'Compare closing Hormuz for 1 day and 7 days. What daily oil flow stays fixed? The totals show how much oil to divert or delay, not lost production.',
      'Bandingkan penutupan Hormuz selama 1 hari dan 7 hari. Berapa volume minyak per hari yang dianggap tetap? Angka total menunjukkan volume pengiriman yang perlu dialihkan atau ditunda, bukan produksi yang hilang.',
    ],
    [
      'A line carries four of its five units daily. How much extra could it take without expanding?',
      'Pipa berkapasitas lima satuan per hari sudah mengalirkan empat. Berapa tambahan yang bisa ditampung tanpa perluasan?',
    ],
    [
      ['One unit a day', 'Satu satuan per hari'],
      ['Four units a day', 'Empat satuan per hari'],
      ['Five units a day', 'Lima satuan per hari'],
    ],
    0,
    [
      'Four units already occupy the line, leaving one available for diverted oil.',
      'Empat satuan sudah mengisi pipa. Tersisa satu untuk minyak yang dialihkan.',
    ],
    [
      'Which two checks make a bypass useful?',
      'Dua hal apa yang menentukan manfaat jalur alternatif?',
    ],
    [
      'A connection to the affected producer and enough unused capacity.',
      'Sambungan ke produsen yang terdampak dan sisa kapasitas yang cukup.',
    ],
  )

  const stocks = lesson(
    'stocks',
    3,
    ['How long can stocks last?', 'Berapa lama stok bisa bertahan?'],
    [
      'When Libya’s oil supply faltered, importing countries had a decision of their own to make.',
      'Ketika pasokan minyak Libya terganggu, negara pengimpor pun harus mengambil keputusan.',
    ],
    ['A coordinated release', 'Pelepasan stok bersama'],
    [
      'In 2011 members of the International Energy Agency agreed to make emergency oil available for an initial thirty days. Refineries faced a seasonal increase in demand just as Libyan supplies were falling short.',
      'Pada 2011 anggota Badan Energi Internasional sepakat menyediakan minyak dari stok darurat untuk periode awal tiga puluh hari. Permintaan kilang biasanya meningkat pada musim itu, tepat saat pasokan dari Libya berkurang.',
    ],
    ['What happens next month?', 'Bagaimana bulan depan?'],
    [
      'Releasing stocks gives producers time to respond. It also leaves importers with less protection if another disruption follows. A cabinet weighing a second release needs to know when fresh supplies might arrive.',
      'Pelepasan stok memberi waktu bagi produsen untuk merespons. Namun, bantalan pengaman bagi pengimpor menyusut jika gangguan lain menyusul. Sebelum melepas stok lagi, pemerintah perlu tahu kapan pasokan baru bisa tiba.',
    ],
    sources.stock,
    '#lesson=foundations.crisis',
    [
      'When should ministers review a second release?',
      'Kapan para menteri perlu meninjau pelepasan stok kedua?',
    ],
    [
      'Two buyers face the same shortage. Which has a clearer reason to use stocks as a temporary bridge?',
      'Dua pembeli menghadapi kekurangan yang sama. Siapa yang punya alasan lebih kuat untuk memakai stok sebagai penyangga sementara?',
    ],
    [
      [
        'One facing a permanent loss with no replacement',
        'Pembeli yang kehilangan pasokan permanen tanpa pengganti',
      ],
      [
        'One awaiting a confirmed shipment next week',
        'Pembeli yang sudah mendapat kepastian kiriman pekan depan',
      ],
    ],
    1,
    [
      'The confirmed arrival sets an end to the gap. A permanent loss needs a lasting adjustment too.',
      'Jadwal kedatangan yang pasti membatasi masa kekurangan. Kehilangan permanen juga memerlukan penyesuaian jangka panjang.',
    ],
    [
      'What does a release cost in future protection?',
      'Apa dampak pelepasan stok bagi kesiapan menghadapi gangguan berikutnya?',
    ],
    [
      'Fewer barrels remain available until stocks are rebuilt.',
      'Minyak yang tersedia berkurang sampai stok terisi kembali.',
    ],
  )

  const oil: Course = {
    id: 'oil',
    title: ['The politics of oil', 'Politik minyak bumi'],
    summary: [
      'Who can offer extra barrels, who can move them and who can afford to wait?',
      'Siapa yang bisa menambah pasokan, menyalurkannya, atau menunggu kiriman minyak berikutnya?',
    ],
    lessons: [spare, bypass, stocks],
  }

  const design = lesson(
    'design',
    3,
    ['Whose chip is it?', 'Cip itu buatan siapa?'],
    [
      'The name printed on a chip could belong to a company that never built a factory.',
      'Nama yang tertera pada cip bisa jadi milik perusahaan yang tak pernah membangun pabrik.',
    ],
    ['Selling a design', 'Menjual rancangan'],
    [
      'Consider Nvidia. The OECD lists it among US companies that design and sell chips while contracting out production. A specialist factory called a foundry can manufacture designs for several competing customers.',
      'OECD menyebut Nvidia sebagai salah satu perusahaan AS yang merancang dan menjual cip tetapi menyerahkan produksinya kepada pihak lain. Pabrik khusus yang disebut foundry bisa membuat cip untuk beberapa pelanggan yang saling bersaing.',
    ],
    ['Two kinds of influence', 'Dua bentuk pengaruh'],
    [
      'Designers can steer what future devices do. A factory with a full order book can influence when those devices reach shops. Knowing where the designer is based tells you little about where the factory operates.',
      'Perancang ikut menentukan kemampuan perangkat masa depan. Pabrik yang kebanjiran pesanan bisa memengaruhi kapan perangkat itu masuk toko. Lokasi kantor perancang belum menunjukkan lokasi pabriknya.',
    ],
    sources.chips,
    '#lesson=foundations.power',
    [
      'Apply the power lesson: name one decision each firm controls.',
      'Gunakan pelajaran tentang kekuasaan. Sebutkan satu keputusan yang dipegang tiap perusahaan.',
    ],
    [
      'Two competing brands miss their launch after one factory closes. What would explain both delays?',
      'Dua merek pesaing gagal meluncurkan produk tepat waktu setelah satu pabrik tutup. Apa yang bisa menjelaskan kedua penundaan itu?',
    ],
    [
      ['They share a foundry', 'Keduanya memakai pabrik cip yang sama'],
      ['Their designers work in the same city', 'Perancang mereka bekerja di kota yang sama'],
    ],
    0,
    [
      'One factory can serve rival designers. Sharing a city alone gives no link to the closure.',
      'Satu pabrik bisa melayani perancang yang bersaing. Lokasi perancang saja tak menjelaskan dampak penutupan pabrik.',
    ],
    [
      'What does a fabless chip company outsource?',
      'Apa yang dialihdayakan perusahaan cip tanpa pabrik?',
    ],
    [
      'It contracts other companies to manufacture the chips it designs.',
      'Perusahaan lain memproduksi cip rancangannya.',
    ],
  )

  const tools = lesson(
    'tools',
    3,
    ['The supplier behind the factory', 'Pemasok di balik pabrik'],
    [
      'Two countries win new chip factories. Why might both still depend on a company in the Netherlands?',
      'Dua negara berhasil menarik investasi pabrik cip. Mengapa keduanya masih bisa bergantung pada satu perusahaan Belanda?',
    ],
    ['A narrow market', 'Pasar dengan sedikit pilihan'],
    [
      'Some advanced chips require machines that print exceptionally fine patterns. In its 2025 survey the OECD identified Dutch firm ASML as the sole supplier of one such class of equipment, known as EUV.',
      'Sebagian cip canggih memerlukan mesin untuk mencetak pola yang sangat halus. Dalam kajian 2025, OECD mencatat perusahaan Belanda ASML sebagai pemasok tunggal salah satu jenis mesin itu, yang dikenal sebagai EUV.',
    ],
    ['Dependence runs both ways', 'Ketergantungan timbal balik'],
    [
      'That position gives ASML considerable bargaining power over delivery schedules. Yet ASML itself relies on thousands of suppliers. A missing component can hold up orders even when governments agree to let sales proceed.',
      'Posisi ini memberi ASML daya tawar besar dalam penentuan jadwal pengiriman. Namun, ASML sendiri bergantung pada ribuan pemasok. Kekurangan satu komponen bisa menunda pesanan meskipun pemerintah mengizinkan penjualan.',
    ],
    sources.chips,
    '#lesson=foundations.leverage',
    ['Identify one limit to a supplier’s bargaining power.', 'Cari satu batas daya tawar pemasok.'],
    [
      'Two chip factories in different countries are waiting for machines from the same supplier. Which risk could delay both factories?',
      'Dua pabrik cip di negara berbeda menunggu mesin dari pemasok yang sama. Risiko apa yang bisa menghambat kedua pabrik?',
    ],
    [
      ['A local power cut at the first plant', 'Listrik padam di lokasi pabrik pertama'],
      ['A delay at the only machine maker', 'Keterlambatan di satu-satunya produsen mesin'],
    ],
    1,
    [
      'A local power cut affects only the first factory. Both factories need the machine maker to deliver on time.',
      'Pemadaman listrik setempat hanya berdampak pada pabrik pertama. Kedua pabrik bergantung pada ketepatan waktu pengiriman mesin dari produsen yang sama.',
    ],
    [
      'Why trace the suppliers of a sole supplier?',
      'Mengapa pemasok tunggal pun perlu ditelusuri rantai pasoknya?',
    ],
    [
      'Its own delivery promises depend on other firms supplying parts.',
      'Pemenuhan janji pengirimannya bergantung pada pasokan komponen dari perusahaan lain.',
    ],
  )

  const arizona = lesson(
    'arizona',
    4,
    ['When will Arizona’s chips arrive?', 'Kapan cip dari Arizona tersedia?'],
    [
      'A government celebrates a chip investment. A phone maker needs finished chips this year. Are they celebrating the same thing?',
      'Pemerintah merayakan investasi cip. Produsen ponsel perlu cip siap pakai tahun ini. Apakah yang mereka nantikan sama?',
    ],
    ['Read the timetable', 'Baca jadwalnya'],
    [
      'The US CHIPS award for TSMC Arizona described three factories with production scheduled to begin at different times. The expected output at full capacity describes a later stage of the project.',
      'Dokumen bantuan pemerintah AS lewat program CHIPS untuk TSMC Arizona memuat rencana tiga pabrik dengan waktu mulai produksi berbeda. Perkiraan produksi pada kapasitas penuh menggambarkan tahap proyek yang lebih jauh.',
    ],
    ['Follow the last step', 'Telusuri tahap akhir'],
    [
      'TSMC also pledged to support advanced packaging with partners. That separate commitment matters: manufacturing chips nearby improves access, but customers still need someone to prepare them for use in devices.',
      'TSMC juga berjanji mendukung pengemasan canggih bersama mitra. Komitmen terpisah itu penting. Pabrik cip yang dekat memudahkan akses, tetapi pelanggan tetap memerlukan jasa pengemasan agar cip siap dipasang pada perangkat.',
    ],
    sources.fab,
    '#lesson=foundations.security',
    [
      'Which supply risk remains after a factory opens?',
      'Risiko pasokan apa yang tersisa setelah pabrik dibuka?',
    ],
    [
      'Which record best supports a promise to supply a phone launch next month?',
      'Bukti mana yang paling mendukung janji pasokan untuk peluncuran ponsel bulan depan?',
    ],
    [
      ['Funding approved for all three sites', 'Persetujuan dana untuk ketiga lokasi'],
      ['A construction contract for the final site', 'Kontrak pembangunan pabrik terakhir'],
      ['Confirmed output and booked packaging slots', 'Kepastian produksi dan jadwal pengemasan'],
    ],
    2,
    [
      'Both steps must fit next month’s deadline. Funding and construction mark earlier milestones.',
      'Kedua tahap harus selesai sesuai tenggat bulan depan. Pendanaan dan pembangunan baru tahap awal.',
    ],
    [
      'Why check each factory’s start date?',
      'Mengapa perlu memeriksa tanggal operasi tiap pabrik?',
    ],
    [
      'Factories in a single award may start producing years apart.',
      'Pabrik dalam satu paket pendanaan bisa mulai berproduksi dengan selisih bertahun-tahun.',
    ],
  )

  const chips: Course = {
    id: 'chips',
    title: ['The semiconductor race', 'Persaingan semikonduktor'],
    summary: [
      'Follow a chip from the design office to the factory and weigh public bets on new plants.',
      'Ikuti perjalanan cip dari meja perancang ke pabrik dan nilai keputusan pemerintah mendanai pabrik baru.',
    ],
    lessons: [design, tools, arizona],
  }

  const bargain = lesson(
    'bargain',
    4,
    ['What makes a treaty feel fair?', 'Apa yang membuat perjanjian terasa adil?'],
    [
      'A diplomat asks why some states should accept lasting restraints while others keep privileges. Where can negotiators find common ground?',
      'Seorang diplomat mempertanyakan mengapa sebagian negara harus menerima pembatasan jangka panjang sementara negara lain tetap punya hak istimewa. Di mana titik temunya?',
    ],
    ['Different obligations', 'Kewajiban berbeda'],
    [
      'Under the Nuclear Non-Proliferation Treaty, countries joining as states without nuclear weapons agree not to acquire them. Article IV also protects peaceful uses of nuclear energy under the treaty’s conditions.',
      'Dalam Perjanjian Nonproliferasi Nuklir, negara yang bergabung sebagai negara tanpa senjata nuklir sepakat untuk tidak memperolehnya. Pasal IV juga melindungi pemanfaatan energi nuklir untuk tujuan damai sesuai ketentuan perjanjian.',
    ],
    ['A shared obligation', 'Kewajiban bersama'],
    [
      'Article VI commits all parties to pursue disarmament negotiations in good faith. Governments can value the restraint the treaty encourages while sharply disagreeing about whether negotiations have delivered enough progress.',
      'Pasal VI mewajibkan semua pihak mengupayakan perundingan perlucutan senjata dengan iktikad baik. Pemerintah bisa menghargai pembatasan yang didorong perjanjian itu sekaligus berselisih tajam soal kemajuan perundingan.',
    ],
    sources.npt,
    '#lesson=foundations.order',
    [
      'Find a rule that binds both sides of the treaty bargain.',
      'Cari satu aturan yang mengikat kedua pihak dalam kesepakatan ini.',
    ],
    [
      'A delegation wants action under Article VI. Which proposal directly addresses it?',
      'Delegasi meminta tindak lanjut Pasal VI. Usulan mana yang langsung menjawabnya?',
    ],
    [
      ['Expand civilian energy exchanges', 'Perluas pertukaran di bidang energi sipil'],
      [
        'Convene good-faith disarmament talks',
        'Adakan perundingan perlucutan senjata dengan iktikad baik',
      ],
    ],
    1,
    [
      'Civilian cooperation belongs under Article IV. Article VI addresses negotiations toward disarmament.',
      'Kerja sama sipil masuk dalam Pasal IV. Pasal VI membahas perundingan menuju perlucutan senjata.',
    ],
    ['Who undertakes the Article VI commitment?', 'Siapa yang terikat komitmen Pasal VI?'],
    ['Every party to the treaty.', 'Semua negara pihak dalam perjanjian.'],
  )

  const review = lesson(
    'review',
    3,
    ['When a conference ends without agreement', 'Ketika konferensi berakhir buntu'],
    [
      'After four weeks of negotiations, delegates left without agreed conclusions. What survived the nuclear treaty review in 2022?',
      'Setelah empat pekan berunding, delegasi pulang tanpa kesimpulan bersama. Apa yang bertahan setelah peninjauan perjanjian nuklir pada 2022?',
    ],
    ['The cost of consensus', 'Konsekuensi konsensus'],
    [
      'The UN reported that Russia opposed the proposed final text at the Non-Proliferation Treaty review conference. Delegates sought consensus in 2022 and did not reach it. Many delegations could support a compromise without being able to speak for everyone.',
      'Menurut PBB, Rusia menolak usulan naskah akhir konferensi peninjauan Perjanjian Nonproliferasi Nuklir. Pada 2022 para delegasi mengupayakan konsensus, tetapi tidak mencapainya. Banyak delegasi bisa mendukung kompromi tanpa bisa mengatasnamakan semua peserta.',
    ],
    ['What was at stake?', 'Apa yang dipertaruhkan?'],
    [
      'Delegates lost an opportunity to set common priorities. The existing treaty remained in place. A government could therefore defend the agreement while criticising the conference for failing to give it fresh direction.',
      'Delegasi kehilangan kesempatan menetapkan prioritas bersama. Perjanjian yang ada tetap berlaku. Jadi, pemerintah bisa membela perjanjian sambil mengkritik kegagalan konferensi memberi arah baru.',
    ],
    sources.nukes,
    '#lesson=foundations.crisis',
    [
      'What could delegates keep doing during a diplomatic deadlock?',
      'Apa yang masih bisa dilakukan delegasi saat diplomasi menemui jalan buntu?',
    ],
    [
      'A newspaper says the failed review ended treaty duties. What should the editor check first?',
      'Koran menyebut kegagalan peninjauan mengakhiri kewajiban perjanjian. Apa yang perlu diperiksa redaktur?',
    ],
    [
      ['Which document failed to win consent', 'Dokumen mana yang gagal disepakati'],
      ['How long the talks lasted', 'Berapa lama perundingan berlangsung'],
    ],
    0,
    [
      'Delegates disputed a new conference text. They were not voting on whether to keep the treaty in force.',
      'Delegasi memperdebatkan naskah konferensi yang baru. Mereka tidak melakukan pemungutan suara tentang kelanjutan perjanjian.',
    ],
    [
      'What can consensus cost a conference?',
      'Apa risiko mengandalkan konsensus dalam konferensi?',
    ],
    [
      'A single objection can prevent a joint conclusion.',
      'Satu keberatan bisa menghalangi kesimpulan bersama.',
    ],
    sources.npt,
  )

  const bangkok = lesson(
    'bangkok',
    3,
    ['A regional promise in Bangkok', 'Janji kawasan di Bangkok'],
    [
      'Southeast Asian governments agreed on a region free of nuclear weapons. Could they make promises on behalf of outside powers too?',
      'Negara Asia Tenggara menyepakati kawasan bebas senjata nuklir. Bisakah mereka juga membuat janji atas nama kekuatan luar?',
    ],
    ['Regional ownership', 'Tanggung jawab kawasan'],
    [
      'ASEAN members signed the Bangkok Treaty in 1995. A commission made up of their foreign ministers oversees implementation. That gives the region a regular forum for checking its own commitments.',
      'Anggota ASEAN menandatangani Traktat Bangkok pada 1995. Komisi yang beranggotakan para menteri luar negeri mengawasi pelaksanaannya. Kawasan ini pun memiliki forum berkala untuk meninjau komitmen sendiri.',
    ],
    ['Another signature', 'Tanda tangan pihak lain'],
    [
      'The treaty has a separate protocol for nuclear weapon states. Seeking their participation extends the diplomacy beyond Southeast Asia. Agreement among neighbours alone cannot establish what an outside government has formally accepted.',
      'Traktat itu memiliki protokol tersendiri bagi negara pemilik senjata nuklir. Upaya mengajak mereka memperluas jangkauan diplomasi hingga ke luar Asia Tenggara. Kesepakatan antarnegara tetangga saja belum menunjukkan apa yang diterima secara resmi oleh pemerintah luar kawasan.',
    ],
    sources.zones,
    '#lesson=foundations.deterrence',
    [
      'Compare the logic of a shared pledge with deterrence.',
      'Bandingkan cara kerja janji bersama dengan daya tangkal.',
    ],
    [
      'How would you verify that an outside power accepted a binding protocol commitment?',
      'Bagaimana memastikan suatu kekuatan luar terikat pada komitmen protokol?',
    ],
    [
      [
        'Check its formal status under the protocol',
        'Periksa status resminya sebagai pihak dalam protokol',
      ],
      ['Check whether ASEAN ministers met', 'Periksa apakah menteri ASEAN sudah bertemu'],
    ],
    0,
    [
      'A regional meeting can invite participation. The outside state must express its own consent to be bound.',
      'Pertemuan kawasan bisa mengundang partisipasi. Negara luar itu sendiri yang harus menyatakan persetujuan untuk terikat.',
    ],
    [
      'Who oversees the Bangkok Treaty’s implementation?',
      'Siapa yang mengawasi pelaksanaan Traktat Bangkok?',
    ],
    [
      'A commission of ASEAN foreign ministers.',
      'Komisi yang beranggotakan menteri luar negeri ASEAN.',
    ],
  )

  const nuclearPolitics: Course = {
    id: 'nuclear-politics',
    title: ['Nuclear politics', 'Politik nuklir'],
    summary: [
      'Read a treaty bargain, a failed conference and a regional pledge through the eyes of diplomats.',
      'Tinjau kesepakatan dalam perjanjian, kebuntuan konferensi, dan komitmen kawasan dari sudut pandang diplomat.',
    ],
    lessons: [bargain, review, bangkok],
  }

  const detour = lesson(
    'detour',
    4,
    ['When January imports arrive in February', 'Ketika impor Januari tiba pada Februari'],
    [
      'A customs officer sees imports fall in January. A shipping clerk sees the same number of orders. Who is right?',
      'Petugas bea cukai melihat impor turun pada Januari. Staf pengiriman melihat jumlah pesanan tetap. Siapa yang benar?',
    ],
    ['The long way round', 'Jalur memutar'],
    [
      'In early 2024 attacks on ships in the Red Sea prompted diversions around southern Africa. The longer journey could push a January arrival into February even if the buyer never changed the order.',
      'Pada awal 2024, serangan terhadap kapal di Laut Merah membuat sebagian kapal memutari ujung selatan Afrika. Perjalanan lebih panjang bisa menggeser kedatangan dari Januari ke Februari meski pembeli tak mengubah pesanan.',
    ],
    ['A real cost', 'Biaya yang nyata'],
    [
      'A later delivery can explain a dip in customs records. It can also leave a factory short of parts. Check both the next month’s arrivals and the days of stock available on site.',
      'Keterlambatan bisa menjelaskan penurunan angka impor dalam catatan pabean sekaligus membuat pabrik kehabisan suku cadang. Periksa kiriman bulan berikutnya dan berapa hari stok di pabrik bisa bertahan.',
    ],
    sources.canal,
    '#read=yemen-red-sea',
    [
      'Identify the Red Sea dispute. What shipping records would you add?',
      'Kenali sengketa Laut Merah. Catatan pengiriman apa yang perlu ditambahkan?',
    ],
    [
      'Orders held steady. What supports a timing explanation for the January dip?',
      'Pesanan tetap. Apa bukti bahwa penurunan Januari terjadi karena pergeseran waktu?',
    ],
    [
      ['Fewer contracts signed in March', 'Kontrak baru berkurang pada Maret'],
      ['January cargoes clearing customs in February', 'Muatan Januari lolos pabean pada Februari'],
    ],
    1,
    [
      'Matching the same cargoes across months ties the dip to late arrival rather than cancelled demand.',
      'Melacak muatan yang sama dari bulan ke bulan mengaitkan penurunan dengan keterlambatan, bukan pembatalan pesanan.',
    ],
    ['Why might an import dip reverse next month?', 'Mengapa impor bisa naik kembali bulan depan?'],
    [
      'Delayed consignments can enter the next reporting period.',
      'Kiriman yang terlambat bisa tercatat pada periode berikutnya.',
    ],
  )

  const reshoring = lesson(
    'reshoring',
    3,
    ['Does closer mean safer?', 'Apakah lebih dekat berarti lebih aman?'],
    [
      'A minister proposes moving every electronics supplier home. Which disruption would that prevent, and which might it make worse?',
      'Seorang menteri mengusulkan semua pemasok elektronik pindah ke dalam negeri. Gangguan apa yang bisa dicegah, dan apa yang bisa memburuk?',
    ],
    ['Shorter journeys', 'Perjalanan lebih pendek'],
    [
      'Local factories can avoid delays at international borders. But if every supplier draws power from the same regional grid, a single domestic outage could interrupt all deliveries at once.',
      'Pabrik setempat bisa menghindari penundaan di perbatasan. Namun, bila semua pemasok memakai jaringan listrik wilayah yang sama, sekali listrik padam seluruh pengiriman bisa terhenti.',
    ],
    ['Test the trade-off', 'Uji untung ruginya'],
    [
      'In its 2025 review, the OECD modelled a broad shift toward domestic production. Many economies in the model became less stable. A specific local backup might still make sense for an essential component.',
      'Dalam kajian 2025, OECD menyimulasikan peralihan besar ke produksi dalam negeri. Dalam simulasi itu, banyak perekonomian justru menjadi kurang stabil. Meski begitu, pemasok cadangan lokal mungkin tetap berguna untuk komponen penting tertentu.',
    ],
    sources.supply,
    '#read=malaysia-imports',
    [
      'Read Malaysia’s import ratio. Find two details needed before moving production.',
      'Baca rasio impor Malaysia. Cari dua informasi yang diperlukan sebelum memindahkan produksi.',
    ],
    [
      'A buyer fears local blackouts most. Which backup better addresses that risk?',
      'Pembeli paling khawatir akan pemadaman setempat. Cadangan mana yang lebih sesuai?',
    ],
    [
      [
        'A qualified supplier on another grid',
        'Pemasok yang memenuhi syarat di jaringan listrik lain',
      ],
      ['A closer factory on the original grid', 'Pabrik lebih dekat di jaringan semula'],
    ],
    0,
    [
      'The second grid can keep operating during a local outage. A shorter drive does little if both plants stop.',
      'Jaringan lain bisa tetap beroperasi saat listrik setempat padam. Jarak dekat tak banyak membantu jika kedua pabrik berhenti.',
    ],
    [
      'What is the first question before moving a supply chain home?',
      'Apa pertanyaan pertama sebelum memindahkan rantai pasok ke dalam negeri?',
    ],
    [
      'Which specific disruption would the move reduce?',
      'Gangguan apa yang risikonya berkurang setelah pindah?',
    ],
  )

  const services = lesson(
    'services',
    3,
    ['Two suppliers, one booking desk', 'Dua pemasok, satu layanan pemesanan'],
    [
      'Imagine two exporters on different continents. Both use the same online service to book freight. How independent are they?',
      'Bayangkan dua eksportir di benua berbeda. Keduanya memesan angkutan lewat layanan daring yang sama. Seberapa mandiri mereka?',
    ],
    ['An invisible link', 'Mata rantai tak kasatmata'],
    [
      'The OECD’s supply chain review highlights reliance on a small number of global service providers. A shared booking service can make paperwork easier for both firms while exposing them to the same interruption.',
      'Kajian rantai pasok OECD menyoroti ketergantungan pada segelintir penyedia jasa global. Layanan pemesanan bersama memudahkan pengurusan dokumen kedua perusahaan, tetapi juga membuat keduanya rentan terhadap gangguan yang sama.',
    ],
    ['Try the alternative', 'Coba jalur lain'],
    [
      'A second service costs money to maintain. Before paying, ask each exporter to demonstrate how it would book a shipment during an outage. A tested manual procedure might be enough for occasional orders.',
      'Layanan kedua butuh biaya. Sebelum membayar, minta tiap eksportir memperagakan cara memesan angkutan saat layanan terganggu. Untuk pesanan yang jarang, prosedur manual yang sudah teruji mungkin cukup.',
    ],
    sources.supply,
    '#lesson=foundations.leverage',
    [
      'Who could interrupt both exporters’ bookings with one decision?',
      'Keputusan siapa yang bisa menghambat pemesanan kedua eksportir sekaligus?',
    ],
    [
      'Which demonstration gives stronger evidence of an independent fallback?',
      'Peragaan mana yang lebih meyakinkan bahwa cara cadangan bisa berjalan sendiri?',
    ],
    [
      [
        'Changing sellers within the same booking system',
        'Berganti penjual dalam sistem pemesanan yang sama',
      ],
      ['Opening another account on that service', 'Membuka akun lain di layanan itu'],
      [
        'Booking directly with a carrier while the service is offline',
        'Memesan langsung ke pengangkut saat layanan mati',
      ],
    ],
    2,
    [
      'Direct booking tests whether shipments can proceed without the shared service. Changing sellers leaves that dependency intact.',
      'Pemesanan langsung menguji apakah pengiriman bisa berjalan tanpa layanan bersama. Berganti penjual tetap menyisakan ketergantungan itu.',
    ],
    ['What can a list of exporters hide?', 'Apa yang luput dari daftar eksportir?'],
    [
      'Several may rely on the same intermediary.',
      'Beberapa eksportir mungkin bergantung pada perantara yang sama.',
    ],
  )

  const supplyChains: Course = {
    id: 'supply-chains',
    title: ['Supply chains under pressure', 'Rantai pasok di bawah tekanan'],
    summary: [
      'Trace a detour, test a plan to bring production home and find the risk that two suppliers share.',
      'Telusuri rute memutar, uji rencana produksi dalam negeri, dan temukan risiko yang dihadapi dua pemasok sekaligus.',
    ],
    lessons: [detour, reshoring, services],
  }

  const reuse = lesson(
    'reuse',
    3,
    ['A city waters a valley', 'Air dari kota untuk lembah'],
    [
      'A growing city and nearby farms compete for fresh water. Could one litre serve both in turn?',
      'Kota yang berkembang dan lahan pertanian di dekatnya berebut air tawar. Bisakah satu liter air dipakai keduanya bergantian?',
    ],
    ['After the first use', 'Setelah pemakaian pertama'],
    [
      'Jordan’s As-Samra expansion plan called for treating wastewater from the Amman and Zarqa areas. Farmers in the Jordan Valley already irrigated crops with treated water before the project. Reuse gives growers another source during scarcity.',
      'Rencana perluasan instalasi As-Samra di Yordania mencakup pengolahan air limbah dari daerah Amman dan Zarqa. Sebelum proyek itu, petani Lembah Yordan sudah mengairi tanaman dengan air olahan. Saat kekurangan air, petani punya sumber lain.',
    ],
    ['Follow the delivery', 'Telusuri penyalurannya'],
    [
      'A larger plant can treat more water. Whether that frees fresh water for households depends on how much reaches farms during the growing season and actually replaces earlier withdrawals.',
      'Instalasi lebih besar bisa mengolah lebih banyak air. Tambahan air tawar bagi rumah tangga bergantung pada volume yang sampai ke lahan pada musim tanam dan benar-benar menggantikan pengambilan air sebelumnya.',
    ],
    sources.water,
    '#read=egypt-ukraine-grain',
    [
      'Check the cereal yields. What water data would a farm comparison need?',
      'Periksa hasil serealia per hektare. Data air apa yang diperlukan untuk membandingkan pertanian?',
    ],
    [
      'Which evidence best shows that reuse spared fresh water on a farm?',
      'Bukti mana yang paling menunjukkan penghematan air tawar di lahan pertanian?',
    ],
    [
      [
        'Lower freshwater use for the same crop and area in comparable weather',
        'Pemakaian air tawar turun untuk tanaman, luas, dan cuaca sebanding',
      ],
      ['A higher treatment capacity upstream', 'Kapasitas pengolahan di hulu meningkat'],
    ],
    0,
    [
      'The farm record measures substitution. Extra treatment capacity alone cannot show where the water went.',
      'Catatan pertanian menunjukkan penggantian sumber air. Tambahan kapasitas pengolahan saja belum menunjukkan ke mana air mengalir.',
    ],
    ['When does water reuse ease competition?', 'Kapan pemakaian ulang air meredakan persaingan?'],
    [
      'When treated water replaces demand for the same scarce fresh water.',
      'Saat air olahan menggantikan kebutuhan akan air tawar yang diperebutkan.',
    ],
  )

  const rice = lesson(
    'rice',
    3,
    ['Keeping rice at home', 'Menahan beras di dalam negeri'],
    [
      'A government limits rice exports to protect shoppers at home. What changes for families across the sea?',
      'Pemerintah membatasi ekspor beras untuk melindungi konsumen dalam negeri. Apa yang berubah bagi keluarga di negeri seberang?',
    ],
    ['Fewer offers', 'Penawaran berkurang'],
    [
      'India restricted exports of certain non-basmati rice in July 2023. Keeping more grain available locally can ease pressure on domestic buyers while leaving overseas importers competing for fewer offers from other sellers.',
      'India membatasi ekspor jenis beras nonbasmati tertentu pada Juli 2023. Bertambahnya pasokan lokal bisa meringankan beban pembeli dalam negeri, tetapi pengimpor di luar negeri harus berebut tawaran yang tersisa dari penjual lain.',
    ],
    ['Read the weather too', 'Perhatikan juga cuaca'],
    [
      'International rice prices rose. The World Bank also noted fears that El Niño would disrupt harvests in Asia. A price chart alone cannot tell a minister how much of the rise came from export policy.',
      'Harga beras internasional naik. Bank Dunia juga mencatat kekhawatiran El Niño akan mengganggu panen di Asia. Grafik harga saja tak bisa menunjukkan kepada menteri berapa besar kenaikan yang dipicu kebijakan ekspor.',
    ],
    sources.rice,
    '#lesson=foundations.leverage',
    [
      'What would give a rice importer more leverage before a ban?',
      'Apa yang bisa memperkuat daya tawar pengimpor beras sebelum larangan berlaku?',
    ],
    [
      'Two buyers lose an Indian order. Who can switch sooner?',
      'Dua pembeli kehilangan pesanan dari India. Siapa yang lebih cepat beralih?',
    ],
    [
      ['A buyer with a new list of potential sellers', 'Pembeli dengan daftar baru calon penjual'],
      ['A buyer awaiting a price quote', 'Pembeli yang masih menunggu penawaran harga'],
      [
        'A buyer with a confirmed alternative cargo of suitable rice',
        'Pembeli yang sudah mendapat kepastian kiriman pengganti dengan jenis beras yang sesuai',
      ],
    ],
    2,
    [
      'A confirmed cargo answers both availability and suitability. Names on a list establish neither.',
      'Kiriman yang sudah pasti menjawab soal ketersediaan dan kesesuaian. Daftar nama belum menjawab keduanya.',
    ],
    [
      'What other concern complicated the 2023 rice price story?',
      'Kekhawatiran apa lagi yang memengaruhi harga beras pada 2023?',
    ],
    [
      'El Niño threatened harvests in supplier countries.',
      'El Niño mengancam panen di negara pemasok.',
    ],
  )

  const corridor = lesson(
    'corridor',
    4,
    ['From a harvest to a shipment', 'Dari panen hingga pengiriman'],
    [
      'A wheat harvest sits near a port during war. What would let merchants move it to buyers abroad?',
      'Gandum hasil panen menumpuk dekat pelabuhan saat perang. Apa yang memungkinkan pedagang mengirimnya ke luar negeri?',
    ],
    ['Negotiating passage', 'Merundingkan jalur aman'],
    [
      'In 2022 Ukraine, Russia, Türkiye and the United Nations launched the Black Sea Grain Initiative. A joint centre in Istanbul helped coordinate safe exports from designated Ukrainian ports. The arrangement expired in July 2023.',
      'Pada 2022 Ukraina, Rusia, Turki, dan PBB meluncurkan Prakarsa Biji-bijian Laut Hitam. Pusat koordinasi bersama di Istanbul membantu mengatur ekspor yang aman dari pelabuhan tertentu di Ukraina. Kesepakatan berakhir pada Juli 2023.',
    ],
    ['Who benefited?', 'Siapa yang diuntungkan?'],
    [
      'The World Food Programme shipped wheat for relief. Commercial cargoes also reached buyers elsewhere, adding to global supply. Counting only aid deliveries misses that wider effect, while counting all shipments as aid overstates direct relief.',
      'Program Pangan Dunia mengirim gandum untuk bantuan. Muatan komersial juga sampai ke pembeli di tempat lain dan menambah pasokan dunia. Hanya menghitung bantuan mengabaikan dampak luas itu. Menganggap semua kiriman sebagai bantuan melebihkan jumlah bantuan langsung.',
    ],
    sources.grain,
    '#lesson=foundations.crisis',
    [
      'Design a temporary agreement. Who must coordinate a safe shipment?',
      'Rancang kesepakatan sementara. Siapa yang perlu berkoordinasi agar pengiriman aman?',
    ],
    [
      'A commercial shipment goes to a wealthy country. How should an aid analyst count it?',
      'Kiriman komersial tiba di negara kaya. Bagaimana analis bantuan mencatatnya?',
    ],
    [
      ['As direct food relief', 'Sebagai bantuan pangan langsung'],
      [
        'As market supply outside the direct aid total',
        'Sebagai pasokan pasar di luar jumlah bantuan langsung',
      ],
    ],
    1,
    [
      'A commercial sale can ease pressure on other buyers without being a humanitarian delivery.',
      'Penjualan komersial bisa meringankan tekanan bagi pembeli lain tanpa menjadi kiriman bantuan kemanusiaan.',
    ],
    ['What did the Istanbul centre help coordinate?', 'Apa peran pusat koordinasi di Istanbul?'],
    [
      'Safe exports through designated Ukrainian ports.',
      'Ekspor yang aman melalui pelabuhan tertentu di Ukraina.',
    ],
  )

  const waterFood: Course = {
    id: 'water-food',
    title: ['Water and food security', 'Ketahanan air dan pangan'],
    summary: [
      'Connect irrigation choices in Jordan with rice restrictions in India and grain diplomacy in the Black Sea.',
      'Hubungkan pilihan irigasi di Yordania dengan pembatasan beras di India dan diplomasi pangan di Laut Hitam.',
    ],
    lessons: [reuse, rice, corridor],
  }

  const refining = lesson(
    'refining',
    3,
    ['Two maps for one metal', 'Dua peta untuk satu logam'],
    [
      'A buyer finds ore on three continents. Why might finished material still arrive from a single country?',
      'Pembeli menemukan bijih di tiga benua. Mengapa bahan siap pakai masih bisa datang dari satu negara saja?',
    ],
    ['Trace the next sale', 'Telusuri penjualan berikutnya'],
    [
      'A mine sells its output to a processor. Several mines can supply the same refinery. The International Energy Agency found that growth in cobalt refining between 2020 and 2024 came largely from China.',
      'Tambang menjual hasilnya ke pengolah. Beberapa tambang bisa memasok satu fasilitas pemurnian. Badan Energi Internasional mencatat sebagian besar pertumbuhan produksi kobalt murni selama 2020–2024 berasal dari Tiongkok.',
    ],
    ['Check the stage', 'Periksa tahap produksinya'],
    [
      'Buying from several mines helps if one mine closes. A buyer concerned about interruptions further along the chain needs to identify who can refine each shipment to the required standard.',
      'Membeli dari beberapa tambang membantu jika satu tambang tutup. Untuk mengantisipasi gangguan pada tahap berikutnya, pembeli perlu tahu siapa yang bisa memurnikan setiap kiriman sesuai standar.',
    ],
    sources.summary,
    '#read=congo-peru-copper',
    [
      'Where does the map count copper refined abroad?',
      'Di negara mana peta mencatat tembaga yang dimurnikan di luar negeri?',
    ],
    [
      'Two mines send ore to one refinery. What would best protect a customer from a refinery shutdown?',
      'Dua tambang mengirim bijih ke satu pabrik pemurnian. Apa yang paling melindungi pelanggan jika pabrik itu tutup?',
    ],
    [
      ['Another mine serving that refinery', 'Tambang lain yang memasok fasilitas itu'],
      [
        'An approved second processor with room to spare',
        'Pengolah kedua yang memenuhi syarat dan punya kapasitas tersisa',
      ],
    ],
    1,
    [
      'The second processor can handle diverted ore. More feed for a closed plant cannot produce refined metal.',
      'Pengolah kedua bisa menerima pengalihan bijih. Tambahan bahan baku di pabrik yang tutup tak menghasilkan logam murni.',
    ],
    [
      'Which stage turns ore into a usable grade of metal?',
      'Tahap apa yang menghasilkan logam dengan kadar yang dibutuhkan dari bijih?',
    ],
    ['Processing and refining after extraction.', 'Pengolahan dan pemurnian setelah penambangan.'],
  )

  const projects = lesson(
    'projects',
    4,
    ['Will the copper arrive in time?', 'Akankah tembaga tersedia tepat waktu?'],
    [
      'A utility plans new power lines. A mining company announces a copper discovery. Can the utility count on it?',
      'Perusahaan listrik merencanakan jaringan baru. Perusahaan tambang mengumumkan temuan tembaga. Bisakah pasokan itu diandalkan?',
    ],
    ['Years between steps', 'Jeda bertahun-tahun'],
    [
      'A discovery needs investment before it yields metal. In its 2025 outlook the International Energy Agency warned that lengthy development times, rising costs and poorer ore could limit copper supply as electricity networks expand.',
      'Temuan baru memerlukan investasi sebelum menghasilkan logam. Dalam kajian 2025, Badan Energi Internasional memperingatkan bahwa waktu pengembangan yang lama, biaya yang naik, dan penurunan kadar bijih bisa membatasi pasokan saat jaringan listrik meluas.',
    ],
    ['A conditional warning', 'Peringatan bersyarat'],
    [
      'The projected gap depends on which mines open and how demand evolves. Faster investment could narrow it. A purchasing team should compare likely delivery dates with the construction schedule before committing.',
      'Perkiraan kekurangan bergantung pada tambang mana yang beroperasi dan perkembangan permintaan. Investasi lebih cepat bisa memperkecil selisih. Tim pengadaan perlu mencocokkan perkiraan waktu pengiriman dengan jadwal pembangunan sebelum membuat komitmen.',
    ],
    sources.summary,
    '#read=australia-nickel-stock',
    [
      'Try another metal. Can nickel reserves tell you a delivery date?',
      'Coba logam lain. Bisakah cadangan nikel menunjukkan tanggal pengiriman?',
    ],
    [
      'A mine opens two years after a grid project ends. What does its output change?',
      'Tambang mulai beroperasi dua tahun setelah proyek jaringan selesai. Apa yang bisa berubah berkat produksinya?',
    ],
    [
      ['Supply for later projects', 'Pasokan bagi proyek berikutnya'],
      ['Material available during this build', 'Bahan yang tersedia selama pembangunan ini'],
    ],
    0,
    [
      'Later output can ease future shortages, but it arrives after this utility needs the copper.',
      'Produksi kelak bisa meredakan kekurangan, tetapi baru tersedia setelah masa kebutuhan proyek ini lewat.',
    ],
    [
      'Why treat a projected mineral gap as conditional?',
      'Mengapa proyeksi kekurangan mineral bersifat bersyarat?',
    ],
    [
      'Mine schedules and demand can both change.',
      'Jadwal tambang dan permintaan sama-sama bisa berubah.',
    ],
  )

  const substitution = lesson(
    'substitution',
    3,
    ['A different battery, a different risk', 'Baterai berbeda, risiko berbeda'],
    [
      'A carmaker switches away from nickel-based batteries. What should the procurement team investigate before declaring the supply problem solved?',
      'Produsen mobil beralih dari baterai berbahan nikel. Apa yang harus diperiksa tim pengadaan sebelum menyatakan masalah pasokan selesai?',
    ],
    ['A new ingredient', 'Bahan yang berbeda'],
    [
      'Lithium iron phosphate batteries have gained ground in electric cars. Making them requires purified phosphoric acid. In its 2025 review, the International Energy Agency identified China as the dominant producer of that material.',
      'Baterai litium besi fosfat makin banyak dipakai pada mobil listrik. Pembuatannya membutuhkan asam fosfat murni. Dalam kajian 2025, Badan Energi Internasional mencatat Tiongkok sebagai produsen utama bahan itu.',
    ],
    ['Follow the switch', 'Telusuri dampak peralihan'],
    [
      'The change reduces the buyer’s exposure to nickel prices. It may still leave few alternatives for a different ingredient. Compare available suppliers for both designs before assigning a value to the switch.',
      'Peralihan ini mengurangi dampak perubahan harga nikel bagi pembeli. Namun, pilihan pemasok bahan lain mungkin tetap sedikit. Bandingkan pemasok yang tersedia untuk kedua rancangan sebelum menilai manfaat peralihan.',
    ],
    sources.summary,
    '#read=indonesia-nickel',
    [
      'Try a nickel supply cut. Compare the risks for two battery designs.',
      'Coba kurangi pasokan nikel. Bandingkan risiko bagi dua rancangan baterai.',
    ],
    [
      'Which finding weakens a claim that switching guarantees broader sourcing?',
      'Temuan mana yang melemahkan klaim bahwa beralih pasti memperluas pilihan pemasok?',
    ],
    [
      ['The new design needs less nickel', 'Rancangan baru memakai lebih sedikit nikel'],
      [
        'Few firms can deliver the new material at the required purity',
        'Hanya sedikit perusahaan bisa memasok bahan baru sesuai tingkat kemurnian yang dibutuhkan',
      ],
    ],
    1,
    [
      'Purity limits which suppliers qualify. Lower nickel use solves only the original exposure.',
      'Syarat kemurnian membatasi pemasok yang memenuhi kriteria. Pemakaian nikel yang lebih rendah hanya mengurangi risiko awal.',
    ],
    [
      'What can substitution move rather than remove?',
      'Risiko apa yang bisa berpindah saat bahan diganti?',
    ],
    ['Dependence on a small group of suppliers.', 'Ketergantungan pada segelintir pemasok.'],
  )

  const minerals: Course = {
    id: 'minerals',
    title: ['Competition for critical minerals', 'Perebutan mineral kritis'],
    summary: [
      'Compare the map of mines with the map of refineries, then ask what might change demand.',
      'Bandingkan persebaran tambang dan fasilitas pemurnian, lalu telusuri apa yang bisa mengubah permintaan.',
    ],
    lessons: [refining, projects, substitution],
  }

  const independence = lesson(
    'independence',
    3,
    ['What does bebas aktif mean?', 'Apa arti bebas aktif?'],
    [
      'If Jakarta declines to take a permanent side, does it have to stay silent when neighbours disagree?',
      'Bila Indonesia tak mau terikat pada satu kubu, haruskah Indonesia diam ketika negara tetangga berselisih?',
    ],
    ['Freedom to choose', 'Bebas menentukan sikap'],
    [
      'In a 2026 speech in East Java, President Prabowo linked Indonesia’s independent and active foreign policy to good relations with neighbours and nonalignment. Independence leaves room to judge each proposal on its merits.',
      'Dalam pidato di Jawa Timur pada 2026, Presiden Prabowo mengaitkan politik luar negeri bebas aktif dengan hubungan baik antarnegara tetangga dan sikap nonblok. Kebebasan ini memberi ruang untuk menilai setiap usulan secara tersendiri.',
    ],
    ['The active part', 'Makna aktif'],
    [
      'Offering to host talks would be one way to exercise that freedom. The offer might keep channels open, but the parties still have to trust the host enough to attend.',
      'Menawarkan diri sebagai tuan rumah perundingan adalah salah satu cara menggunakan kebebasan itu. Tawaran tersebut bisa menjaga komunikasi, tetapi pihak yang berselisih tetap perlu memercayai tuan rumah agar bersedia hadir.',
    ],
    sources.free,
    '#lesson=foundations.alliances',
    [
      'Compare an offer to mediate with an alliance commitment.',
      'Bandingkan tawaran mediasi dengan komitmen dalam aliansi.',
    ],
    [
      'Which response combines initiative with freedom of choice in a new dispute?',
      'Tanggapan mana yang memadukan prakarsa dan kebebasan bersikap dalam sengketa baru?',
    ],
    [
      [
        'Invite both sides to talks without promising support',
        'Undang kedua pihak berunding tanpa menjanjikan dukungan',
      ],
      [
        'Promise to back one partner in every future dispute',
        'Janjikan dukungan kepada satu mitra dalam setiap sengketa mendatang',
      ],
    ],
    0,
    [
      'Hosting talks takes initiative while leaving future decisions open. A blanket promise limits that freedom.',
      'Menjadi tuan rumah menunjukkan prakarsa sambil menjaga kebebasan mengambil keputusan berikutnya. Janji tanpa syarat membatasi kebebasan itu.',
    ],
    [
      'What does the active side of nonalignment allow?',
      'Apa yang dimungkinkan oleh sikap aktif dalam politik nonblok?',
    ],
    [
      'Initiating cooperation while retaining independent judgement.',
      'Memulai kerja sama sambil tetap menentukan sikap sendiri.',
    ],
  )

  const bandung = lesson(
    'bandung',
    4,
    ['Who gets to set the agenda?', 'Siapa yang menentukan agenda?'],
    [
      'In 1955, delegates from Asia and Africa met in Bandung. What could a host achieve without commanding an alliance?',
      'Pada 1955, delegasi Asia dan Afrika bertemu di Bandung. Apa yang bisa dicapai tuan rumah tanpa memimpin aliansi?',
    ],
    ['Shared concerns', 'Kepentingan bersama'],
    [
      'Indonesia helped bring governments together to discuss colonialism, economic cooperation and peace. The conference gave countries with different security interests a chance to define common priorities in their own words.',
      'Indonesia turut mempertemukan pemerintah berbagai negara untuk membahas kolonialisme, kerja sama ekonomi, dan perdamaian. Negara dengan kepentingan keamanan berbeda mendapat kesempatan merumuskan prioritas bersama dengan bahasa mereka sendiri.',
    ],
    ['A political declaration', 'Pernyataan politik'],
    [
      'The Bandung principles endorsed equality between large and small states and peaceful settlement of disputes. Those standards gave smaller countries arguments to use in later talks. They offered no guarantee that stronger states would listen.',
      'Dasasila Bandung menegaskan kesetaraan negara besar dan kecil serta penyelesaian sengketa secara damai. Prinsip itu menjadi bekal negara kecil dalam perundingan berikutnya, tanpa jaminan negara kuat akan mendengarkan.',
    ],
    sources.bandung,
    '#lesson=foundations.power',
    [
      'How could a host give small states a stronger voice?',
      'Bagaimana tuan rumah bisa memperkuat suara negara kecil?',
    ],
    [
      'A small delegation invokes Bandung to demand an equal hearing. What is it using?',
      'Delegasi kecil merujuk Bandung untuk meminta kesempatan bicara yang setara. Apa yang dimanfaatkannya?',
    ],
    [
      ['A defence guarantee', 'Jaminan pertahanan'],
      ['An agreed political principle', 'Prinsip politik yang disepakati'],
    ],
    1,
    [
      'Equality supports a claim to be heard. It does not commit another government to send help.',
      'Kesetaraan mendukung tuntutan agar suara mereka didengar. Negara lain tidak otomatis wajib mengirim bantuan.',
    ],
    [
      'How can convening a conference create influence?',
      'Bagaimana penyelenggaraan konferensi bisa memberi pengaruh?',
    ],
    [
      'A host helps decide which issues governments discuss together.',
      'Tuan rumah turut menentukan isu yang dibahas bersama.',
    ],
  )

  const bali = lesson(
    'bali',
    4,
    ['One declaration, several views', 'Satu deklarasi, beragam pandangan'],
    [
      'How could Indonesia host a G20 summit that issued a joint declaration despite deep disagreement over the war in Ukraine?',
      'Bagaimana KTT G20 yang digelar Indonesia bisa menghasilkan deklarasi bersama meski para peserta sangat berbeda pendapat tentang perang di Ukraina?',
    ],
    ['Read the subject', 'Perhatikan subjek kalimatnya'],
    [
      'In Bali in 2022, the declaration attributed strong condemnation of the war to most members. It also acknowledged other assessments of the situation and sanctions. The wording recorded disagreement within an agreed document.',
      'Di Bali pada 2022, deklarasi menyatakan sebagian besar anggota mengecam keras perang tersebut. Naskah itu juga mengakui adanya penilaian lain atas situasi dan sanksi. Perbedaan pendapat tercatat dalam dokumen yang disepakati bersama.',
    ],
    ['What agreement achieved', 'Arti kesepakatan itu'],
    [
      'Leaders could still discuss the economic consequences, including food and energy insecurity. The compromise preserved room for cooperation without giving the G20 authority to settle the conflict.',
      'Para pemimpin tetap bisa membahas akibat ekonomi, termasuk ancaman terhadap ketahanan pangan dan energi. Kompromi menjaga ruang kerja sama tanpa memberi G20 wewenang menyelesaikan konflik.',
    ],
    sources.bali,
    '#read=ukraine-war',
    [
      'Contrast a war record with the G20’s political judgement.',
      'Bandingkan catatan perang dengan penilaian politik G20.',
    ],
    [
      'Which headline respects the Bali wording?',
      'Judul mana yang sesuai dengan isi deklarasi Bali?',
    ],
    [
      [
        'Most G20 members condemn war in joint text',
        'Sebagian besar anggota G20 mengecam perang dalam naskah bersama',
      ],
      ['All members endorse the same sanctions', 'Semua anggota mendukung sanksi yang sama'],
    ],
    0,
    [
      'Agreeing to describe multiple positions leaves room for disagreement about sanctions.',
      'Menyepakati uraian beberapa pandangan tetap memungkinkan perbedaan sikap soal sanksi.',
    ],
    [
      'Which word limits the Bali condemnation?',
      'Frasa apa yang membatasi cakupan kecaman di Bali?',
    ],
    ['“Most” members, rather than all of them.', '“Sebagian besar” anggota, bukan semuanya.'],
    sources.g20,
  )

  const indonesia: Course = {
    id: 'indonesia',
    title: ['Indonesia’s geopolitical strategy', 'Strategi geopolitik Indonesia'],
    summary: [
      'Explore independent diplomacy through a policy statement, the Bandung conference and the Bali summit.',
      'Telusuri diplomasi bebas aktif lewat pernyataan kebijakan, Konferensi Bandung, dan KTT Bali.',
    ],
    lessons: [independence, bandung, bali],
  }

  const rail = lesson(
    'rail',
    3,
    ['Diplomacy after the first train', 'Diplomasi setelah kereta mulai berjalan'],
    [
      'Construction of the Jakarta–Bandung high-speed railway is over. Why would the line still come up in a diplomatic meeting?',
      'Pembangunan jalur kereta cepat Jakarta–Bandung sudah selesai. Mengapa jalur itu masih dibahas dalam pertemuan diplomatik?',
    ],
    ['Keeping the line running', 'Menjaga kelancaran operasi'],
    [
      'China’s foreign ministry reported that Han Zheng and Joko Widodo discussed continued operation of the railway in October 2024. The project gives both governments a practical reason to stay in contact after construction.',
      'Menurut Kementerian Luar Negeri Tiongkok, Han Zheng dan Joko Widodo membahas kelanjutan operasi kereta cepat pada Oktober 2024. Proyek itu memberi kedua pemerintah alasan konkret untuk tetap berkomunikasi setelah pembangunan selesai.',
    ],
    ['Where influence ends', 'Batas pengaruh'],
    [
      'A railway partnership may give each side a stake in smooth relations. To judge whether it affects Indonesia’s choices on maritime issues, look for a separate decision linking those two areas.',
      'Kemitraan kereta api bisa membuat kedua pihak berkepentingan menjaga hubungan baik. Untuk menilai dampaknya pada pilihan maritim Indonesia, cari keputusan tersendiri yang mengaitkan kedua bidang itu.',
    ],
    sources.china,
    '#lesson=foundations.leverage',
    [
      'Apply the leverage test: what could each railway partner withhold?',
      'Uji daya tawar masing-masing mitra kereta api. Kontribusi apa yang bisa ditahan?',
    ],
    [
      'A commentator claims rail cooperation changed a maritime vote. Which evidence would strengthen that claim?',
      'Pengamat mengaitkan kerja sama kereta dengan perubahan suara dalam isu maritim. Bukti mana yang memperkuat klaim itu?',
    ],
    [
      ['A rise in passenger numbers', 'Kenaikan jumlah penumpang'],
      [
        'A negotiation record tying rail support to the vote',
        'Catatan perundingan yang mengaitkan dukungan kereta dengan suara itu',
      ],
    ],
    1,
    [
      'The record connects two separate decisions. Passenger numbers show demand for travel.',
      'Catatan itu menghubungkan dua keputusan terpisah. Jumlah penumpang menunjukkan permintaan perjalanan.',
    ],
    [
      'Why might a railway matter after construction?',
      'Mengapa proyek kereta tetap penting setelah pembangunan?',
    ],
    [
      'Continued operation gives partners reasons to coordinate.',
      'Kelangsungan operasi memberi alasan bagi mitra untuk berkoordinasi.',
    ],
  )

  const maritime = lesson(
    'maritime',
    4,
    ['A work plan with Washington', 'Rencana kerja dengan Washington'],
    [
      'Can Indonesia work with the United States at sea while maintaining a major transport partnership with China?',
      'Bisakah Indonesia bekerja sama dengan AS di laut sambil mempertahankan kemitraan transportasi besar dengan Tiongkok?',
    ],
    ['Look for the task', 'Periksa tugasnya'],
    [
      'In their 2023 joint statement, Presidents Widodo and Biden welcomed a maritime security work plan. One stated aim was to counter illegal fishing. That gives officials a concrete problem to address together.',
      'Dalam pernyataan bersama tahun 2023, Presiden Jokowi dan Presiden Biden menyambut rencana kerja keamanan maritim. Salah satu tujuannya menanggulangi penangkapan ikan ilegal. Para pejabat pun memiliki persoalan konkret untuk ditangani bersama.',
    ],
    ['Look for the obligation', 'Periksa kewajibannya'],
    [
      'Cooperation can deepen trust and make future projects easier. A commitment to tackle illegal fishing does not by itself require Indonesia to support Washington in an unrelated confrontation or end cooperation with Beijing.',
      'Kerja sama bisa mempererat kepercayaan dan mempermudah proyek berikutnya. Komitmen menangani penangkapan ikan ilegal saja tidak mewajibkan Indonesia mendukung Washington dalam perselisihan lain atau mengakhiri kerja sama dengan Beijing.',
    ],
    sources.powers,
    '#lesson=foundations.alliances',
    [
      'Would the same obligations follow from an alliance?',
      'Apakah kewajiban dalam aliansi akan sama?',
    ],
    [
      'Which brief fits the stated scope of the maritime plan?',
      'Usulan mana yang sesuai dengan lingkup rencana maritim itu?',
    ],
    [
      ['Review efforts against illegal fishing', 'Tinjau upaya melawan penangkapan ikan ilegal'],
      [
        'Cancel a railway partnership as a treaty duty',
        'Batalkan kemitraan kereta api sebagai kewajiban perjanjian',
      ],
    ],
    0,
    [
      'The leaders named illegal fishing. The maritime commitment supplies no railway condition.',
      'Kedua pemimpin menyebut penangkapan ikan ilegal. Komitmen maritim itu tidak memuat syarat tentang kereta api.',
    ],
    [
      'What distinguishes a work plan from a defence guarantee?',
      'Apa yang membedakan rencana kerja dari jaminan pertahanan?',
    ],
    [
      'A joint task does not itself promise military assistance.',
      'Tugas bersama tidak dengan sendirinya menjanjikan bantuan militer.',
    ],
    sources.china,
  )

  const terms = lesson(
    'terms',
    4,
    ['A deal or a plan to talk?', 'Kesepakatan atau rencana berunding?'],
    [
      'A nickel investor hears that Jakarta and Washington discussed minerals. How much can the investor put into a sales forecast?',
      'Investor nikel mendengar Jakarta dan Washington membahas mineral. Seberapa jauh pembicaraan itu bisa dijadikan dasar proyeksi penjualan?',
    ],
    ['Watch the verbs', 'Cermati kata kerjanya'],
    [
      'The leaders’ 2023 statement promised work on an action plan that could prepare future negotiations. It raised worker safety, fair pay and cleaner electricity for processing. Those priorities could shape investment decisions before negotiations begin.',
      'Pernyataan kedua pemimpin pada 2023 memuat komitmen menyusun rencana aksi untuk membuka jalan bagi perundingan kelak. Keselamatan kerja, upah layak, dan listrik lebih bersih untuk pengolahan bisa memengaruhi keputusan investasi bahkan sebelum perundingan dimulai.',
    ],
    ['Price the uncertainty', 'Perhitungkan ketidakpastian'],
    [
      'An Indonesian producer might explore a new customer alongside existing buyers. Until someone agrees to purchase a specific volume, the producer should keep possible sales separate from contracted orders.',
      'Produsen Indonesia bisa menjajaki pelanggan baru sambil tetap melayani pembeli lama. Sampai ada pihak yang menyepakati volume pembelian tertentu, potensi penjualan perlu dipisahkan dari pesanan yang terikat kontrak.',
    ],
    sources.powers,
    '#read=indonesia-power',
    [
      'Could a national emissions average tell you how one smelter gets its power?',
      'Bisakah rata-rata emisi nasional menunjukkan sumber listrik satu pabrik peleburan?',
    ],
    [
      'Which item belongs in a producer’s confirmed order book?',
      'Mana yang layak dicatat produsen sebagai pesanan pasti?',
    ],
    [
      ['A pledge to explore mineral talks', 'Janji menjajaki perundingan mineral'],
      ['An invitation to a trade fair', 'Undangan pameran dagang'],
      ['A signed order for a fixed quantity', 'Pesanan yang ditandatangani dengan jumlah pasti'],
    ],
    2,
    [
      'The order identifies demand for the producer’s output. A diplomatic plan leaves buyers and volumes open.',
      'Pesanan menunjukkan permintaan atas produk perusahaan. Rencana diplomatik belum menentukan pembeli dan volume.',
    ],
    [
      'What did the 2023 statement propose before mineral negotiations?',
      'Apa yang diusulkan pernyataan 2023 sebelum perundingan mineral?',
    ],
    ['A critical minerals action plan.', 'Rencana aksi mineral kritis.'],
  )

  const indonesiaPowers: Course = {
    id: 'indonesia-powers',
    title: ['Indonesia between China and the US', 'Indonesia di antara Tiongkok dan AS'],
    summary: [
      'Read what Jakarta agreed to on railways, maritime security and minerals before deciding how far either partnership goes.',
      'Teliti kesepakatan Indonesia di bidang kereta api, keamanan maritim, dan mineral sebelum menilai cakupan kedua kemitraan.',
    ],
    lessons: [rail, maritime, terms],
  }

  const smelters = lesson(
    'smelters',
    4,
    ['Why keep ore at home?', 'Mengapa menahan bijih di dalam negeri?'],
    [
      'A miner loses an overseas customer. A nearby smelter gains a supplier. How can one policy produce both outcomes?',
      'Penambang kehilangan pembeli luar negeri. Pabrik peleburan di dekatnya mendapat pemasok. Bagaimana satu kebijakan bisa memicu keduanya?',
    ],
    ['Changing the buyer’s choice', 'Mengubah pilihan pembeli'],
    [
      'In January 2020 Indonesia reinstated its nickel ore export ban and required domestic processing. A company wanting Indonesian material could invest in local processing or buy a product that had already undergone that step.',
      'Pada Januari 2020 Indonesia kembali melarang ekspor bijih nikel dan mewajibkan pengolahan dalam negeri. Perusahaan yang memerlukan nikel Indonesia bisa berinvestasi pada pengolahan lokal atau membeli produk yang sudah diolah.',
    ],
    ['Different bargaining positions', 'Daya tawar berbeda'],
    [
      'The policy can attract factory investment. A miner facing few local buyers, however, may have less room to negotiate prices. Compare the choices available to each before judging who gained.',
      'Kebijakan ini bisa menarik investasi pabrik. Namun, bila pembeli lokal sedikit, ruang penambang untuk menawar harga mungkin menyempit. Bandingkan pilihan tiap pihak sebelum menilai siapa yang diuntungkan.',
    ],
    sources.nickel,
    '#read=indonesia-nickel',
    [
      'Adjust mine output in the nickel story. What would reveal smelter demand?',
      'Ubah produksi tambang dalam kisah nikel. Data apa yang menunjukkan permintaan pabrik peleburan?',
    ],
    [
      'A mine has just one eligible local buyer. What would most improve its bargaining position under the ban?',
      'Tambang hanya punya satu pembeli lokal yang memenuhi syarat. Apa yang paling memperkuat daya tawarnya selama larangan berlaku?',
    ],
    [
      [
        'Another domestic smelter offering to buy',
        'Pabrik peleburan lokal lain yang menawarkan pembelian',
      ],
      [
        'A foreign offer for unprocessed ore abroad',
        'Tawaran membeli bijih mentah untuk dikirim ke luar negeri',
      ],
    ],
    0,
    [
      'The second smelter gives the mine a usable alternative. The export ban blocks the foreign ore sale.',
      'Pabrik kedua memberi pilihan yang bisa diambil. Larangan ekspor menghalangi penjualan bijih mentah ke luar negeri.',
    ],
    [
      'What activity does hilirisasi seek to retain here?',
      'Kegiatan apa yang ingin dipertahankan di dalam negeri lewat hilirisasi ini?',
    ],
    [
      'Processing ore into higher-value products before export.',
      'Mengolah bijih menjadi produk bernilai lebih tinggi sebelum ekspor.',
    ],
  )

  const returns = lesson(
    'returns',
    4,
    ['Where did the export earnings go?', 'Ke mana hasil ekspor mengalir?'],
    [
      'A district sees new smelters and rising national exports. What would show that local households are better off?',
      'Sebuah kabupaten melihat pabrik peleburan baru dan kenaikan ekspor nasional. Apa bukti kesejahteraan warga setempat membaik?',
    ],
    ['Separate price from production', 'Pisahkan harga dari produksi'],
    [
      'The IMF’s 2023 assessment noted smelter investment in Central Sulawesi and North Maluku. Higher world prices explained part of Indonesia’s nickel export gains. Greater volumes and more processing were plausible contributors too.',
      'Kajian IMF tahun 2023 mencatat investasi pabrik peleburan di Sulawesi Tengah dan Maluku Utara. Kenaikan harga dunia menjelaskan sebagian pertumbuhan nilai ekspor nikel Indonesia. Volume yang meningkat dan pengolahan lebih lanjut mungkin turut berperan.',
    ],
    ['Follow local income', 'Telusuri pendapatan warga'],
    [
      'Formal jobs can matter greatly in a poorer district even when national employment barely changes. Compare residents’ wages and living costs over time, then check whether nearby districts without smelters saw similar improvements.',
      'Pekerjaan formal bisa sangat berarti di kabupaten berpendapatan rendah meski lapangan kerja nasional nyaris tak berubah. Bandingkan upah dan biaya hidup warga dari waktu ke waktu, lalu periksa apakah daerah sekitar tanpa pabrik mengalami perbaikan serupa.',
    ],
    sources.nickel,
    '#read=singapore-exports',
    [
      'Use Singapore’s example to separate gross exports from value added.',
      'Gunakan contoh Singapura untuk membedakan ekspor bruto dari nilai tambah.',
    ],
    [
      'Export receipts rise as world prices jump. Which record better tests local gains?',
      'Penerimaan ekspor naik saat harga dunia melonjak. Catatan mana yang lebih tepat untuk menguji manfaat lokal?',
    ],
    [
      ['The national total in another currency', 'Jumlah nasional dalam mata uang lain'],
      [
        'Residents’ earnings adjusted for local prices',
        'Penghasilan warga setelah disesuaikan dengan harga setempat',
      ],
    ],
    1,
    [
      'Real earnings show what residents can buy. Converting the export bill tells us nothing about who was paid.',
      'Penghasilan riil menunjukkan daya beli warga. Konversi nilai ekspor tidak memberi tahu siapa yang menerima pendapatan.',
    ],
    [
      'What can raise export value without extra output?',
      'Apa yang bisa menaikkan nilai ekspor tanpa tambahan produksi?',
    ],
    ['A higher price per unit sold.', 'Kenaikan harga per satuan yang dijual.'],
  )

  const appeal = lesson(
    'appeal',
    3,
    ['A ruling under appeal', 'Banding atas putusan panel'],
    [
      'A headline says the European Union won a nickel dispute. Should an importer immediately expect Indonesian ore shipments to resume?',
      'Judul berita menyebut Uni Eropa menang dalam sengketa nikel. Haruskah pengimpor langsung mengharapkan pengiriman bijih Indonesia dimulai lagi?',
    ],
    ['Competing interests', 'Benturan kepentingan'],
    [
      'Indonesia sought more processing at home. The European Commission argued that export restrictions limited access to inputs for stainless steel. A World Trade Organization panel found in the EU’s favour, and Indonesia appealed.',
      'Indonesia ingin meningkatkan pengolahan dalam negeri. Menurut Komisi Eropa, pembatasan ekspor mempersempit akses bahan baku baja tahan karat. Panel Organisasi Perdagangan Dunia memenangkan Uni Eropa, lalu Indonesia mengajukan banding.',
    ],
    ['The procedural gap', 'Hambatan prosedural'],
    [
      'In July 2023 the Commission reported that the appeals body could not function. This stalled a final resolution. A buyer still needed evidence of a change in export rules before booking cargo.',
      'Pada Juli 2023, Komisi Eropa melaporkan badan banding tidak berfungsi. Penyelesaian akhir pun terhambat. Sebelum memesan muatan, pembeli masih perlu memastikan apakah aturan ekspor sudah berubah.',
    ],
    sources.dispute,
    '#lesson=foundations.order',
    [
      'Who must act before a trade ruling changes a shipment?',
      'Siapa yang perlu bertindak agar putusan dagang mengubah pengiriman?',
    ],
    [
      'What should a buyer verify before promising a shipment of raw ore?',
      'Apa yang harus dipastikan pembeli sebelum menjanjikan pengiriman bijih mentah?',
    ],
    [
      [
        'The export rule in force on the shipping date',
        'Aturan ekspor yang berlaku pada tanggal pengiriman',
      ],
      ['The date of the panel’s finding alone', 'Tanggal putusan panel saja'],
    ],
    0,
    [
      'A panel finding does not itself change what customs officials may release on a particular date.',
      'Putusan panel tidak langsung mengubah barang yang boleh diloloskan petugas bea cukai pada tanggal tertentu.',
    ],
    ['Why did the appeal matter in 2023?', 'Mengapa banding itu penting pada 2023?'],
    [
      'The appeals body could not hear it, delaying final resolution.',
      'Badan banding tidak bisa memeriksanya sehingga penyelesaian akhir tertunda.',
    ],
    sources.nickel,
  )

  const nickel: Course = {
    id: 'nickel',
    title: ['Indonesia’s nickel strategy', 'Strategi nikel Indonesia'],
    summary: [
      'Test the case for processing ore at home against investment, local benefits and a trade dispute.',
      'Timbang kebijakan pengolahan bijih di dalam negeri dari sisi investasi, manfaat lokal, dan sengketa dagang.',
    ],
    lessons: [smelters, returns, appeal],
  }

  const djuanda = lesson(
    'djuanda',
    4,
    ['Drawing Indonesia together', 'Menyatukan wilayah Indonesia'],
    [
      'Draw a narrow belt around each island separately. Now draw a line joining the outer islands. What changes between them?',
      'Gambar sabuk sempit mengelilingi tiap pulau secara terpisah. Lalu hubungkan pulau terluar dengan garis. Apa yang berubah di antaranya?',
    ],
    ['The Djuanda Declaration', 'Deklarasi Djuanda'],
    [
      'In 1957 Prime Minister Djuanda asserted Indonesian sovereignty over waters enclosed by lines connecting outer islands. That challenged an earlier approach that measured maritime belts separately around individual islands, leaving gaps between them.',
      'Pada 1957 Perdana Menteri Djuanda menegaskan kedaulatan Indonesia atas perairan di dalam garis yang menghubungkan pulau terluar. Gagasan ini menantang cara lama yang mengukur laut teritorial dari garis pantai tiap pulau sehingga ada celah di antaranya.',
    ],
    ['Recognition took negotiation', 'Pengakuan melalui perundingan'],
    [
      'Indonesia pursued international recognition for years. The 1982 UN Convention on the Law of the Sea recognised archipelagic states and set conditions for drawing those baselines. A national declaration alone could not settle the rules.',
      'Indonesia bertahun-tahun memperjuangkan pengakuan internasional. Konvensi PBB tentang Hukum Laut 1982 mengakui negara kepulauan dan menetapkan syarat penarikan garis pangkalnya. Deklarasi nasional saja belum cukup untuk menetapkan aturan bersama.',
    ],
    sources.djuanda,
    '#lesson=foundations.borders',
    [
      'Use the borders lesson to distinguish a claim from international recognition.',
      'Gunakan pelajaran perbatasan untuk membedakan klaim dari pengakuan internasional.',
    ],
    [
      'Which map best illustrates the change Djuanda proposed?',
      'Peta mana yang paling menggambarkan perubahan usulan Djuanda?',
    ],
    [
      ['Separate rings around every island', 'Lingkaran terpisah di tiap pulau'],
      [
        'A connected outline around the archipelago',
        'Garis yang menghubungkan sisi luar kepulauan',
      ],
    ],
    1,
    [
      'The connected outline brings intervening waters inside a common perimeter, unlike separate rings.',
      'Garis penghubung merangkum perairan antarpulau dalam satu batas luar, berbeda dengan lingkaran terpisah.',
    ],
    ['What is an archipelagic baseline for?', 'Apa kegunaan garis pangkal kepulauan?'],
    [
      'It encloses archipelagic waters under conditions set by the convention.',
      'Garis itu melingkupi perairan kepulauan sesuai syarat konvensi.',
    ],
    sources.sea,
  )

  const passage = lesson(
    'passage',
    3,
    ['A passage through sovereign waters', 'Melintas di perairan berdaulat'],
    [
      'A foreign merchant ship crosses Indonesian archipelagic waters along a designated sea lane. Has Indonesia given up sovereignty there?',
      'Kapal niaga asing melintasi perairan kepulauan Indonesia melalui alur laut yang ditetapkan. Apakah Indonesia melepas kedaulatan di sana?',
    ],
    ['Two rights coexist', 'Dua hak berdampingan'],
    [
      'Part IV of the UN Convention on the Law of the Sea recognises the archipelagic state’s sovereignty over these waters. It also protects passage for foreign ships through archipelagic sea lanes under specified conditions.',
      'Bagian IV Konvensi PBB tentang Hukum Laut mengakui kedaulatan negara kepulauan atas perairan ini. Konvensi juga melindungi hak lintas kapal asing melalui alur laut kepulauan dengan syarat tertentu.',
    ],
    ['Purpose matters', 'Tujuan menentukan'],
    [
      'The right concerns continuous transit between sea areas. A ship crossing the archipelago and a vessel stopping to harvest fish raise different legal questions, even if a map shows them at the same point.',
      'Hak itu menyangkut pelayaran lintas yang terus-menerus antarperairan. Kapal yang melintas dan kapal yang berhenti untuk menangkap ikan menimbulkan persoalan hukum berbeda meski terlihat di titik yang sama pada peta.',
    ],
    sources.sea,
    '#lesson=foundations.straits',
    [
      'Compare the geography of a strait with the legal right to cross it.',
      'Bandingkan kondisi geografis selat dengan hak hukum untuk melintasinya.',
    ],
    [
      'A vessel invokes sea lanes passage to justify fishing. What is missing?',
      'Kapal berdalih memakai hak lintas alur laut untuk menangkap ikan. Apa yang belum dibuktikan?',
    ],
    [
      ['A separate right to fish', 'Hak tersendiri untuk menangkap ikan'],
      ['Proof the route links two seas', 'Bukti bahwa jalur menghubungkan dua laut'],
    ],
    0,
    [
      'A transit right covers crossing. Showing where the route leads cannot establish permission to harvest fish.',
      'Hak lintas berlaku untuk melintas. Menunjukkan tujuan rute tidak membuktikan izin menangkap ikan.',
    ],
    [
      'Does sea lanes passage remove sovereignty?',
      'Apakah hak lintas alur laut menghapus kedaulatan?',
    ],
    [
      'No. The convention recognises both sovereignty and defined passage rights.',
      'Tidak. Konvensi mengakui kedaulatan sekaligus hak lintas tertentu.',
    ],
  )

  const fisheries = lesson(
    'fisheries',
    4,
    ['Who decides the catch?', 'Siapa yang menentukan jumlah tangkapan?'],
    [
      'Imagine a cargo ship and a fishing boat in Indonesia’s exclusive economic zone. Does the freedom to sail there include the right to fish?',
      'Bayangkan kapal kargo dan kapal ikan di zona ekonomi eksklusif Indonesia. Apakah kebebasan berlayar juga mencakup hak menangkap ikan?',
    ],
    ['Managing a resource', 'Mengelola sumber daya'],
    [
      'Under the law of the sea convention, the coastal state sets the allowable catch in its exclusive economic zone. It must consider the best scientific evidence available and take measures to conserve living resources.',
      'Berdasarkan konvensi hukum laut, negara pantai menetapkan jumlah tangkapan yang diperbolehkan di zona ekonomi eksklusifnya. Negara itu harus mempertimbangkan bukti ilmiah terbaik yang tersedia dan menjaga kelestarian sumber daya hayati.',
    ],
    ['Keeping navigation open', 'Menjaga kebebasan navigasi'],
    [
      'Other states retain navigation freedoms subject to the convention. Indonesia can therefore manage fishing while respecting merchant traffic. A dot on a tracking map alone tells officials little about what a crew is doing.',
      'Negara lain tetap menikmati kebebasan navigasi sesuai ketentuan konvensi. Indonesia bisa mengelola perikanan sambil menghormati pelayaran niaga. Titik di peta pelacakan saja tak banyak menjelaskan kegiatan awak kapal.',
    ],
    sources.eez,
    '#lesson=foundations.security',
    [
      'What would turn a sighting at sea into evidence of a violation?',
      'Bukti apa lagi yang diperlukan untuk menyimpulkan kapal yang terlihat telah melanggar aturan?',
    ],
    [
      'Which evidence best informs a decision to lower an annual catch limit?',
      'Bukti mana yang paling relevan untuk menurunkan batas tangkapan tahunan?',
    ],
    [
      ['More cargo ships passing through', 'Lebih banyak kapal kargo melintas'],
      [
        'A scientific assessment showing depleted fish stocks',
        'Kajian ilmiah yang menunjukkan penipisan stok ikan',
      ],
    ],
    1,
    [
      'The assessment addresses the resource being managed. Cargo traffic alone says little about fish abundance.',
      'Kajian itu menilai sumber daya yang dikelola. Lalu lintas kargo saja tak banyak menjelaskan kelimpahan ikan.',
    ],
    [
      'Which freedom do other states retain in the zone?',
      'Kebebasan apa yang tetap dimiliki negara lain di zona tersebut?',
    ],
    ['Freedom of navigation under the convention.', 'Kebebasan navigasi sesuai konvensi.'],
  )

  const maritimeIndonesia: Course = {
    id: 'maritime-indonesia',
    title: ['Indonesia as an archipelagic state', 'Indonesia sebagai negara kepulauan'],
    summary: [
      'Read three different lines on a sea chart: a baseline, a shipping lane and a fishing jurisdiction.',
      'Baca tiga penanda di peta laut: garis pangkal, alur pelayaran, dan batas kewenangan perikanan.',
    ],
    lessons: [djuanda, passage, fisheries],
  }

  const chair = lesson(
    'chair',
    3,
    ['Who speaks for ASEAN?', 'Siapa yang mewakili ASEAN?'],
    [
      'Indonesia chairs an ASEAN meeting and circulates a proposal. Can it announce the proposal as regional policy that afternoon?',
      'Indonesia memimpin pertemuan ASEAN dan mengedarkan usulan. Bisakah usulan itu diumumkan sebagai kebijakan kawasan sore itu juga?',
    ],
    ['A rotating responsibility', 'Tanggung jawab bergilir'],
    [
      'The ASEAN Charter gives the rotating chair a role in coordinating policy and responding to crises. A chair can bring an urgent issue forward, consult reluctant members and suggest wording they might accept.',
      'Piagam ASEAN memberi ketua bergilir peran mengoordinasikan kebijakan dan merespons krisis. Ketua bisa mendahulukan isu mendesak, berkonsultasi dengan anggota yang ragu, dan menawarkan rumusan yang mungkin diterima.',
    ],
    ['Who decides?', 'Siapa yang memutuskan?'],
    [
      'Consultation and consensus are the basic rule. If consensus fails, the ASEAN Summit may determine how to make a particular decision. The chair cannot simply count supporters and declare victory.',
      'Musyawarah dan mufakat menjadi prinsip dasar. Bila mufakat gagal, KTT ASEAN dapat menentukan cara mengambil keputusan tertentu. Ketua tidak bisa langsung menghitung pendukung dan menyatakan menang.',
    ],
    sources.asean,
    '#lesson=foundations.order',
    [
      'Which rule limits what the chair can promise on ASEAN’s behalf?',
      'Aturan mana yang membatasi janji ketua atas nama ASEAN?',
    ],
    [
      'One delegation objects to a joint statement. What can the chair do directly?',
      'Satu delegasi menolak pernyataan bersama. Apa yang bisa langsung dilakukan ketua?',
    ],
    [
      ['Consult members on revised wording', 'Rundingkan rumusan baru dengan anggota'],
      [
        'Treat silence from others as a majority vote',
        'Anggap anggota lain yang diam sebagai suara mayoritas',
      ],
    ],
    0,
    [
      'Consultation lies within the chair’s role. An objection cannot be erased by assuming a vote took place.',
      'Konsultasi termasuk tugas ketua. Keberatan tidak hilang hanya karena ketua menganggap pemungutan suara sudah terjadi.',
    ],
    [
      'Who may decide how to proceed when consensus fails?',
      'Siapa yang dapat menentukan cara mengambil keputusan saat mufakat gagal?',
    ],
    [
      'The ASEAN Summit, for the specific decision.',
      'KTT ASEAN, untuk keputusan yang bersangkutan.',
    ],
    sources.chair,
  )

  const continuity = lesson(
    'continuity',
    4,
    ['When the chair changes hands', 'Saat keketuaan berganti'],
    [
      'Indonesia’s year as ASEAN chair had an end date. The crisis in Myanmar did not. How could talks continue?',
      'Masa keketuaan Indonesia di ASEAN ada batasnya. Krisis Myanmar belum tentu berakhir saat itu. Bagaimana dialog bisa berlanjut?',
    ],
    ['A handover in Jakarta', 'Menyiapkan peralihan di Jakarta'],
    [
      'At their September 2023 meeting in Jakarta, ASEAN leaders backed informal consultations that could involve the previous, current and incoming chairs. That arrangement could preserve contacts and knowledge across annual changes of leadership.',
      'Dalam pertemuan di Jakarta pada September 2023, pemimpin ASEAN mendukung konsultasi informal yang bisa melibatkan ketua sebelumnya, ketua saat itu, dan ketua berikutnya. Langkah ini bisa menjaga hubungan dan pengetahuan saat keketuaan berganti setiap tahun.',
    ],
    ['Measure the result', 'Ukur hasilnya'],
    [
      'The leaders recognised aid deliveries but also expressed concern about limited progress on their peace plan. Continuing discussions and reaching displaced families are different achievements. Each deserves its own evidence.',
      'Para pemimpin mengakui adanya penyaluran bantuan tetapi juga mengkhawatirkan minimnya kemajuan rencana perdamaian. Melanjutkan dialog dan menjangkau keluarga yang mengungsi adalah dua capaian berbeda. Masing-masing perlu bukti tersendiri.',
    ],
    sources.chair,
    '#read=myanmar-conflicts',
    [
      'Check Myanmar’s conflict count. Can it measure access to aid?',
      'Periksa jumlah konflik Myanmar. Bisakah angka itu mengukur akses bantuan?',
    ],
    [
      'What best shows that humanitarian access improved after a handover?',
      'Apa bukti terbaik bahwa akses kemanusiaan membaik setelah pergantian ketua?',
    ],
    [
      ['More meetings among chairs', 'Pertemuan antarketua lebih sering'],
      ['An announcement of new funding', 'Pengumuman dana baru'],
      [
        'Verified deliveries reaching previously isolated families',
        'Bantuan terverifikasi menjangkau keluarga yang sebelumnya terisolasi',
      ],
    ],
    2,
    [
      'The deliveries show a change for recipients. Meeting frequency measures diplomatic activity.',
      'Penyaluran bantuan menunjukkan perubahan bagi penerima. Frekuensi pertemuan mengukur kegiatan diplomatik.',
    ],
    ['Why involve the incoming chair early?', 'Mengapa ketua berikutnya dilibatkan sejak awal?'],
    [
      'To preserve contacts and carry unfinished work across the handover.',
      'Untuk menjaga hubungan dan melanjutkan pekerjaan yang belum tuntas.',
    ],
    sources.powers,
  )

  const forum = lesson(
    'forum',
    3,
    ['A place to discuss marine debris', 'Forum untuk membahas sampah laut'],
    [
      'Indonesia wants partners to tackle plastic waste at sea. Must it first persuade them to create a new regional organisation?',
      'Indonesia ingin mengajak mitra mengatasi sampah plastik di laut. Haruskah Indonesia lebih dulu meyakinkan mereka untuk membentuk organisasi kawasan baru?',
    ],
    ['Start with an existing forum', 'Mulai dari forum yang ada'],
    [
      'The ASEAN Outlook on the Indo-Pacific proposes using existing forums such as the East Asia Summit. It names cooperation on marine debris among its priorities. Indonesia could use that opening to propose a joint survey.',
      'Pandangan ASEAN tentang Indo-Pasifik mengusulkan pemanfaatan forum yang ada seperti KTT Asia Timur. Salah satu prioritasnya ialah kerja sama menangani sampah laut. Indonesia bisa memanfaatkan peluang itu untuk mengusulkan survei bersama.',
    ],
    ['From invitation to action', 'Dari undangan ke tindakan'],
    [
      'Convening partners lets ASEAN members help frame the problem. Turning a proposal into comparable findings still requires agreement on funding, sampling sites and who will publish the results.',
      'Dengan mempertemukan mitra, anggota ASEAN bisa ikut merumuskan masalah. Agar survei menghasilkan temuan yang bisa dibandingkan, para pihak masih harus menyepakati dana, lokasi pengambilan sampel, dan penanggung jawab publikasi.',
    ],
    sources.outlook,
    '#lesson=foundations.geopolitics',
    [
      'Use geography to explain why marine debris needs regional cooperation.',
      'Gunakan kondisi geografis untuk menjelaskan perlunya kerja sama kawasan dalam menangani sampah laut.',
    ],
    [
      'Which step moves a regional survey closest to launch?',
      'Langkah mana yang paling mendekatkan survei kawasan pada pelaksanaan?',
    ],
    [
      [
        'Agree that marine waste deserves attention',
        'Sepakati bahwa sampah laut perlu diperhatikan',
      ],
      [
        'Assign budgets and common sampling rules',
        'Tetapkan anggaran dan pedoman pengambilan sampel bersama',
      ],
    ],
    1,
    [
      'Funding permits fieldwork and shared rules make findings comparable. A priority statement supplies neither.',
      'Dana memungkinkan kerja lapangan dan pedoman bersama membuat temuan bisa dibandingkan. Pernyataan prioritas belum menyediakan keduanya.',
    ],
    [
      'What does ASEAN centrality mean in this example?',
      'Apa arti sentralitas ASEAN dalam contoh ini?',
    ],
    [
      'ASEAN-led forums help organise cooperation with outside partners.',
      'Forum yang dipimpin ASEAN membantu mengatur kerja sama dengan mitra luar.',
    ],
  )

  const asean: Course = {
    id: 'asean',
    title: ['ASEAN and Indonesia’s regional influence', 'ASEAN dan pengaruh regional Indonesia'],
    summary: [
      'Test what an ASEAN chair can achieve through consensus, patient diplomacy and practical regional projects.',
      'Uji apa yang bisa dicapai ketua ASEAN lewat konsensus, diplomasi berkelanjutan, dan proyek nyata di kawasan.',
    ],
    lessons: [chair, continuity, forum],
  }

  return [
    oil,
    chips,
    nuclearPolitics,
    supplyChains,
    waterFood,
    minerals,
    indonesia,
    indonesiaPowers,
    nickel,
    maritimeIndonesia,
    asean,
  ]
}
