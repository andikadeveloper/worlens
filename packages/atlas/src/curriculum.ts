import type { Pair } from './geopolitics.ts'
export interface Lesson {
  title: Pair
  steps: { label: Pair; text: Pair }[]
  test: Pair
  // Two defensible claims followed by one overreach. Display order varies.
  answers: Pair[]
  reason: Pair
}
export const lessons: Lesson[] = [
  {
    title: ['Why does one narrow strait matter?', 'Mengapa satu selat sempit begitu penting?'],
    steps: [
      {
        label: ['Port', 'Pelabuhan'],
        text: [
          'Trace the tanker from the export terminal. How many other terminals can load the same cargo?',
          'Telusuri perjalanan kapal tanker. Berapa pelabuhan lain yang bisa memuat minyak yang sama?',
        ],
      },
      {
        label: ['Strait', 'Selat'],
        text: [
          'Two ports may depend on the same narrow exit. A closure there can stop both routes at once.',
          'Dua pelabuhan bisa memakai satu jalan keluar yang sempit. Jika selat ditutup, kedua rute bisa terhenti.',
        ],
      },
      {
        label: ['Buyer', 'Pembeli'],
        text: [
          'A buyer with stored fuel can wait longer. Distance alone tells you little about exposure.',
          'Pembeli dengan stok bahan bakar bisa menunggu lebih lama. Jarak saja kurang menjelaskan risiko.',
        ],
      },
    ],
    test: [
      'Two suppliers use the same channel. It closes for four days. The buyer has a week of fuel.',
      'Dua pemasok memakai kanal yang sama. Kanal tutup empat hari. Stok pembeli cukup seminggu.',
    ],
    answers: [
      ['Both routes face delays', 'Kedua rute bisa tertunda'],
      ['Stocks can cover four days', 'Stok cukup untuk empat hari'],
      ['Switching suppliers avoids the closure', 'Ganti pemasok menghindari penutupan'],
    ],
    reason: [
      'Follow the shared channel first. Stocks buy time while both ships wait.',
      'Kedua kapal harus melewati kanal itu. Stok memberi waktu selama kapal menunggu.',
    ],
  },
  {
    title: ['Who draws this border?', 'Siapa yang menggambar perbatasan ini?'],
    steps: [
      {
        label: ['Claim', 'Klaim'],
        text: [
          'Two governments shade the same valley on their maps. The shading tells you what each claims.',
          'Dua pemerintah mewarnai lembah yang sama di peta. Warnanya menunjukkan klaim masing-masing.',
        ],
      },
      {
        label: ['Control', 'Kendali'],
        text: [
          'A checkpoint shows who can stop traffic there today. Control can vary within the valley.',
          'Pos pemeriksaan menunjukkan siapa yang bisa menghentikan lalu lintas hari ini. Kendali bisa berbeda di tiap bagian lembah.',
        ],
      },
      {
        label: ['Record', 'Dokumen'],
        text: [
          'To investigate the legal boundary, compare agreements, dates and the maps attached to them.',
          'Untuk menelusuri batas hukum, bandingkan perjanjian, tanggal, dan peta lampirannya.',
        ],
      },
    ],
    test: [
      'A runs a checkpoint. B marks that crossing as part of its own territory on its official map. There is no treaty in the file.',
      'A mengelola pos lintas batas. Peta resmi B menandai pos itu sebagai bagian dari wilayah B. Berkas tak memuat perjanjian.',
    ],
    answers: [
      ['A controls this crossing', 'A mengendalikan pos ini'],
      ['B claims the crossing', 'B mengklaim pos ini'],
      ['A has legal title to the valley', 'Seluruh lembah sah milik A'],
    ],
    reason: [
      'A checkpoint and a map answer different questions. Neither settles legal title here.',
      'Pos dan peta menjawab pertanyaan berbeda. Status hukum lembah masih belum jelas.',
    ],
  },
  {
    title: ['Is a nation the same as a state?', 'Apakah bangsa sama dengan negara?'],
    steps: [
      {
        label: ['Identity', 'Identitas'],
        text: [
          'Imagine a community with a shared history and a sense of belonging across a mountain range.',
          'Bayangkan masyarakat di kedua sisi pegunungan yang merasa sebangsa karena berbagi sejarah.',
        ],
      },
      {
        label: ['State', 'Negara'],
        text: [
          'A border divides the range between two states. Each government administers its own territory.',
          'Batas dua negara membelah pegunungan itu. Masing-masing pemerintah mengurus wilayahnya.',
        ],
      },
      {
        label: ['Passport', 'Paspor'],
        text: [
          'Citizenship describes a legal relationship. A passport cannot tell you which community someone feels part of.',
          'Kewarganegaraan adalah hubungan hukum. Paspor tak mengungkap kelompok yang dirasa dekat oleh pemiliknya.',
        ],
      },
    ],
    test: [
      'Two cousins identify with the same nation and hold passports from different states.',
      'Dua sepupu merasa sebangsa dan memegang paspor dari negara berbeda.',
    ],
    answers: [
      ['They share an identity', 'Identitas mereka sama'],
      ['Different states issued their documents', 'Negara penerbit paspor berbeda'],
      ['They must want a new border', 'Keduanya pasti ingin batas baru'],
    ],
    reason: [
      'Shared identity can cross borders. Political preferences need separate evidence.',
      'Identitas bisa melintasi perbatasan. Pilihan politik perlu bukti tersendiri.',
    ],
  },
  {
    title: [
      'How does a landlocked country reach the sea?',
      'Bagaimana negara tanpa pantai mencapai laut?',
    ],
    steps: [
      {
        label: ['Mine', 'Tambang'],
        text: [
          'A mine has a rail line to a foreign port. Every shipment crosses another government’s territory.',
          'Rel tambang menuju pelabuhan di negara lain. Setiap pengiriman melintasi wilayah negara tetangga.',
        ],
      },
      {
        label: ['Transit', 'Lintas batas'],
        text: [
          'A transit deal can set fees and opening hours. A train still needs a slot at the port.',
          'Kesepakatan transit bisa mengatur biaya dan jam buka. Kereta tetap perlu jadwal bongkar di pelabuhan.',
        ],
      },
      {
        label: ['Sea', 'Laut'],
        text: [
          'Trace a second route. Does it cross the same bridge or depend on the same permit?',
          'Telusuri rute kedua. Apakah rute itu memakai jembatan atau izin yang sama?',
        ],
      },
    ],
    test: [
      'Two roads reach different ports through one border gate. The gate cuts its hours in half.',
      'Dua jalan menuju pelabuhan berbeda lewat satu gerbang perbatasan. Jam buka gerbang dipangkas separuh.',
    ],
    answers: [
      ['Both roads are affected', 'Kedua jalan terdampak'],
      ['Longer gate hours could help', 'Tambahan jam buka bisa membantu'],
      ['Port capacity has halved', 'Kapasitas pelabuhan turun separuh'],
    ],
    reason: [
      'The constraint is at the gate. We have no new information about unloading capacity.',
      'Hambatan ada di gerbang. Belum ada informasi baru tentang kapasitas bongkar.',
    ],
  },
  {
    title: ['What does a dark patch on a map mean?', 'Apa arti warna gelap di peta?'],
    steps: [
      {
        label: ['Legend', 'Legenda'],
        text: [
          'Find the key for this year. The darkest shade may represent either end of a scale.',
          'Cari legenda untuk tahun ini. Warna tergelap bisa mewakili salah satu ujung skala.',
        ],
      },
      {
        label: ['Gap', 'Data kosong'],
        text: [
          'Separate a recorded zero from an unreported value. Counting both as zero can pull an average down.',
          'Bedakan angka nol yang tercatat dari data kosong. Menyamakan keduanya bisa menurunkan rata-rata.',
        ],
      },
      {
        label: ['Scale', 'Skala'],
        text: [
          'Compare the cutoffs before reading change from two maps. A category can shift around a steady value.',
          'Bandingkan batas kelas di dua peta. Nilai yang tetap pun bisa berganti warna.',
        ],
      },
    ],
    test: [
      'Grey means missing. Blue means 0 to 10. A is grey and B is blue.',
      'Abu-abu berarti data kosong. Biru berarti 0 sampai 10. A abu-abu dan B biru.',
    ],
    answers: [
      ['B could be zero', 'Nilai B mungkin nol'],
      ['A cannot be ranked here', 'Peringkat A belum diketahui'],
      ['A falls below B', 'Nilai A di bawah B'],
    ],
    reason: [
      'Only B has a known range. The legend gives no upper or lower bound for A.',
      'Hanya rentang B yang diketahui. Legenda tak memberi batas nilai A.',
    ],
  },
  {
    title: [
      'Where does Indonesia’s nickel gain value?',
      'Di mana nilai tambah nikel Indonesia tercipta?',
    ],
    steps: [
      {
        label: ['Ore', 'Bijih'],
        text: [
          'Imagine a mine in Indonesia selling ore for 40 units. Processing it locally brings a sale worth 100.',
          'Bayangkan tambang di Indonesia menjual bijih senilai 40 satuan. Setelah diolah di dalam negeri, hasilnya laku 100.',
        ],
      },
      {
        label: ['Smelter', 'Peleburan'],
        text: [
          'The smelter also buys 25 units of power and services. Subtract those and the ore to get 35 in value added.',
          'Pabrik juga membeli listrik dan jasa senilai 25. Kurangi biaya itu serta bijih dari 100 untuk mendapat nilai tambah 35.',
        ],
      },
      {
        label: ['Income', 'Pendapatan'],
        text: [
          'Where does the 35 go? Trace wages, taxes and profits before estimating how much stays nearby.',
          'Ke mana 35 itu mengalir? Telusuri upah, pajak, dan laba untuk memperkirakan bagian yang tinggal di daerah.',
        ],
      },
    ],
    test: [
      'A plant sells 90, buys ore for 50 and uses 10 of other intermediate inputs.',
      'Pabrik menjual hasil senilai 90, membeli bijih 50, dan memakai input antara lain senilai 10.',
    ],
    answers: [
      ['Value added is 30', 'Nilai tambahnya 30'],
      ['Local wages remain unknown', 'Upah lokal belum diketahui'],
      ['The district earns 90', 'Daerah memperoleh 90'],
    ],
    reason: [
      'Subtract both purchases from sales. The split between workers, owners and government is still open.',
      'Kurangi penjualan dengan kedua biaya tadi. Pembagian ke pekerja, pemilik, dan pemerintah belum diketahui.',
    ],
  },
  {
    title: [
      'What happens to a week of oil shipments?',
      'Bagaimana nasib pengiriman minyak selama sepekan?',
    ],
    steps: [
      {
        label: ['Schedule', 'Jadwal'],
        text: [
          'Imagine a week without passage through Hormuz. At ten cargoes a day, 70 need a new plan.',
          'Bayangkan Hormuz tertutup sepekan. Jika biasanya ada sepuluh muatan sehari, 70 perlu rencana baru.',
        ],
      },
      {
        label: ['Bypass', 'Jalur lain'],
        text: [
          'An alternative terminal can handle two extra cargoes daily. In one week it takes 14.',
          'Terminal alternatif bisa memuat dua tambahan per hari. Dalam seminggu totalnya 14.',
        ],
      },
      {
        label: ['Queue', 'Antrean'],
        text: [
          'That leaves 56 off schedule. Watch the queue after reopening to see how many arrive late.',
          'Sebanyak 56 keluar jadwal. Amati antrean setelah pembukaan untuk melihat berapa yang tiba terlambat.',
        ],
      },
    ],
    test: [
      'A route carrying eight loads daily closes for five days. A bypass takes three daily.',
      'Rute dengan delapan muatan per hari tutup lima hari. Jalur lain menerima tiga per hari.',
    ],
    answers: [
      ['15 use the bypass', '15 lewat jalur lain'],
      ['25 miss their schedule', '25 meleset dari jadwal'],
      ['25 are destroyed', '25 musnah'],
    ],
    reason: [
      'Five days times the gap of five gives 25 delayed loads. Their final fate is unknown.',
      'Selisih lima per hari selama lima hari membuat 25 muatan tertunda. Nasib akhirnya belum diketahui.',
    ],
  },
  {
    title: [
      'When does a grain shock reach a bakery?',
      'Kapan gangguan pasokan gandum terasa di toko roti?',
    ],
    steps: [
      {
        label: ['Grain', 'Gandum'],
        text: [
          'A grain shipment is late. The mill can draw down its silo before cutting flour deliveries.',
          'Kiriman gandum terlambat. Penggilingan bisa memakai stok sebelum mengurangi kiriman tepung.',
        ],
      },
      {
        label: ['Flour', 'Tepung'],
        text: [
          'The bakery holds flour and has a fixed price contract. A shortage and a price rise can arrive at different times.',
          'Toko roti punya stok tepung dan kontrak harga tetap. Kelangkaan dan kenaikan harga bisa terjadi pada waktu berbeda.',
        ],
      },
      {
        label: ['Bread', 'Roti'],
        text: [
          'Ask when the next contract starts and what the new flour costs per loaf.',
          'Cari tahu kapan kontrak baru dimulai dan berapa biaya tepung per roti.',
        ],
      },
    ],
    test: [
      'A bakery has flour for six days. Deliveries stop for four days and its price is fixed this month.',
      'Stok tepung toko cukup enam hari. Kiriman berhenti empat hari dan harga tepung tetap bulan ini.',
    ],
    answers: [
      ['Stock covers the pause', 'Stok cukup selama jeda'],
      ['Next month’s price is uncertain', 'Harga bulan depan belum pasti'],
      ['Bread must cost more today', 'Harga roti pasti naik hari ini'],
    ],
    reason: [
      'Four days fit inside the buffer. The contract gives no price beyond this month.',
      'Stok cukup untuk empat hari. Kontrak tak menentukan harga setelah bulan ini.',
    ],
  },
  {
    title: [
      'Why can a longer shipping route cost more?',
      'Mengapa rute pelayaran yang lebih jauh bisa lebih mahal?',
    ],
    steps: [
      {
        label: ['Voyage', 'Pelayaran'],
        text: [
          'A ship completes a round trip in ten days. A detour adds five days each round.',
          'Kapal pulang pergi dalam sepuluh hari. Rute memutar menambah lima hari tiap perjalanan.',
        ],
      },
      {
        label: ['Fleet', 'Armada'],
        text: [
          'Over 30 days the same ship now completes two trips instead of three. A longer route ties up capacity.',
          'Dalam 30 hari kapal kini menyelesaikan dua perjalanan, sebelumnya tiga. Rute panjang menyita kapasitas.',
        ],
      },
      {
        label: ['Rate', 'Tarif'],
        text: [
          'Rates may rise if demand holds. Spare ships or lower demand could absorb the pressure.',
          'Tarif bisa naik jika permintaan tetap. Kapal cadangan atau penurunan permintaan bisa meredam tekanan.',
        ],
      },
    ],
    test: [
      'One ferry takes 12 days per round trip instead of six. It runs continuously for 24 days.',
      'Satu feri butuh 12 hari pulang pergi, semula enam. Kapal beroperasi terus selama 24 hari.',
    ],
    answers: [
      ['It completes two trips', 'Kapal menyelesaikan dua perjalanan'],
      ['Previous capacity was four trips', 'Sebelumnya cukup untuk empat perjalanan'],
      ['Fares must double', 'Tarif pasti dua kali lipat'],
    ],
    reason: [
      'The timetable fixes trips. Demand and other ferries also affect fares.',
      'Jadwal menentukan jumlah perjalanan. Permintaan dan feri lain ikut memengaruhi tarif.',
    ],
  },
  {
    title: [
      'Who depends more on a shared river?',
      'Siapa yang lebih bergantung pada sungai bersama?',
    ],
    steps: [
      {
        label: ['Dam', 'Bendungan'],
        text: [
          'An upstream dam stores spring water to generate power later. Annual releases stay the same.',
          'Bendungan hulu menyimpan air untuk membangkitkan listrik di musim berikutnya. Total aliran tahunan tetap.',
        ],
      },
      {
        label: ['Season', 'Musim'],
        text: [
          'Downstream farms need the water at planting time. A later release can miss the growing window.',
          'Lahan hilir perlu air saat menanam. Pelepasan terlambat bisa melewati masa tanam.',
        ],
      },
      {
        label: ['Crops', 'Panen'],
        text: [
          'Compare backup wells, storage and crop calendars on each side before judging bargaining power.',
          'Bandingkan sumur cadangan, tampungan, dan kalender tanam kedua pihak untuk menilai daya tawar.',
        ],
      },
    ],
    test: [
      'A dam shifts May releases to August. Farms plant in May and have no wells.',
      'Bendungan menggeser aliran Mei ke Agustus. Petani menanam pada Mei dan tak punya sumur.',
    ],
    answers: [
      ['Planting faces risk', 'Masa tanam berisiko'],
      ['A May minimum could help', 'Batas minimum Mei bisa membantu'],
      ['The yearly total must fall', 'Total tahunan pasti turun'],
    ],
    reason: [
      'Timing creates exposure even when the annual total holds steady.',
      'Waktu aliran memicu risiko meski total tahunan tetap.',
    ],
  },
  {
    title: ['Why did yesterday’s border survive?', 'Mengapa batas lama masih bertahan?'],
    steps: [
      {
        label: ['Old line', 'Batas lama'],
        text: [
          'A settlement leaves a boundary in place. Mark its date before looking at the latest dispute.',
          'Kesepakatan mempertahankan batas lama. Catat tanggalnya sebelum menelusuri sengketa terbaru.',
        ],
      },
      {
        label: ['Investment', 'Investasi'],
        text: [
          'Roads and tax districts grow around the line. Moving it now imposes costs on both sides.',
          'Jalan dan wilayah pajak berkembang mengikuti batas itu. Menggesernya kini membebani kedua pihak.',
        ],
      },
      {
        label: ['Trigger', 'Pemicu'],
        text: [
          'A new toll sparks protests. Separate the event that started the protest from the reasons the line endured.',
          'Pungutan baru memicu protes. Bedakan pemicu protes dari alasan batas bertahan.',
        ],
      },
    ],
    test: [
      'A century-old crossing has warehouses on both sides. A toll starts on Monday and protests follow.',
      'Pos berusia seabad diapit gudang. Pungutan dimulai Senin lalu muncul protes.',
    ],
    answers: [
      ['Relocation could be costly', 'Relokasi bisa mahal'],
      ['The toll is a possible trigger', 'Pungutan mungkin pemicu'],
      ['The toll explains the original border', 'Pungutan menjelaskan asal batas'],
    ],
    reason: [
      'The warehouses create a cost of moving. The fee came long after the line.',
      'Gudang membuat relokasi mahal. Pungutan muncul jauh setelah batas terbentuk.',
    ],
  },
  {
    title: [
      'Who really wants an export restriction?',
      'Siapa yang menginginkan pembatasan ekspor?',
    ],
    steps: [
      {
        label: ['Grower', 'Petani'],
        text: [
          'A government considers limiting bean exports. Farmers could lose access to higher bids abroad.',
          'Pemerintah menimbang pembatasan ekspor biji kopi. Petani bisa kehilangan tawaran tinggi dari luar negeri.',
        ],
      },
      {
        label: ['Processor', 'Pengolah'],
        text: [
          'Local roasters could gain if beans become cheaper. Check who can switch suppliers.',
          'Penyangrai lokal bisa untung jika biji lebih murah. Periksa siapa yang bisa berganti pemasok.',
        ],
      },
      {
        label: ['Cabinet', 'Kabinet'],
        text: [
          'A policy described as a national gain can divide domestic groups. Trace who lobbies for it.',
          'Kebijakan yang dianggap menguntungkan negara bisa memecah kelompok di dalamnya. Telusuri siapa yang melobi.',
        ],
      },
    ],
    test: [
      'A timber quota cuts local log prices. Mills buy logs and forest owners sell them.',
      'Kuota ekspor kayu menekan harga lokal. Pabrik membeli kayu dari pemilik hutan.',
    ],
    answers: [
      ['Mills save on inputs', 'Pabrik menghemat biaya bahan'],
      ['Sellers earn less per log', 'Pendapatan per batang penjual turun'],
      ['Both groups gain per log', 'Keduanya untung per batang'],
    ],
    reason: [
      'The same price appears as revenue on one ledger and cost on another.',
      'Harga yang sama tercatat sebagai pendapatan bagi satu pihak dan biaya bagi pihak lain.',
    ],
  },
  {
    title: [
      'Can trade hold rivals together?',
      'Bisakah perdagangan menjaga kerja sama dua pesaing?',
    ],
    steps: [
      {
        label: ['Trade', 'Dagang'],
        text: [
          'Two rivals trade machinery for food. Disruption costs both, giving each a reason to negotiate.',
          'Dua pesaing bertukar mesin dan pangan. Gangguan merugikan keduanya sehingga ada alasan untuk berunding.',
        ],
      },
      {
        label: ['Risk', 'Risiko'],
        text: [
          'One can switch partners faster. That side may feel less pressure to settle quickly.',
          'Satu pihak lebih mudah berganti mitra. Desakan untuk segera sepakat bisa lebih kecil baginya.',
        ],
      },
      {
        label: ['Rules', 'Aturan'],
        text: [
          'A joint panel can check complaints and provide a channel to settle them. Watch whether its decisions stick.',
          'Panel bersama bisa memeriksa keluhan dan menengahi sengketa. Amati apakah putusannya ditaati.',
        ],
      },
    ],
    test: [
      'Two rivals set up a customs hotline. Only one has a backup market.',
      'Dua pesaing membuka saluran pengaduan bea cukai. Hanya satu punya pasar cadangan.',
    ],
    answers: [
      ['Complaints have a channel', 'Ada saluran pengaduan'],
      ['Exit costs may differ', 'Biaya keluar bisa berbeda'],
      ['Trade rules out conflict', 'Perdagangan mencegah semua konflik'],
    ],
    reason: [
      'Communication and an outside option change incentives. Conflict remains possible.',
      'Komunikasi dan pilihan lain mengubah insentif. Konflik masih mungkin terjadi.',
    ],
  },
  {
    title: [
      'Why can two headlines tell opposite stories?',
      'Mengapa dua judul berita bisa bertolak belakang?',
    ],
    steps: [
      {
        label: ['Peak', 'Puncak'],
        text: [
          'Export sales move from 100 to 50 to 75. Start with the same currency and time interval.',
          'Ekspor berubah dari 100 ke 50 lalu 75. Pastikan mata uang dan selang waktu sama.',
        ],
      },
      {
        label: ['Trough', 'Dasar'],
        text: [
          'From the low, sales rose 25 on a base of 50. That makes a 50% gain.',
          'Dari titik rendah, ekspor naik 25 dari dasar 50. Kenaikannya 50%.',
        ],
      },
      {
        label: ['Recovery', 'Pemulihan'],
        text: [
          'From the peak they are still down 25%. Ask which baseline a headline leaves out.',
          'Dari puncak, ekspor masih turun 25%. Periksa acuan yang dihilangkan judul berita.',
        ],
      },
    ],
    test: [
      'Annual shipments go from 80 to 40 to 60. Compare the final year with each earlier year.',
      'Kiriman tahunan berubah dari 80 ke 40 lalu 60. Bandingkan tahun terakhir dengan dua tahun sebelumnya.',
    ],
    answers: [
      ['Up 50% from the low', 'Naik 50% dari dasar'],
      ['Down 25% from the start', 'Turun 25% dari awal'],
      ['Fully recovered', 'Sudah pulih sepenuhnya'],
    ],
    reason: [
      'Twenty is half of 40 but just a quarter of 80.',
      'Dua puluh adalah separuh dari 40 dan seperempat dari 80.',
    ],
  },
  {
    title: ['Did sanctions cause this decline?', 'Apakah sanksi menyebabkan penurunan ini?'],
    steps: [
      {
        label: ['Sanction', 'Sanksi'],
        text: [
          'Orders fall after a sanction. Check when the rule took effect and which goods it covered.',
          'Pesanan turun setelah sanksi. Periksa tanggal berlaku dan barang yang terkena aturan.',
        ],
      },
      {
        label: ['Rival cause', 'Sebab lain'],
        text: [
          'A recession abroad could reduce demand even for exempt goods. Look at their orders too.',
          'Resesi di luar negeri juga bisa menekan permintaan barang bebas sanksi. Periksa pesanannya.',
        ],
      },
      {
        label: ['Comparison', 'Pembanding'],
        text: [
          'Compare similar goods with similar earlier trends. A widening gap helps isolate the effect if other shocks match.',
          'Bandingkan barang serupa dengan tren awal serupa. Selisih yang melebar membantu jika guncangan lain sama.',
        ],
      },
    ],
    test: [
      'Covered sales fall 20%. Similar exempt sales fall 15% in the same recession.',
      'Penjualan terkena sanksi turun 20%. Barang serupa yang bebas turun 15% saat resesi yang sama.',
    ],
    answers: [
      ['The gap is five percentage points', 'Selisih lima poin persentase'],
      ['Shared demand may explain part', 'Permintaan mungkin ikut berperan'],
      ['Sanctions explain all 20%', 'Seluruh 20% akibat sanksi'],
    ],
    reason: [
      'A common fall weakens a single-cause story. Check differences in buyers before assigning the gap.',
      'Penurunan bersama melemahkan dugaan sebab tunggal. Periksa perbedaan pembeli sebelum menyimpulkan.',
    ],
  },
  {
    title: [
      'Why might ASEAN need another round of talks?',
      'Mengapa ASEAN mungkin perlu berunding lagi?',
    ],
    steps: [
      {
        label: ['Consult', 'Konsultasi'],
        text: [
          'Article 20 of the ASEAN Charter makes consultation and consensus the basic principle for decisions.',
          'Pasal 20 Piagam ASEAN menjadikan konsultasi dan konsensus prinsip dasar pengambilan keputusan.',
        ],
      },
      {
        label: ['Consensus', 'Konsensus'],
        text: [
          'Imagine disagreement on one sentence. A revised draft could address the objection without dropping the whole proposal.',
          'Bayangkan ada keberatan atas satu kalimat. Revisi bisa menjawab keberatan tanpa membuang seluruh usulan.',
        ],
      },
      {
        label: ['Summit', 'KTT'],
        text: [
          'If consensus fails, the Summit may decide how to take that specific decision. Check rules in other applicable instruments too.',
          'Jika konsensus gagal, KTT dapat menentukan cara mengambil keputusan itu. Periksa juga aturan dalam instrumen lain yang berlaku.',
        ],
      },
    ],
    test: [
      'One delegation objects to a draft under the basic ASEAN rule. What avenues remain?',
      'Satu delegasi menolak draf yang mengikuti aturan dasar ASEAN. Jalur apa yang masih tersedia?',
    ],
    answers: [
      ['Consult on new wording', 'Rundingkan redaksi baru'],
      ['Summit may decide the procedure', 'KTT bisa menentukan prosedur'],
      ['A majority automatically adopts it', 'Mayoritas otomatis mengesahkannya'],
    ],
    reason: [
      'Article 20 leaves room for further talks and a case-specific decision on procedure.',
      'Pasal 20 membuka ruang perundingan lanjutan dan penentuan prosedur untuk kasus tertentu.',
    ],
  },
  {
    title: ['What does an alliance actually promise?', 'Apa yang sebenarnya dijanjikan aliansi?'],
    steps: [
      {
        label: ['Trigger', 'Pemicu'],
        text: [
          'Read the trigger in a fictional pact. A threat to a member’s ports starts a consultation process.',
          'Baca pemicu dalam pakta rekaan. Ancaman terhadap pelabuhan anggota memulai proses konsultasi.',
        ],
      },
      {
        label: ['Duty', 'Kewajiban'],
        text: [
          'The members must meet within 48 hours. The duty concerns the meeting itself.',
          'Anggota wajib bertemu dalam 48 jam. Kewajiban itu menyangkut pertemuan.',
        ],
      },
      {
        label: ['Choice', 'Pilihan'],
        text: [
          'Any joint action needs a second agreement. Separate what partners must do from what they may choose.',
          'Aksi bersama memerlukan persetujuan kedua. Pisahkan kewajiban dari pilihan mitra.',
        ],
      },
    ],
    test: [
      'A pact requires a call within one day of a border incident. Aid is voluntary. An incident occurs.',
      'Pakta mewajibkan panggilan dalam sehari setelah insiden perbatasan. Bantuan sukarela. Terjadi insiden.',
    ],
    answers: [
      ['The call is due', 'Panggilan wajib dilakukan'],
      ['Aid remains optional', 'Bantuan tetap pilihan'],
      ['Aid must arrive in one day', 'Bantuan wajib tiba dalam sehari'],
    ],
    reason: [
      'The deadline applies only to consultation. Look for a separate commitment on aid.',
      'Tenggat hanya berlaku untuk konsultasi. Cari komitmen tersendiri soal bantuan.',
    ],
  },
  {
    title: [
      'When does reassurance look like a threat?',
      'Kapan langkah perlindungan terasa mengancam?',
    ],
    steps: [
      {
        label: ['Intent', 'Niat'],
        text: [
          'A government recalls an old crisis and schedules a defensive drill to reassure its public.',
          'Pemerintah mengingat krisis lama dan menjadwalkan latihan pertahanan untuk menenangkan warga.',
        ],
      },
      {
        label: ['Signal', 'Sinyal'],
        text: [
          'A neighbour sees activity but lacks the schedule. It may interpret preparation as a warning.',
          'Tetangga melihat kegiatan tanpa tahu jadwalnya. Persiapan itu bisa terbaca sebagai ancaman.',
        ],
      },
      {
        label: ['Reaction', 'Reaksi'],
        text: [
          'Advance notice and observers can make the exercise easier to interpret. Compare reactions before and after notice.',
          'Pemberitahuan dan pengamat bisa memperjelas latihan. Bandingkan reaksi sebelum dan sesudah pemberitahuan.',
        ],
      },
    ],
    test: [
      'Two states increase patrols. Each calls its own move defensive. No schedules are shared.',
      'Dua negara meningkatkan patroli. Keduanya menyebut tindakannya defensif. Jadwal tak dibagikan.',
    ],
    answers: [
      ['Misreading is possible', 'Salah tafsir mungkin terjadi'],
      ['Sharing schedules could help', 'Berbagi jadwal bisa membantu'],
      ['Hostile intent is proven', 'Niat menyerang terbukti'],
    ],
    reason: [
      'The same movement fits several motives. Additional information could narrow the possibilities.',
      'Gerakan yang sama bisa punya beberapa motif. Informasi tambahan bisa mempersempit kemungkinan.',
    ],
  },
  {
    title: ['Can rivals share scarce water?', 'Bisakah dua pesaing berbagi air yang terbatas?'],
    steps: [
      {
        label: ['Timing', 'Waktu'],
        text: [
          'An upstream utility wants winter power. Farmers downstream want a summer release.',
          'Perusahaan listrik hulu perlu daya saat musim dingin. Petani hilir perlu air saat musim panas.',
        ],
      },
      {
        label: ['Exchange', 'Pertukaran'],
        text: [
          'A summer release could be exchanged for winter electricity from downstream. Look beyond dividing water alone.',
          'Air musim panas bisa ditukar dengan listrik musim dingin dari hilir. Ada pilihan selain membagi air.',
        ],
      },
      {
        label: ['Gauge', 'Pengukur'],
        text: [
          'Joint gauges and meter readings make both promises easier to verify.',
          'Alat ukur aliran dan meter listrik bersama memudahkan verifikasi kedua janji.',
        ],
      },
    ],
    test: [
      'A offers spring water in exchange for autumn power. There is only a river gauge.',
      'A menawarkan air musim semi ditukar listrik musim gugur. Hanya ada pengukur aliran sungai.',
    ],
    answers: [
      ['Water flows can be checked', 'Aliran air bisa diperiksa'],
      ['Power delivery needs a meter', 'Pasokan listrik perlu meter'],
      ['The gauge verifies both promises', 'Alat sungai memeriksa keduanya'],
    ],
    reason: [
      'Each side delivers a different good. Measuring one leaves a gap in verification.',
      'Setiap pihak menyerahkan barang berbeda. Mengukur satu saja menyisakan celah verifikasi.',
    ],
  },
  {
    title: [
      'Is a detour worth more than reserves?',
      'Kapan jalur alternatif lebih berguna daripada cadangan?',
    ],
    steps: [
      {
        label: ['Daily gap', 'Defisit harian'],
        text: [
          'An interruption leaves a daily shortfall of six. A stock of 30 covers five days.',
          'Gangguan menyisakan kekurangan enam per hari. Stok 30 cukup lima hari.',
        ],
      },
      {
        label: ['Reserve', 'Cadangan'],
        text: [
          'A bypass supplies four each day. The remaining gap of two uses the same stock in 15 days.',
          'Jalur lain memasok empat per hari. Sisa kekurangan dua menghabiskan stok yang sama dalam 15 hari.',
        ],
      },
      {
        label: ['Duration', 'Durasi'],
        text: [
          'Compare options over the expected duration. Include startup time before counting a bypass.',
          'Bandingkan pilihan sepanjang perkiraan durasi. Perhitungkan waktu persiapan jalur lain.',
        ],
      },
    ],
    test: [
      'Demand is ten a day. A new route supplies seven from day one. Stocks start at 24.',
      'Kebutuhan sepuluh per hari. Rute baru memasok tujuh sejak hari pertama. Stok awal 24.',
    ],
    answers: [
      ['Daily shortfall is three', 'Kekurangan harian tiga'],
      ['Stock covers eight days', 'Stok cukup delapan hari'],
      ['Stock covers ten days', 'Stok cukup sepuluh hari'],
    ],
    reason: [
      'Divide 24 by the residual gap of three. A ninth day needs another source.',
      'Bagi 24 dengan sisa defisit tiga. Hari kesembilan perlu sumber lain.',
    ],
  },
  {
    title: [
      'Are Malacca and Hormuz vulnerable in the same way?',
      'Apakah kerentanan Malaka dan Hormuz sama?',
    ],
    steps: [
      {
        label: ['Origin', 'Asal'],
        text: [
          'Compare two hypothetical voyages. A ship bound through Malacca can take a longer sea route. A tanker inside the Gulf needs an exit through Hormuz.',
          'Bandingkan dua pelayaran rekaan. Kapal menuju Malaka bisa memutar lewat laut. Tanker di dalam Teluk perlu keluar lewat Hormuz.',
        ],
      },
      {
        label: ['Route', 'Rute'],
        text: [
          'A pipeline might move oil to another terminal. That helps only cargo that can reach the pipeline and a new ship.',
          'Pipa bisa mengalirkan minyak ke terminal lain. Manfaatnya terbatas pada muatan yang bisa mencapai pipa dan kapal baru.',
        ],
      },
      {
        label: ['Capacity', 'Kapasitas'],
        text: [
          'Compare feasible alternatives per day for the same cargo. A line on a map alone cannot tell you spare capacity.',
          'Bandingkan kapasitas alternatif harian untuk muatan yang sama. Garis di peta saja tak menunjukkan kapasitas tersisa.',
        ],
      },
    ],
    test: [
      'Route A adds three days at sea. B needs a pipeline already running at its limit.',
      'Rute A menambah tiga hari di laut. B membutuhkan pipa yang sudah beroperasi penuh.',
    ],
    answers: [
      ['A costs ship time', 'A menyita waktu kapal'],
      ['B has no spare pipeline capacity', 'B tak punya sisa kapasitas pipa'],
      ['Both options absorb extra cargo today', 'Keduanya bisa menyerap muatan tambahan hari ini'],
    ],
    reason: [
      'A delay and a binding volume limit require different responses.',
      'Keterlambatan dan batas volume yang sudah tercapai memerlukan respons berbeda.',
    ],
  },
  {
    title: [
      'Who benefits from a new rail corridor?',
      'Siapa yang diuntungkan oleh jalur kereta baru?',
    ],
    steps: [
      {
        label: ['Freight', 'Angkutan'],
        text: [
          'A new railway halves mine-to-port time. Start with the savings per shipment for the mine.',
          'Rel baru memangkas separuh waktu dari tambang ke pelabuhan. Mulai dengan penghematan per kiriman bagi tambang.',
        ],
      },
      {
        label: ['Stops', 'Stasiun'],
        text: [
          'Nearby farms need loading stops and affordable fares to share the savings. Track access village by village.',
          'Petani sekitar perlu tempat muat dan tarif terjangkau untuk ikut menikmati manfaat. Periksa akses tiap desa.',
        ],
      },
      {
        label: ['Costs', 'Biaya'],
        text: [
          'Count land losses and public debt payments alongside freight gains. Ask who bears each cost.',
          'Hitung kehilangan lahan dan pembayaran utang publik bersama manfaat angkutan. Siapa menanggung tiap biaya?',
        ],
      },
    ],
    test: [
      'An express line skips village stations. The treasury guarantees its loans and mines pay lower freight rates.',
      'Kereta ekspres melewati stasiun desa tanpa berhenti. Negara menjamin pinjamannya dan ongkos tambang turun.',
    ],
    answers: [
      ['Mines save money', 'Tambang menghemat biaya'],
      ['Taxpayers face contingent risk', 'Ada potensi risiko bagi pembayar pajak'],
      ['Villagers gain direct rail access', 'Warga desa mendapat akses langsung'],
    ],
    reason: [
      'The guarantee matters if repayment fails. Passing through a village gives no right to load there.',
      'Jaminan berpengaruh jika pembayaran gagal. Jalur yang melintas belum memberi akses muat.',
    ],
  },
  {
    title: [
      'Why might a small island state have a large voice?',
      'Mengapa negara pulau kecil bisa berpengaruh besar?',
    ],
    steps: [
      {
        label: ['Votes', 'Suara'],
        text: [
          'In a fictional council each state has one vote. A small island has the same formal vote as a large economy.',
          'Di dewan rekaan setiap negara punya satu suara. Pulau kecil punya hak suara sama dengan negara berekonomi besar.',
        ],
      },
      {
        label: ['Coalition', 'Koalisi'],
        text: [
          'Six islands agree on a common proposal and share research costs. Check how many partners they still need.',
          'Enam negara pulau sepakat mengusulkan satu naskah dan berbagi biaya riset. Hitung berapa mitra lagi yang diperlukan.',
        ],
      },
      {
        label: ['Agenda', 'Pokok bahasan'],
        text: [
          'Drafting the text can shape the agenda even when a coalition lacks enough votes to pass it alone.',
          'Menyusun naskah bisa memengaruhi agenda meski suara koalisi belum cukup untuk mengesahkannya.',
        ],
      },
    ],
    test: [
      'Approval needs 12 votes. Nine islands coauthor a proposal and vote together.',
      'Pengesahan perlu 12 suara. Sembilan negara pulau menyusun usulan dan memilih bersama.',
    ],
    answers: [
      ['They need three more votes', 'Perlu tiga suara lagi'],
      ['They shaped the draft', 'Mereka memengaruhi naskah'],
      ['They can pass it alone', 'Mereka bisa mengesahkan sendiri'],
    ],
    reason: [
      'Drafting influence and the voting threshold are separate sources of leverage.',
      'Pengaruh dalam penyusunan dan jumlah suara adalah dua sumber daya tawar yang berbeda.',
    ],
  },
  {
    title: [
      'What happens when two countries count the same people differently?',
      'Bagaimana jika dua negara menghitung kelompok yang sama secara berbeda?',
    ],
    steps: [
      {
        label: ['Arrivals', 'Kedatangan'],
        text: [
          'One office counts arrivals during a year. Another counts residents on the last day. First align the population definitions.',
          'Satu kantor menghitung kedatangan selama setahun. Kantor lain menghitung penghuni di hari terakhir. Samakan dulu definisi kelompok.',
        ],
      },
      {
        label: ['Departures', 'Keberangkatan'],
        text: [
          'With 500 residents, 80 arrivals and 30 departures, the closing count is 550 if nothing else changes.',
          'Dengan 500 penghuni, 80 datang dan 30 pergi, jumlah akhir 550 jika hal lain tetap.',
        ],
      },
      {
        label: ['Residents', 'Penghuni'],
        text: [
          'A gap may reflect repeat crossings, changed eligibility or reporting dates. Reconcile records before alleging error.',
          'Selisih bisa muncul karena lintas ulang, perubahan syarat, atau tanggal laporan. Cocokkan catatan sebelum menyimpulkan ada kesalahan.',
        ],
      },
    ],
    test: [
      'A camp starts with 200 residents. It records 60 entries and 40 exits with no other changes.',
      'Kamp semula berisi 200 orang. Tercatat 60 masuk dan 40 keluar tanpa perubahan lain.',
    ],
    answers: [
      ['Net inflow is 20', 'Arus masuk bersih 20'],
      ['Closing count is 220', 'Jumlah akhir 220'],
      ['There are 260 residents at closing', 'Penghuni akhir 260'],
    ],
    reason: [
      'Subtract exits from entries before adding the balance to the opening count.',
      'Kurangi angka masuk dengan angka keluar lalu tambahkan selisih ke jumlah awal.',
    ],
  },
  {
    title: [
      'Is a battery supply chain getting greener?',
      'Apakah rantai pasok baterai makin ramah lingkungan?',
    ],
    steps: [
      {
        label: ['Mine', 'Tambang'],
        text: [
          'Compare emissions for the same battery capacity. Include nickel extraction, refining and cell assembly in both estimates.',
          'Bandingkan emisi untuk kapasitas baterai yang sama. Sertakan penambangan nikel, pemurnian, dan perakitan sel di kedua hitungan.',
        ],
      },
      {
        label: ['Refinery', 'Pemurnian'],
        text: [
          'A cleaner assembly plant saves eight units per battery. A switch to a different refinery adds ten upstream.',
          'Perakitan lebih bersih menghemat delapan satuan per baterai. Perubahan tempat pemurnian menambah sepuluh di hulu.',
        ],
      },
      {
        label: ['Cell', 'Sel'],
        text: [
          'The combined footprint rises by two if other stages hold. Check what crosses the reporting boundary.',
          'Total jejak naik dua jika tahap lain tetap. Periksa kegiatan yang berada di luar batas laporan.',
        ],
      },
    ],
    test: [
      'Per identical battery, factory emissions fall by six and mining emissions rise by four. All else holds.',
      'Untuk baterai yang sama, emisi pabrik turun enam dan emisi tambang naik empat. Tahap lain tetap.',
    ],
    answers: [
      ['Overall emissions fall by two', 'Emisi total turun dua'],
      ['The factory alone overstates savings', 'Penghematan pabrik melebihi penghematan total'],
      ['Overall emissions fall by ten', 'Emisi total turun sepuluh'],
    ],
    reason: [
      'The upstream increase offsets part of the factory saving. Add the signed changes.',
      'Kenaikan di hulu mengurangi penghematan pabrik. Jumlahkan perubahan beserta tandanya.',
    ],
  },
  {
    title: ['Three reports or one original source?', 'Tiga laporan atau satu sumber awal?'],
    steps: [
      {
        label: ['Report', 'Laporan'],
        text: [
          'A bulletin quotes a witness at a port. Two outlets translate the bulletin. Trace each article back to its observation.',
          'Buletin mengutip saksi di pelabuhan. Dua media menerjemahkannya. Telusuri tiap artikel sampai ke pengamatan awal.',
        ],
      },
      {
        label: ['Citation', 'Kutipan'],
        text: [
          'Three headlines still rest on one witness. Repetition can raise visibility without adding independent confirmation.',
          'Tiga judul masih bertumpu pada satu saksi. Pengulangan memperluas jangkauan tanpa menambah konfirmasi independen.',
        ],
      },
      {
        label: ['Witness', 'Saksi'],
        text: [
          'Seek a separately collected record, then align its location and time before comparing accounts.',
          'Cari catatan yang dikumpulkan terpisah lalu samakan lokasi dan waktu sebelum membandingkan.',
        ],
      },
    ],
    test: [
      'Four outlets cite one dock worker. An independently operated gate counter logs vehicles.',
      'Empat media mengutip satu pekerja dermaga. Alat terpisah di gerbang menghitung kendaraan.',
    ],
    answers: [
      ['The articles share one witness', 'Artikel memakai satu saksi'],
      ['The counter offers a separate observation', 'Alat memberi pengamatan terpisah'],
      ['Four witnesses confirm the story', 'Empat saksi mengonfirmasi cerita'],
    ],
    reason: [
      'Check what the counter measures. Vehicle counts can test a traffic claim but cannot identify motives.',
      'Periksa apa yang diukur. Jumlah kendaraan bisa menguji klaim lalu lintas tanpa mengungkap motif.',
    ],
  },
  {
    title: [
      'What would change your mind about a port delay?',
      'Bukti apa yang bisa mengubah penilaianmu tentang keterlambatan di pelabuhan?',
    ],
    steps: [
      {
        label: ['Queue', 'Antrean'],
        text: [
          'A queue forms after an inspection order. A storm hits the same day. Write a prediction for each cause.',
          'Antrean muncul setelah perintah inspeksi. Badai tiba hari yang sama. Susun prediksi untuk tiap sebab.',
        ],
      },
      {
        label: ['Weather', 'Cuaca'],
        text: [
          'The storm should slow exposed ports nearby. The order should mainly delay the cargo it covers.',
          'Badai mungkin memperlambat pelabuhan sekitar yang terpapar. Inspeksi terutama menunda muatan yang diperiksa.',
        ],
      },
      {
        label: ['Control port', 'Pelabuhan lain'],
        text: [
          'Compare similar ports before and after skies clear. Check whether delays persist only for inspected cargo.',
          'Bandingkan pelabuhan serupa sebelum dan setelah cuaca cerah. Cek apakah penundaan berlanjut hanya untuk muatan yang diperiksa.',
        ],
      },
    ],
    test: [
      'After calm returns, ordinary cargo moves normally at both ports. Inspected cargo still waits at A.',
      'Setelah cuaca tenang, muatan biasa lancar di kedua pelabuhan. Muatan yang diperiksa masih menunggu di A.',
    ],
    answers: [
      ['Inspections deserve closer study', 'Inspeksi perlu diteliti'],
      ['Weather alone fits less well', 'Cuaca saja kurang menjelaskan'],
      ['Deliberate sabotage is established', 'Sabotase disengaja terbukti'],
    ],
    reason: [
      'The remaining delay follows the inspection category. Evidence of intent would require a separate inquiry.',
      'Penundaan tersisa mengikuti kategori inspeksi. Bukti niat perlu penyelidikan terpisah.',
    ],
  },
  {
    title: [
      'Can an energy shock become a food shock?',
      'Bisakah guncangan energi memicu krisis pangan?',
    ],
    steps: [
      {
        label: ['Gas supply', 'Pasokan gas'],
        text: [
          'A nitrogen fertilizer producer buys gas under a fixed contract. Spot gas prices jump before the contract expires.',
          'Produsen pupuk nitrogen membeli gas dengan kontrak tetap. Harga pasar spot melonjak sebelum kontrak berakhir.',
        ],
      },
      {
        label: ['Fertilizer', 'Pupuk'],
        text: [
          'At renewal the plant may pay more. Farmers with prepaid fertilizer could avoid this season’s increase.',
          'Saat perpanjangan, biaya pabrik bisa naik. Petani yang sudah membayar pupuk bisa terhindar musim ini.',
        ],
      },
      {
        label: ['Harvest', 'Panen'],
        text: [
          'Trace purchase dates, application and yields before connecting a gas shock to food prices. Imports may cushion the effect.',
          'Telusuri waktu pembelian, pemupukan, dan hasil panen sebelum mengaitkan gas dengan harga pangan. Impor bisa meredam dampak.',
        ],
      },
    ],
    test: [
      'Gas costs rise in June. Farms have all fertilizer for this harvest. New orders begin in October.',
      'Biaya gas naik Juni. Pupuk untuk panen ini sudah lengkap. Pesanan baru dimulai Oktober.',
    ],
    answers: [
      ['October quotes matter', 'Penawaran Oktober penting'],
      ['Stocks cushion this crop', 'Stok melindungi tanaman ini'],
      ['June yields must fall', 'Hasil Juni pasti turun'],
    ],
    reason: [
      'A cost increase needs a route into farm decisions. Supplies already in hand can delay transmission.',
      'Kenaikan biaya perlu jalur ke keputusan petani. Persediaan yang ada bisa menunda dampak.',
    ],
  },
  {
    title: ['Which agreement survives a drought?', 'Kesepakatan mana yang bertahan saat kemarau?'],
    steps: [
      {
        label: ['Fixed quota', 'Kuota tetap'],
        text: [
          'A treaty promises 60 units downstream. Compare that with a rule releasing half the measured inflow.',
          'Perjanjian menjanjikan 60 satuan ke hilir. Bandingkan dengan aturan melepas separuh aliran masuk terukur.',
        ],
      },
      {
        label: ['Share', 'Proporsi'],
        text: [
          'At inflow 40 with no storage, 60 is impossible. A half share delivers 20, below a basic need of 25.',
          'Saat aliran 40 tanpa cadangan, 60 mustahil. Separuh aliran menghasilkan 20, di bawah kebutuhan dasar 25.',
        ],
      },
      {
        label: ['Floor', 'Batas dasar'],
        text: [
          'Test both feasibility and minimum needs. A drought clause can trigger review or outside supply before either side defaults.',
          'Uji kelayakan dan kebutuhan minimum. Klausul kemarau bisa memicu peninjauan atau pasokan luar sebelum terjadi pelanggaran.',
        ],
      },
    ],
    test: [
      'Inflow is 50 with no reserves. A fixed promise is 55. A half share must cover a need of 30.',
      'Aliran 50 tanpa cadangan. Janji tetap 55. Separuh aliran harus memenuhi kebutuhan 30.',
    ],
    answers: [
      ['The fixed promise is infeasible', 'Janji tetap tak mungkin dipenuhi'],
      ['The half share falls short by five', 'Separuh aliran kurang lima'],
      ['Both plans cover basic needs', 'Kedua rencana memenuhi kebutuhan dasar'],
    ],
    reason: [
      'A share adapts to supply but still leaves a gap. Compare 25 available with 30 needed.',
      'Proporsi menyesuaikan pasokan tetapi masih kurang. Bandingkan ketersediaan 25 dengan kebutuhan 30.',
    ],
  },
  {
    title: [
      'Would you change your briefing tomorrow?',
      'Apakah kamu akan merevisi analisis besok?',
    ],
    steps: [
      {
        label: ['Estimate', 'Perkiraan'],
        text: [
          'A memo predicts a shortage in five days if the port stays closed. Record the daily draw and the assumed stock.',
          'Memo memperkirakan kelangkaan dalam lima hari jika pelabuhan tetap tutup. Catat pemakaian harian dan asumsi stok.',
        ],
      },
      {
        label: ['Test', 'Uji'],
        text: [
          'Specify a revision trigger in advance. A verified delivery or a new stock count should change the estimate.',
          'Tentukan pemicu revisi sejak awal. Kiriman terverifikasi atau hitungan stok baru perlu mengubah perkiraan.',
        ],
      },
      {
        label: ['Revision', 'Revisi'],
        text: [
          'An audit doubles usable stocks. At unchanged demand the buffer doubles. Explain why the estimate moved and what remains unknown.',
          'Audit menggandakan stok siap pakai. Jika permintaan tetap, waktu aman berlipat dua. Jelaskan alasan revisi dan ketidakpastian tersisa.',
        ],
      },
    ],
    test: [
      'Today’s audit finds 48 usable units. Daily use is eight. A rumoured delivery has no confirmation.',
      'Audit hari ini menemukan 48 satuan siap pakai. Pemakaian harian delapan. Kabar kiriman belum terkonfirmasi.',
    ],
    answers: [
      ['Report six days at current use', 'Laporkan enam hari pada laju ini'],
      ['Recalculate on verified arrival', 'Hitung ulang saat kiriman terverifikasi'],
      ['Count the rumour as delivered', 'Hitung kabar sebagai kiriman masuk'],
    ],
    reason: [
      'Separate confirmed stock from a conditional scenario. The six-day estimate depends on unchanged use and no new supply.',
      'Pisahkan stok terkonfirmasi dari skenario bersyarat. Perkiraan enam hari bergantung pada pemakaian tetap tanpa pasokan baru.',
    ],
  },
]
