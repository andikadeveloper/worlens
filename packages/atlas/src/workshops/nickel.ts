import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'two-routes',
    'smelters',
    ['Who has to own the smelter?', 'Siapa yang harus memiliki pabrik peleburan?'],
    [
      'A fictional buyer wants Indonesian nickel but has no money to build a plant. Is the order out of reach?',
      'Dalam kasus rekaan ini, pembeli menginginkan nikel Indonesia tetapi tak punya dana untuk membangun pabrik. Mungkinkah pesanannya tetap terpenuhi?',
    ],
    [
      'In January 2020 Indonesia reinstated its ban on nickel ore exports and required domestic processing. The IMF account leaves a buyer two routes: invest in processing in Indonesia or purchase material already processed there. Look for the step common to both routes.',
      'Pada Januari 2020 Indonesia kembali melarang ekspor bijih nikel dan mewajibkan pengolahan di dalam negeri. Uraian IMF menunjukkan dua pilihan bagi pembeli: berinvestasi dalam pengolahan di Indonesia atau membeli bahan yang sudah diolah di sana. Perhatikan tahap yang sama pada kedua pilihan itu.',
    ],
    [
      'Sketch two chains from mine to overseas buyer. Above each processing step write who might pay for the plant; below it write where the work happens. Cross out the route the buyer cannot afford. Draft a question for a supplier that would test whether the other route is available.',
      'Gambar dua rantai pasok dari tambang hingga pembeli luar negeri. Di atas tiap tahap pengolahan, tulis siapa yang mungkin membiayai pabrik. Di bawahnya, tulis lokasi pengolahan. Coret pilihan yang tak terjangkau pembeli. Susun pertanyaan untuk mengecek apakah pemasok bisa memenuhi pesanan lewat jalur lainnya.',
    ],
    [
      [
        [
          'What did the January 2020 processing requirement fix in the nickel supply chain?',
          'Apa yang ditentukan oleh kewajiban pengolahan nikel pada Januari 2020?',
        ],
        ['The location of processing', 'Lokasi pengolahan'],
        ['The identity of the investor', 'Identitas investor'],
        [
          'A buyer could purchase processed material from someone else. The work still had to take place in Indonesia.',
          'Pembeli bisa membeli hasil olahan pihak lain. Pengolahannya tetap harus berlangsung di Indonesia.',
        ],
      ],
      [
        [
          'Which offer fits a buyer unable to finance a smelter under the ore ban?',
          'Tawaran mana yang cocok bagi pembeli yang tak mampu membiayai pabrik selama larangan ekspor bijih berlaku?',
        ],
        ['Processed nickel from a local plant', 'Nikel olahan dari pabrik lokal'],
        ['Ore for processing at a foreign plant', 'Bijih untuk diolah di pabrik luar negeri'],
        [
          'Sending ore abroad for the next step would require the very export the ban blocks.',
          'Mengirim bijih ke luar negeri untuk diolah justru memerlukan ekspor yang dilarang.',
        ],
      ],
      [
        [
          'Which document shows what a smelter is offering to deliver and when?',
          'Dokumen mana yang menunjukkan produk apa yang ditawarkan pabrik dan kapan pengirimannya?',
        ],
        ['A matching offer for delivery', 'Tawaran pengiriman sesuai pesanan'],
        ['An announcement of investment', 'Pengumuman investasi'],
        [
          'The offer specifies the product, quantity and delivery date. It does not prove the smelter has enough capacity to fill the order.',
          'Tawaran itu mencantumkan produk, jumlah, dan tanggal pengiriman. Tawaran saja belum membuktikan bahwa kapasitas pabrik cukup untuk memenuhi pesanan.',
        ],
      ],
    ],
  ],
  [
    'price-first',
    'returns',
    ['Reprice the first nickel shipment', 'Hitung ulang nilai kiriman nikel pertama'],
    [
      'In a classroom ledger, nickel export receipts climb from 40 to 72 credits. How much of the rise can we reproduce without shipping more?',
      'Dalam buku penjualan untuk latihan, penerimaan ekspor nikel naik dari 40 menjadi 72 poin. Berapa kenaikan yang bisa diperoleh tanpa menambah jumlah kiriman?',
    ],
    [
      'The IMF’s 2023 assessment attributed part of Indonesia’s export gains to higher world prices. Volume and further processing were also possible contributors. Our invented ledger holds the product unchanged: first 10 units at 4 credits each, then 12 at 6.',
      'Kajian IMF tahun 2023 mengaitkan sebagian kenaikan nilai ekspor Indonesia dengan kenaikan harga dunia. Volume dan pengolahan lebih lanjut juga mungkin berperan. Dalam contoh rekaan ini jenis produknya tetap: mula-mula 10 unit seharga 4 poin per unit, lalu 12 unit seharga 6 poin per unit.',
    ],
    [
      'Insert a middle row: sell the original quantity at the new price. Subtract adjacent totals and check that the gains sum to 32. Now switch the order, changing quantity first. Circle the gain that changes labels and explain why neither calculation measures the effect of processing.',
      'Sisipkan satu baris: jual jumlah awal dengan harga baru. Hitung selisih nilai antarbaris dan pastikan kenaikan totalnya 32 poin. Balik urutannya dengan mengubah jumlah lebih dulu. Lingkari bagian kenaikan yang berpindah kategori dan jelaskan mengapa kedua hitungan itu tidak mengukur dampak pengolahan.',
    ],
    [
      [
        [
          'In the exercise, what are 10 original units worth at the new price of 6 credits?',
          'Dalam latihan ini, berapa nilai 10 unit awal dengan harga baru 6 poin?',
        ],
        ['60 credits', '60 poin'],
        ['72 credits', '72 poin'],
        [
          'Ten times six isolates the price change. The final bill also includes two extra units.',
          'Sepuluh kali enam hanya memperhitungkan perubahan harga. Tagihan akhir juga mencakup dua unit tambahan.',
        ],
      ],
      [
        [
          'In a price-first calculation, what do two extra nickel units add when price rises from 4 to 6 credits?',
          'Jika harga dihitung lebih dulu, berapa tambahan dari dua unit nikel saat harga naik dari 4 ke 6 poin?',
        ],
        ['12 credits', '12 poin'],
        ['8 credits', '8 poin'],
        [
          'The extra units sell at 6 in this sequence. Using 4 would change quantity first.',
          'Dalam urutan ini, unit tambahan terjual seharga 6 poin per unit. Harga 4 poin dipakai jika jumlah diubah lebih dulu.',
        ],
      ],
      [
        [
          'Why does reversing the order shift part of the exercise’s export gain between categories?',
          'Mengapa urutan hitung yang dibalik menggeser sebagian kenaikan nilai ekspor dalam latihan ini?',
        ],
        ['Extra units also earn the price increase', 'Unit tambahan juga menikmati kenaikan harga'],
        ['The final shipment changes in value', 'Nilai kiriman terakhir ikut berubah'],
        [
          'Two extra units times two extra credits gives four credits assigned to whichever change comes second. The total stays 72.',
          'Dua unit tambahan dikali kenaikan dua poin menghasilkan empat poin yang masuk ke perubahan kedua. Nilai akhir tetap 72 poin.',
        ],
      ],
    ],
  ],
  [
    'voices-on-appeal',
    'appeal',
    ['Three voices in one nickel headline', 'Tiga suara dalam satu judul berita nikel'],
    [
      'A mock news brief attributes the stainless steel industry’s access argument to a WTO panel. Who actually made that argument in the account?',
      'Contoh berita untuk latihan menyebut panel WTO sebagai pihak yang mengemukakan argumen soal akses bahan baku baja tahan karat. Menurut sumber, siapa yang mengemukakannya?',
    ],
    [
      'Indonesia sought more domestic processing. The European Commission argued that export restrictions limited access to inputs for stainless steel. A World Trade Organization panel found in the EU’s favour. Indonesia appealed. In July 2023 the Commission reported that the appeals body could not function, delaying final resolution.',
      'Indonesia menginginkan lebih banyak pengolahan di dalam negeri. Komisi Eropa berpendapat bahwa pembatasan ekspor mempersempit akses bahan baku baja tahan karat. Panel Organisasi Perdagangan Dunia memenangkan Uni Eropa. Indonesia mengajukan banding. Pada Juli 2023 Komisi Eropa melaporkan bahwa badan banding tidak berfungsi sehingga penyelesaian akhir tertunda.',
    ],
    [
      'Make a speaker list for the editor. Give Indonesia an aim and an action; give the Commission an argument and a dated report. Reserve a separate line for the panel. Rewrite the headline and add a sentence explaining what the account does not tell you about the panel’s reasoning.',
      'Buat daftar pihak untuk redaktur. Catat tujuan dan tindakan Indonesia serta argumen dan laporan bertanggal dari Komisi Eropa. Sediakan baris khusus untuk panel. Tulis ulang judul berita dan tambahkan satu kalimat tentang alasan putusan panel yang belum bisa diketahui dari uraian itu.',
    ],
    [
      [
        [
          'Who raised the stainless steel input concern in the account of the nickel dispute?',
          'Siapa yang mempersoalkan akses bahan baku baja tahan karat dalam uraian sengketa nikel?',
        ],
        ['The European Commission', 'Komisi Eropa'],
        ['The WTO appeals body', 'Badan banding WTO'],
        [
          'The Commission presented the access argument. The appeals body appears in the report about a procedural delay.',
          'Komisi Eropa mengajukan argumen soal akses. Badan banding disebut dalam laporan tentang hambatan prosedural.',
        ],
      ],
      [
        [
          'What does the reported WTO panel outcome establish about the nickel dispute?',
          'Apa yang diketahui dari hasil putusan panel WTO dalam sengketa nikel?',
        ],
        ['Which side prevailed at that stage', 'Pihak yang menang pada tahap itu'],
        ['Which input costs the panel measured', 'Biaya bahan baku yang diukur panel'],
        [
          'The account identifies the EU as the winning party at panel level but gives no cost calculations by the panel.',
          'Uraian itu menyebut Uni Eropa sebagai pemenang di tingkat panel tanpa memuat perhitungan biaya oleh panel.',
        ],
      ],
      [
        [
          'What prevented a final resolution in the Commission’s July 2023 account of Indonesia’s appeal?',
          'Menurut laporan Komisi Eropa pada Juli 2023, apa yang menghambat penyelesaian akhir setelah Indonesia mengajukan banding?',
        ],
        ['The appeals body could not function', 'Badan banding tidak berfungsi'],
        ['The panel had not reached a finding', 'Panel belum mengambil putusan'],
        [
          'The panel had already found in favour of the EU. The blockage arose at the next stage.',
          'Panel sudah memenangkan Uni Eropa. Hambatan muncul pada tahap berikutnya.',
        ],
      ],
    ],
  ],
  [
    'partial-bid',
    'smelters',
    ['How far does the high bid go?', 'Berapa banyak bijih yang laku dengan harga tinggi?'],
    [
      'In a fictional auction, a mine has ten lots of ore. Its highest bidder may take only some of them.',
      'Dalam lelang rekaan, sebuah tambang menawarkan sepuluh lot bijih. Penawar tertinggi mungkin hanya mau membeli sebagian.',
    ],
    [
      'Indonesia’s January 2020 nickel ore export ban makes local buying options important for bargaining. Assume these domestic offers in credits per lot, with identical delivery costs: one plant pays 8 per lot for all ten or takes none. Alternatively, another pays 9 for up to six lots and a third takes the rest at 7.',
      'Larangan ekspor bijih nikel Indonesia pada Januari 2020 membuat pilihan pembeli lokal penting bagi daya tawar. Misalkan biaya pengiriman sama dan harga dinyatakan dalam poin per lot. Satu pabrik membayar 8 per lot asalkan mendapat sepuluh lot sekaligus. Pilihan lain, pabrik kedua membayar 9 untuk paling banyak enam lot dan pabrik ketiga membeli sisanya seharga 7.',
    ],
    [
      'Write a sales slip for each plan. Compare total receipts, then cut the second plant’s limit to four lots. Redo both slips. Find the smallest number of lots the high bidder must take for a split sale to beat the single contract. Show the tie as a check.',
      'Tulis nota penjualan untuk tiap rencana. Bandingkan total penerimaan, lalu turunkan batas pembelian pabrik kedua menjadi empat lot. Hitung ulang kedua nota. Cari jumlah minimal lot yang harus dibeli penawar tertinggi agar penjualan terpisah mengungguli kontrak tunggal. Periksa juga kapan hasilnya sama.',
    ],
    [
      [
        [
          'In the auction exercise, what do six lots at 9 and four at 7 earn together?',
          'Dalam latihan lelang, berapa hasil penjualan enam lot seharga 9 dan empat lot seharga 7?',
        ],
        ['82 credits', '82 poin'],
        ['80 credits', '80 poin'],
        [
          'Add 54 and 28. Averaging the two prices equally would give the wrong weight to the larger order.',
          'Jumlahkan 54 dan 28. Rata-rata sederhana kedua harga mengabaikan perbedaan jumlah pesanan.',
        ],
      ],
      [
        [
          'Which classroom offer pays more for ten lots if only four can earn 9 and the remainder earn 7?',
          'Dalam simulasi, tawaran mana yang lebih menguntungkan untuk sepuluh lot jika hanya empat dihargai 9 dan sisanya 7?',
        ],
        ['All ten at 8', 'Sepuluh lot seharga 8 per lot'],
        ['Four at 9 and six at 7', 'Empat lot seharga 9 dan enam seharga 7'],
        [
          'The split now pays 36 plus 42, two credits below the single contract’s 80.',
          'Penjualan terpisah kini menghasilkan 36 ditambah 42, dua poin di bawah nilai kontrak tunggal sebesar 80.',
        ],
      ],
      [
        [
          'In a ten-lot exercise with prices of 9 and 7, how many lots at 9 first beat a flat price of 8?',
          'Dalam latihan sepuluh lot dengan harga 9 dan 7, berapa lot minimal pada harga 9 agar hasilnya melebihi harga seragam 8?',
        ],
        ['Six lots', 'Enam lot'],
        ['Five lots', 'Lima lot'],
        [
          'At five each, the premium and discount cancel. Switching one more lot from 7 to 9 adds two credits.',
          'Jika masing-masing lima lot, kelebihan dan kekurangan harga saling menutup. Memindahkan satu lot lagi dari harga 7 ke 9 menambah dua poin.',
        ],
      ],
    ],
  ],
  [
    'basket-pay',
    'returns',
    ['A raise that buys less', 'Upah naik, belanja berkurang'],
    [
      'A fictional smelter worker’s weekly pay rises from 100 to 120 credits. The family disputes whether the raise covers higher prices.',
      'Dalam contoh rekaan, upah mingguan pekerja pabrik peleburan naik dari 100 menjadi 120 poin. Keluarganya berbeda pendapat apakah kenaikan itu menutup kenaikan harga.',
    ],
    [
      'The IMF’s 2023 assessment noted smelter investment in Central Sulawesi and North Maluku. To investigate household gains, compare pay with local costs. In this exercise a fixed basket of goods initially costs 10 credits. Test two possible new prices for exactly the same basket: 15 and 12.',
      'Kajian IMF tahun 2023 mencatat investasi pabrik peleburan di Sulawesi Tengah dan Maluku Utara. Untuk menilai manfaat bagi rumah tangga, bandingkan upah dengan biaya hidup setempat. Dalam latihan ini, satu paket barang awalnya berharga 10 poin. Uji dua kemungkinan harga baru untuk paket yang isinya sama persis: 15 dan 12.',
    ],
    [
      'Draw three shopping lists. Divide weekly pay by the basket price to count affordable baskets on each. Work backwards from the old basket count to find the wage needed at 15. Write a verdict for the family and one reason it might not describe their neighbours.',
      'Buat tiga daftar belanja. Bagi upah mingguan dengan harga paket untuk menghitung berapa paket yang bisa dibeli. Dari jumlah paket awal, hitung upah yang diperlukan saat harga mencapai 15. Tulis kesimpulan untuk keluarga itu dan satu alasan mengapa hasilnya mungkin berbeda bagi tetangga mereka.',
    ],
    [
      [
        [
          'In the wage exercise, how many baskets at 15 credits can a worker buy with 120?',
          'Dalam latihan upah, berapa paket seharga 15 poin yang bisa dibeli dengan 120 poin?',
        ],
        ['Eight baskets', 'Delapan paket'],
        ['Twelve baskets', 'Dua belas paket'],
        [
          'Divide 120 by 15. Twelve baskets would require the original price of 10.',
          'Bagi 120 dengan 15. Dua belas paket baru terbeli jika harganya masih 10 poin.',
        ],
      ],
      [
        [
          'What weekly pay preserves ten baskets at an assumed new price of 15 each?',
          'Berapa upah mingguan agar tetap bisa membeli sepuluh paket jika harga baru diasumsikan 15 poin per paket?',
        ],
        ['150 credits', '150 poin'],
        ['125 credits', '125 poin'],
        [
          'All ten baskets cost more. Adding just one basket’s price increase to 120 leaves a shortfall.',
          'Harga kesepuluh paket naik. Menambahkan kenaikan harga satu paket saja ke 120 poin belum cukup.',
        ],
      ],
      [
        [
          'In the example, what happens to purchasing power when pay goes from 100 to 120 and basket cost from 10 to 12?',
          'Dalam contoh ini, bagaimana daya beli saat upah naik dari 100 ke 120 dan harga paket dari 10 ke 12?',
        ],
        ['It stays level', 'Tetap sama'],
        ['It rises by a fifth', 'Naik seperlima'],
        [
          'Pay rises by a fifth, but so does the basket price. Both pay packets buy ten baskets.',
          'Upah naik seperlima, begitu pula harga paket. Upah lama dan baru sama-sama cukup untuk sepuluh paket.',
        ],
      ],
    ],
  ],
  [
    'cargo-calendar',
    'appeal',
    ['The date on the cargo file', 'Tanggal dalam berkas pengiriman'],
    [
      'A fictional importer receives a notice about nickel ore just before a booking deadline. The notice has two dates.',
      'Dalam simulasi ini, pengimpor menerima pemberitahuan tentang bijih nikel menjelang tenggat pemesanan angkutan. Ada dua tanggal di dalamnya.',
    ],
    [
      'In July 2023 the European Commission reported an appeal stalled after a WTO panel finding for the EU. That record gives no shipment clearance. For a separate classroom test, assume a verified rule permitting the proposed ore export is published on day 3 but applies only to departures from day 8 onward.',
      'Pada Juli 2023 Komisi Eropa melaporkan bahwa proses banding terhambat setelah panel WTO memenangkan Uni Eropa. Catatan itu bukan izin pengiriman. Untuk latihan terpisah, anggap ada aturan terverifikasi yang membolehkan ekspor bijih tersebut. Aturan terbit pada hari ke-3 tetapi hanya berlaku untuk keberangkatan mulai hari ke-8.',
    ],
    [
      'Draw a calendar for proposed departures on days 6 and 9. Mark which passes the timing test. Now change just the product in the hypothetical notice: it covers processed material instead of ore. Annotate each departure again and write the two checks a clerk should perform before relying on the notice.',
      'Buat kalender untuk rencana keberangkatan hari ke-6 dan ke-9. Tandai yang memenuhi syarat waktu. Kini ubah cakupan pemberitahuan rekaan itu dari bijih menjadi bahan olahan. Beri catatan baru pada tiap jadwal dan tulis dua hal yang perlu diperiksa petugas sebelum mengandalkan pemberitahuan tersebut.',
    ],
    [
      [
        [
          'In the exercise, which date controls departures under a rule published on day 3 and effective from day 8?',
          'Dalam latihan, tanggal mana yang menentukan jadwal keberangkatan jika aturan terbit hari ke-3 dan berlaku mulai hari ke-8?',
        ],
        ['Day 8', 'Hari ke-8'],
        ['Day 3', 'Hari ke-3'],
        [
          'Publication makes the text available earlier than the first departure it covers.',
          'Naskah aturan sudah tersedia sebelum tanggal keberangkatan pertama yang dicakupnya.',
        ],
      ],
      [
        [
          'What fails for a day 9 ore departure if the mock rule covers processed material from day 8?',
          'Apa yang tidak sesuai untuk pengiriman bijih hari ke-9 jika aturan rekaan mencakup bahan olahan mulai hari ke-8?',
        ],
        ['The product test', 'Syarat jenis produk'],
        ['The timing test', 'Syarat waktu'],
        [
          'Day 9 is late enough, but the notice describes a different cargo.',
          'Hari ke-9 sudah masuk masa berlaku, tetapi jenis muatan dalam pemberitahuan berbeda.',
        ],
      ],
      [
        [
          'What links the fictional departure calendar to the July 2023 nickel dispute report?',
          'Apa kaitan kalender keberangkatan rekaan dengan laporan sengketa nikel Juli 2023?',
        ],
        [
          'It illustrates a missing check',
          'Kalender mencontohkan pemeriksaan yang masih diperlukan',
        ],
        ['It dates the end of the appeal', 'Kalender menunjukkan kapan banding berakhir'],
        [
          'The dates are invented to test a rule. The Commission described an obstacle to resolution, not a timetable for exports.',
          'Tanggal itu dibuat untuk menguji penerapan aturan. Komisi Eropa menjelaskan hambatan penyelesaian sengketa, bukan jadwal ekspor.',
        ],
      ],
    ],
  ],
  [
    'plant-threshold',
    'smelters',
    ['How many orders pay for the plant?', 'Berapa pesanan yang menutup biaya pabrik?'],
    [
      'In this exercise a nickel buyer’s board expects 30 orders for processed output. Its sales team can confirm only 12.',
      'Dalam simulasi, direksi perusahaan pembeli memperkirakan ada 30 pesanan nikel olahan. Tim penjualan baru bisa memastikan 12 pesanan.',
    ],
    [
      'Under Indonesia’s January 2020 domestic processing requirement, a buyer could invest locally or buy processed output. Assume equal orders and compare costs in credits for one period only. Building locally costs 60 upfront plus 6 per order, including ore. Buying the same output costs 9 per order with no upfront payment.',
      'Dengan kewajiban pengolahan dalam negeri di Indonesia pada Januari 2020, pembeli bisa berinvestasi di Indonesia atau membeli hasil olahan. Anggap semua pesanan sama besar dan bandingkan biaya dalam poin untuk satu periode saja. Membangun pabrik lokal perlu 60 poin di muka ditambah 6 per pesanan, termasuk bijih. Membeli produk yang sama perlu 9 per pesanan tanpa biaya awal.',
    ],
    [
      'Brief the board on one page. Show both bills at confirmed and forecast demand. Divide the upfront cost by the saving per order to find the tie. Recommend a commitment threshold, then name one reason the mine supplying ore might judge a new plant differently from the buyer.',
      'Tulis telaah satu halaman untuk direksi. Sajikan kedua perhitungan biaya untuk pesanan pasti dan perkiraan. Bagi biaya awal dengan penghematan per pesanan untuk mencari titik impas. Usulkan batas jumlah pesanan untuk memulai investasi. Jelaskan mengapa penambang pemasok bijih mungkin menilai pabrik baru secara berbeda.',
    ],
    [
      [
        [
          'In the plant exercise, how many orders recover 60 upfront at a saving of 3 each?',
          'Dalam latihan investasi pabrik, berapa pesanan yang menutup biaya awal 60 jika tiap pesanan menghemat 3?',
        ],
        ['Twenty orders', 'Dua puluh pesanan'],
        ['Ten orders', 'Sepuluh pesanan'],
        [
          'Twenty savings of 3 cover 60. Dividing by the production cost of 6 mistakes an expense for a saving.',
          'Dua puluh kali penghematan sebesar 3 menutup biaya 60. Biaya produksi 6 bukanlah penghematan per pesanan.',
        ],
      ],
      [
        [
          'In the simulation, which plan costs less for 12 orders if buying costs 9 each and a plant costs 60 plus 6 each?',
          'Dalam simulasi 12 pesanan, mana yang lebih murah jika harga beli 9 per pesanan dan biaya pabrik 60 ditambah 6 per pesanan?',
        ],
        ['Buying the output', 'Membeli hasil olahan'],
        ['Building the plant', 'Membangun pabrik'],
        [
          'Buying costs 108. The plant costs 72 to run plus 60 upfront, or 132.',
          'Biaya pembelian 108 poin. Biaya operasi pabrik 72 ditambah biaya awal 60 menjadi 132 poin.',
        ],
      ],
      [
        [
          'What would make a proposed smelter a bargaining gain for a nearby mine?',
          'Apa yang membuat rencana pabrik peleburan menguntungkan daya tawar tambang di dekatnya?',
        ],
        ['A competing offer for its ore', 'Tawaran pesaing untuk membeli bijihnya'],
        ['Lower costs for the plant owner', 'Biaya pemilik pabrik yang lebih rendah'],
        [
          'A competing bid lets the mine turn down another offer. Savings for the owner need not reach the mine.',
          'Tawaran pesaing memungkinkan tambang menolak tawaran lain. Penghematan pemilik pabrik belum tentu dinikmati tambang.',
        ],
      ],
    ],
  ],
  [
    'neighbour-test',
    'returns',
    ['Two neighbours, opposite verdicts', 'Dua tetangga, kesimpulan berlawanan'],
    [
      'In a fictional district with a new smelter, residents’ real earnings rise. Choosing a different comparison district reverses the apparent advantage.',
      'Di sebuah kabupaten rekaan dengan pabrik peleburan baru, penghasilan riil warga naik. Keunggulan yang tampak justru berbalik saat kabupaten pembanding diganti.',
    ],
    [
      'The IMF’s 2023 assessment noted smelter investment in Central Sulawesi and North Maluku. These classroom figures describe neither province. Set each district’s initial earnings after adjusting for living costs to 100. Over the same period the plant district reaches 116, while nearby districts without plants reach 110 and 118.',
      'Kajian IMF tahun 2023 mencatat investasi pabrik peleburan di Sulawesi Tengah dan Maluku Utara. Angka latihan ini bukan data kedua provinsi itu. Tetapkan indeks awal penghasilan tiap kabupaten setelah penyesuaian biaya hidup sebesar 100. Pada akhir periode yang sama, kabupaten dengan pabrik mencapai 116, sedangkan dua kabupaten tetangga tanpa pabrik mencapai 110 dan 118.',
    ],
    [
      'Draft a note for residents. Subtract each neighbour’s gain from the plant district’s gain. Report both differences alongside the change residents actually experienced. Ask for earlier earnings trends before choosing a comparison. Explain why picking the neighbour that gives the biggest advantage could mislead the meeting.',
      'Tulis catatan untuk warga. Kurangi kenaikan di kabupaten berpabrik dengan kenaikan di masing-masing kabupaten tetangga. Laporkan kedua selisih beserta perubahan yang dialami warga. Minta data tren penghasilan sebelumnya untuk memilih pembanding. Jelaskan mengapa memilih tetangga yang menghasilkan keunggulan terbesar bisa menyesatkan peserta rapat.',
    ],
    [
      [
        [
          'With both indices starting at 100 in the exercise, how far does a rise to 116 outpace a rise to 110?',
          'Jika kedua indeks latihan bermula dari 100, berapa keunggulan kenaikan ke 116 dibanding kenaikan ke 110?',
        ],
        ['Six index points', 'Enam poin indeks'],
        ['Sixteen index points', 'Enam belas poin indeks'],
        [
          'The neighbour gained ten points too. Subtract those ten from the plant district’s sixteen.',
          'Kabupaten tetangga juga naik sepuluh poin. Kurangi enam belas poin kenaikan di kabupaten berpabrik dengan sepuluh poin itu.',
        ],
      ],
      [
        [
          'In the exercise, how should residents read a rise from 100 to 116 beside a neighbour’s rise from 100 to 118?',
          'Dalam latihan, bagaimana warga menafsirkan kenaikan dari 100 ke 116 saat indeks tetangga naik dari 100 ke 118?',
        ],
        ['A gain that trails the neighbour', 'Naik, tetapi tertinggal dari tetangga'],
        ['A loss of two points at home', 'Turun dua poin di daerah sendiri'],
        [
          'The two-point deficit compares gains across places. Residents still gained sixteen points over time.',
          'Selisih minus dua poin membandingkan kenaikan antardaerah. Penghasilan riil warga sendiri tetap naik enam belas poin indeks.',
        ],
      ],
      [
        [
          'What makes one district a more credible comparison for a smelter study?',
          'Apa yang memperkuat alasan memilih suatu kabupaten sebagai pembanding dalam kajian pabrik peleburan?',
        ],
        ['Similar earnings trends before the plant', 'Tren penghasilan serupa sebelum ada pabrik'],
        [
          'A wider earnings gap after the plant',
          'Selisih penghasilan lebih lebar setelah ada pabrik',
        ],
        [
          'Earlier trends help assess whether the districts tended to move together. Selecting by the later gap favours a particular verdict.',
          'Tren terdahulu membantu menilai apakah kedua daerah cenderung bergerak seiring. Memilih berdasarkan selisih akhir mengarahkan hasil ke kesimpulan tertentu.',
        ],
      ],
    ],
  ],
  [
    'cost-of-waiting',
    'appeal',
    ['What is a flexible order worth?', 'Berapa nilai keluwesan pesanan?'],
    [
      'A fictional steel buyer must choose between securing an alternative input now and waiting for clarity on Indonesian nickel ore exports.',
      'Dalam simulasi ini, pembeli bahan baku baja harus memilih antara mengamankan bahan pengganti sekarang dan menunggu kepastian ekspor bijih nikel Indonesia.',
    ],
    [
      'In July 2023 the European Commission described a stalled appeal after a WTO panel found for the EU. Assume no probabilities are known. Assume a substitute costs 14 credits. Waiting costs 10 if export permission is verified by the deadline, otherwise 22 for a late substitute. No ore ships without permission.',
      'Pada Juli 2023 Komisi Eropa menjelaskan hambatan banding setelah panel WTO memenangkan Uni Eropa. Peluang tiap hasil dalam latihan ini tidak diketahui. Misalkan bahan pengganti berharga 14 poin. Jika menunggu, biayanya 10 bila izin ekspor terverifikasi tepat waktu, atau 22 untuk pembelian pengganti yang terlambat. Bijih hanya dikirim jika diizinkan.',
    ],
    [
      'Brief the purchasing committee. In each outcome subtract the cheapest available cost from each plan’s bill. Recommend the plan with the smaller worst overpayment. Repeat if a late substitute costs 17. End with a sentence for customers separating your choice from any prediction about the appeal.',
      'Susun nota untuk panitia pembelian. Pada tiap kemungkinan hasil, kurangi biaya setiap rencana dengan biaya terendah yang tersedia saat itu. Pilih rencana dengan kelebihan biaya maksimum terkecil. Ulangi jika pengganti yang dibeli belakangan berharga 17. Akhiri dengan kalimat untuk pelanggan yang membedakan pilihan Anda dari ramalan hasil banding.',
    ],
    [
      [
        [
          'In the exercise, how much extra does committing at 14 cost if permission would allow buying at 10?',
          'Dalam latihan, berapa kelebihan biaya jika sudah berkomitmen pada harga 14 padahal izin terverifikasi memungkinkan pembelian seharga 10?',
        ],
        ['Four credits extra', 'Tambahan empat poin'],
        ['Eight credits extra', 'Tambahan delapan poin'],
        [
          'Compare 14 with 10 in the same outcome. Eight measures the penalty for waiting when the fallback costs 22.',
          'Bandingkan 14 dengan 10 dalam keadaan yang sama. Delapan poin adalah kerugian akibat menunggu jika pengganti berharga 22.',
        ],
      ],
      [
        [
          'Which plan limits worst overpayment when the fictional fixed offer is 14 and waiting costs 10 or 22?',
          'Rencana mana yang memperkecil kelebihan biaya maksimum jika tawaran tetap dalam simulasi sebesar 14 dan biaya menunggu 10 atau 22?',
        ],
        ['Secure the substitute now', 'Pesan pengganti sekarang'],
        ['Wait for the deadline', 'Tunggu sampai tenggat'],
        [
          'Committing can cost four extra. Waiting can cost eight extra. That comparison needs no prediction of the appeal.',
          'Memesan sekarang bisa menambah empat poin. Menunggu bisa menambah delapan poin. Perbandingan ini tidak memerlukan prediksi hasil banding.',
        ],
      ],
      [
        [
          'Why does waiting minimise worst overpayment in the revised example with costs of 10 or 17 against a fixed 14?',
          'Mengapa menunggu meminimalkan kelebihan biaya maksimum dalam contoh baru dengan biaya 10 atau 17 dibanding harga tetap 14?',
        ],
        ['The downside falls to three credits', 'Risiko biaya tambahan turun menjadi tiga poin'],
        ['Permission becomes more likely', 'Peluang memperoleh izin meningkat'],
        [
          'Seventeen minus fourteen is three, below the four at risk by committing. A cheaper substitute says nothing about permission.',
          'Selisih 17 dan 14 hanya tiga, di bawah risiko empat poin jika langsung memesan. Harga pengganti tidak menunjukkan peluang izin.',
        ],
      ],
    ],
  ],
]
