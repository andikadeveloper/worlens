import type { Pair } from './geopolitics.ts'
interface Problem {
  test: Pair
  // Two defensible claims followed by one overreach. Display order varies.
  answers: [Pair, Pair, Pair]
  reason: Pair
}
export interface Lesson extends Problem {
  title: Pair
  steps: { label: Pair; text: Pair }[]
  followUp: Problem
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
    followUp: {
      test: [
        'A railway and a road cross the same bridge. A landslide blocks the railway before the bridge. The road is clear.',
        'Rel dan jalan raya melewati jembatan yang sama. Longsor menutup rel sebelum jembatan. Jalan raya tetap terbuka.',
      ],
      answers: [
        ['Trucks can still cross', 'Truk masih bisa menyeberang'],
        ['A bridge closure would hit both routes', 'Penutupan jembatan akan memutus kedua jalur'],
        ['The landslide cuts both routes', 'Longsor memutus kedua jalur'],
      ],
      reason: [
        'Trace the disruption to its location. Only the bridge is shared.',
        'Lihat lokasi gangguan. Hanya jembatan yang dipakai bersama.',
      ],
    },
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
    followUp: {
      test: [
        'An old map assigns a bay to A. B now issues permits there. Negotiations over ownership continue.',
        'Peta lama menempatkan teluk di A. Kini B menerbitkan izin di sana. Kepemilikan masih dirundingkan.',
      ],
      answers: [
        ['B exercises some authority', 'B menjalankan sebagian wewenang'],
        ['The map records an earlier position', 'Peta mencatat posisi terdahulu'],
        ['Permits settle the maritime boundary', 'Izin menentukan batas laut'],
      ],
      reason: [
        'Permits show administration. Check the latest boundary agreement to assess title.',
        'Izin menunjukkan pengelolaan. Periksa perjanjian batas terbaru untuk menilai hak wilayah.',
      ],
    },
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
    followUp: {
      test: [
        'People in two states share a language. In a poll in one state, most speakers favor local autonomy within that state.',
        'Warga dua negara berbahasa sama. Dalam survei di satu negara, mayoritas penutur mendukung otonomi dalam negara itu.',
      ],
      answers: [
        ['The poll covers only one state', 'Survei hanya mencakup satu negara'],
        [
          'Self-rule can coexist with current borders',
          'Otonomi bisa berjalan tanpa mengubah batas',
        ],
        [
          'Most speakers in both states seek union',
          'Mayoritas penutur di kedua negara ingin bersatu',
        ],
      ],
      reason: [
        'A shared language says little about votes across the border. Autonomy can leave sovereignty intact.',
        'Kesamaan bahasa tak menjelaskan pilihan warga di seberang batas. Otonomi bisa tetap menjaga kedaulatan.',
      ],
    },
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
      'Two roads reach different ports through one border gate. A transit deal now limits crossings to mornings. The ports stay open all day.',
      'Dua jalan menuju pelabuhan berbeda melewati satu gerbang. Perjanjian transit kini hanya mengizinkan penyeberangan pagi. Pelabuhan buka sepanjang hari.',
    ],
    answers: [
      ['Both roads face the new limit', 'Kedua jalan terkena batas baru'],
      ['Negotiating longer gate hours could help', 'Perundingan jam gerbang bisa membantu'],
      ['Moving to the other port avoids the rule', 'Pindah pelabuhan menghindari aturan'],
    ],
    reason: [
      'Follow both routes to the gate. Its hours are set by the agreement even when the ports have space.',
      'Telusuri kedua jalur ke gerbang. Jamnya diatur perjanjian meski pelabuhan masih punya ruang.',
    ],
    followUp: {
      test: [
        'Two railways cross B to different harbours. B suspends grain permits for both. One harbour adds a berth.',
        'Dua rel melintasi B menuju pelabuhan berbeda. B menangguhkan izin gandum di kedua jalur. Satu pelabuhan menambah dermaga.',
      ],
      answers: [
        ['Both grain routes still need consent', 'Kedua jalur gandum masih perlu izin'],
        [
          'A transit waiver could restore access',
          'Pengecualian izin transit bisa memulihkan akses',
        ],
        ['The extra berth bypasses B', 'Dermaga baru melewati wilayah B tanpa izin'],
      ],
      reason: [
        'An extra berth helps only after the grain reaches the coast. Both routes cross the same jurisdiction.',
        'Dermaga tambahan berguna setelah gandum tiba di pantai. Kedua jalur berada di bawah aturan B.',
      ],
    },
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
    followUp: {
      test: [
        'A map groups all rates below 5% in yellow. Two districts are yellow. A third has no survey.',
        'Peta memberi warna kuning untuk angka di bawah 5%. Dua daerah berwarna kuning. Daerah ketiga belum disurvei.',
      ],
      answers: [
        ['Both surveyed rates are below 5%', 'Angka kedua daerah di bawah 5%'],
        ['The third rate is unknown', 'Angka daerah ketiga belum diketahui'],
        ['The two surveyed rates are equal', 'Angka kedua daerah sama'],
      ],
      reason: [
        'One color covers a range. A missing survey gives no value to compare.',
        'Satu warna mencakup rentang nilai. Tanpa survei, angka belum bisa dibandingkan.',
      ],
    },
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
    followUp: {
      test: [
        'A foreign-owned mill sells steel for 140. Ore costs 65 and other purchased inputs cost 25. Wages are paid locally.',
        'Pabrik asing menjual baja senilai 140. Bijih seharga 65 dan input lain 25. Upah dibayar secara lokal.',
      ],
      answers: [
        ['The mill adds 50 in value', 'Nilai tambah pabrik 50'],
        [
          'We need profit flows to assess local gains',
          'Aliran laba perlu ditelusuri untuk menilai manfaat lokal',
        ],
        ['All 50 goes to local workers', 'Semua 50 masuk ke pekerja lokal'],
      ],
      reason: [
        'Subtract purchased inputs. Wages and profits can go to different groups and countries.',
        'Kurangi input yang dibeli. Upah dan laba bisa mengalir ke kelompok dan negara berbeda.',
      ],
    },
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
    followUp: {
      test: [
        'A gas line usually supplies 12 units a day. During a three-day outage a terminal offers eight one-unit slots per day, five booked each day.',
        'Pipa gas memasok 12 unit per hari. Saat pipa mati tiga hari, terminal menyediakan delapan slot per hari untuk satu unit per slot. Lima sudah dipesan tiap hari.',
      ],
      answers: [
        ['Nine units can be rerouted', 'Sembilan unit bisa dialihkan'],
        ['27 units need another solution', '27 unit perlu solusi lain'],
        ['24 extra units fit at the terminal', 'Terminal bisa menampung 24 unit tambahan'],
      ],
      reason: [
        'Only three slots a day are free. Subtract nine from 36 exposed units.',
        'Hanya tiga slot per hari yang kosong. Kurangi sembilan dari 36 unit terdampak.',
      ],
    },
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
          'Fighting closes a border crossing. Trace each supplier’s route before counting how many can still reach the mill.',
          'Konflik menutup satu pos perbatasan. Telusuri jalur tiap pemasok sebelum menghitung berapa yang masih bisa mencapai penggilingan.',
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
          'A relief corridor may reopen one route. Compare its first delivery date with the day each neighbourhood runs out of bread.',
          'Koridor bantuan bisa membuka kembali satu jalur. Bandingkan hari kiriman pertama dengan hari tiap kawasan kehabisan roti.',
        ],
      },
    ],
    test: [
      'Border fighting cuts a bakery’s two flour routes for four days. Both use the same crossing. Stocks last six days at normal use.',
      'Konflik perbatasan memutus dua jalur tepung toko roti selama empat hari. Keduanya lewat pos yang sama. Stok cukup enam hari pada pemakaian biasa.',
    ],
    answers: [
      [
        'The bakery can maintain normal use for four days',
        'Pemakaian biasa bisa berlanjut empat hari',
      ],
      ['A safe second crossing would reduce exposure', 'Pos lain yang aman bisa mengurangi risiko'],
      [
        'The two routes already protect against this closure',
        'Dua jalur itu sudah melindungi dari penutupan ini',
      ],
    ],
    reason: [
      'Stocks buy time. Both routes still depend on security at one crossing.',
      'Stok memberi waktu. Kedua jalur masih bergantung pada keamanan satu pos.',
    ],
    followUp: {
      test: [
        'A blockade stops flour imports for five days. The capital has eight days of stocks. A border town has two and no open road to the capital.',
        'Blokade menghentikan impor tepung lima hari. Stok ibu kota cukup delapan hari. Kota perbatasan hanya punya dua hari dan jalan ke ibu kota ditutup.',
      ],
      answers: [
        ['The town faces the earlier shortage', 'Kota perbatasan lebih dulu kekurangan tepung'],
        ['A relief corridor could change the risk', 'Koridor bantuan bisa mengubah risiko'],
        ['The capital’s stock secures both places', 'Stok ibu kota menjamin pasokan keduanya'],
      ],
      reason: [
        'Food security depends on who can reach supplies during a blockade. A national stock count hides local gaps.',
        'Ketahanan pangan saat blokade bergantung pada akses. Stok nasional bisa menyamarkan kekurangan setempat.',
      ],
    },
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
    followUp: {
      test: [
        'A detour doubles a ship’s round trip from five to ten days. A second identical ship joins immediately. Both sail continuously for 20 days.',
        'Rute memutar menambah waktu pulang pergi dari lima ke sepuluh hari. Kapal kedua yang sama langsung bergabung. Keduanya berlayar terus selama 20 hari.',
      ],
      answers: [
        ['The fleet completes four trips', 'Armada menyelesaikan empat perjalanan'],
        ['The original schedule is feasible in volume', 'Volume angkutan semula bisa terpenuhi'],
        ['The cost per trip stays the same', 'Biaya per perjalanan tetap sama'],
      ],
      reason: [
        'Two ships making two trips each match one making four. Fuel and charter costs can still change.',
        'Dua kapal masing-masing dua kali menyamai satu kapal empat kali. Biaya bahan bakar dan sewa bisa berubah.',
      ],
    },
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
      'Upstream can buy power elsewhere. Downstream farms have no wells and need May water. The dam plans to shift May releases to August.',
      'Pihak hulu bisa membeli listrik dari tempat lain. Petani hilir tanpa sumur butuh air pada Mei. Bendungan akan menggeser pelepasan air Mei ke Agustus.',
    ],
    answers: [
      ['Farms have fewer alternatives in May', 'Petani punya lebih sedikit pilihan pada Mei'],
      ['A May minimum could protect planting', 'Batas minimum Mei bisa melindungi masa tanam'],
      [
        'An unchanged annual volume protects both sides equally',
        'Volume tahunan tetap melindungi kedua pihak secara setara',
      ],
    ],
    reason: [
      'Power can be replaced here. A missed planting window is harder to recover, so timing belongs in the agreement.',
      'Listrik bisa diganti. Waktu tanam yang terlewat lebih sulit dipulihkan sehingga jadwal perlu masuk kesepakatan.',
    ],
    followUp: {
      test: [
        'An upstream city needs winter power and has no other source. Farms below can use wells through summer. The city asks to delay releases.',
        'Kota di hulu hanya punya listrik dari bendungan untuk musim dingin. Petani di hilir bisa memakai sumur sepanjang musim panas. Kota meminta penundaan aliran.',
      ],
      answers: [
        ['Wells give farmers room to negotiate', 'Sumur memberi petani ruang berunding'],
        ['Winter supply matters to the city', 'Pasokan musim dingin penting bagi kota'],
        ['The city has the better fallback', 'Kota punya alternatif lebih baik'],
      ],
      reason: [
        'Compare each side’s next best option. Control of the dam and dependence on its timing are different questions.',
        'Bandingkan alternatif kedua pihak. Kendali bendungan dan ketergantungan pada jadwalnya adalah dua hal berbeda.',
      ],
    },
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
    followUp: {
      test: [
        'A border follows a rail concession signed in 1890. Warehouses grew around it in 1930. A new customs fee prompted a strike this year.',
        'Batas mengikuti konsesi rel tahun 1890. Gudang dibangun di sekitarnya pada 1930. Bea baru memicu mogok tahun ini.',
      ],
      answers: [
        ['The concession predates the warehouses', 'Konsesi mendahului gudang'],
        [
          'Existing facilities may make change costly',
          'Fasilitas lama bisa membuat perubahan mahal',
        ],
        ['The strike explains the original route', 'Mogok menjelaskan pilihan rute awal'],
      ],
      reason: [
        'Order the events, then separate why the route started from what keeps it in use.',
        'Urutkan peristiwa lalu bedakan asal rute dari alasan rute tetap dipakai.',
      ],
    },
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
      'A timber quota cuts local log prices. Mills buy logs and forest owners sell them. Both seek a meeting with the minister.',
      'Kuota kayu menurunkan harga lokal. Pabrik membeli kayu dari pemilik hutan. Keduanya ingin bertemu menteri.',
    ],
    answers: [
      ['Mills have a reason to defend the quota', 'Pabrik punya alasan mempertahankan kuota'],
      ['Owners have a reason to oppose it', 'Pemilik hutan punya alasan menolaknya'],
      ['The meeting requests prove collusion', 'Permintaan pertemuan membuktikan kolusi'],
    ],
    reason: [
      'Lower prices divide buyers and sellers. To assess influence, trace who secured changes to the policy.',
      'Harga rendah membedakan kepentingan pembeli dan penjual. Telusuri siapa yang berhasil mengubah kebijakan.',
    ],
    followUp: {
      test: [
        'A cotton export ban lowers local prices. Textile mills petition to extend it. Farmers demand its repeal.',
        'Larangan ekspor kapas menurunkan harga lokal. Pabrik tekstil meminta perpanjangan. Petani menuntut pencabutan.',
      ],
      answers: [
        ['Mills have a cost incentive to lobby', 'Biaya bahan baku mendorong lobi pabrik'],
        ['Farmers lose access to foreign bids', 'Petani kehilangan tawaran asing'],
        ['The petition proves who wrote the ban', 'Petisi membuktikan siapa penyusun larangan'],
      ],
      reason: [
        'A public position reveals an interest. Influence over the original decision needs records from that time.',
        'Sikap terbuka menunjukkan kepentingan. Pengaruh pada keputusan awal perlu bukti dari masa itu.',
      ],
    },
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
    followUp: {
      test: [
        'Two rivals use a mediation panel. A finds a new buyer. B still depends on A for a component.',
        'Dua negara rival memakai panel mediasi. A mendapat pembeli baru. B masih bergantung pada A untuk satu komponen.',
      ],
      answers: [
        ['A has a new exit option', 'A punya alternatif baru'],
        ['Mediation offers a channel for talks', 'Mediasi membuka jalur dialog'],
        ['The panel removes B’s dependence', 'Panel menghapus ketergantungan B'],
      ],
      reason: [
        'A place to talk can coexist with unequal costs of walking away.',
        'Forum dialog bisa berjalan meski biaya memutus hubungan berbeda.',
      ],
    },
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
    followUp: {
      test: [
        'Exports were 120, then 90, then 108. The ministry calls the latest year a recovery.',
        'Nilai ekspor 120, lalu 90, kemudian 108. Kementerian menyebut tahun terakhir sebagai pemulihan.',
      ],
      answers: [
        ['20% above the low', '20% di atas titik terendah'],
        ['10% below the start', '10% di bawah nilai awal'],
        ['18% above the low', '18% di atas titik terendah'],
      ],
      reason: [
        'The increase of 18 uses 90 as its base. The remaining gap of 12 uses 120.',
        'Kenaikan 18 memakai dasar 90. Selisih 12 dari awal memakai dasar 120.',
      ],
    },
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
    followUp: {
      test: [
        'After an embargo, targeted exports fall 12%. Exempt exports rise 4%, but they had grown faster for years before the embargo.',
        'Setelah embargo, ekspor sasaran turun 12%. Ekspor bebas embargo naik 4%, tetapi sejak lama tumbuh lebih cepat.',
      ],
      answers: [
        ['The observed gap is 16 percentage points', 'Selisih teramati 16 poin persentase'],
        ['Earlier trends weaken this comparison', 'Tren sebelumnya melemahkan perbandingan'],
        ['The embargo cost exactly 16%', 'Dampak embargo tepat 16%'],
      ],
      reason: [
        'A pre-existing divergence can continue without a new policy. Look for a closer comparison group.',
        'Perbedaan tren lama bisa berlanjut tanpa kebijakan baru. Cari kelompok pembanding yang lebih serupa.',
      ],
    },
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
    followUp: {
      test: [
        'At an ASEAN consultation, one member withholds consent. The chair proposes revised language. No other procedure has been set.',
        'Dalam konsultasi ASEAN, satu anggota belum setuju. Ketua mengusulkan redaksi baru. Belum ada prosedur lain.',
      ],
      answers: [
        ['Consultation may continue', 'Konsultasi bisa berlanjut'],
        ['The Summit can decide how to proceed', 'KTT bisa menentukan cara mengambil keputusan'],
        ['The chair’s edit alone adopts the text', 'Revisi ketua langsung mengesahkan naskah'],
      ],
      reason: [
        'Under Article 20, consultation and consensus are the basic rule. The Summit can decide how a specific decision will be made if consensus fails.',
        'Menurut Pasal 20, konsultasi dan konsensus adalah aturan dasar. Jika konsensus gagal, KTT bisa menentukan cara mengambil keputusan tertentu.',
      ],
    },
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
    followUp: {
      test: [
        'A treaty requires members to meet after a cyber incident. Funding a response needs a separate unanimous vote. One member objects to funding.',
        'Perjanjian mewajibkan rapat setelah insiden siber. Pendanaan memerlukan suara bulat tersendiri. Satu anggota menolak pendanaan.',
      ],
      answers: [
        ['The meeting is still required', 'Rapat tetap wajib'],
        ['Funding lacks approval', 'Pendanaan belum disetujui'],
        ['The objection cancels consultation', 'Keberatan membatalkan konsultasi'],
      ],
      reason: [
        'Read each clause separately. A veto on money leaves the duty to meet intact.',
        'Baca tiap pasal secara terpisah. Veto dana tetap menyisakan kewajiban rapat.',
      ],
    },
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
          'After a border crisis two governments agree to announce drills. Read the record of the talks. Did they limit troop numbers or just require notice?',
          'Usai krisis perbatasan, dua pemerintah sepakat mengumumkan latihan. Baca catatan perundingan. Apakah jumlah pasukan dibatasi atau pemberitahuan saja yang wajib?',
        ],
      },
      {
        label: ['Signal', 'Sinyal'],
        text: [
          'A neighbour sees troops moving. Compare earlier exercise logs with the new deployment before deciding what has changed.',
          'Negara tetangga melihat pergerakan pasukan. Bandingkan catatan latihan terdahulu dengan pengerahan baru untuk menilai perubahannya.',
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
      'After a crisis both states pledged to limit patrols. Previous logs show two per month on each side. A now runs six and calls them routine.',
      'Usai krisis kedua negara berjanji membatasi patroli. Catatan sebelumnya menunjukkan dua per bulan di tiap sisi. A kini melakukan enam dan menyebutnya rutin.',
    ],
    answers: [
      ['The logs challenge A’s account of routine', 'Catatan meragukan klaim rutinitas A'],
      ['Check the pledge for a numerical limit', 'Periksa batas angka dalam janji itu'],
      ['Six patrols prove a breach of the pledge', 'Enam patroli membuktikan pelanggaran janji'],
    ],
    reason: [
      'The old pattern supplies a baseline. To establish a violation you also need the actual terms.',
      'Pola lama memberi patokan. Untuk memastikan pelanggaran, periksa juga isi janji.',
    ],
    followUp: {
      test: [
        'Archives show both armies announced annual drills after a past crisis. This year one repeats the same drill without notice.',
        'Arsip menunjukkan kedua militer selalu mengumumkan latihan tahunan sejak krisis sebelumnya. Tahun ini satu pihak mengulang latihan tanpa pemberitahuan.',
      ],
      answers: [
        ['The exercise has precedent', 'Latihan serupa pernah dilakukan'],
        [
          'The break in notice may raise tensions',
          'Terputusnya pemberitahuan bisa memicu ketegangan',
        ],
        ['The drill itself is unprecedented', 'Latihan itu baru pertama kali terjadi'],
      ],
      reason: [
        'Historical records separate continuity in operations from a political change in signalling.',
        'Catatan sejarah membedakan kesinambungan operasi dari perubahan sinyal politik.',
      ],
    },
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
          'Trace canals and tributaries between the dam and farms. Compare gauges before and after each junction, then check the power meter separately.',
          'Telusuri kanal dan anak sungai antara bendungan dan ladang. Bandingkan debit sebelum dan sesudah tiap percabangan, lalu periksa meteran listrik secara terpisah.',
        ],
      },
    ],
    test: [
      'A dam promises summer releases to farms downstream. A canal diverts water between the dam and farms. Only the dam outlet is measured.',
      'Bendungan menjanjikan aliran musim panas ke petani hilir. Kanal mengalihkan air di antara keduanya. Hanya keluaran bendungan yang diukur.',
    ],
    answers: [
      ['The outlet records the release', 'Alat di keluaran mencatat pelepasan'],
      [
        'Measure after the diversion to check delivery',
        'Ukur setelah percabangan untuk memeriksa kiriman',
      ],
      ['All released water reaches the farms', 'Seluruh air yang dilepas sampai ke ladang'],
    ],
    reason: [
      'Follow the water past the canal. A second gauge at the farms tests how much arrived.',
      'Ikuti aliran melewati kanal. Pengukur kedua di ladang menunjukkan berapa banyak yang sampai.',
    ],
    followUp: {
      test: [
        'A tributary enters between an upstream dam and the border. A storm swells the tributary. The border gauge rises.',
        'Anak sungai bergabung di antara bendungan hulu dan perbatasan. Badai meningkatkan aliran anak sungai. Debit di perbatasan naik.',
      ],
      answers: [
        ['Runoff could explain the rise', 'Limpasan bisa menjelaskan kenaikan'],
        ['A gauge at the dam outlet would help', 'Pengukur di keluaran bendungan bisa membantu'],
        ['The rise proves a larger dam release', 'Kenaikan membuktikan pelepasan air lebih besar'],
      ],
      reason: [
        'Move the measurement above the junction to isolate the dam’s contribution.',
        'Ukur di atas pertemuan sungai untuk memisahkan kontribusi bendungan.',
      ],
    },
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
    followUp: {
      test: [
        'A town uses eight fuel units daily. It has 28 in storage. A bypass supplies six daily starting on day three.',
        'Kota memakai delapan unit bahan bakar per hari. Stok awal 28. Jalur alternatif memasok enam per hari mulai hari ketiga.',
      ],
      answers: [
        ['12 remain after day two', 'Tersisa 12 setelah hari kedua'],
        ['Stocks last through day eight', 'Stok cukup hingga akhir hari kedelapan'],
        ['Stocks cover 14 days', 'Stok cukup untuk 14 hari'],
      ],
      reason: [
        'Use 16 before the bypass opens. The remaining 12 cover six more daily gaps of two.',
        'Pakai 16 sebelum jalur dibuka. Sisa 12 menutup kekurangan dua per hari selama enam hari lagi.',
      ],
    },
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
      'A tanker can sail around a closed strait in three extra days. A pipeline to the far coast has room but starts inland with no link to the tanker.',
      'Kapal tanker bisa memutari selat tertutup dengan tambahan tiga hari. Pipa ke pantai seberang punya ruang tetapi bermula di darat tanpa sambungan ke kapal.',
    ],
    answers: [
      ['The detour uses extra ship time', 'Rute memutar memakan waktu kapal'],
      ['Access to the pipeline is the constraint', 'Akses ke pipa menjadi kendala'],
      [
        'Spare pipeline space lets this cargo bypass today',
        'Ruang pipa membuat muatan bisa dialihkan hari ini',
      ],
    ],
    reason: [
      'Trace the cargo to the entrance before counting available capacity.',
      'Telusuri akses muatan ke titik masuk sebelum menghitung kapasitas yang tersedia.',
    ],
    followUp: {
      test: [
        'A closed canal separates a mine from its usual port. A rail bypass starts on the port side. A longer road links the mine to a second port.',
        'Kanal tertutup memisahkan tambang dari pelabuhan utama. Rel alternatif berawal di sisi pelabuhan. Jalan lebih panjang menghubungkan tambang ke pelabuhan kedua.',
      ],
      answers: [
        ['The road connects to the mine', 'Jalan terhubung ke tambang'],
        ['Truck capacity now matters', 'Kapasitas truk kini penting'],
        ['Spare rail slots solve the crossing', 'Slot kereta kosong mengatasi penyeberangan'],
      ],
      reason: [
        'A bypass must be reachable from the cargo’s starting point. Then check how much it can carry.',
        'Jalur alternatif harus terjangkau dari asal muatan. Lalu periksa daya angkutnya.',
      ],
    },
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
    followUp: {
      test: [
        'A port contract guarantees the operator 80 in annual revenue. Fees bring in 55. The state covers the gap. Local traders get lower shipping costs.',
        'Kontrak pelabuhan menjamin pendapatan operator 80 per tahun. Tarif menghasilkan 55. Negara menutup selisihnya. Ongkos kirim pedagang lokal turun.',
      ],
      answers: [
        ['The public payment is 25', 'Pembayaran negara sebesar 25'],
        [
          'Traders can gain while taxpayers pay',
          'Pedagang bisa untung saat pembayar pajak menanggung biaya',
        ],
        ['The operator bears the full shortfall', 'Operator menanggung seluruh kekurangan'],
      ],
      reason: [
        'Read who guarantees the revenue. Freight savings and fiscal costs can occur together.',
        'Periksa siapa penjamin pendapatan. Penghematan ongkos dan biaya fiskal bisa terjadi bersamaan.',
      ],
    },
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
      'Nine islands draft a shipping rule. Adoption takes 12 votes. Three partners will join only if an exemption is added.',
      'Sembilan negara pulau menyusun aturan pelayaran. Pengesahan butuh 12 suara. Tiga mitra hanya akan bergabung jika ada pengecualian.',
    ],
    answers: [
      ['The islands shaped the agenda', 'Negara pulau membentuk agenda'],
      ['The exemption could secure a majority of 12', 'Pengecualian bisa menghasilkan 12 suara'],
      ['Drafting gives the islands enough votes alone', 'Penyusun punya cukup suara sendiri'],
    ],
    reason: [
      'Drafting sets the starting terms. The partners can trade their pivotal votes for a concession.',
      'Penyusun menentukan isi awal. Mitra bisa menukar suara penentu dengan konsesi.',
    ],
    followUp: {
      test: [
        'A council of 15 needs 11 votes. Five coastal states agree to oppose a text unless it includes flood insurance.',
        'Dewan beranggota 15 memerlukan 11 suara. Lima negara pesisir sepakat menolak naskah tanpa asuransi banjir.',
      ],
      answers: [
        ['The group can block adoption', 'Kelompok bisa menghalangi pengesahan'],
        [
          'They need allies to pass their own text',
          'Mereka perlu sekutu untuk meloloskan usul sendiri',
        ],
        ['They can enact insurance alone', 'Mereka bisa mengesahkan asuransi sendiri'],
      ],
      reason: [
        'Ten remaining votes fall short of 11. A blocking coalition still needs six partners to pass its alternative.',
        'Sepuluh suara tersisa kurang dari 11. Koalisi penghambat masih butuh enam mitra untuk mengesahkan alternatifnya.',
      ],
    },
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
      'A camp starts with 200 residents. A border office logs 60 entries, including 10 repeat entries. All 50 newcomers stay and 40 original residents leave.',
      'Kamp awalnya berisi 200 penghuni. Kantor perbatasan mencatat 60 kedatangan, termasuk 10 kedatangan ulang. Semua 50 pendatang baru menetap dan 40 penghuni awal pergi.',
    ],
    answers: [
      ['The resident count rises by 10', 'Penghuni bertambah 10'],
      ['The closing count is 210', 'Jumlah akhir 210'],
      ['The 60 entries mean 60 new residents', '60 kedatangan berarti 60 penghuni baru'],
    ],
    reason: [
      'Count each newcomer once. The office counts crossings while the camp counts people.',
      'Hitung tiap pendatang sekali. Kantor mencatat penyeberangan sedangkan kamp menghitung orang.',
    ],
    followUp: {
      test: [
        'A border office logs 120 entries. Twenty visitors entered twice each. Everyone else entered once. A shelter lists 75 residents that night.',
        'Petugas mencatat 120 kedatangan. Dua puluh orang masing-masing masuk dua kali. Sisanya sekali. Penampungan mencatat 75 penghuni malam itu.',
      ],
      answers: [
        ['100 distinct people entered', 'Ada 100 orang berbeda yang masuk'],
        ['The shelter counts a different population', 'Cakupan penghuni penampungan berbeda'],
        ['Exactly 25 people left the country', 'Tepat 25 orang meninggalkan negara'],
      ],
      reason: [
        'Remove 20 repeated entries. People can stay elsewhere, so the shelter cannot measure exits.',
        'Kurangi 20 catatan ganda. Orang bisa tinggal di tempat lain sehingga angka penghuni tak menunjukkan jumlah yang keluar.',
      ],
    },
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
    followUp: {
      test: [
        'Per identical panel, assembly emissions fall by nine and shipping rises by five. The new supplier has no mining records.',
        'Per panel yang sama, emisi perakitan turun sembilan dan pengiriman naik lima. Pemasok baru tak punya catatan pertambangan.',
      ],
      answers: [
        ['Reported stages save four units', 'Tahap yang dilaporkan menghemat empat unit'],
        ['Mining could reverse that result', 'Pertambangan bisa membalikkan hasil'],
        ['Full supply chain savings are four', 'Penghematan seluruh rantai pasok sebesar empat'],
      ],
      reason: [
        'The observed balance covers two stages. A mining increase above four would outweigh it if other stages stayed fixed.',
        'Selisih teramati mencakup dua tahap. Kenaikan emisi tambang di atas empat akan menghapusnya jika tahap lain tetap.',
      ],
    },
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
    followUp: {
      test: [
        'A minister cites a satellite image. Two newspapers reproduce it. A separate customs ledger logs shipments but omits their contents.',
        'Menteri mengutip citra satelit. Dua koran memuat ulang citra itu. Buku bea cukai terpisah mencatat pengiriman tanpa rincian isi.',
      ],
      answers: [
        ['The papers share a source', 'Kedua koran memakai sumber yang sama'],
        ['The ledger can corroborate movement', 'Catatan bisa menguatkan adanya pengiriman'],
        ['The ledger confirms the cargo type', 'Catatan memastikan jenis muatan'],
      ],
      reason: [
        'Independence and relevance are separate tests. A second record can confirm movement while leaving the cargo unidentified.',
        'Kemandirian dan relevansi perlu diuji terpisah. Catatan kedua bisa menguatkan pengiriman meski isinya belum diketahui.',
      ],
    },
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
      'After calm returns, ordinary cargo moves normally at both ports. Inspected cargo still waits at A. Only A changed its inspection rule.',
      'Setelah cuaca tenang, muatan biasa lancar di kedua pelabuhan. Muatan yang diperiksa masih tertahan di A. Hanya A yang mengubah aturan inspeksi.',
    ],
    answers: [
      ['Check inspection times before the change', 'Periksa durasi inspeksi sebelum perubahan'],
      ['Weather alone fits less well', 'Cuaca saja kurang menjelaskan pola'],
      [
        'Current delays measure the exact cost of the rule',
        'Penundaan kini mengukur tepat dampak aturan',
      ],
    ],
    reason: [
      'Targeted delays point to inspection. Compare previous waits and cargo mix before attributing the full change.',
      'Pola penundaan mengarah ke inspeksi. Bandingkan antrean sebelumnya dan jenis muatan sebelum menilai seluruh dampak.',
    ],
    followUp: {
      test: [
        'A strike ends as a new permit rule starts. At two comparable crossings, only trucks needing the permit remain delayed. The rule applies at both.',
        'Mogok berakhir saat aturan izin baru berlaku. Di dua perlintasan serupa, hanya truk wajib izin yang masih tertunda. Aturan berlaku di keduanya.',
      ],
      answers: [
        ['The pattern fits permit delays', 'Pola sesuai dengan hambatan izin'],
        ['Check earlier waits for those trucks', 'Periksa waktu tunggu truk itu sebelumnya'],
        [
          'One crossing is an untreated control',
          'Satu perlintasan bebas aturan sebagai pembanding',
        ],
      ],
      reason: [
        'Both crossings adopted the rule. Compare truck groups over time to check for pre-existing delays.',
        'Kedua perlintasan menerapkan aturan. Bandingkan kelompok truk dari waktu ke waktu untuk memeriksa keterlambatan lama.',
      ],
    },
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
    followUp: {
      test: [
        'Imported gas prices double. A fertilizer plant has a fixed gas price until July. Farms must order in August for October planting.',
        'Harga gas impor berlipat dua. Harga gas pabrik pupuk tetap sampai Juli. Petani harus memesan pada Agustus untuk tanam Oktober.',
      ],
      answers: [
        ['Renewal terms affect planting costs', 'Syarat perpanjangan memengaruhi biaya tanam'],
        ['August orders may transmit the shock', 'Pesanan Agustus bisa meneruskan guncangan'],
        ['October food prices must double', 'Harga pangan Oktober pasti berlipat dua'],
      ],
      reason: [
        'Check the gas contract, fertilizer quote and crop response in order. Gas is only one input.',
        'Periksa kontrak gas, harga pupuk, lalu respons tanaman. Gas hanya satu input.',
      ],
    },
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
      'Inflow is 50 with no reserves. A treaty promises 55. An alternative gives half the inflow and triggers talks below a minimum need of 30.',
      'Aliran 50 tanpa cadangan. Perjanjian menjanjikan 55. Alternatif memberi separuh aliran dan memicu perundingan bila kebutuhan minimum 30 tak terpenuhi.',
    ],
    answers: [
      ['The fixed promise is infeasible', 'Janji tetap mustahil dipenuhi'],
      [
        'The shared rule triggers talks over a gap of five',
        'Aturan bagi hasil memicu perundingan atas kekurangan lima',
      ],
      [
        'Talks automatically supply the missing five',
        'Perundingan otomatis memasok kekurangan lima',
      ],
    ],
    reason: [
      'Half delivers 25. A review clause gives both sides a procedure, but they still need water or demand cuts.',
      'Separuh memberi 25. Klausul peninjauan menyediakan prosedur, tetapi kedua pihak masih perlu air atau pengurangan pemakaian.',
    ],
    followUp: {
      test: [
        'A pact allocates half of measured inflow downstream. Below 20 units delivered, joint emergency purchases start. Inflow is 36. Only the upstream side reads the gauge.',
        'Pakta memberi hilir separuh aliran terukur. Jika kiriman di bawah 20 unit, pembelian darurat bersama dimulai. Aliran 36. Hanya pihak hulu membaca alat ukur.',
      ],
      answers: [
        ['The emergency clause applies', 'Klausul darurat berlaku'],
        ['Joint readings would aid verification', 'Pembacaan bersama memudahkan verifikasi'],
        ['The pact guarantees 20 from the river', 'Pakta menjamin 20 dari sungai'],
      ],
      reason: [
        'The river supplies 18. The clause triggers purchases, and shared readings let both parties verify the trigger.',
        'Sungai memasok 18. Klausul memicu pembelian dan pembacaan bersama membantu kedua pihak memeriksa pemicunya.',
      ],
    },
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
          'A governor promises trade will resume by Friday. Reconstruct the timeline. An old agreement opened the port, but a later amendment required inspections.',
          'Gubernur menjanjikan perdagangan pulih pada Jumat. Susun urutannya. Perjanjian lama membuka pelabuhan, tetapi amendemen berikutnya mewajibkan inspeksi.',
        ],
      },
      {
        label: ['Test', 'Uji'],
        text: [
          'A photo shows a ship unloading. It could be exempt relief cargo. Which record would distinguish an exception from a general reopening?',
          'Foto menunjukkan kapal membongkar muatan. Bisa jadi itu bantuan yang dikecualikan. Dokumen apa yang membedakan pengecualian dari pembukaan umum?',
        ],
      },
      {
        label: ['Revision', 'Revisi'],
        text: [
          'A customs log now confirms one commercial delivery. Revise the briefing to include that crossing. Check the current rules before predicting regular service.',
          'Catatan bea cukai kini memastikan satu pengiriman niaga. Tambahkan pengiriman itu dalam laporan. Periksa aturan terbaru sebelum memprediksi layanan rutin.',
        ],
      },
    ],
    test: [
      'A 1995 treaty opened a rail border. A 2018 protocol suspended freight until a joint vote. A minister announces reopening. Records show a passenger train and no vote yet.',
      'Perjanjian 1995 membuka perbatasan rel. Protokol 2018 menangguhkan angkutan barang hingga pemungutan suara bersama. Menteri mengumumkan pembukaan. Catatan menunjukkan kereta penumpang dan belum ada pemungutan suara.',
    ],
    answers: [
      ['The later rule still limits freight', 'Aturan baru masih membatasi angkutan barang'],
      [
        'Check the vote and freight logs separately',
        'Periksa hasil suara dan catatan barang terpisah',
      ],
      ['The passenger train confirms freight access', 'Kereta penumpang memastikan akses barang'],
    ],
    reason: [
      'The protocol changed the earlier right. A vote would change formal access. A freight manifest would show whether goods actually crossed.',
      'Protokol mengubah hak lama. Hasil suara akan mengubah izin resmi. Manifes barang menunjukkan apakah muatan benar-benar melintas.',
    ],
    followUp: {
      test: [
        'A 1980 treaty opened both passes. A 2010 amendment restricted the east pass to relief convoys. A minister claims full reopening. New logs show only aid trucks in the east.',
        'Perjanjian 1980 membuka dua jalur. Amendemen 2010 membatasi jalur timur untuk bantuan. Menteri mengklaim pembukaan penuh. Catatan baru di timur hanya memuat truk bantuan.',
      ],
      answers: [
        ['Aid traffic fits the amendment', 'Truk bantuan sesuai amendemen'],
        ['Seek a later order or commercial crossing', 'Cari aturan baru atau lintasan niaga'],
        ['The logs confirm the minister’s full claim', 'Catatan membenarkan seluruh klaim menteri'],
      ],
      reason: [
        'The same traffic fits both accounts. A new order tests the rule and a commercial crossing tests its implementation.',
        'Lalu lintas itu cocok dengan kedua versi. Aturan baru menguji dasar kebijakan dan lintasan niaga menguji pelaksanaannya.',
      ],
    },
  },
]
