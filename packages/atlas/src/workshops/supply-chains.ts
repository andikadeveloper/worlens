import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'missing-crates',
    'detour',
    ['Three crates cross a month boundary', 'Tiga peti tiba pada bulan berikutnya'],
    [
      'In early 2024, Red Sea diversions around southern Africa could shift January arrivals into February. How would you spot a delay in two pages of customs records?',
      'Pada awal 2024, pengalihan rute dari Laut Merah mengitari ujung selatan Afrika bisa menggeser kedatangan Januari ke Februari. Bagaimana kamu mengenali keterlambatan dari dua halaman catatan pabean?',
    ],
    [
      'Use this fictional ledger, not actual trade figures. Cover the last sentence of this paragraph for now. A buyer expects 12 crates in January and 11 in February. Customs records 9 and 14 respectively. Each crate has a unique identifier. Three February crates bear the same identifiers as the three missing from the January list.',
      'Gunakan buku catatan rekaan ini, bukan angka perdagangan sebenarnya. Tutupi dulu kalimat terakhir paragraf ini. Pembeli menantikan 12 peti pada Januari dan 11 pada Februari. Bea cukai mencatat masing-masing 9 dan 14. Tiap peti punya kode unik. Tiga peti pada Februari memiliki kode yang sama dengan tiga peti yang belum tiba pada Januari.',
    ],
    [
      'Make three columns: expected, recorded and difference. Enter each month and a total row. Using only the counts, write one explanation besides delay that fits the totals. Uncover the last sentence. Draw arrows linking the late crates to their original month and explain how the new evidence changes your confidence.',
      'Buat kolom perkiraan, realisasi, dan selisih. Isi tiap bulan dan baris jumlah. Berdasarkan angka saja, tulis satu penjelasan selain keterlambatan yang sesuai dengan jumlah tadi. Baca kalimat yang tadi kamu tutupi. Tarik panah dari peti yang terlambat ke bulan kedatangan semula dan jelaskan bagaimana bukti baru itu mengubah keyakinanmu.',
    ],
    [
      [
        [
          'In a sample ledger, 9 of 12 expected January crates arrive. What is recorded minus expected?',
          'Dalam contoh pembukuan, 9 dari 12 peti yang dinanti pada Januari tiba. Berapa realisasi dikurangi perkiraan?',
        ],
        ['Minus three crates', 'Minus tiga peti'],
        ['Plus three crates', 'Plus tiga peti'],
        [
          'Subtract the plan from the count: nine minus twelve gives a negative difference.',
          'Kurangi jumlah aktual dengan rencana: sembilan dikurangi dua belas menghasilkan selisih negatif.',
        ],
      ],
      [
        [
          'A sample plan lists 12 and 11 crates; arrivals are 9 and 14. What happens to the combined shortfall?',
          'Rencana contoh mencantumkan 12 dan 11 peti, sedangkan yang tiba 9 dan 14. Berapa kekurangan gabungannya?',
        ],
        ['It falls to zero', 'Turun menjadi nol'],
        ['It stays at three', 'Tetap tiga peti'],
        [
          'Both totals are 23. The excess in the second month offsets the first shortfall in the sum.',
          'Keduanya berjumlah 23 peti. Kelebihan bulan kedua menutup kekurangan bulan pertama dalam perhitungan total.',
        ],
      ],
      [
        [
          'What distinguishes late crates from unrelated replacements when two monthly totals balance?',
          'Apa yang membedakan peti terlambat dari peti pengganti ketika jumlah dua bulan seimbang?',
        ],
        ['Matching unique identifiers', 'Kecocokan kode unik'],
        ['Matching shipment counts', 'Kecocokan jumlah kiriman'],
        [
          'Different cargo can produce the same count. The identifiers trace the original crates.',
          'Muatan berbeda bisa menghasilkan jumlah yang sama. Kode unik melacak peti semula.',
        ],
      ],
    ],
  ],
  [
    'model-to-memo',
    'reshoring',
    ['A model result lands on a factory desk', 'Hasil simulasi sampai ke meja manajer pabrik'],
    [
      'The OECD’s 2025 review modelled a broad shift towards domestic production. Many economies became less stable in the model. What can one factory take from that finding?',
      'Kajian OECD tahun 2025 menyimulasikan peralihan besar ke produksi dalam negeri. Dalam simulasi itu banyak perekonomian menjadi kurang stabil. Apa pelajarannya bagi satu pabrik?',
    ],
    [
      'Moving production home can reduce delays at borders. It can also put suppliers on the same electricity grid. A fictional factory is considering just one local backup for a critical part while keeping its current supplier. The scope of that decision differs from the modelled shift.',
      'Memindahkan produksi ke dalam negeri bisa mengurangi keterlambatan di perbatasan. Namun, para pemasok bisa bergantung pada jaringan listrik yang sama. Sebuah pabrik rekaan mempertimbangkan satu pemasok cadangan lokal untuk komponen penting sambil mempertahankan pemasok lama. Cakupan keputusan itu berbeda dari perubahan dalam simulasi.',
    ],
    [
      'Make two index cards labelled study and proposal. On each, record what changes, who is affected and what outcome would matter. For the proposal, try days without parts. Draft a margin note explaining why the study warrants a test rather than a verdict on this backup.',
      'Buat dua kartu berjudul kajian dan usulan. Pada masing-masing kartu, catat apa yang berubah, siapa yang terdampak, dan hasil apa yang penting. Untuk usulan, coba gunakan jumlah hari tanpa komponen. Tulis catatan singkat mengapa kajian itu menjadi alasan untuk menguji cadangan, bukan dasar untuk langsung menerima atau menolaknya.',
    ],
    [
      [
        [
          'What kind of evidence underlies the OECD’s 2025 finding about a broad shift home?',
          'Jenis bukti apa yang mendasari temuan OECD tahun 2025 tentang peralihan besar ke produksi domestik?',
        ],
        ['A modelled scenario', 'Skenario simulasi'],
        ['A factory trial', 'Uji coba pabrik'],
        [
          'The result describes economies in a model. It is not a measurement of a particular backup order.',
          'Hasil itu menggambarkan perekonomian dalam model, bukan pengukuran atas pesanan cadangan tertentu.',
        ],
      ],
      [
        [
          'How does adding a local backup differ from replacing a factory’s foreign supplier?',
          'Apa bedanya menambah cadangan lokal dengan mengganti pemasok luar negeri sebuah pabrik?',
        ],
        ['The existing source remains', 'Sumber lama dipertahankan'],
        ['The border exposure disappears', 'Risiko perbatasan hilang'],
        [
          'Retaining the original source preserves a choice but leaves its deliveries exposed to border delays.',
          'Mempertahankan sumber lama memberi pilihan, tetapi kirimannya masih bisa tertahan di perbatasan.',
        ],
      ],
      [
        [
          'Which factory measure most directly tests continuity of parts supply?',
          'Ukuran apa yang paling langsung menguji kesinambungan pasokan komponen di pabrik?',
        ],
        ['Days without parts', 'Jumlah hari tanpa komponen'],
        ['Distance to supplier', 'Jarak ke pemasok'],
        [
          'Distance can affect delivery, but days without parts record the shortage the buyer hopes to prevent.',
          'Jarak bisa memengaruhi pengiriman, tetapi jumlah hari tanpa komponen mencatat kekurangan yang ingin dicegah pembeli.',
        ],
      ],
    ],
  ],
  [
    'follow-the-receipt',
    'services',
    ['Two logos on one booking receipt', 'Dua logo pada satu bukti pemesanan'],
    [
      'The OECD’s supply chain review highlights reliance on a small number of global service providers. Where might that reliance show up on a freight receipt?',
      'Kajian rantai pasok OECD menyoroti ketergantungan pada segelintir penyedia jasa global. Di bagian mana ketergantungan itu bisa terlihat pada bukti pemesanan angkutan?',
    ],
    [
      'Consider fictional receipts. Palm sells through East Desk and Pine sells through West Desk. Both desks require confirmation from Harbour Service. Reed books directly with its carrier, which confirms without Harbour. Count the firms that sell goods separately from those that confirm bookings.',
      'Perhatikan bukti pemesanan rekaan ini. Palem menjual lewat Loket Timur dan Pinus lewat Loket Barat. Kedua loket memerlukan konfirmasi dari Jasa Pelabuhan. Gelagah memesan langsung ke pengangkut yang memberi konfirmasi tanpa Jasa Pelabuhan. Hitung penjual barang terpisah dari pemberi konfirmasi pemesanan.',
    ],
    [
      'Draw a line from each seller to the provider that confirms its bookings. Include a desk only where the seller uses one. Merge repeated names into one circle. Cover Harbour Service with a coin and trace the lines that still reach confirmation. Write a caption explaining why a list of different desk names would mislead a buyer.',
      'Tarik garis dari tiap penjual ke pihak yang mengonfirmasi pemesanannya. Cantumkan loket hanya jika penjual memakainya. Satukan nama yang berulang dalam satu lingkaran. Tutupi Jasa Pelabuhan dengan koin dan telusuri jalur yang masih mencapai konfirmasi. Jelaskan dalam satu keterangan mengapa daftar nama loket yang berbeda bisa mengecoh pembeli.',
    ],
    [
      [
        [
          'Two fictional freight desks require the same firm’s approval. How many shared approval points do they have?',
          'Dua loket angkutan rekaan memerlukan persetujuan dari perusahaan yang sama. Berapa titik persetujuan yang mereka gunakan bersama?',
        ],
        ['One shared point', 'Satu titik bersama'],
        ['Two shared points', 'Dua titik bersama'],
        [
          'Each desk leads to the same decision maker. Counting desks counts entry points instead.',
          'Kedua loket bermuara pada pengambil keputusan yang sama. Jumlah loket hanya menghitung pintu masuk.',
        ],
      ],
      [
        [
          'In a sample receipt audit, what field best reveals a dependency behind different sales logos?',
          'Dalam contoh pemeriksaan bukti pemesanan, kolom apa yang paling jelas menunjukkan ketergantungan di balik logo penjual yang berbeda?',
        ],
        ['Required confirmation provider', 'Pihak yang wajib memberi konfirmasi'],
        ['Seller’s trading name', 'Nama dagang penjual'],
        [
          'The provider identifies whose approval the booking needs even when the sellers differ.',
          'Nama penyedia menunjukkan persetujuan siapa yang diperlukan meski penjualnya berbeda.',
        ],
      ],
      [
        [
          'Reed’s carrier confirms bookings directly, without the provider both desks use. What does that establish?',
          'Pengangkut Gelagah mengonfirmasi pemesanan secara langsung tanpa penyedia jasa yang dipakai kedua loket. Apa yang bisa disimpulkan?',
        ],
        ['Reed bypasses Harbour Service', 'Gelagah tidak perlu melalui Jasa Pelabuhan'],
        ['Reed avoids carrier delays', 'Gelagah terhindar dari keterlambatan pengangkut'],
        [
          'Reed does not need Harbour Service to confirm the booking. Its carrier could still face delays.',
          'Gelagah tidak memerlukan konfirmasi dari Jasa Pelabuhan. Pengangkutnya masih bisa mengalami keterlambatan.',
        ],
      ],
    ],
  ],
  [
    'stock-clock',
    'detour',
    ['The shipment arrives on day eight', 'Kiriman tiba pada hari kedelapan'],
    [
      'A longer journey around southern Africa could delay deliveries in early 2024. Imagine a factory waiting seven full working days before its next shipment arrives at the start of day eight.',
      'Pada awal 2024, perjalanan lebih jauh mengitari ujung selatan Afrika bisa menunda pengiriman. Bayangkan sebuah pabrik harus menunggu tujuh hari kerja penuh hingga kiriman berikutnya tiba pada awal hari kedelapan.',
    ],
    [
      'Use invented classroom figures. The shelf holds 60 parts. At ten parts per day, six full days are covered. Now suppose a new order raises use to fifteen per day from the first morning. The ship keeps exactly the same schedule in both cases.',
      'Gunakan angka rekaan untuk latihan. Di rak tersedia 60 komponen. Dengan pemakaian sepuluh per hari, stok cukup untuk enam hari penuh. Kini anggap pesanan baru menaikkan pemakaian menjadi lima belas per hari sejak pagi pertama. Jadwal kapal sama persis dalam kedua skenario.',
    ],
    [
      'Draw seven boxes for each production plan. Cross off stock as it is used, stopping at zero. Write unmet demand below each empty box. Tell the supervisor how many extra parts to secure under each plan and check by subtracting starting stock from seven days of demand.',
      'Gambar tujuh kotak untuk tiap rencana produksi. Kurangi stok sesuai pemakaian sampai nol. Tulis kebutuhan yang belum terpenuhi di bawah tiap kotak kosong. Beri tahu pengawas berapa komponen tambahan yang dibutuhkan tiap rencana. Periksa dengan mengurangi total kebutuhan tujuh hari dengan stok awal.',
    ],
    [
      [
        [
          'In a stock exercise, how long do 60 parts last at 15 per day?',
          'Dalam latihan persediaan, berapa lama 60 komponen bertahan jika terpakai 15 per hari?',
        ],
        ['Four full days', 'Empat hari penuh'],
        ['Five full days', 'Lima hari penuh'],
        [
          'Four batches of fifteen exhaust the shelf. Day five is the first uncovered day.',
          'Empat kelompok berisi lima belas menghabiskan stok. Hari kelima menjadi hari pertama tanpa stok.',
        ],
      ],
      [
        [
          'A sample factory uses ten parts daily for seven days and starts with 60. What must it add?',
          'Dalam contoh, pabrik memakai sepuluh komponen sehari selama tujuh hari dengan stok awal 60. Berapa tambahannya?',
        ],
        ['Ten parts', 'Sepuluh komponen'],
        ['Twenty parts', 'Dua puluh komponen'],
        [
          'Demand totals seventy. A delivery before work on day eight leaves only seven days to cover.',
          'Kebutuhan total tujuh puluh. Karena kiriman tiba sebelum kerja pada hari kedelapan, hanya tujuh hari yang perlu ditutup.',
        ],
      ],
      [
        [
          'What is the gap in a seven-day exercise with 60 parts and daily use of 15?',
          'Berapa kekurangan dalam latihan tujuh hari dengan 60 komponen dan pemakaian 15 per hari?',
        ],
        ['Forty-five parts', 'Empat puluh lima komponen'],
        ['Thirty parts', 'Tiga puluh komponen'],
        [
          'Seven days require 105 parts. Subtract the initial 60, or count three uncovered days at fifteen each.',
          'Tujuh hari memerlukan 105 komponen. Kurangi dengan 60 stok awal atau hitung tiga hari kekurangan masing-masing lima belas.',
        ],
      ],
    ],
  ],
  [
    'grid-test',
    'reshoring',
    ['Two local plants, one minimum order', 'Dua pabrik lokal, satu batas minimum'],
    [
      'A local supplier can avoid a border delay but still share an electricity grid with another factory. Would moving just the smaller order protect a minimum delivery?',
      'Pemasok lokal bisa terhindar dari antrean perbatasan tetapi masih memakai jaringan listrik yang sama dengan pabrik lain. Cukupkah memindahkan pesanan yang lebih kecil untuk menjamin pengiriman minimum?',
    ],
    [
      'In this fictional purchasing exercise two plants on one grid supply 65 and 35 units daily. At least 30 must arrive. A qualified domestic plant on another grid offers to take the 35. Assume an outage stops only plants on the affected grid and no plant can increase its allocation.',
      'Dalam latihan pembelian rekaan ini, dua pabrik pada satu jaringan memasok 65 dan 35 unit per hari. Sedikitnya 30 harus tiba. Pabrik dalam negeri yang memenuhi syarat di jaringan lain menawarkan diri memasok 35 unit itu. Anggap hanya pabrik di jaringan yang padam yang berhenti dan tak ada yang bisa menambah jatah.',
    ],
    [
      'Sketch both arrangements. For each, strike out one grid at a time and total surviving deliveries. Circle the smallest total. Decide whether to move the order. Reopen the decision if the buyer now needs 40 units, and name the outage that changes your answer.',
      'Gambar kedua susunan pemasok. Coret satu jaringan secara bergantian dan jumlahkan pasokan yang masih tiba. Lingkari jumlah terkecil. Putuskan apakah pesanan perlu dipindahkan. Tinjau kembali jika kebutuhan minimum naik menjadi 40 unit. Sebutkan pemadaman yang mengubah jawabanmu.',
    ],
    [
      [
        [
          'Two sample plants share their only grid and stop during its outage. How much of their combined 100 units arrives?',
          'Dua pabrik contoh hanya memakai satu jaringan bersama dan berhenti saat listrik padam. Berapa dari total 100 unit yang tiba?',
        ],
        ['Zero units', 'Nol unit'],
        ['Thirty-five units', 'Tiga puluh lima unit'],
        [
          'The smaller supplier depends on the same power source, so its allocation also stops.',
          'Pemasok kecil bergantung pada sumber listrik yang sama sehingga pasokannya ikut terhenti.',
        ],
      ],
      [
        [
          'With fictional orders of 65 and 35 on separate grids, what is the minimum after one grid fails?',
          'Jika pesanan rekaan 65 dan 35 unit memakai jaringan terpisah, berapa pasokan terendah saat satu jaringan padam?',
        ],
        ['Thirty-five units', 'Tiga puluh lima unit'],
        ['Sixty-five units', 'Enam puluh lima unit'],
        [
          'The larger plant can be the one that stops. The smaller order then sets the floor.',
          'Pabrik besarlah yang mungkin berhenti. Dalam kondisi itu pesanan kecil menentukan batas bawah.',
        ],
      ],
      [
        [
          'A sample buyer needs 40 units but only a 35-unit plant remains open. What is the deficit?',
          'Dalam contoh, pembeli perlu 40 unit tetapi hanya pabrik pemasok 35 unit yang beroperasi. Berapa kekurangannya?',
        ],
        ['Five units', 'Lima unit'],
        ['Twenty-five units', 'Dua puluh lima unit'],
        [
          'Compare remaining supply with the minimum of forty, not the lost order of sixty-five.',
          'Bandingkan sisa pasokan dengan batas minimum empat puluh, bukan dengan pesanan enam puluh lima yang hilang.',
        ],
      ],
    ],
  ],
  [
    'manual-queue',
    'services',
    ['Yesterday’s bookings take today’s slots', 'Pesanan kemarin memakai jatah hari ini'],
    [
      'Two exporters in a fictional outage drill share a manual booking desk. The usual online service is unavailable. The desk can confirm five bookings a day across both exporters combined.',
      'Dalam simulasi gangguan, dua eksportir berbagi satu loket pemesanan manual. Layanan daring yang biasa dipakai tidak tersedia. Loket dapat mengonfirmasi total lima pemesanan per hari untuk kedua eksportir.',
    ],
    [
      'A tested manual alternative may suit occasional orders. Test that limit with invented figures. Eight requests arrive on the first morning and four on the second. Older requests go first. Both exporters count a booking only when confirmed, and there is no opening queue.',
      'Jalur manual yang teruji mungkin memadai jika pesanan jarang masuk. Uji batasnya dengan angka rekaan. Delapan permintaan masuk pada pagi pertama dan empat pada pagi kedua. Dahulukan permintaan lama. Kedua eksportir hanya menghitung pemesanan yang terkonfirmasi. Awalnya tidak ada antrean.',
    ],
    [
      'Draw a desk log with opening queue, new requests, confirmations and closing queue. Carry the first closing balance to the next morning. Now lower second-day arrivals to two. Advise the exporters when they can clear the queue without another service, and show your arithmetic.',
      'Buat catatan loket berisi antrean awal, permintaan baru, konfirmasi, dan antrean akhir. Salin saldo akhir hari pertama ke pagi berikutnya. Kini kurangi permintaan hari kedua menjadi dua. Jelaskan kepada eksportir kapan antrean bisa dituntaskan tanpa layanan lain. Sertakan hitunganmu.',
    ],
    [
      [
        [
          'Eight trial requests reach a shared desk with five daily slots. How many wait overnight?',
          'Delapan permintaan uji masuk ke loket bersama dengan lima jatah harian. Berapa yang menunggu hingga besok?',
        ],
        ['Three requests', 'Tiga permintaan'],
        ['Five requests', 'Lima permintaan'],
        [
          'Five is the number completed. Subtract it from eight to find the waiting queue.',
          'Lima adalah jumlah yang selesai. Kurangkan dari delapan untuk memperoleh sisa antrean.',
        ],
      ],
      [
        [
          'In a drill, three requests carry over, four arrive and five clear. What remains?',
          'Dalam simulasi, tiga permintaan tersisa, empat masuk, dan lima selesai. Berapa sisanya?',
        ],
        ['Two pending requests', 'Dua permintaan tertunda'],
        ['One unused slot', 'Satu jatah tak terpakai'],
        [
          'Seven requests compete for five places. Looking only at new arrivals hides yesterday’s queue.',
          'Tujuh permintaan berebut lima tempat. Menghitung yang baru saja mengabaikan antrean kemarin.',
        ],
      ],
      [
        [
          'A mock desk reserves three of five slots for older requests. How many new requests can it finish today at most?',
          'Loket simulasi mencadangkan tiga dari lima jatah untuk permintaan lama. Paling banyak berapa permintaan baru yang bisa selesai hari ini?',
        ],
        ['Two new requests', 'Dua permintaan baru'],
        ['Three new requests', 'Tiga permintaan baru'],
        [
          'Older work takes three slots first. Two slots remain for new work before a backlog returns.',
          'Pekerjaan lama memakai tiga jatah lebih dahulu. Dua jatah tersisa untuk pekerjaan baru sebelum antrean menumpuk lagi.',
        ],
      ],
    ],
  ],
  [
    'after-the-crates',
    'detour',
    [
      'The crates arrived. Is the backlog gone?',
      'Peti sudah tiba. Apakah tunggakan pesanan beres?',
    ],
    [
      'The early 2024 shipping detours could move arrivals into another month. Imagine a factory whose missing parts have now arrived. Its import ledger balances, yet customers are still waiting.',
      'Perubahan rute pelayaran pada awal 2024 bisa menggeser kedatangan ke bulan lain. Bayangkan komponen yang ditunggu sebuah pabrik sudah tiba. Catatan impornya kini sesuai rencana, tetapi pelanggan masih menunggu.',
    ],
    [
      'In this fictional case the factory filled 60 of 90 orders before parts ran out. After delivery it has enough parts, but can finish only 12 overdue orders per day alongside new work. A customer needs the backlog cleared in two days. Paid overtime adds six completions once.',
      'Dalam kasus rekaan ini, pabrik memenuhi 60 dari 90 pesanan sebelum kehabisan komponen. Setelah kiriman tiba, komponen cukup, tetapi pabrik hanya mampu menyelesaikan 12 pesanan tertunda per hari di sela pekerjaan baru. Pelanggan meminta semua tunggakan selesai dalam dua hari. Dengan satu kali lembur berbayar, pabrik bisa menyelesaikan enam pesanan tambahan.',
    ],
    [
      'Write a joint note for sales and finance. Reconcile parts received with orders owed, then plot the remaining orders each evening with and without overtime. Recommend paying or seeking an extension. Name the cost you would compare with overtime pay before promising a delivery date.',
      'Tulis nota bersama untuk bagian penjualan dan keuangan. Bedakan komponen yang diterima dari pesanan yang masih harus dipenuhi. Catat tunggakan tiap sore dengan dan tanpa lembur. Sarankan membayar lembur atau meminta perpanjangan waktu. Biaya apa yang perlu dibandingkan dengan upah lembur sebelum menjanjikan tanggal pengiriman?',
    ],
    [
      [
        [
          'A sample factory fills 60 of 90 orders before a delayed shipment arrives. What remains just as it arrives?',
          'Pabrik contoh memenuhi 60 dari 90 pesanan sebelum kiriman yang terlambat tiba. Berapa yang tersisa tepat saat kiriman tiba?',
        ],
        ['Thirty unfinished orders', 'Tiga puluh pesanan belum selesai'],
        ['No unfinished orders', 'Tidak ada pesanan tersisa'],
        [
          'Receiving parts makes completion possible. It does not itself finish the outstanding thirty orders.',
          'Komponen yang tiba memungkinkan pekerjaan dilanjutkan. Tiga puluh pesanan itu belum otomatis selesai.',
        ],
      ],
      [
        [
          'A recovery exercise starts with 30 late orders and clears 12 daily. How many remain after two days?',
          'Latihan pemulihan dimulai dengan tunggakan 30 pesanan dan menyelesaikan 12 per hari. Berapa sisa setelah dua hari?',
        ],
        ['Six orders', 'Enam pesanan'],
        ['Eighteen orders', 'Delapan belas pesanan'],
        [
          'Eighteen remain after one day. Another twelve completions leave six for the third day.',
          'Delapan belas tersisa setelah satu hari. Setelah dua belas lagi selesai, tersisa enam untuk hari ketiga.',
        ],
      ],
      [
        [
          'If optional overtime prevents one extra day of delay in a mock order, what cost bears on that choice?',
          'Jika lembur opsional mencegah tambahan satu hari keterlambatan dalam simulasi pesanan, biaya apa yang relevan?',
        ],
        ['Cost of that extra day', 'Biaya tambahan satu hari itu'],
        ['Freight already paid', 'Ongkos angkut yang sudah dibayar'],
        [
          'Only the extra delay can still be avoided. The freight bill is the same under either choice.',
          'Hanya tambahan keterlambatan yang masih bisa dicegah. Ongkos angkut sama untuk kedua pilihan.',
        ],
      ],
    ],
  ],
  [
    'average-or-floor',
    'reshoring',
    ['The best average, the worst day', 'Rata-rata terbaik, hari terburuk'],
    [
      'A fictional purchasing board wants a domestic supplier to reduce border delays. One director cares about average deliveries. Another needs a minimum even during a local power outage.',
      'Dalam simulasi rapat pengadaan, dewan menginginkan pemasok domestik untuk mengurangi keterlambatan di perbatasan. Seorang direktur mengutamakan rata-rata pengiriman. Direktur lain meminta pasokan minimum bahkan saat listrik setempat padam.',
    ],
    [
      'Compare invented daily orders of 100 units split between local and foreign suppliers: 100 and zero, 70 and 30, or 50 each. In four classroom trials only local orders arrive because imports are delayed. In one, only imports arrive because local power fails. These weights are assumptions, not OECD estimates.',
      'Bandingkan pesanan harian rekaan sebanyak 100 unit yang dibagi antara pemasok lokal dan asing: 100 dan nol, 70 dan 30, atau masing-masing 50. Dalam empat percobaan kelas hanya pesanan lokal tiba karena impor terlambat. Dalam satu percobaan hanya impor tiba karena listrik lokal padam. Bobot ini asumsi, bukan perkiraan OECD.',
    ],
    [
      'Prepare a board table. For each split add four local deliveries and one foreign delivery, divide by five, then record the worst single trial. Recommend a split if the minimum is 30 and the board wants the highest qualifying average. Reconsider if the minimum rises to 40.',
      'Buat tabel untuk dewan. Untuk tiap pembagian, jumlahkan empat kiriman lokal dan satu kiriman asing, bagi lima, lalu catat hasil percobaan terburuk. Sarankan pembagian dengan rata-rata tertinggi yang memenuhi batas minimum 30. Tinjau kembali jika batas naik menjadi 40.',
    ],
    [
      [
        [
          'In a five-trial exercise, 70 units arrive four times and 30 once. What is the mean?',
          'Dalam lima percobaan, empat kali tiba 70 unit dan sekali 30 unit. Berapa rata-ratanya?',
        ],
        ['Sixty-two units', 'Enam puluh dua unit'],
        ['Fifty units', 'Lima puluh unit'],
        [
          'The sum is 310 over five trials. Fifty would give the two outcomes equal weight.',
          'Jumlahnya 310 dalam lima percobaan. Hasil lima puluh memberi bobot yang sama pada kedua hasil.',
        ],
      ],
      [
        [
          'What disqualifies an all-local classroom plan averaging 80 if one trial delivers zero and the required minimum is 30?',
          'Apa yang menggugurkan rencana lokal dalam simulasi dengan rata-rata 80 jika satu percobaan menghasilkan nol dan batas minimum 30?',
        ],
        ['Its lowest delivery', 'Kiriman terendahnya'],
        ['Its average delivery', 'Rata-rata kirimannya'],
        [
          'A minimum applies to each trial. The better days cannot make a zero delivery meet that condition.',
          'Batas minimum berlaku di setiap percobaan. Hari yang lebih baik tidak membuat kiriman nol memenuhi syarat.',
        ],
      ],
      [
        [
          'A simulation raises the delivery floor to 40 when either supplier may stop. Which split still qualifies?',
          'Simulasi menaikkan batas minimum menjadi 40 saat salah satu pemasok bisa berhenti. Pembagian mana yang masih memenuhi syarat?',
        ],
        ['Fifty units each', 'Masing-masing lima puluh unit'],
        ['Seventy and thirty units', 'Tujuh puluh dan tiga puluh unit'],
        [
          'Each surviving order must cover forty. The smaller order in the uneven split falls short.',
          'Setiap pesanan yang masih tiba harus mencukupi empat puluh unit. Pesanan kecil dalam pembagian tak merata kurang dari itu.',
        ],
      ],
    ],
  ],
  [
    'booking-budget',
    'services',
    ['Buy a backup or buy a promise?', 'Membeli layanan cadangan atau sekadar janji?'],
    [
      'Two fictional exporters need six and four freight confirmations by noon if their shared booking service fails. A manual desk has demonstrated three confirmations in total before noon.',
      'Dua eksportir rekaan memerlukan enam dan empat konfirmasi angkutan paling lambat tengah hari jika layanan pemesanan bersama terhenti. Loket manual terbukti mampu memberi total tiga konfirmasi sebelum tengah hari.',
    ],
    [
      'The OECD review highlights dependence on a few service providers. Use imaginary bids and a budget of 30 credits. For 24 credits, Cedar showed it could issue six additional confirmations before noon without the shared service. For 30, Fern promises eight but demonstrated them only with that service running. Assume the manual desk works separately from either bidder.',
      'Kajian OECD menyoroti ketergantungan pada segelintir penyedia jasa. Gunakan penawaran rekaan dengan anggaran 30 kredit. Dengan biaya 24 kredit, Cemara terbukti mampu memberi enam konfirmasi tambahan sebelum tengah hari tanpa layanan bersama. Dengan biaya 30 kredit, Pakis menjanjikan delapan, tetapi baru memperagakannya saat layanan bersama aktif. Anggap loket manual bekerja terpisah dari kedua penawar.',
    ],
    [
      'Brief both exporters. Compare price, proven capacity during interruption and promised capacity. Allocate the manual slots only once. Write a condition for awarding the contract, including what Fern must demonstrate before noon. If the test fails, identify the gap under Cedar and negotiate which request could wait.',
      'Tulis nota untuk kedua eksportir. Bandingkan harga, kemampuan yang terbukti saat gangguan, dan kemampuan yang dijanjikan. Hitung jatah manual sekali saja. Tulis syarat pemberian kontrak, termasuk apa yang harus dibuktikan Pakis sebelum tengah hari. Jika uji gagal, hitung kekurangan dengan Cemara dan rundingkan permintaan mana yang bisa ditunda.',
    ],
    [
      [
        [
          'Two mock exporters need six and four confirmations. A shared desk covers three altogether. How many more are needed?',
          'Dua eksportir dalam simulasi perlu enam dan empat konfirmasi. Loket bersama menangani total tiga. Berapa tambahan yang diperlukan?',
        ],
        ['Seven confirmations', 'Tujuh konfirmasi'],
        ['Four confirmations', 'Empat konfirmasi'],
        [
          'Subtract three from ten once. Giving each exporter three would double the actual desk capacity.',
          'Kurangi sepuluh dengan tiga sekali saja. Memberi masing-masing tiga berarti menghitung kapasitas loket dua kali.',
        ],
      ],
      [
        [
          'In a drill, a backup handles six of ten bookings and a manual desk handles three more. What must buyers still negotiate?',
          'Dalam simulasi, layanan cadangan menangani enam dari sepuluh pemesanan dan loket manual menangani tiga lagi. Apa yang masih perlu dirundingkan?',
        ],
        ['One deferred booking', 'Satu pemesanan ditunda'],
        ['One spare booking', 'Satu jatah tersisa'],
        [
          'Nine confirmed places leave a shortage of one. A lower fee alone does not fill it.',
          'Sembilan tempat yang pasti menyisakan kekurangan satu. Biaya lebih rendah saja tidak menutupnya.',
        ],
      ],
      [
        [
          'A mock bidder promises eight bookings but buyers need seven beyond manual capacity. What test establishes minimum coverage in an outage?',
          'Dalam simulasi, penawar menjanjikan delapan pemesanan, tetapi pembeli perlu tujuh di luar jatah manual. Uji apa yang membuktikan kebutuhan minimum terpenuhi saat gangguan?',
        ],
        ['Seven on time without the service', 'Tujuh tepat waktu tanpa layanan bersama'],
        ['Eight on time with the service', 'Delapan tepat waktu dengan layanan bersama'],
        [
          'Seven independent confirmations meet the gap. A larger run with the shared service available leaves dependence untested.',
          'Tujuh konfirmasi mandiri menutup kekurangan. Uji yang lebih besar saat layanan bersama aktif belum menguji ketergantungan itu.',
        ],
      ],
    ],
  ],
]
