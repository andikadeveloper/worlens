import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'port-directory',
    'hub',
    ['Singapore: three sailings, two destinations', 'Singapura: tiga keberangkatan, dua tujuan'],
    [
      'Singapore’s transport ministry describes connections with more than 600 ports. What would you count to check a map of those connections?',
      'Kementerian Perhubungan Singapura menyebut adanya koneksi dengan lebih dari 600 pelabuhan. Apa yang perlu dihitung untuk memeriksa peta jaringan itu?',
    ],
    [
      'A container can change ships in Singapore on its way to another country. A map of reachable ports and a list of the next stops of departing ships could therefore answer different questions. Consider a fictional departure board for one morning: next stops A, B and A again.',
      'Peti kemas bisa berpindah kapal di Singapura dalam perjalanan ke negara lain. Jadi, peta pelabuhan yang bisa dijangkau dan daftar persinggahan berikutnya bisa menjawab pertanyaan berbeda. Pada papan keberangkatan rekaan untuk satu pagi, tujuan singgah berikutnya bagi tiga kapal berturut-turut adalah A, B, dan A.',
    ],
    [
      'Draw a dot for each distinct next stop. Mark each departure with a stroke beside its dot. Write a caption giving both counts and the time window. Underneath, explain why this sample cannot establish how often ships sail to each port in the ministry’s network.',
      'Buat satu titik untuk setiap pelabuhan singgah berikutnya yang berbeda. Beri satu garis di samping titiknya untuk setiap keberangkatan. Tulis keterangan berisi kedua jumlah dan waktu pengamatan. Jelaskan mengapa sampel ini belum cukup untuk menentukan frekuensi pelayaran ke tiap pelabuhan dalam jaringan tadi.',
    ],
    [
      [
        [
          'What is the smallest port count consistent with Singapore’s figure of more than 600 connections to distinct ports?',
          'Berapa jumlah pelabuhan paling sedikit yang sesuai dengan keterangan bahwa Singapura terhubung ke lebih dari 600 pelabuhan?',
        ],
        ['601 ports', '601 pelabuhan'],
        ['600 ports', '600 pelabuhan'],
        [
          'The wording excludes 600 but leaves the exact count open.',
          'Frasa lebih dari mengecualikan angka 600 tanpa menyebut jumlah pastinya.',
        ],
      ],
      [
        [
          'How many distinct next stops appear on a mock Singapore board listing A, B, A?',
          'Berapa banyak tujuan persinggahan berbeda pada papan simulasi Singapura bertuliskan A, B, A?',
        ],
        ['Two ports', 'Dua pelabuhan'],
        ['Three ports', 'Tiga pelabuhan'],
        [
          'The second trip to A adds a departure to the tally but no new dot to the map.',
          'Pelayaran kedua ke A menambah jumlah keberangkatan, tetapi titik di peta tetap sama.',
        ],
      ],
      [
        [
          'What would help check weekly sailing frequency from Singapore to one port?',
          'Data apa yang membantu memeriksa frekuensi pelayaran mingguan dari Singapura ke satu pelabuhan?',
        ],
        ['Dated departures by destination', 'Keberangkatan per tujuan beserta tanggalnya'],
        ['A directory of connected ports', 'Daftar pelabuhan yang terhubung'],
        [
          'A directory lists places. Dates let you group repeated trips to the same place by week.',
          'Daftar hanya memuat tempat. Dengan tanggal, kita bisa mengelompokkan pelayaran ke tempat yang sama per minggu.',
        ],
      ],
    ],
  ],
  [
    'smelter-fractions',
    'smelters',
    ['Two percentages for 21 construction sites', 'Dua persentase untuk 21 proyek pembangunan'],
    [
      'In early 2025 Indonesia had 44 nickel smelters in operation and 21 under construction. Can those 21 be both about a third and nearly half?',
      'Pada awal 2025, 44 pabrik peleburan nikel di Indonesia sudah beroperasi dan 21 masih dibangun. Bagaimana mungkin 21 itu sekaligus sekitar sepertiga dan hampir separuh?',
    ],
    [
      'The US Energy Information Administration distinguishes plants processing ore from those still being built. An editor comparing construction sites with operating plants needs a different denominator from one describing the mix of the two groups. Neither count measures tonnes of nickel.',
      'Badan Informasi Energi AS membedakan pabrik yang sudah mengolah bijih dari yang masih dibangun. Penyunting yang membandingkan jumlah proyek dengan pabrik aktif perlu memakai pembagi berbeda dari penyunting yang mengulas komposisi kedua kelompok. Keduanya tidak mengukur tonase nikel.',
    ],
    [
      'Sketch a bar with adjoining sections for 44 and 21. Bracket the whole bar for the first comparison and only the operating section for the second. Divide 21 by each bracketed number. Round to whole percentages and write a separate headline for each result.',
      'Gambar satu batang dengan dua bagian berukuran 44 dan 21. Untuk perbandingan pertama, tandai seluruh batang dengan kurung. Untuk yang kedua, tandai bagian pabrik aktif saja. Bagi 21 dengan tiap angka dalam kurung. Bulatkan ke persen terdekat dan buat judul untuk tiap hasil.',
    ],
    [
      [
        [
          'What share of the two reported groups of Indonesian nickel smelters was under construction in early 2025?',
          'Dari gabungan kedua kelompok pabrik peleburan nikel Indonesia pada awal 2025, berapa bagian yang masih dibangun?',
        ],
        ['About 32%', 'Sekitar 32%'],
        ['About 48%', 'Sekitar 48%'],
        [
          'Both groups belong in the total: 21 divided by 65 is about 0.32.',
          'Kedua kelompok masuk dalam jumlah keseluruhan: 21 dibagi 65 hasilnya sekitar 0,32.',
        ],
      ],
      [
        [
          'What does dividing 21 construction sites by 44 operating nickel smelters in early 2025 compare?',
          'Apa arti hasil pembagian 21 proyek dengan 44 pabrik peleburan nikel aktif pada awal 2025?',
        ],
        ['Projects relative to active plants', 'Jumlah proyek dibanding pabrik aktif'],
        ['Projects as a share of both groups', 'Porsi proyek dari gabungan kedua kelompok'],
        [
          'The 44 excludes construction sites. The ratio is roughly 48 projects per 100 active plants, expressed on a common scale.',
          'Angka 44 tidak mencakup proyek. Jika disetarakan, rasionya sekitar 48 proyek per 100 pabrik aktif.',
        ],
      ],
      [
        [
          'What extra evidence would establish how much nickel the operating plants actually produced?',
          'Bukti tambahan apa yang menunjukkan jumlah nikel yang benar-benar dihasilkan pabrik aktif?',
        ],
        ['Output records for the period', 'Catatan produksi selama periode itu'],
        ['Planned capacity at each site', 'Kapasitas rencana di tiap lokasi'],
        [
          'Planned capacity describes potential output. Production records show how much metal came out.',
          'Kapasitas rencana menunjukkan potensi produksi. Catatan produksi menunjukkan jumlah logam yang dihasilkan.',
        ],
      ],
    ],
  ],
  [
    'match-the-gauge',
    'river',
    ['Which gauge can check a Mekong forecast?', 'Pos mana yang bisa menguji prakiraan Mekong?'],
    [
      'A river reading at Phnom Penh helps track water heading toward Vietnam’s delta. Can that reading also settle whether a forecast for the delta was accurate?',
      'Pengukuran muka air di Phnom Penh membantu melacak aliran menuju delta di Vietnam. Bisakah hasil itu sekaligus memastikan ketepatan prakiraan untuk delta?',
    ],
    [
      'The Mekong River Commission prepares forecasts that national agencies circulate. Trace a fictional practice bulletin: a morning observation in Cambodia informs a forecast of an evening rise at a named delta station. The agency notes when it sent the bulletin. These records concern different places or different events.',
      'Komisi Sungai Mekong menyusun prakiraan yang disebarkan oleh instansi nasional. Telusuri buletin latihan rekaan ini: pengamatan pagi di Kamboja menjadi bahan prakiraan kenaikan muka air malam hari di satu pos tertentu di delta. Instansi mencatat waktu pengiriman buletin. Tempat atau peristiwa yang dicatat berbeda.',
    ],
    [
      'On paper, label each record as input, prediction or delivery step. Complete the test by naming the two readings needed to check a rise since morning at the delta station. Add a separate question you would ask a farmer about receiving the bulletin.',
      'Di kertas, tandai tiap catatan sebagai bahan prakiraan, prediksi, atau tahap penyampaian. Sebutkan dua hasil ukur yang dibutuhkan untuk memeriksa kenaikan sejak pagi di pos delta itu. Tambahkan pertanyaan tersendiri kepada petani tentang penerimaan buletin.',
    ],
    [
      [
        [
          'What role does the Phnom Penh reading play in the practice forecast for Vietnam’s delta?',
          'Apa peran hasil ukur Phnom Penh dalam latihan prakiraan untuk delta di Vietnam?',
        ],
        ['An upstream observation', 'Pengamatan di hulu'],
        ['A downstream outcome', 'Hasil pengamatan di hilir'],
        [
          'The Cambodian reading helps anticipate what may happen later at the Vietnamese station.',
          'Pengukuran di Kamboja membantu memperkirakan apa yang mungkin terjadi kemudian di pos Vietnam.',
        ],
      ],
      [
        [
          'How would you verify a predicted rise since morning at a particular delta station?',
          'Bagaimana cara menguji prakiraan kenaikan sejak pagi di satu pos tertentu di delta?',
        ],
        ['Compare morning and evening there', 'Bandingkan pagi dan malam di pos itu'],
        ['Compare both stations that evening', 'Bandingkan kedua pos pada malam itu'],
        [
          'A change over time needs a starting level at the same place. Two stations give a spatial comparison.',
          'Perubahan dari waktu ke waktu perlu acuan awal di tempat yang sama. Dua pos memberi perbandingan antarlokasi.',
        ],
      ],
      [
        [
          'Which record would check whether a Mekong bulletin reached a farmer before evening?',
          'Catatan apa yang bisa memastikan buletin Mekong sampai ke petani sebelum malam?',
        ],
        ['A timed reply from the farmer', 'Balasan petani yang tercatat waktunya'],
        ['A timed entry in the dispatch log', 'Entri waktu dalam catatan pengiriman'],
        [
          'A reply acknowledging the bulletin shows receipt by that time. A dispatch time only dates the sender’s action.',
          'Balasan yang mengonfirmasi penerimaan menunjukkan buletin sudah sampai saat itu. Waktu pengiriman hanya mencatat tindakan pengirim.',
        ],
      ],
    ],
  ],
  [
    'missed-sailing',
    'hub',
    ['One extra hour on the Singapore dock', 'Satu jam tambahan di dermaga Singapura'],
    [
      'A furniture container changes ships in Singapore. In this fictional timetable, an extra hour of handling could delay its departure by six hours.',
      'Peti kemas berisi perabot berganti kapal di Singapura. Dalam jadwal rekaan ini, tambahan satu jam untuk bongkar muat bisa menunda keberangkatan hingga enam jam.',
    ],
    [
      'Transhipment connects the trip into port with a second voyage. For this exercise the box arrives at 09:00 and takes two hours to transfer. Ships leave at 11:00 and 17:00. Assume a box ready exactly at departure can sail and both ships have space.',
      'Alih muat menghubungkan pelayaran masuk dengan pelayaran berikutnya. Dalam latihan ini, peti kemas tiba pukul 09.00 dan perlu dua jam untuk berpindah kapal. Kapal berangkat pukul 11.00 dan 17.00. Anggap kedua kapal masih punya ruang dan peti kemas yang siap tepat saat keberangkatan boleh ikut.',
    ],
    [
      'Draw both departures on a clock face. Mark when the box is ready, then change the transfer to three hours. For each version note the earliest sailing and the wait after handling. Work backward to find the latest arrival that still catches the first ship with slower handling.',
      'Tandai kedua keberangkatan pada gambar jam. Tandai kapan peti kemas siap, lalu ubah waktu alih muat menjadi tiga jam. Catat keberangkatan paling awal dan waktu tunggu setelah alih muat untuk tiap skenario. Hitung mundur batas waktu tiba agar peti kemas masih bisa ikut kapal pertama jika alih muat lebih lama.',
    ],
    [
      [
        [
          'In the dock exercise, when can a 09:00 arrival sail after a two-hour transfer if readiness at departure counts?',
          'Dalam latihan dermaga, kapan peti kemas yang tiba pukul 09.00 dan dipindahkan selama dua jam bisa berangkat jika boleh siap tepat saat kapal berangkat?',
        ],
        ['On the 11:00 sailing', 'Dengan kapal pukul 11.00'],
        ['On the 17:00 sailing only', 'Baru dengan kapal pukul 17.00'],
        [
          'The box is ready at 11:00. The exercise allows equality, leaving no spare time.',
          'Peti kemas siap pukul 11.00. Aturan latihan mengizinkan waktu yang persis sama, tanpa sisa waktu.',
        ],
      ],
      [
        [
          'How long does a box ready at noon wait for a mock 17:00 sailing after missing the 11:00 ship?',
          'Berapa lama peti kemas yang siap pukul 12.00 menunggu kapal pukul 17.00 setelah tertinggal kapal pukul 11.00 dalam simulasi?',
        ],
        ['Five hours', 'Lima jam'],
        ['Six hours', 'Enam jam'],
        [
          'Six hours separate the departures. The first of those hours went into finishing the transfer.',
          'Jarak antarkeberangkatan enam jam. Satu jam pertama masih dipakai untuk menyelesaikan alih muat.',
        ],
      ],
      [
        [
          'What is the latest arrival for a three-hour transfer ending by 11:00 in the Singapore exercise?',
          'Dalam latihan Singapura, paling lambat pukul berapa peti kemas harus tiba jika alih muat tiga jam harus selesai pukul 11.00?',
        ],
        ['At 08:00', 'Pukul 08.00'],
        ['At 09:00', 'Pukul 09.00'],
        [
          'Subtract the full three hours from the sailing time. A 09:00 arrival worked under the shorter transfer.',
          'Kurangi waktu keberangkatan dengan tiga jam penuh. Kedatangan pukul 09.00 hanya cukup untuk alih muat yang lebih singkat.',
        ],
      ],
    ],
  ],
  [
    'energy-ceiling',
    'smelters',
    ['When a sixth batch no longer fits', 'Saat energi tak lagi cukup untuk enam kali peleburan'],
    [
      'In a simulation of an Indonesian nickel smelter, enough ore for six batches need not mean enough energy to process them.',
      'Dalam simulasi pabrik peleburan nikel di Indonesia, bijih untuk enam kali peleburan belum tentu bisa diolah seluruhnya jika energi terbatas.',
    ],
    [
      'Expanding mineral smelting, especially nickel, contributed to rising Indonesian coal demand. Try a fictional plant budget, not an estimate of actual coal use. One shift has 24 energy units and ore for six equal batches. Each batch needs four units at first. Revise that estimate to six units.',
      'Perluasan peleburan mineral, terutama nikel, ikut meningkatkan kebutuhan batu bara Indonesia. Gunakan anggaran energi pabrik rekaan ini, bukan taksiran konsumsi batu bara sebenarnya. Satu giliran kerja mendapat 24 satuan energi dan bijih untuk enam kali peleburan dengan jumlah yang sama. Kebutuhan tiap peleburan awalnya ditaksir empat satuan, lalu direvisi menjadi enam.',
    ],
    [
      'Make a row of six boxes. Fill each with the required energy until the budget runs out. Repeat with the revised estimate. Write a shift plan showing how many complete batches to schedule and the extra energy needed to restore the original plan.',
      'Gambar enam kotak berjajar. Isi tiap kotak dengan jatah energi yang diperlukan sampai anggaran habis. Ulangi dengan taksiran baru. Buat jadwal yang menunjukkan berapa kali peleburan bisa dituntaskan dan berapa tambahan energi agar rencana semula bisa terlaksana.',
    ],
    [
      [
        [
          'How many complete batches fit a mock shift with 24 energy units at six units per batch and ore for six?',
          'Dalam simulasi dengan 24 satuan energi, kebutuhan enam satuan per peleburan, dan bijih untuk enam kali, berapa kali peleburan bisa selesai?',
        ],
        ['Four batches', 'Empat kali'],
        ['Six batches', 'Enam kali'],
        [
          'Dividing 24 by six gives four. Ore for the remaining two batches must wait for energy.',
          'Hasil pembagian 24 dengan enam adalah empat. Bijih untuk dua peleburan berikutnya masih harus menunggu pasokan energi.',
        ],
      ],
      [
        [
          'How much extra energy beyond 24 units would six batches at six units each require in the exercise?',
          'Dalam latihan, berapa tambahan di luar 24 satuan energi untuk enam kali peleburan yang masing-masing perlu enam satuan?',
        ],
        ['Twelve units', 'Dua belas satuan'],
        ['Thirty-six units', 'Tiga puluh enam satuan'],
        [
          'The whole shift needs 36 units. Subtract the 24 already available to find the shortfall.',
          'Kebutuhan seluruh giliran kerja 36 satuan. Kurangi dengan 24 yang sudah tersedia untuk mencari kekurangannya.',
        ],
      ],
      [
        [
          'What would identify how much of a particular smelter’s energy came from coal?',
          'Apa yang bisa menunjukkan berapa banyak energi suatu pabrik peleburan yang berasal dari batu bara?',
        ],
        ['Plant energy records by source', 'Catatan energi pabrik menurut sumbernya'],
        ['The national coal demand trend', 'Tren kebutuhan batu bara nasional'],
        [
          'A national increase partly linked to smelting does not specify the fuel mix at one plant.',
          'Kenaikan nasional yang sebagian dipicu peleburan tidak merinci bauran energi di satu pabrik.',
        ],
      ],
    ],
  ],
  [
    'warning-clock',
    'river',
    ['The noon deadline on the Mekong', 'Tenggat tengah hari di Mekong'],
    [
      'In a fictional Mekong warning exercise, two farm groups get the same practice bulletin. Only one has time to finish a two-hour checklist by noon.',
      'Dalam latihan peringatan Mekong rekaan, dua kelompok tani menerima buletin latihan yang sama. Hanya satu kelompok yang sempat menuntaskan daftar kegiatan dua jam paling lambat pukul 12.00.',
    ],
    [
      'National agencies relay forecasts prepared by the Mekong River Commission. In the drill, an agency sends a notice at 09:00. One group receives it at 09:30, the other at 10:15. Both can start immediately on receipt. Noon is a classroom deadline, not a flood prediction.',
      'Instansi nasional meneruskan prakiraan Komisi Sungai Mekong. Dalam simulasi, instansi mengirim pemberitahuan pukul 09.00. Kelompok pertama menerimanya pukul 09.30, kelompok kedua pukul 10.15. Keduanya bisa langsung mulai. Pukul 12.00 adalah tenggat latihan, bukan prakiraan waktu banjir.',
    ],
    [
      'Draw a line for each group from sending to the deadline. Shade the part lost in delivery and circle the latest workable receipt time. Now assume the second group receives the notice 15 minutes sooner. Decide whether that change suffices and state the margin.',
      'Tarik garis untuk tiap kelompok dari waktu pengiriman sampai tenggat. Arsir waktu yang tersita untuk penyampaian dan lingkari batas akhir penerimaan agar kegiatan bisa selesai. Andaikan kelompok kedua menerima pesan 15 menit lebih awal. Tentukan apakah perubahan itu cukup dan hitung sisa waktunya.',
    ],
    [
      [
        [
          'How much preparation time remains from 09:30 to noon in the Mekong exercise?',
          'Berapa waktu persiapan sejak pukul 09.30 sampai pukul 12.00 dalam latihan Mekong?',
        ],
        ['150 minutes', '150 menit'],
        ['180 minutes', '180 menit'],
        [
          'The first 30 minutes after the 09:00 dispatch elapsed before the group received the message.',
          'Setengah jam pertama setelah pengiriman pukul 09.00 berlalu sebelum kelompok menerima pesan.',
        ],
      ],
      [
        [
          'How late would a two-hour drill task starting at 10:15 finish against a noon deadline?',
          'Berapa lama keterlambatan tugas latihan dua jam yang dimulai pukul 10.15 dengan tenggat pukul 12.00?',
        ],
        ['15 minutes late', 'Terlambat 15 menit'],
        ['45 minutes late', 'Terlambat 45 menit'],
        [
          'The task ends at 12:15. The 45 minutes between the two receipt times measure a different gap.',
          'Tugas selesai pukul 12.15. Selisih 45 menit adalah jarak antara waktu penerimaan kedua kelompok.',
        ],
      ],
      [
        [
          'What margin does a 10:00 start leave for a two-hour checklist due by noon in the drill?',
          'Berapa sisa waktu jika kegiatan latihan dua jam dimulai pukul 10.00 dan harus selesai paling lambat pukul 12.00?',
        ],
        ['No spare time', 'Tidak ada sisa waktu'],
        ['15 minutes to spare', 'Masih tersisa 15 menit'],
        [
          'Starting 15 minutes earlier than 10:15 removes the delay but creates no cushion for a pause.',
          'Mulai 15 menit lebih awal dari pukul 10.15 menutup keterlambatan, tetapi tidak menyisakan waktu untuk jeda.',
        ],
      ],
    ],
  ],
  [
    'dockside-margin',
    'hub',
    ['Who pays for the Singapore stop?', 'Siapa yang membayar layanan saat singgah di Singapura?'],
    [
      'Even when the furniture stays in transit, a ship calling at Singapore might pay for handling or take on supplies. Which work should a port business book?',
      'Meski perabot hanya transit, kapal yang singgah di Singapura bisa membayar jasa bongkar muat atau membeli perbekalan. Pesanan mana yang sebaiknya diterima penyedia layanan pelabuhan?',
    ],
    [
      'In a fictional shift a team can take one package. Six confirmed container moves each bring in seven credits and cost four. Up to four supply orders each bring in ten and cost five. Three orders are firm. Assume identical overheads and no costs for unfilled slots.',
      'Dalam simulasi satu giliran kerja, tim hanya bisa mengambil satu paket. Ada enam pesanan pemindahan peti kemas yang sudah pasti, masing-masing bernilai tujuh poin dengan biaya empat poin. Tim bisa melayani sampai empat pesanan perbekalan, masing-masing bernilai sepuluh poin dengan biaya lima poin. Tiga pesanan sudah pasti. Anggap biaya tetap sama dan slot kosong tidak menimbulkan biaya.',
    ],
    [
      'Write the supervisor a booking note. Deduct costs per job before multiplying. Rank the packages first on confirmed work, then with the fourth order. Explain the cost of committing early and name the confirmation you would seek before switching.',
      'Tulis rekomendasi pesanan untuk pengawas. Kurangi pendapatan dengan biaya per pekerjaan sebelum mengalikan. Urutkan paket menurut pesanan pasti, lalu hitung lagi jika pesanan keempat masuk. Jelaskan potensi kerugian jika memilih terlalu dini dan apa yang perlu dipastikan sebelum beralih.',
    ],
    [
      [
        [
          'What remains after direct costs on six mock container moves priced at seven credits and costing four each?',
          'Berapa sisa pendapatan setelah biaya langsung untuk enam kali pemindahan peti kemas dengan tarif tujuh poin dan biaya empat poin per pemindahan dalam simulasi?',
        ],
        ['18 credits', '18 poin'],
        ['42 credits', '42 poin'],
        [
          'Six times seven gives receipts. Each move contributes only three credits after costs.',
          'Enam kali tujuh adalah penerimaan kotor. Setelah biaya dikurangi, tiap pemindahan menyisakan tiga poin.',
        ],
      ],
      [
        [
          'How many supply orders at five credits net each would beat 18 credits from handling in the port exercise?',
          'Dalam latihan pelabuhan, berapa pesanan perbekalan dengan hasil bersih lima poin per pesanan yang diperlukan untuk melampaui 18 poin jasa bongkar muat?',
        ],
        ['Four orders', 'Empat pesanan'],
        ['Three orders', 'Tiga pesanan'],
        [
          'Three orders yield 15 credits. A fourth takes the total to 20 and changes the ranking.',
          'Tiga pesanan menghasilkan 15 poin. Pesanan keempat membuat jumlahnya menjadi 20 sehingga urutannya berbalik.',
        ],
      ],
      [
        [
          'What sale does a Singapore provisions invoice addressed to a visiting ship document?',
          'Penjualan lokal apa yang tercatat dalam faktur pemasok perbekalan Singapura kepada kapal yang singgah?',
        ],
        ['Provisions sold to the vessel', 'Penjualan perbekalan kepada kapal'],
        ['Cargo sold to local shoppers', 'Penjualan muatan kepada pembeli setempat'],
        [
          'The invoice identifies a customer for provisions. The container could still leave on another vessel.',
          'Faktur menunjukkan siapa pembeli perbekalan. Peti kemas masih bisa berangkat dengan kapal lain.',
        ],
      ],
    ],
  ],
  [
    'provincial-hearing',
    'smelters',
    ['A job pledge at a nickel hearing', 'Janji lapangan kerja dalam rapat tentang nikel'],
    [
      'A fictional Indonesian province wants local jobs from nickel processing. Should it back a smelter proposal before seeing where the energy will come from?',
      'Dalam skenario rekaan, sebuah provinsi di Indonesia menginginkan lapangan kerja bagi warga dari pengolahan nikel. Perlukah provinsi mendukung usulan pabrik sebelum mengetahui sumber energinya?',
    ],
    [
      'Chinese investment helped Indonesia expand smelting. Processing ore locally can bring industrial jobs alongside stronger ties to foreign firms. Mineral smelting, especially nickel, also helped drive coal demand. None of that tells the panel who would work at this proposed plant or what would power it.',
      'Investasi Tiongkok membantu Indonesia memperluas industri peleburan. Pengolahan bijih di dalam negeri bisa membuka lapangan kerja sekaligus mempererat hubungan dengan perusahaan asing. Peleburan mineral, terutama nikel, turut mendorong kebutuhan batu bara. Informasi ini belum menjawab siapa yang akan bekerja di pabrik usulan itu atau apa sumber energinya.',
    ],
    [
      'Draft a hearing brief comparing immediate support with conditional support. For each promised benefit, pair a document to request now with a result to check later. For example, compare a hiring plan with actual local hires. State what delay might cost and which missing evidence would justify it.',
      'Susun bahan rapat untuk membandingkan dukungan langsung dan dukungan bersyarat. Untuk setiap manfaat yang dijanjikan, pasangkan dokumen yang perlu diminta sekarang dengan hasil yang kelak diperiksa. Misalnya, bandingkan rencana perekrutan dengan jumlah warga yang benar-benar diterima. Jelaskan konsekuensi penundaan dan bukti apa yang layak ditunggu.',
    ],
    [
      [
        [
          'What does an Indonesian smelter address establish about a proposed nickel project?',
          'Apa yang bisa dipastikan dari alamat pabrik peleburan di Indonesia dalam usulan proyek nikel?',
        ],
        ['Where processing is planned', 'Lokasi pengolahan yang direncanakan'],
        ['Where its financing originates', 'Asal pembiayaan proyek'],
        [
          'The site locates the work. Investment can come from abroad even when processing takes place locally.',
          'Alamat menunjukkan lokasi kegiatan. Investasi bisa berasal dari luar negeri meskipun pengolahan dilakukan di dalam negeri.',
        ],
      ],
      [
        [
          'Which follow-up checks a pledge to hire residents at a proposed smelter?',
          'Pemeriksaan lanjutan apa yang bisa menguji janji pabrik peleburan untuk mempekerjakan warga setempat?',
        ],
        ['Filled posts held by residents', 'Jumlah posisi yang diisi warga setempat'],
        ['Vacancies advertised locally', 'Jumlah lowongan yang diumumkan di daerah'],
        [
          'A local advertisement shows recruitment effort. Filled positions show who obtained work.',
          'Iklan lokal menunjukkan upaya perekrutan. Data posisi yang terisi menunjukkan siapa yang mendapat pekerjaan.',
        ],
      ],
      [
        [
          'What condition would directly address uncertainty about energy for the proposed nickel plant?',
          'Syarat apa yang langsung menjawab ketidakpastian pasokan energi bagi pabrik nikel yang diusulkan?',
        ],
        ['Document supply against expected use', 'Rincikan pasokan dan perkiraan kebutuhan'],
        ['Document investment against hiring costs', 'Rincikan investasi dan biaya perekrutan'],
        [
          'A supply plan can reveal a gap between available energy and plant needs before the province commits.',
          'Rencana pasokan bisa mengungkap kekurangan energi dibanding kebutuhan pabrik sebelum provinsi menyatakan dukungan.',
        ],
      ],
    ],
  ],
  [
    'delta-coverage',
    'river',
    [
      'A faster average leaves two groups short',
      'Rata-rata lebih baik, dua kelompok masih kekurangan waktu',
    ],
    [
      'Which Mekong practice bulletin would you recommend if the one with more preparation time on average left two farm groups unable to finish a drill?',
      'Buletin latihan Mekong mana yang Anda sarankan jika buletin dengan rata-rata waktu persiapan lebih panjang justru membuat dua kelompok tani tak sempat menuntaskan latihan?',
    ],
    [
      'National agencies pass regional forecasts on to residents. In a fictional trial of two delivery plans, five equally sized groups report minutes left before a drill deadline. Plan A gives 60, 60, 60, 20 and 20 minutes. Plan B gives each group 40. The checklist takes 30 minutes.',
      'Instansi nasional meneruskan prakiraan kawasan kepada warga. Dalam uji coba rekaan dua cara penyampaian, lima kelompok berukuran sama melaporkan sisa waktu sebelum tenggat latihan. Cara A memberi waktu 60, 60, 60, 20, dan 20 menit. Cara B memberi tiap kelompok 40 menit. Kegiatan latihan perlu 30 menit.',
    ],
    [
      'Brief the drill coordinator on paper. Compare the mean, the shortest window and the number of groups with enough time. Recommend a plan that maximizes completion, then test a 45-minute checklist. Describe who loses time under your choice and propose one change to test with them.',
      'Tulis ringkasan untuk koordinator latihan. Bandingkan rata-rata, waktu tersingkat, dan jumlah kelompok yang punya cukup waktu. Pilih cara agar sebanyak mungkin kelompok bisa selesai, lalu uji dengan kegiatan selama 45 menit. Sebutkan siapa yang kehilangan waktu karena pilihan Anda dan usulkan satu perubahan untuk diuji bersama mereka.',
    ],
    [
      [
        [
          'What is the mean preparation time for mock Mekong groups with 60, 60, 60, 20 and 20 minutes?',
          'Berapa rata-rata waktu persiapan kelompok dalam simulasi Mekong dengan sisa waktu 60, 60, 60, 20, dan 20 menit?',
        ],
        ['44 minutes', '44 menit'],
        ['40 minutes', '40 menit'],
        [
          'Divide 220 minutes by five groups. Averaging just 60 and 20 would give the two windows equal weight.',
          'Bagi 220 menit dengan lima kelompok. Merata-ratakan 60 dan 20 saja akan memberi bobot yang sama pada kedua durasi.',
        ],
      ],
      [
        [
          'How many groups gain enough time for a 30-minute drill when 60, 60, 60, 20 and 20 minutes become 40 each?',
          'Berapa kelompok tambahan yang punya cukup waktu untuk latihan 30 menit jika jatah 60, 60, 60, 20, dan 20 menit berubah menjadi 40 menit per kelompok?',
        ],
        ['Two more groups', 'Dua kelompok tambahan'],
        ['Three more groups', 'Tiga kelompok tambahan'],
        [
          'The three with an hour still qualify. Both groups with just 20 minutes cross the threshold.',
          'Tiga kelompok yang semula punya satu jam masih sempat. Dua kelompok yang semula hanya punya 20 menit kini juga sempat.',
        ],
      ],
      [
        [
          'For a 45-minute drill, which schedule lets more groups finish if one offers 60, 60, 60, 20 and 20 minutes and the other offers 40 minutes each?',
          'Dalam simulasi, jadwal mana yang memungkinkan lebih banyak kelompok menuntaskan latihan 45 menit jika jadwal pertama memberi waktu 60, 60, 60, 20, dan 20 menit sedangkan jadwal kedua memberi masing-masing 40 menit?',
        ],
        ['The mixed schedule', 'Jadwal dengan durasi berbeda'],
        ['The uniform schedule', 'Jadwal dengan durasi seragam'],
        [
          'Three groups have at least 45 minutes under the mixed schedule. A uniform 40 minutes falls short for all five.',
          'Dengan jadwal berbeda, tiga kelompok punya setidaknya 45 menit. Jika masing-masing mendapat 40 menit, kelimanya kekurangan waktu.',
        ],
      ],
    ],
  ],
]
