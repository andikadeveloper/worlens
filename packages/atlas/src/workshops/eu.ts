import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'three-papers',
    'market',
    ['Three papers in an electrician’s bag', 'Tiga dokumen di tas teknisi listrik'],
    [
      'An electrician arrives in another EU country with a job offer, a training certificate and a receipt for her application. Which paper is missing?',
      'Seorang teknisi listrik tiba di negara Uni Eropa lain membawa tawaran kerja, sertifikat pelatihan, dan tanda terima permohonan. Dokumen apa yang masih kurang?',
    ],
    [
      'In this fictional case the destination requires a decision recognizing her training before she can practise. The EU single market promotes movement of people and services, but national rules can still govern recognition. Each document has a different author. A contractor can speak for the firm without speaking for the office assessing her training.',
      'Dalam contoh rekaan ini, negara tujuan mensyaratkan keputusan pengakuan pelatihan sebelum teknisi boleh bekerja. Pasar tunggal Uni Eropa mendukung pergerakan orang dan jasa, tetapi pengakuan kualifikasi masih bisa diatur secara nasional. Penerbit tiap dokumen berbeda. Kontraktor bisa mewakili perusahaan, tetapi tidak bisa mewakili kantor yang menilai pelatihan.',
    ],
    [
      'Draw three columns: issuer, claim supported, question left open. Start with the receipt: the office received a file, but what did it decide? Complete the other rows. Write a message to the contractor naming the record you would request before confirming a start.',
      'Buat tiga kolom: penerbit, hal yang terbukti, dan pertanyaan yang tersisa. Mulai dari tanda terima: kantor menerima berkas, tetapi apa keputusannya? Lengkapi baris lainnya. Tulis pesan kepada kontraktor yang menyebutkan dokumen yang perlu diminta sebelum memastikan tanggal mulai kerja.',
    ],
    [
      [
        [
          'What does a training certificate from the electrician’s school document?',
          'Apa yang dibuktikan oleh sertifikat dari sekolah teknisi listrik?',
        ],
        ['Completion of training', 'Pelatihan telah diselesaikan'],
        ['Recognition at destination', 'Pelatihan diakui di negara tujuan'],
        [
          'The school records what it taught. The destination makes the separate recognition decision in this example.',
          'Sekolah mencatat pelatihan yang diberikan. Dalam contoh ini, negara tujuan membuat keputusan pengakuan secara terpisah.',
        ],
      ],
      [
        [
          'Which record shows a contractor’s willingness to hire a visiting electrician?',
          'Dokumen mana yang menunjukkan kesediaan kontraktor merekrut teknisi dari luar negeri?',
        ],
        ['The job offer', 'Surat tawaran kerja'],
        ['The application receipt', 'Tanda terima permohonan'],
        [
          'The offer expresses the employer’s intent. An office can receive an application without promising a job.',
          'Tawaran mencerminkan niat pemberi kerja. Kantor bisa menerima permohonan tanpa menjanjikan pekerjaan.',
        ],
      ],
      [
        [
          'If recognition is required and only a filing receipt has arrived, how should the electrician record the outcome?',
          'Jika pengakuan wajib dan baru ada tanda terima, bagaimana teknisi sebaiknya mencatat hasilnya?',
        ],
        ['Decision unknown', 'Keputusan belum diketahui'],
        ['Recognition refused', 'Pengakuan ditolak'],
        [
          'A missing decision leaves both approval and refusal possible. The receipt establishes submission.',
          'Tanpa bukti keputusan, permohonan bisa saja disetujui atau ditolak. Tanda terima membuktikan penyerahan berkas.',
        ],
      ],
    ],
  ],
  [
    'rounded-vote',
    'votes',
    ['The vote that rounds up to 65%', 'Suara yang dibulatkan menjadi 65%'],
    [
      'A fictional EU Council scoreboard shows 15 of 27 countries in favour and 65% of the population represented. A footnote says percentages are rounded. A newspaper runs the headline “Proposal passes with backing from 15 EU countries”.',
      'Papan hasil pemungutan suara rekaan di Dewan Uni Eropa menampilkan dukungan 15 dari 27 negara yang mewakili 65% penduduk. Catatan kaki menyebutkan persentase dibulatkan. Sebuah surat kabar memuat judul “Usulan Disetujui dengan Dukungan 15 Negara Uni Eropa”.',
    ],
    [
      'The usual qualified majority test requires at least 55% of member countries and at least 65% of the EU population. For this exercise assume that rule applies. A worksheet divides the population into 500 equal units and assigns 324 to the supporting countries. The display shows the nearest whole percent.',
      'Syarat mayoritas berkualifikasi yang lazim adalah sedikitnya 55% negara anggota yang mewakili setidaknya 65% penduduk Uni Eropa. Anggap aturan itu berlaku dalam latihan ini. Lembar hitung membagi penduduk menjadi 500 bagian sama besar. Negara pendukung mewakili 324 bagian. Layar membulatkan persentase ke bilangan bulat terdekat.',
    ],
    [
      'Audit the headline on paper. Multiply 27 by 0.55 and move up to the next whole country. Then multiply 500 by 0.65. Compare each minimum with the worksheet, write the unrounded population share and correct the headline without accusing anyone of miscounting.',
      'Periksa judul berita di kertas. Kalikan 27 dengan 0,55 lalu bulatkan ke atas karena negara dihitung utuh. Kemudian kalikan 500 dengan 0,65. Bandingkan tiap batas minimum dengan catatan, tulis persentase penduduk sebelum pembulatan, dan perbaiki judul tanpa menuduh ada yang salah menghitung.',
    ],
    [
      [
        [
          'What is the smallest number of EU countries that meets a 55% Council threshold with 27 members?',
          'Berapa dari 27 negara Uni Eropa yang diperlukan untuk memenuhi ambang 55% di Dewan?',
        ],
        ['15 countries', '15 negara'],
        ['14 countries', '14 negara'],
        [
          'The product is 14.85. Fourteen countries fall short, so the first qualifying count is fifteen.',
          'Hasil perkaliannya 14,85. Empat belas negara belum cukup, jadi jumlah minimum adalah lima belas.',
        ],
      ],
      [
        [
          'What share do 324 of 500 population units represent before rounding in a mock Council tally?',
          'Berapa persentase tepat yang diwakili 324 dari 500 bagian penduduk dalam simulasi Dewan?',
        ],
        ['64.8% of residents', '64,8% penduduk'],
        ['65.0% of residents', '65,0% penduduk'],
        [
          'Divide 324 by 500 and multiply by 100. Rounding hides the gap of one unit.',
          'Bagi 324 dengan 500 lalu kalikan 100. Pembulatan menyamarkan kekurangan satu bagian.',
        ],
      ],
      [
        [
          'With enough countries backing a proposal, what does exactly 325 of 500 population units mean under the usual Council test?',
          'Jika jumlah negara pendukung cukup, apa arti tepat 325 dari 500 bagian penduduk menurut syarat umum Dewan?',
        ],
        ['Both minima are met', 'Kedua batas minimum terpenuhi'],
        ['One more unit is needed', 'Masih perlu satu bagian'],
        [
          'Exactly 65% qualifies because the rule sets a minimum, not a requirement to exceed it.',
          'Tepat 65% sudah cukup karena aturan menetapkan batas minimum, bukan keharusan melampauinya.',
        ],
      ],
    ],
  ],
  [
    'flour-weights',
    'prices',
    ['A cheaper kilo in a dearer sack', 'Karung lebih mahal, harga per kilo lebih murah'],
    [
      'In a classroom exercise, a bakery needs 60 kilograms of flour. One mill quotes by the 12-kilo sack, another by the 20-kilo sack. Both invoices are in euros.',
      'Dalam latihan ini, sebuah toko roti membutuhkan 60 kilogram tepung. Satu penggilingan menawarkan harga per karung 12 kilo, yang lain per karung 20 kilo. Keduanya menagih dalam euro.',
    ],
    [
      'In this invented order the flour is identical. Mill A charges €24 a sack including delivery. Mill B lists €35 a sack plus €18 delivery per order. The bakery earns euros, so it can leave exchange rates out of the comparison. The words after each price still matter.',
      'Dalam pesanan rekaan ini, mutu dan jenis tepung sama. Penggilingan A mematok €24 per karung termasuk ongkos kirim. Harga dari B adalah €35 per karung ditambah ongkos kirim €18 per pesanan. Toko berpenghasilan euro sehingga tidak perlu membandingkan kurs. Keterangan setelah tiap harga tetap penting.',
    ],
    [
      'Copy the offers into columns for kilos per sack, sacks needed, flour bill and extra freight. For B, divide 60 by 20 before multiplying by €35. Compare the price per kilo before extra charges with the final cost of each order. Explain the reversal in one sentence.',
      'Salin penawaran ke kolom berat per karung, jumlah karung, tagihan tepung, dan ongkos kirim tambahan. Untuk B, bagi 60 dengan 20 sebelum mengalikannya dengan €35. Bandingkan harga per kilo sebelum biaya tambahan dengan total biaya tiap pesanan. Jelaskan dalam satu kalimat mengapa urutannya berbalik.',
    ],
    [
      [
        [
          'What is the listed price per kilo for a fictional €35 sack containing 20 kilos of flour?',
          'Berapa harga per kilo untuk contoh karung tepung seberat 20 kilo seharga €35?',
        ],
        ['€1.75 per kilo', '€1,75 per kilo'],
        ['€2.00 per kilo', '€2,00 per kilo'],
        [
          'Divide the price by the weight of that sack. Two euros per kilo would buy 12 kilos for €24.',
          'Bagi harga dengan berat karung tersebut. Dengan harga dua euro per kilo, €24 membeli 12 kilo.',
        ],
      ],
      [
        [
          'How much freight belongs on a sample three-sack order with an €18 charge per order?',
          'Berapa ongkos kirim contoh pembelian tiga karung jika tarifnya €18 per pesanan?',
        ],
        ['€18 in total', 'Total €18'],
        ['€54 in total', 'Total €54'],
        [
          'There is one order. Multiplying by three would treat the fee as a charge per sack.',
          'Hanya ada satu pesanan. Mengalikan tarif dengan tiga berarti mengenakan biaya per karung.',
        ],
      ],
      [
        [
          'In a mock flour purchase, how do five €24 sacks delivered compare with three €35 sacks plus €18 freight?',
          'Dalam simulasi pembelian tepung, bagaimana biaya lima karung seharga €24 per karung termasuk pengiriman dibanding tiga karung seharga €35 per karung ditambah ongkir €18?',
        ],
        ['Five sacks cost €3 less', 'Lima karung lebih murah €3'],
        ['Three sacks cost €15 less', 'Tiga karung lebih murah €15'],
        [
          'The bills are €120 and €123. The €15 saving on the second quote disappears when its delivery charge is added.',
          'Totalnya €120 dan €123. Penghematan €15 pada tawaran kedua hilang setelah ongkir ditambahkan.',
        ],
      ],
    ],
  ],
  [
    'two-clocks',
    'market',
    ['Two clocks on a building site', 'Dua jadwal di proyek bangunan'],
    [
      'A contractor wants to pay for a faster move across an EU border. Would the electrician actually start any sooner?',
      'Seorang kontraktor ingin membiayai kepindahan teknisi listrik antarnegara Uni Eropa agar lebih cepat. Apakah ia bisa mulai bekerja lebih awal?',
    ],
    [
      'Assume a fictional employer needs both arrival and recognition of training. The move and the review start together on day zero. Arrival takes five days, review takes three, and work can start as soon as both finish. Now suppose review takes seven days instead. In either case the contractor can shorten the move to three days.',
      'Dalam contoh rekaan ini, pemberi kerja mensyaratkan teknisi sudah tiba dan pelatihannya sudah diakui. Kepindahan dan penilaian dimulai bersamaan pada hari ke-0. Perjalanan memakan lima hari, penilaian tiga hari. Pekerjaan bisa langsung dimulai setelah keduanya selesai. Sekarang andaikan penilaian memakan tujuh hari. Dalam kedua skenario, kontraktor bisa mempersingkat perjalanan menjadi tiga hari.',
    ],
    [
      'Draw the two timelines side by side. Mark the later finish on each, then erase two travel days and mark it again. Write when faster travel buys an earlier start. Add one question about whether review really can begin before arrival.',
      'Gambar kedua jadwal berdampingan. Tandai tahap yang selesai terakhir pada tiap jadwal, lalu hapus dua hari perjalanan dan tandai lagi. Tulis kapan perjalanan lebih cepat bisa memajukan awal kerja. Tambahkan pertanyaan untuk memastikan apakah penilaian memang bisa dimulai sebelum kedatangan.',
    ],
    [
      [
        [
          'In a scheduling exercise, what is the earliest start after parallel travel of five days and recognition taking three days?',
          'Dalam latihan penjadwalan, kapan paling cepat bisa bekerja jika perjalanan lima hari dan pengakuan tiga hari berjalan bersamaan?',
        ],
        ['After five days', 'Setelah lima hari'],
        ['After eight days', 'Setelah delapan hari'],
        [
          'The first three days overlap. Adding both durations would count those days twice.',
          'Tiga hari pertama bertepatan. Menjumlahkan kedua durasi membuat hari-hari itu terhitung dua kali.',
        ],
      ],
      [
        [
          'If a mock review lasts seven days from departure, how much earlier can work begin by cutting travel from five days to three?',
          'Jika simulasi penilaian memakan tujuh hari sejak keberangkatan, berapa hari lebih awal pekerjaan bisa dimulai bila perjalanan dipangkas dari lima hari menjadi tiga?',
        ],
        ['No earlier', 'Tidak lebih awal'],
        ['Two days earlier', 'Dua hari lebih awal'],
        [
          'Both arrival dates precede the decision. Recognition still sets the start date.',
          'Kedua jadwal kedatangan mendahului keputusan. Pengakuan tetap menentukan awal kerja.',
        ],
      ],
      [
        [
          'What changes in a fictional hiring schedule if the training review can start only on arrival?',
          'Apa yang berubah dalam jadwal perekrutan rekaan jika penilaian pelatihan baru bisa dimulai setelah teknisi tiba?',
        ],
        ['The durations add up', 'Kedua durasi dijumlahkan'],
        ['The longer duration sets the wait', 'Waktu tunggu mengikuti durasi terpanjang'],
        [
          'Arrival now triggers the second step, so no review days overlap with travel.',
          'Kedatangan kini menjadi syarat dimulainya tahap kedua. Tidak ada hari penilaian yang bertepatan dengan perjalanan.',
        ],
      ],
    ],
  ],
  [
    'coalition-swap',
    'votes',
    ['One government out, one in', 'Satu pemerintah keluar, satu masuk'],
    [
      'A fictional EU Council coalition changes partners without gaining a single vote. Can that change the result?',
      'Koalisi rekaan di Dewan Uni Eropa berganti mitra tanpa menambah jumlah suara. Bisakah hasilnya berubah?',
    ],
    [
      'Assume 15 of 27 governments support a proposal and represent 64% of the EU population. A supporter representing 2% of the whole population leaves; a government representing 4% joins. Under the usual qualified majority rule the two minima are 55% of countries and 65% of residents. Certain foreign policy decisions can instead require unanimity.',
      'Anggap 15 dari 27 pemerintah mendukung usulan dan mewakili 64% penduduk Uni Eropa. Pendukung yang mewakili 2% dari seluruh penduduk keluar, lalu pemerintah yang mewakili 4% bergabung. Aturan mayoritas berkualifikasi yang lazim mensyaratkan sedikitnya 55% negara dan 65% penduduk. Keputusan tertentu dalam politik luar negeri bisa memerlukan persetujuan bulat.',
    ],
    [
      'Keep separate running totals for governments and population share. Enter the departure before the arrival. Record the verdict at each stage. Now assume unanimity is required and all governments outside the coalition vote against. Draft a correction for someone relying on the final percentages alone.',
      'Catat jumlah pemerintah dan persentase penduduk secara terpisah. Kurangi dulu yang keluar sebelum menambahkan yang masuk. Catat hasil di setiap tahap. Kini anggap keputusan harus bulat dan semua pemerintah di luar koalisi menolak. Tulis koreksi bagi orang yang hanya mengandalkan persentase akhir.',
    ],
    [
      [
        [
          'In a mock Council coalition starting at 64% of EU residents, what share remains after a 2-point exit and a 4-point entry?',
          'Dalam simulasi Dewan, berapa bagian penduduk Uni Eropa yang diwakili koalisi dari posisi awal 64% setelah kehilangan 2 poin lalu mendapat 4 poin persentase?',
        ],
        ['66% of residents', '66% penduduk'],
        ['68% of residents', '68% penduduk'],
        [
          'Subtract two before adding four. Counting just the entrant leaves the departing population in the total.',
          'Kurangi dua sebelum menambah empat. Jika hanya menambah anggota baru, penduduk dari negara yang keluar masih ikut terhitung.',
        ],
      ],
      [
        [
          'In a mock Council vote, the initial and final coalitions each have 15 of 27 governments. The initial coalition represents 64% of residents and the final one 66%. Which threshold does only the final coalition meet?',
          'Dalam simulasi pemungutan suara di Dewan, koalisi awal dan koalisi akhir masing-masing terdiri atas 15 dari 27 pemerintah. Koalisi awal mewakili 64% penduduk dan koalisi akhir 66%. Ambang mana yang hanya dipenuhi oleh koalisi akhir?',
        ],
        ['The population threshold', 'Ambang penduduk'],
        ['The country threshold', 'Ambang negara'],
        [
          'Both coalitions meet the country threshold. The initial coalition falls short of the 65% population threshold at 64%, while the final coalition clears it at 66%.',
          'Kedua koalisi memenuhi syarat jumlah negara. Koalisi awal mewakili 64% penduduk, di bawah ambang 65%, sedangkan koalisi akhir melampauinya dengan 66%.',
        ],
      ],
      [
        [
          'What defeats a mock EU proposal requiring unanimity despite backing from governments representing 66% of residents?',
          'Apa yang menggagalkan usulan rekaan yang memerlukan persetujuan bulat meski didukung pemerintah yang mewakili 66% penduduk Uni Eropa?',
        ],
        ['A government votes against', 'Ada pemerintah yang menolak'],
        ['Support falls below 70% of residents', 'Dukungan di bawah 70% penduduk'],
        [
          'A negative vote breaks agreement among governments. Raising a population threshold would be a different rule.',
          'Suara menolak menggagalkan kesepakatan bulat antarpemerintah. Menaikkan ambang penduduk berarti memakai aturan lain.',
        ],
      ],
    ],
  ],
  [
    'invoice-currency',
    'prices',
    ['When a fixed €120 bill costs more', 'Saat tagihan tetap €120 terasa lebih mahal'],
    [
      'Two bakeries receive the same fixed euro invoice. Only one can say today how much of its sales currency it will need next month.',
      'Dua toko roti menerima tagihan euro dengan nominal tetap yang sama. Hanya satu yang hari ini bisa memastikan berapa uang hasil penjualan yang dibutuhkan bulan depan.',
    ],
    [
      'In this classroom example each owes €120. One earns euros. The other earns tokens, a fictional currency, and must buy euros on payment day. Its alternative is a fixed bill of 144 tokens for identical flour delivered. Assume one euro costs either 1.10 or 1.30 tokens, with no fees.',
      'Dalam latihan ini masing-masing berutang €120. Satu toko berpenghasilan euro. Toko lain menerima token, mata uang rekaan, dan harus membeli euro saat jatuh tempo. Toko kedua juga bisa memilih tagihan tetap 144 token untuk tepung yang sama termasuk pengiriman. Anggap satu euro berharga 1,10 atau 1,30 token tanpa biaya penukaran.',
    ],
    [
      'Make a table with one row per exchange rate. Multiply €120 by tokens per euro, then circle the cheaper bill in each row. Divide 144 by 120 to locate the tie. Tell the second owner which offer keeps the bill predictable and what saving that choice could sacrifice.',
      'Buat satu baris untuk tiap kurs. Kalikan €120 dengan jumlah token per euro, lalu lingkari tagihan termurah di tiap baris. Bagi 144 dengan 120 untuk mencari kurs saat biayanya sama. Jelaskan kepada pemilik kedua tawaran mana yang memberi kepastian biaya dan berapa potensi penghematan yang dilepas.',
    ],
    [
      [
        [
          'At a fictional rate of 1.30 tokens per euro, what does a €120 flour invoice cost?',
          'Dengan kurs rekaan 1,30 token per euro, berapa biaya tagihan tepung €120?',
        ],
        ['156 tokens', '156 token'],
        ['132 tokens', '132 token'],
        [
          'Each of the 120 euros costs 1.30 tokens. The smaller total uses the alternative rate of 1.10.',
          'Setiap euro dari total 120 euro berharga 1,30 token. Hasil yang lebih kecil memakai kurs alternatif 1,10.',
        ],
      ],
      [
        [
          'When do mock offers of 144 tokens and €120 for the same delivery tie?',
          'Kapan dua penawaran rekaan sebesar 144 token dan €120 untuk pengiriman yang sama bernilai setara?',
        ],
        ['At 1.20 tokens per euro', 'Pada kurs 1,20 token per euro'],
        ['At 1.30 tokens per euro', 'Pada kurs 1,30 token per euro'],
        [
          'The tie rate is the token price divided by the euro price. Above it the euro invoice costs more tokens.',
          'Kurs impas diperoleh dengan membagi harga dalam token dengan harga dalam euro. Di atas kurs itu tagihan euro membutuhkan lebih banyak token.',
        ],
      ],
      [
        [
          'Why can a bakery paying a fixed euro bill from euro sales ignore the example’s token exchange rate?',
          'Mengapa toko yang membayar tagihan tetap dalam euro dari penjualan dalam euro bisa mengabaikan kurs token dalam contoh tadi?',
        ],
        ['It needs no conversion', 'Tidak perlu menukar uang'],
        ['It pays a month later', 'Pembayaran dilakukan sebulan lagi'],
        [
          'Matching currencies removes the need to buy euros. A later due date does not give a token earner the same protection.',
          'Jika mata uangnya sama, toko tidak perlu membeli euro. Jatuh tempo yang lebih panjang tidak memberi perlindungan serupa bagi toko yang menerima token.',
        ],
      ],
    ],
  ],
  [
    'review-pilot',
    'market',
    ['More decisions, more people waiting', 'Lebih banyak keputusan, lebih banyak yang menunggu'],
    [
      'A fictional office reviewing electricians’ qualifications reports a record number of timely decisions. Applicants point to a growing pile of unfinished files.',
      'Kantor rekaan yang menilai kualifikasi teknisi listrik melaporkan rekor jumlah keputusan tepat waktu. Pemohon justru melihat tumpukan berkas yang belum selesai makin tinggi.',
    ],
    [
      'In a classroom trial of a new intake form, the office decides 12 of 16 applications within a week, compared with 9 of 10 before. Each group gets the same observation period. The single market can widen job opportunities, yet checks may protect customers. These counts say nothing about the quality of the checks.',
      'Dalam simulasi uji coba formulir baru, kantor memutuskan 12 dari 16 permohonan dalam sepekan, dibandingkan dengan 9 dari 10 sebelumnya. Lama pengamatan kedua kelompok sama. Pasar tunggal dapat memperluas kesempatan kerja, sementara pemeriksaan bisa melindungi pelanggan. Angka ini tidak menunjukkan mutu pemeriksaan.',
    ],
    [
      'Brief the office director. For each group subtract decisions from applications, then divide timely decisions by applications. Give the strongest argument for keeping the form and the strongest objection. Propose a check on decision quality and name one other change that might explain the figures.',
      'Tulis ringkasan untuk kepala kantor. Untuk tiap kelompok, hitung sisa permohonan lalu bagi jumlah keputusan tepat waktu dengan jumlah permohonan. Ajukan alasan terkuat untuk mempertahankan formulir dan keberatan terkuatnya. Usulkan cara memeriksa mutu keputusan dan sebutkan perubahan lain yang mungkin menjelaskan hasilnya.',
    ],
    [
      [
        [
          'In a mock review office, how does timely completion change from 9 of 10 files to 12 of 16?',
          'Dalam simulasi kantor penilai, bagaimana perubahan tingkat penyelesaian tepat waktu dari 9 di antara 10 berkas menjadi 12 di antara 16?',
        ],
        ['It falls from 90% to 75%', 'Turun dari 90% menjadi 75%'],
        ['It rises from 75% to 90%', 'Naik dari 75% menjadi 90%'],
        [
          'The number completed rises, but the incoming group grows faster. Four of sixteen now miss the deadline.',
          'Jumlah yang selesai naik, tetapi jumlah yang masuk tumbuh lebih cepat. Kini empat dari enam belas berkas melewati tenggat.',
        ],
      ],
      [
        [
          'What figure would help test whether extra staff time explains a rise in timely qualification decisions in a trial?',
          'Angka apa yang bisa membantu menguji apakah tambahan waktu kerja petugas menjelaskan kenaikan jumlah keputusan tepat waktu dalam uji coba penilaian kualifikasi?',
        ],
        ['Total reviewer hours worked', 'Total jam kerja penilai'],
        ['Total applicant hours spent waiting', 'Total jam tunggu pemohon'],
        [
          'With the same output per reviewer, more people on duty can handle more files. Count staff hours before crediting the form.',
          'Jika hasil kerja tiap penilai sama, lebih banyak petugas bisa menangani lebih banyak berkas. Periksa jam kerja staf sebelum menyimpulkan formulir itu penyebabnya.',
        ],
      ],
      [
        [
          'How could the office check whether training records support the qualification decisions it made using the new form?',
          'Bagaimana kantor bisa memeriksa apakah bukti pelatihan mendukung keputusan tentang kualifikasi yang diambil saat menggunakan formulir baru?',
        ],
        ['Reassess a sample of files', 'Nilai ulang sebagian berkas'],
        ['Compare average waiting times', 'Bandingkan rata-rata waktu tunggu'],
        [
          'A second review can compare decisions with certificates. Waiting times measure speed rather than the grounds for approval.',
          'Penilaian ulang bisa mencocokkan keputusan dengan sertifikat. Waktu tunggu mengukur kecepatan, bukan dasar persetujuan.',
        ],
      ],
    ],
  ],
  [
    'two-mandates',
    'votes',
    [
      'Who disappears from a simpler vote?',
      'Suara siapa yang berkurang jika aturan disederhanakan?',
    ],
    [
      'A classroom assembly wants to simplify the EU Council’s usual qualified majority rule by dropping one of its two tests. Which coalitions would gain?',
      'Sebuah kelas bersidang untuk menyederhanakan aturan mayoritas berkualifikasi yang lazim di Dewan Uni Eropa dengan menghapus satu syarat. Koalisi mana yang diuntungkan?',
    ],
    [
      'Consider three invented votes among 27 governments. Cedar has 14 supporters representing 70% of residents, Pine has 17 representing 62%, and Elm has 15 representing 65%. The usual tests require at least 55% of countries and 65% of the population. Compare two imaginary alternatives, each retaining just one of these minima.',
      'Bayangkan tiga pemungutan suara di antara 27 pemerintah. Usulan Aras didukung 14 pemerintah yang mewakili 70% penduduk, Pinus didukung 17 yang mewakili 62%, dan Elm didukung 15 yang mewakili 65%. Syarat yang lazim ialah sedikitnya 55% negara dan 65% penduduk. Bandingkan dua aturan rekaan yang masing-masing hanya mempertahankan satu batas minimum.',
    ],
    [
      'Draw a grid with proposals down the side and rules across the top. Mark each result. Write a recommendation to the chair defending one rule, using a changed verdict as evidence. Answer an objection from a smaller member and explain why represented population is not a poll of individual voters.',
      'Buat tabel dengan baris usulan dan kolom aturan. Tandai tiap hasil. Tulis rekomendasi kepada ketua sidang untuk membela satu aturan dengan bukti hasil yang berubah. Tanggapi keberatan dari anggota kecil dan jelaskan mengapa jumlah penduduk yang diwakili berbeda dari hasil jajak pendapat warga.',
    ],
    [
      [
        [
          'Which mock rule would let 14 of 27 governments representing 70% of EU residents clear a vote?',
          'Aturan simulasi mana yang meloloskan dukungan 14 dari 27 pemerintah yang mewakili 70% penduduk Uni Eropa?',
        ],
        ['Population alone at 65%', 'Hanya ambang penduduk 65%'],
        ['Countries alone at 55%', 'Hanya ambang negara 55%'],
        [
          'Seventy exceeds 65, but fourteen governments are one short of the country minimum.',
          'Tujuh puluh melampaui 65, tetapi jumlah pemerintah kurang satu dari batas minimum negara.',
        ],
      ],
      [
        [
          'What prevents a mock coalition of 17 of 27 governments representing 62% from passing the usual Council test?',
          'Syarat apa yang menghalangi koalisi rekaan 17 dari 27 pemerintah yang mewakili 62% penduduk untuk lolos menurut aturan umum Dewan?',
        ],
        ['The resident share minimum', 'Batas minimum persentase penduduk'],
        ['The member count minimum', 'Batas minimum jumlah negara'],
        [
          'Seventeen already clears the country test. Removing the second test allows a coalition below 65% of residents to pass.',
          'Tujuh belas sudah memenuhi syarat jumlah negara. Tanpa syarat kedua, koalisi yang mewakili kurang dari 65% penduduk bisa lolos.',
        ],
      ],
      [
        [
          'What does a 65% population share in a Council coalition measure?',
          'Apa yang diukur oleh angka 65% penduduk dalam koalisi Dewan?',
        ],
        ['Residents of supporting countries', 'Penduduk negara pendukung'],
        ['Residents personally in favour', 'Penduduk yang secara pribadi setuju'],
        [
          'The tally attaches each country’s population to its government’s position. It does not record individual opinions.',
          'Hitungan mengaitkan jumlah penduduk tiap negara dengan sikap pemerintahnya. Pendapat tiap warga tidak dicatat.',
        ],
      ],
    ],
  ],
  [
    'freight-bargain',
    'prices',
    ['What is a flexible flour order worth?', 'Berapa nilai keluwesan memesan tepung?'],
    [
      'A bakery must choose a mill before learning whether a festival order will come through. Both mills will quote in euros, but only one will renegotiate freight.',
      'Sebuah toko roti harus memilih penggilingan sebelum tahu apakah pesanan untuk festival jadi masuk. Keduanya menawarkan harga dalam euro, tetapi hanya satu yang mau merundingkan ongkos kirim.',
    ],
    [
      'In this fictional negotiation the bakery earns euros and will order either 6 or 18 identical sacks in one delivery. Its usual mill A wants €12 per sack plus €12 per order. Challenger B wants €10 per sack plus €36 per order. B will consider a lower delivery fee. Neither order size has a known probability.',
      'Dalam negosiasi rekaan ini, toko berpenghasilan euro dan akan memesan 6 atau 18 karung yang sama dalam sekali pengiriman. Pemasok langganan A meminta €12 per karung ditambah €12 per pesanan. Pesaing B meminta €10 per karung ditambah €36 per pesanan. B bersedia mempertimbangkan penurunan ongkir. Peluang tiap ukuran pesanan belum diketahui.',
    ],
    [
      'Prepare a bargaining note for the owner. Price both orders at both mills. Divide the extra freight by B’s saving per sack to find the tie quantity. Work backwards from A’s small bill to set the highest fee B can charge without losing on either size. State what to do if B refuses and the owner prioritizes the lowest possible maximum bill.',
      'Siapkan catatan negosiasi untuk pemilik. Hitung kedua ukuran pesanan di tiap penggilingan. Bagi selisih ongkir dengan penghematan per karung dari B untuk mencari jumlah saat biaya sama. Dari tagihan kecil A, cari ongkir tertinggi B agar tidak lebih mahal pada kedua ukuran. Beri saran jika B menolak dan pemilik ingin menekan tagihan maksimum serendah mungkin.',
    ],
    [
      [
        [
          'In a mock flour bid, how many sacks offset €24 in extra delivery fees at €2 saved per sack?',
          'Dalam simulasi penawaran tepung, berapa karung yang menutup tambahan ongkir €24 jika tiap karung menghemat €2?',
        ],
        ['12 sacks', '12 karung'],
        ['18 sacks', '18 karung'],
        [
          'Twelve savings of €2 cover the difference in freight. Using the full €36 fee ignores the other mill’s €12 charge.',
          'Dua belas kali €2 menutup selisih ongkir. Memakai seluruh biaya €36 mengabaikan ongkir €12 dari penggilingan lain.',
        ],
      ],
      [
        [
          'If a sample six-sack order costs €84 delivered, what is the highest matching freight charge at €10 per sack?',
          'Jika contoh pesanan enam karung berharga €84 termasuk pengiriman, berapa ongkir maksimum agar harga setara dengan tarif €10 per karung?',
        ],
        ['€24 per order', '€24 per pesanan'],
        ['€12 per order', '€12 per pesanan'],
        [
          'The flour costs €60, leaving €24. At larger quantities the lower sack price widens that allowance.',
          'Harga tepung €60 sehingga tersisa €24. Untuk pesanan lebih besar, harga per karung yang lebih rendah memperbesar ruang untuk ongkir.',
        ],
      ],
      [
        [
          'In a mock bid A charges €12 per sack plus €12 freight and B charges €10 plus €36 freight. What is the lowest maximum bill for orders of 6 or 18 sacks?',
          'Dalam simulasi, A meminta €12 per karung plus ongkir €12 dan B meminta €10 per karung plus ongkir €36. Berapa tagihan maksimum terendah untuk pesanan 6 atau 18 karung?',
        ],
        ['Mill B at €216', 'Penggilingan B dengan €216'],
        ['Mill A at €228', 'Penggilingan A dengan €228'],
        [
          'Each bill peaks at 18 sacks. B has the lower peak even though A costs less for six sacks. This criterion does not require guessing demand probabilities.',
          'Tagihan tertinggi keduanya terjadi saat membeli 18 karung. Tagihan maksimum B lebih rendah meski A lebih murah untuk enam karung. Patokan ini tidak memerlukan taksiran peluang permintaan.',
        ],
      ],
    ],
  ],
]
