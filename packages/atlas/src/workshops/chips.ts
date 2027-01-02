import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'label-editor',
    'design',
    ['A missing address on the Nvidia label', 'Alamat yang hilang dari label Nvidia'],
    [
      'Imagine a museum label that gives Nvidia a US address and puts its chip factory at the same pin. What could the curator defend?',
      'Bayangkan label museum yang mencantumkan alamat Nvidia di AS dan menandai pabrik cipnya di titik yang sama. Bagian mana yang bisa dipertanggungjawabkan kurator?',
    ],
    [
      'The 2025 OECD account places Nvidia among US firms that design and sell chips but hire others to produce them. A specialist manufacturer, called a foundry, can take orders from rival designers. The account identifies a business arrangement without locating a particular batch of chips.',
      'Kajian OECD tahun 2025 menyebut Nvidia sebagai perusahaan AS yang merancang dan menjual cip, tetapi mengontrak pihak lain untuk memproduksinya. Pabrik khusus yang disebut foundry bisa menerima pesanan dari perancang yang bersaing. Uraian itu menjelaskan pembagian kerja tanpa menyebut lokasi produksi kelompok cip tertentu.',
    ],
    [
      'Redraw the label with boxes for designer, seller and manufacturer. Enter a name only where the account supports it. Draw an arrow for the contract and draft a request for the record needed to add a factory pin for one batch.',
      'Buat ulang label dengan kotak untuk perancang, penjual, dan produsen. Isi nama hanya jika ada dasarnya dalam kajian tadi. Gambarkan hubungan kontrak dengan panah. Tulis permintaan dokumen agar lokasi pabrik untuk satu kelompok produksi bisa ditandai di peta.',
    ],
    [
      [
        [
          'Which two roles does the OECD account assign to Nvidia in the chip business?',
          'Dua peran apa yang dijalankan Nvidia dalam bisnis cip menurut OECD?',
        ],
        ['Design and sales', 'Perancangan dan penjualan'],
        ['Design and factory operation', 'Perancangan dan pengoperasian pabrik'],
        [
          'Nvidia sells chips it designs and contracts out manufacturing. The brand can identify the seller without naming the factory.',
          'Nvidia menjual cip rancangannya dan menyerahkan produksi kepada pihak lain. Merek bisa menunjukkan penjual tanpa menyebut pabrik.',
        ],
      ],
      [
        [
          'What evidence would locate the plant that produced a particular batch of chips?',
          'Bukti apa yang bisa menunjukkan lokasi pabrik pembuat satu kelompok cip tertentu?',
        ],
        ['A batch record naming the plant', 'Catatan produksi yang menyebut pabriknya'],
        ['A sales record naming the designer', 'Catatan penjualan yang menyebut perancangnya'],
        [
          'A batch record links the chips to a production site. The designer may work elsewhere.',
          'Catatan produksi mengaitkan cip dengan lokasi pembuatannya. Perancang bisa bekerja di tempat lain.',
        ],
      ],
      [
        [
          'Why might rival chip brands appear in the same factory order book?',
          'Mengapa merek cip yang bersaing bisa tercantum di buku pesanan pabrik yang sama?',
        ],
        ['One foundry serves both brands', 'Satu pabrik melayani kedua merek'],
        ['One brand designed both products', 'Satu merek merancang kedua produk'],
        [
          'A factory can take separate contracts from competitors. Sharing the factory is no evidence of shared design work.',
          'Pabrik bisa menerima kontrak terpisah dari para pesaing. Kesamaan pabrik tidak membuktikan bahwa perancangnya sama.',
        ],
      ],
    ],
  ],
  [
    'scope-of-one',
    'tools',
    ['How far does the word sole reach?', 'Sejauh mana arti kata tunggal?'],
    [
      'A hypothetical headline gives Dutch firm ASML a monopoly on chipmaking machines. The OECD finding is narrower.',
      'Sebuah judul berita rekaan menyebut perusahaan Belanda ASML memonopoli mesin pembuat cip. Temuan OECD lebih terbatas.',
    ],
    [
      'In its 2025 survey, the OECD identified ASML as the sole supplier of EUV equipment. These machines print very fine patterns for some advanced chips. The finding concerns a particular kind of equipment. ASML itself depends on thousands of suppliers for inputs.',
      'Dalam kajian tahun 2025, OECD mencatat ASML sebagai pemasok tunggal peralatan EUV. Mesin ini mencetak pola sangat halus untuk sebagian cip canggih. Temuan itu menyangkut jenis peralatan tertentu. ASML sendiri bergantung pada ribuan pemasok untuk memenuhi kebutuhan produksinya.',
    ],
    [
      'Draw nested circles for chipmaking equipment and EUV equipment. Place the finding in the smallest circle it describes. Rewrite the headline with its date and product class. Add a caption explaining how a single supplier can still depend on many firms.',
      'Gambar lingkaran besar untuk peralatan pembuat cip dan lingkaran kecil di dalamnya untuk peralatan EUV. Tempatkan temuan tadi di lingkaran terkecil yang sesuai. Tulis ulang judul dengan tahun dan jenis produk. Tambahkan keterangan mengapa pemasok tunggal tetap bisa bergantung pada banyak perusahaan.',
    ],
    [
      [
        [
          'In the OECD’s 2025 finding about ASML, which market had a sole supplier?',
          'Menurut temuan OECD tahun 2025 tentang ASML, pasar mana yang memiliki pemasok tunggal?',
        ],
        ['EUV equipment', 'Peralatan EUV'],
        ['Chipmaking equipment generally', 'Peralatan pembuat cip secara umum'],
        [
          'The survey names a specific machine class. Extending that finding to other classes would require more evidence.',
          'Kajian itu menyebut jenis mesin tertentu. Perlu bukti tambahan untuk memperluas temuan ke jenis lain.',
        ],
      ],
      [
        [
          'What should an editor check before applying the 2025 EUV supplier finding to a later year?',
          'Apa yang perlu diperiksa editor sebelum menerapkan temuan pemasok EUV tahun 2025 pada tahun berikutnya?',
        ],
        ['Who supplied EUV that year', 'Siapa pemasok EUV tahun itu'],
        ['Who bought EUV that year', 'Siapa pembeli EUV tahun itu'],
        [
          'New customers can appear even if the supplier list stays the same. Check the selling side for the later period.',
          'Pembeli baru bisa muncul meski daftar pemasok tetap. Periksa pihak penjual pada periode yang dimaksud.',
        ],
      ],
      [
        [
          'How can one EUV supplier rely on thousands of suppliers itself?',
          'Mengapa satu pemasok EUV bisa bergantung pada ribuan pemasok lain?',
        ],
        ['Inputs and machines are counted separately', 'Komponen dan mesin dihitung terpisah'],
        ['Plants and customers are counted separately', 'Pabrik dan pelanggan dihitung terpisah'],
        [
          'Firms supplying components to ASML need not sell a complete EUV machine to chip factories.',
          'Perusahaan yang memasok komponen ke ASML belum tentu menjual mesin EUV lengkap ke pabrik cip.',
        ],
      ],
    ],
  ],
  [
    'verbs-in-an-award',
    'arizona',
    ['The verbs in Arizona’s chip award', 'Kata kerja dalam dokumen bantuan pabrik cip Arizona'],
    [
      'A fictional news ticker turns the TSMC Arizona award into a report of finished chips. Which verbs gave the story away?',
      'Teks berita berjalan rekaan mengubah kabar bantuan untuk TSMC Arizona menjadi laporan cip siap pakai. Kata kerja mana yang membuat maknanya berubah?',
    ],
    [
      'The US CHIPS award describes three factories scheduled to start production at different times. It gives an expectation for output at full capacity and records a separate pledge to support advanced packaging with partners. Schedules, expectations and pledges answer different questions about the project.',
      'Dokumen bantuan program CHIPS AS menjelaskan jadwal mulai produksi yang berbeda untuk tiga pabrik. Dokumen itu memuat perkiraan produksi pada kapasitas penuh serta janji terpisah untuk mendukung pengemasan canggih bersama mitra. Jadwal, perkiraan, dan janji menjawab pertanyaan berbeda tentang proyek tersebut.',
    ],
    [
      'Make three editing slips. On each, pair a claim with a verb: scheduled, expected or pledged. Try replacing each verb with completed. Underline the new claim that would need checking and name the evidence required before a broadcaster could use it.',
      'Buat tiga catatan penyuntingan. Pasangkan tiap pernyataan dengan kata dijadwalkan, diperkirakan, atau dijanjikan. Coba ubah masing-masing menjadi sudah terlaksana. Garisbawahi klaim baru yang perlu diperiksa dan tulis bukti yang dibutuhkan sebelum penyiar bisa membacakannya.',
    ],
    [
      [
        [
          'What does the Arizona award establish about production starts at the three chip factories?',
          'Apa yang diketahui dari dokumen bantuan Arizona tentang awal produksi ketiga pabrik cip?',
        ],
        ['Different planned starts', 'Jadwal mulai yang berbeda'],
        ['Different verified starts', 'Realisasi awal produksi yang berbeda'],
        [
          'A timetable records when production is meant to begin. Actual starts need operating records.',
          'Jadwal menunjukkan kapan produksi direncanakan mulai. Realisasinya perlu dibuktikan dengan catatan operasi.',
        ],
      ],
      [
        [
          'Which stage does the Arizona award’s full-capacity output estimate describe?',
          'Perkiraan produksi pada kapasitas penuh dalam dokumen bantuan Arizona menggambarkan tahap mana?',
        ],
        ['A later stage of production', 'Tahap produksi yang lebih lanjut'],
        ['The first day of production', 'Hari pertama produksi'],
        [
          'Starting a factory and reaching the expected rate are distinct milestones. A start date cannot establish that rate.',
          'Awal operasi pabrik berbeda dari saat laju produksi yang diharapkan tercapai. Tanggal mulai belum menunjukkan laju tersebut.',
        ],
      ],
      [
        [
          'What did TSMC’s separate Arizona packaging pledge concern?',
          'Apa isi janji terpisah TSMC mengenai pengemasan di Arizona?',
        ],
        ['Support for work with partners', 'Dukungan untuk kerja bersama mitra'],
        ['Completion of customer orders', 'Penyelesaian pesanan pelanggan'],
        [
          'The commitment concerns preparing chips for use with help from partners. A completed order would require evidence of that work.',
          'Komitmen itu menyangkut penyiapan cip agar siap digunakan dengan bantuan mitra. Untuk menyatakan pesanan selesai, perlu bukti pekerjaan tersebut.',
        ],
      ],
    ],
  ],
  [
    'lost-slot',
    'design',
    ['One more feature or the Monday slot?', 'Satu fitur lagi atau jatah produksi Senin?'],
    [
      'A fictional chip designer can add a feature by Tuesday. Its contract factory needs the final design on Monday morning.',
      'Perancang cip rekaan bisa menambahkan satu fitur pada Selasa. Pabrik yang dikontraknya perlu rancangan akhir pada Senin pagi.',
    ],
    [
      'Designers can shape what devices do, while a busy foundry can influence when they reach shops. In this exercise the current design is ready. Production takes one day. Missing Monday means waiting until Friday. A customer needs chips by Thursday and will accept the current design.',
      'Perancang bisa menentukan kemampuan perangkat, sedangkan jadwal pabrik cip yang padat bisa memengaruhi kapan perangkat tersedia di toko. Dalam latihan ini rancangan sekarang sudah siap. Produksi memakan satu hari. Jika jadwal Senin terlewat, kesempatan berikutnya baru Jumat. Pelanggan membutuhkan cip paling lambat Kamis dan mau menerima rancangan sekarang.',
    ],
    [
      'Mark both possible production days on a calendar. Choose a design to meet the deadline. Now suppose the factory offers Wednesday instead of Friday, with designs due that morning. Write separate instructions to the designer and the factory to get the extra feature without missing Thursday.',
      'Tandai kedua pilihan hari produksi di kalender. Pilih rancangan agar tenggat terpenuhi. Sekarang anggap pabrik menawarkan Rabu sebagai pengganti Jumat dan meminta rancangan pagi itu. Tulis petunjuk terpisah untuk perancang dan pabrik agar fitur tambahan tersedia tanpa melewati tenggat Kamis.',
    ],
    [
      [
        [
          'A design update is ready Tuesday but the only production days are Monday and Friday. What meets a Thursday deadline?',
          'Pembaruan rancangan siap Selasa, tetapi produksi hanya bisa Senin atau Jumat. Apa yang memenuhi tenggat Kamis?',
        ],
        ['Run the existing design Monday', 'Produksi rancangan lama pada Senin'],
        ['Run the updated design Friday', 'Produksi rancangan baru pada Jumat'],
        [
          'The update misses the first opening. The second comes after the deadline, even though the design is ready earlier.',
          'Pembaruan terlambat untuk jadwal pertama. Jadwal kedua melewati tenggat meski rancangan sudah siap sebelumnya.',
        ],
      ],
      [
        [
          'Which change lets a Tuesday chip update enter production before Thursday without changing the design schedule?',
          'Perubahan apa yang memungkinkan pembaruan cip yang siap Selasa masuk produksi sebelum Kamis tanpa mengubah jadwal perancangan?',
        ],
        ['A Wednesday factory booking', 'Jadwal produksi pada Rabu'],
        ['A second Monday factory booking', 'Tambahan jadwal produksi pada Senin'],
        [
          'An opening helps only if the final design exists when the factory needs it. Monday is still too early.',
          'Jadwal baru berguna jika rancangan akhir sudah tersedia saat diminta pabrik. Senin masih terlalu dini.',
        ],
      ],
      [
        [
          'If a factory slot is fixed, who can decide whether to drop an unfinished chip feature in this exercise?',
          'Jika jadwal pabrik sudah tetap, siapa yang bisa memutuskan untuk membatalkan fitur cip yang belum selesai dalam latihan ini?',
        ],
        ['The chip design team', 'Tim perancang cip'],
        ['The factory scheduling team', 'Tim penjadwalan pabrik'],
        [
          'The designer chooses the feature set. A scheduler can allocate time without deciding what the chip will do.',
          'Perancang memilih fitur. Tim penjadwalan bisa membagi waktu produksi tanpa menentukan fungsi cip.',
        ],
      ],
    ],
  ],
  [
    'two-clocks',
    'tools',
    ['The permit arrives two days early', 'Izin terbit dua hari lebih awal'],
    [
      'In a fictional equipment order, the buyer secures earlier permission for a sale. The delivery date stays put.',
      'Dalam simulasi pemesanan mesin, pembeli berhasil mempercepat izin penjualan. Tanggal pengiriman tetap sama.',
    ],
    [
      'The OECD account of ASML explains how a missing component can hold up an authorized sale. Use invented dates for a different supplier: permission arrives on day four, the last part on day six. Allow two days after both are ready for delivery. The two waits run in parallel.',
      'Uraian OECD tentang ASML menjelaskan bagaimana kekurangan komponen bisa menunda pesanan meski penjualan sudah diizinkan. Gunakan jadwal rekaan untuk pemasok lain: izin terbit hari keempat, komponen terakhir tiba hari keenam. Pengiriman perlu dua hari setelah keduanya siap. Penantian izin dan komponen berlangsung bersamaan.',
    ],
    [
      'Draw two horizontal timelines with a common start. Circle the later endpoint and add two days. First move permission to day two, then try day seven instead. Tell the buyer when pursuing earlier permission would actually bring delivery forward.',
      'Gambar dua garis waktu mendatar dari titik awal yang sama. Lingkari titik akhir yang lebih lambat lalu tambahkan dua hari. Coba majukan izin ke hari kedua, lalu uji jika izin baru terbit hari ketujuh. Jelaskan kepada pembeli kapan mempercepat izin bisa memajukan pengiriman.',
    ],
    [
      [
        [
          'If permission comes on day four and parts on day six, when can delivery finish two days after both are ready?',
          'Jika izin terbit hari keempat dan komponen tiba hari keenam, kapan pengiriman selesai bila perlu dua hari setelah keduanya siap?',
        ],
        ['On day eight', 'Hari kedelapan'],
        ['On day twelve', 'Hari kedua belas'],
        [
          'The waits overlap. Start the final two days from day six rather than adding four and six.',
          'Kedua masa tunggu bertumpang tindih. Hitung dua hari terakhir dari hari keenam, bukan dari penjumlahan empat dan enam.',
        ],
      ],
      [
        [
          'What changes if permission moves from day four to day two while a required part still arrives on day six?',
          'Apa yang berubah jika izin maju dari hari keempat ke hari kedua sementara komponen wajib tetap tiba hari keenam?',
        ],
        [
          'More time between permission and parts',
          'Jeda izin dan kedatangan komponen lebih panjang',
        ],
        ['Less time until delivery', 'Waktu tunggu pengiriman lebih pendek'],
        [
          'The part still sets the earliest start. The earlier permission simply sits unused for longer.',
          'Komponen tetap menentukan waktu mulai paling awal. Izin yang terbit lebih cepat hanya menunggu lebih lama untuk digunakan.',
        ],
      ],
      [
        [
          'With parts ready on day six and permission due on day seven, which one-day improvement brings delivery forward?',
          'Jika komponen siap hari keenam dan izin terbit hari ketujuh, percepatan satu hari pada tahap apa yang memajukan pengiriman?',
        ],
        ['Earlier permission', 'Izin terbit lebih awal'],
        ['Earlier parts arrival', 'Komponen tiba lebih awal'],
        [
          'Permission now comes last. Moving it to day six lets both requirements be met together.',
          'Kini izin terbit paling akhir. Jika maju ke hari keenam, kedua syarat terpenuhi bersamaan.',
        ],
      ],
    ],
  ],
  [
    'empty-mornings',
    'arizona',
    ['Two packaging slots go to waste', 'Dua jatah pengemasan terbuang'],
    [
      'A fictional phone maker books enough packaging for eight chip batches and receives eight batches from the factory. Only six are ready by Friday.',
      'Produsen ponsel rekaan memesan jasa pengemasan untuk delapan kelompok cip dan menerima delapan kelompok dari pabrik. Hanya enam yang siap dipakai pada Jumat.',
    ],
    [
      'The Arizona award separates factory plans from support for advanced packaging. For this exercise, the partner can finish six batches Thursday and two Friday. Four arrive each morning before work begins. Unused bookings expire each evening, but unfinished batches can wait overnight.',
      'Dokumen bantuan Arizona memisahkan rencana pabrik dari dukungan untuk pengemasan canggih. Dalam latihan ini, mitra bisa menyelesaikan enam kelompok pada Kamis dan dua pada Jumat. Empat kelompok tiba setiap pagi sebelum pekerjaan dimulai. Jatah pengemasan hangus tiap malam, tetapi cip yang belum dikemas bisa menunggu hingga esok.',
    ],
    [
      'Draw a row for each day. Record batches available, packaging slots, finished batches and leftovers. Use the smaller of available batches and slots to count completions. Shift two Thursday slots to Friday and decide whether to change the booking or order more chips.',
      'Buat satu baris untuk tiap hari. Catat jumlah kelompok yang tersedia, jatah pengemasan, hasil, dan sisa. Ambil angka yang lebih kecil antara jumlah kelompok dan jatah untuk menghitung hasil. Pindahkan dua jatah Kamis ke Jumat lalu putuskan apakah perlu mengubah jadwal atau memesan cip lagi.',
    ],
    [
      [
        [
          'If four chip batches arrive for six packaging slots that expire tonight, how many slots go unused?',
          'Jika empat kelompok cip tiba untuk enam jatah pengemasan yang hangus malam ini, berapa jatah yang tidak terpakai?',
        ],
        ['Two unused slots', 'Dua jatah tidak terpakai'],
        ['Four unused slots', 'Empat jatah tidak terpakai'],
        [
          'Four slots have matching batches. The two left over cannot be used tomorrow under this booking.',
          'Empat jatah terpakai untuk cip yang tersedia. Dua sisanya tidak bisa digunakan besok menurut ketentuan pemesanan ini.',
        ],
      ],
      [
        [
          'With four chip batches arriving each morning and expiring daily packaging limits of six then two, how many finish in two days?',
          'Jika empat kelompok cip tiba tiap pagi dan jatah harian yang hangus tiap malam enam lalu dua, berapa kelompok selesai dalam dua hari?',
        ],
        ['Six finished batches', 'Enam kelompok selesai'],
        ['Eight finished batches', 'Delapan kelompok selesai'],
        [
          'Four finish on the first day and two on the second. Adding daily limits hides the timing mismatch.',
          'Empat selesai pada hari pertama dan dua pada hari kedua. Menjumlahkan jatah harian saja menutupi ketidakcocokan jadwal.',
        ],
      ],
      [
        [
          'What booking change fits four chip batches arriving on each of two mornings if packaging slots expire nightly?',
          'Jadwal apa yang cocok jika empat kelompok cip tiba tiap pagi selama dua hari dan jatah pengemasan hangus setiap malam?',
        ],
        ['Four slots each day', 'Empat jatah tiap hari'],
        ['Six slots then two', 'Enam jatah lalu dua'],
        [
          'Matching each morning’s arrivals avoids both idle time on the first day and a queue on the second.',
          'Menyesuaikan jatah dengan kiriman pagi mencegah waktu menganggur pada hari pertama dan antrean pada hari kedua.',
        ],
      ],
    ],
  ],
  [
    'three-brands',
    'design',
    ['Three brands, how many factories?', 'Tiga merek, berapa pabrik?'],
    [
      'A fictional buyer divides ten chip orders among three rival brands. A rule limits each factory to six orders. Does the split pass?',
      'Pembeli rekaan membagi sepuluh pesanan cip ke tiga merek yang bersaing. Menurut aturan, tiap pabrik boleh menangani paling banyak enam pesanan. Apakah pembagian ini memenuhi syarat?',
    ],
    [
      'The OECD describes how a foundry can serve competing designers. In this audit, the first brand books five orders at Pine and the second books three there too. The third brand has assigned each of its two orders to a factory but has not disclosed either assignment. Moving three confirmed orders from Pine to Lake would delay those three.',
      'OECD menjelaskan bahwa satu pabrik cip bisa melayani para perancang yang bersaing. Dalam simulasi audit ini, merek pertama menempatkan lima pesanan di pabrik Pine dan merek kedua tiga pesanan di sana juga. Merek ketiga sudah memilih pabrik untuk masing-masing dari dua pesanannya, tetapi merahasiakan kedua pilihan itu. Memindahkan tiga pesanan yang sudah terkonfirmasi di Pine ke Lake akan menunda ketiganya.',
    ],
    [
      'Advise the purchasing board. Find the smallest and largest possible Pine totals before and after the move. Decide whether the delay buys certain compliance. Ask the third brand one question that could settle the decision without requiring it to reveal a customer list.',
      'Beri saran kepada dewan pengadaan. Hitung jumlah pesanan paling sedikit dan paling banyak yang mungkin ditangani Pine sebelum dan sesudah pemindahan. Tentukan apakah penundaan itu menjamin kepatuhan. Ajukan satu pertanyaan penentu kepada merek ketiga tanpa memintanya membuka daftar pelanggan.',
    ],
    [
      [
        [
          'Two brands place five and three chip orders at Pine. A third has assigned two orders but has not disclosed the sites. What is the minimum at Pine?',
          'Dua merek menempatkan masing-masing lima dan tiga pesanan cip di Pine. Merek ketiga sudah mengalokasikan dua pesanan tetapi merahasiakan lokasi produksinya. Berapa jumlah minimum pesanan di Pine?',
        ],
        ['Eight confirmed orders', 'Delapan pesanan terkonfirmasi'],
        ['Five confirmed orders', 'Lima pesanan terkonfirmasi'],
        [
          'Add orders sharing a factory even when brands compete. The third brand’s orders could raise the total but cannot reduce it.',
          'Jumlahkan pesanan di pabrik yang sama meski mereknya bersaing. Pesanan merek ketiga bisa menambah jumlah itu, bukan menguranginya.',
        ],
      ],
      [
        [
          'After three of eight known orders leave Pine, what is its maximum if two more orders have undisclosed sites?',
          'Setelah tiga dari delapan pesanan yang diketahui pindah dari Pine, berapa jumlah maksimum di Pine jika lokasi dua pesanan lain dirahasiakan?',
        ],
        ['Seven orders', 'Tujuh pesanan'],
        ['Five orders', 'Lima pesanan'],
        [
          'Five are certain. If the third brand assigned both orders to Pine, the total is seven, one above the limit.',
          'Lima pesanan sudah pasti. Jika merek ketiga menempatkan kedua pesanannya di Pine, jumlahnya menjadi tujuh, satu pesanan di atas batas.',
        ],
      ],
      [
        [
          'Five orders are confirmed at Pine. A brand has assigned two more orders to undisclosed sites. Which yes-or-no question would settle whether Pine meets the six-order limit?',
          'Lima pesanan sudah terkonfirmasi di Pine. Sebuah merek sudah mengalokasikan dua pesanan lain tetapi merahasiakan lokasi produksinya. Pertanyaan mana yang cukup dijawab ya atau tidak untuk memastikan apakah Pine mematuhi batas enam pesanan?',
        ],
        [
          'Have you assigned at most one of the two orders to Pine?',
          'Apakah Anda menempatkan paling banyak satu dari kedua pesanan itu di Pine?',
        ],
        [
          'Have you assigned both orders to the same factory?',
          'Apakah Anda menempatkan kedua pesanan itu di pabrik yang sama?',
        ],
        [
          'Pine has room for one more order. If both orders use the same factory, that factory could be Pine or another site.',
          'Pine masih bisa menerima satu pesanan lagi. Jika kedua pesanan ditangani satu pabrik, pabrik itu bisa saja Pine atau pabrik lain.',
        ],
      ],
    ],
  ],
  [
    'queue-exception',
    'tools',
    ['Who gets the first machine?', 'Siapa yang mendapat mesin pertama?'],
    [
      'A fictional equipment supplier has one early machine and two customers. The first customer in line can wait longer than the second.',
      'Pemasok mesin rekaan punya satu mesin yang bisa dikirim lebih awal dan dua pelanggan. Pelanggan pertama dalam antrean bisa menunggu lebih lama daripada pelanggan kedua.',
    ],
    [
      'The 2025 OECD account links ASML’s EUV position to bargaining power over schedules, subject to parts availability. Consider a separate classroom negotiation. Cedar booked first and needs delivery by June. Reed booked later but needs it by April. Delivery slots are April and June. A component delay could push June to July.',
      'Kajian OECD tahun 2025 mengaitkan posisi ASML sebagai pemasok EUV dengan daya tawar dalam penjadwalan yang tetap bergantung pada ketersediaan komponen. Dalam simulasi perundingan terpisah, Cedar memesan lebih dulu dan butuh mesin paling lambat Juni. Reed memesan belakangan tetapi butuh mesin paling lambat April. Jadwal pengiriman tersedia pada April dan Juni. Keterlambatan komponen bisa menggeser jadwal Juni ke Juli.',
    ],
    [
      'Write a joint proposal to both customers. Compare booking order with earliest deadline first. Count missed deadlines for each rule with and without the delay. Name who bears the risk of switching and propose a condition for asking that customer to consent.',
      'Tulis usulan bersama untuk kedua pelanggan. Bandingkan urutan pemesanan dengan prioritas tenggat terdekat. Hitung tenggat yang terlewat untuk tiap aturan jika komponen terlambat dan jika tepat waktu. Sebutkan siapa yang menanggung risiko perubahan urutan dan usulkan syarat untuk meminta persetujuannya.',
    ],
    [
      [
        [
          'With April and June machine deliveries and customer deadlines in those same months, which allocation meets both?',
          'Jika jadwal pengiriman mesin dan tenggat pelanggan sama-sama April dan Juni, pembagian mana yang memenuhi keduanya?',
        ],
        ['April goes to the April buyer', 'Jatah April untuk pelanggan bertenggat April'],
        ['April goes to the June buyer', 'Jatah April untuk pelanggan bertenggat Juni'],
        [
          'The June buyer can use either date. Giving it April leaves the other buyer waiting past its deadline.',
          'Pelanggan bertenggat Juni bisa menerima pada kedua bulan itu. Jika ia mendapat April, pelanggan lain harus menunggu melewati tenggat.',
        ],
      ],
      [
        [
          'If the second machine slips to July and deadlines are April and June, what can reordering the April delivery change?',
          'Jika mesin kedua mundur ke Juli sedangkan tenggat April dan Juni, apa yang bisa diubah dengan mengalihkan jatah April?',
        ],
        ['Which customer misses its deadline', 'Pelanggan mana yang melewati tenggat'],
        ['How many customers miss deadlines', 'Jumlah pelanggan yang melewati tenggat'],
        [
          'April works for either customer and July is late for both. Whichever customer goes second misses its deadline.',
          'April cocok untuk keduanya, sedangkan Juli terlambat bagi keduanya. Siapa pun yang mendapat urutan kedua akan melewati tenggat.',
        ],
      ],
      [
        [
          'What evidence most directly addresses a machine buyer’s risk in trading an April slot for June when a part may be late?',
          'Bukti apa yang paling relevan bagi pembeli yang menukar jatah April dengan Juni saat ada risiko komponen terlambat?',
        ],
        ['Confirmation of the part’s arrival date', 'Kepastian tanggal kedatangan komponen'],
        ['Confirmation of the initial booking date', 'Kepastian tanggal pemesanan awal'],
        [
          'The first booking supports a claim to priority. The component schedule bears on whether the later machine can arrive in time.',
          'Tanggal pemesanan awal mendukung hak prioritas. Jadwal komponen membantu menilai apakah mesin kedua bisa tiba tepat waktu.',
        ],
      ],
    ],
  ],
  [
    'budget-hearing',
    'arizona',
    ['Fund the factory or the final step?', 'Danai pabrik atau tahap akhir?'],
    [
      'A fictional council can fund more chip production or more packaging. Its chair wants finished chips now and a defensible investment for later.',
      'Sebuah dewan rekaan bisa mendanai tambahan produksi atau pengemasan cip. Ketuanya menginginkan cip siap pakai sekarang dan investasi yang bisa dipertanggungjawabkan untuk masa depan.',
    ],
    [
      'The US award for TSMC Arizona distinguishes staggered factory starts from a packaging pledge. Use invented figures, not Arizona forecasts. Each period a factory can make eight batches. Packaging handles six per period, rising to twelve next period only if a partner joins. Equal-cost grants permanently add four batches per period to one stage, starting now. No batches carry over.',
      'Dokumen bantuan AS untuk TSMC Arizona membedakan awal produksi pabrik yang bertahap dari janji pengemasan. Gunakan angka rekaan, bukan proyeksi Arizona. Tiap periode pabrik bisa membuat delapan kelompok cip. Kapasitas pengemasan enam per periode dan baru naik menjadi dua belas pada periode berikutnya jika mitra bergabung. Dua pilihan hibah berbiaya sama. Masing-masing menambah kapasitas satu tahap secara permanen sebanyak empat kelompok per periode mulai sekarang. Sisa cip tidak dibawa ke periode berikutnya.',
    ],
    [
      'Draft a hearing brief. For each grant, count finished batches now and next period with and without the partner. Take the smaller capacity each period, then sum both periods. Recommend a grant if near-term deliveries come first. Explain when the two-period ranking flips and what confirmation you need.',
      'Tulis bahan rapat dewan. Untuk tiap hibah, hitung hasil siap pakai sekarang dan periode depan, dengan dan tanpa mitra. Ambil kapasitas yang lebih kecil tiap periode lalu jumlahkan hasil kedua periode. Pilih hibah jika pengiriman terdekat menjadi prioritas. Jelaskan kapan urutan pilihan berdasarkan total dua periode berbalik dan kepastian apa yang kamu perlukan.',
    ],
    [
      [
        [
          'If a factory can make eight batches and packaging handles six, which four-batch expansion raises immediate finished output?',
          'Jika pabrik bisa membuat delapan kelompok cip dan pengemasan menampung enam, tambahan kapasitas empat kelompok di tahap mana yang langsung menaikkan hasil siap pakai?',
        ],
        ['Expand packaging', 'Tambah kapasitas pengemasan'],
        ['Expand production', 'Tambah kapasitas produksi'],
        [
          'Packaging capacity rises to ten but only eight batches exist. Expanding production alone would still leave six finished.',
          'Kapasitas pengemasan naik menjadi sepuluh, tetapi hanya delapan kelompok tersedia. Jika produksi saja ditambah, hasil siap pakai tetap enam.',
        ],
      ],
      [
        [
          'If packaging rises from six to twelve next period, how many batches finish over both periods with factory capacity raised to twelve throughout?',
          'Jika kapasitas pengemasan naik dari enam menjadi dua belas periode depan, berapa total hasil siap pakai selama dua periode bila kapasitas pabrik sejak awal dinaikkan menjadi dua belas?',
        ],
        ['Eighteen finished batches', 'Delapan belas kelompok siap pakai'],
        ['Twenty-four finished batches', 'Dua puluh empat kelompok siap pakai'],
        [
          'Only six can be packed now. Twelve more finish next period if the partner joins, beating eight per period under the packaging grant.',
          'Sekarang hanya enam yang bisa dikemas. Dua belas lagi selesai periode depan jika mitra bergabung, melampaui hasil hibah pengemasan yang delapan per periode.',
        ],
      ],
      [
        [
          'If packaging stays at six without a partner, why favor raising it to ten rather than raising factory capacity from eight to twelve?',
          'Jika tanpa mitra kapasitas pengemasan tetap enam, mengapa lebih baik menaikkannya ke sepuluh daripada menaikkan kapasitas pabrik dari delapan ke dua belas?',
        ],
        [
          'It finishes two more batches per period',
          'Hasil siap pakai bertambah dua kelompok per periode',
        ],
        [
          'It finishes four more batches per period',
          'Hasil siap pakai bertambah empat kelompok per periode',
        ],
        [
          'Production caps the gain at eight finished batches instead of six. Two new packaging slots would go unused each period.',
          'Produksi membatasi hasil siap pakai di angka delapan, naik dari enam. Dua jatah pengemasan baru tidak terpakai tiap periode.',
        ],
      ],
    ],
  ],
]
