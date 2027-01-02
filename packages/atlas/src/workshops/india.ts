import type { Workshop } from './workshop.ts'
export const workshops: Workshop[] = [
  [
    'household-rows',
    'remittances',
    ['Who gets the average remittance?', 'Siapa yang menerima kiriman sebesar rata-rata?'],
    [
      'In December 2023 the World Bank estimated that India would receive US$125 billion in remittances that year, more than any other country. How many families shared in it?',
      'Pada Desember 2023, Bank Dunia memperkirakan India akan menerima remitansi sebesar 125 miliar dolar AS tahun itu, tertinggi di dunia. Berapa keluarga yang menerima kiriman tersebut?',
    ],
    [
      'A remittance here is money a worker abroad sends home. The national estimate gives no household breakdown. Imagine two fictional streets with four families each. On one street every family receives 30 tokens. On the other, two receive 60 each and two receive nothing.',
      'Remitansi di sini berarti uang yang dikirim pekerja di luar negeri ke kampung halaman. Taksiran nasional itu tidak memerinci kiriman per keluarga. Bayangkan dua jalan rekaan yang masing-masing dihuni empat keluarga. Di jalan pertama tiap keluarga menerima 30 keping uang mainan. Di jalan kedua dua keluarga masing-masing menerima 60 keping dan dua lainnya tidak menerima apa pun.',
    ],
    [
      'Draw a row of four houses for each street. Write the transfers under the roofs and calculate the average per family, then per recipient family. Circle the houses that actually get the first average. Add a caption that preserves the date and status of the World Bank figure.',
      'Gambar empat rumah berjajar di tiap jalan. Tulis jumlah kiriman di bawah tiap atap. Hitung rata-rata per keluarga, lalu rata-rata khusus keluarga penerima. Lingkari rumah yang benar-benar menerima sebesar rata-rata pertama. Buat keterangan yang mempertahankan tanggal dan status angka Bank Dunia.',
    ],
    [
      [
        [
          "How should the World Bank's December 2023 figure of US$125 billion for India be labeled?",
          'Bagaimana sebaiknya angka 125 miliar dolar AS untuk India dari Bank Dunia pada Desember 2023 diberi keterangan?',
        ],
        ['Estimated remittances for 2023', 'Taksiran remitansi sepanjang 2023'],
        ['Recorded transfers for December', 'Kiriman yang tercatat selama Desember'],
        [
          'December dates the estimate. The amount covers the year and was still an estimate.',
          'Desember adalah waktu penyusunan taksiran. Nilainya mencakup setahun dan masih berupa perkiraan.',
        ],
      ],
      [
        [
          'In a fictional street with transfers of 60, 60, zero and zero, what is the mean per family?',
          'Di jalan rekaan dengan kiriman 60, 60, nol, dan nol keping, berapa rata-rata per keluarga?',
        ],
        ['30 tokens', '30 keping'],
        ['60 tokens', '60 keping'],
        [
          'Divide 120 by all four families. Dividing by two gives the mean for recipients only.',
          'Bagi 120 dengan empat keluarga. Membaginya dengan dua menghasilkan rata-rata khusus penerima.',
        ],
      ],
      [
        [
          'How can two streets with equal family counts and equal total remittances differ in reach?',
          'Mengapa dua jalan dengan jumlah keluarga dan total remitansi yang sama bisa berbeda jangkauan kirimannya?',
        ],
        ['Different numbers receive money', 'Jumlah keluarga penerima berbeda'],
        ['Their overall means differ', 'Rata-rata seluruh keluarga berbeda'],
        [
          'Two large transfers can replace four smaller ones without changing the mean across four families.',
          'Dua kiriman besar bisa menggantikan empat kiriman kecil tanpa mengubah rata-rata untuk empat keluarga.',
        ],
      ],
    ],
  ],
  [
    'one-site',
    'reactors',
    ['Four reactor files from one site', 'Empat berkas reaktor dari satu lokasi'],
    [
      'At Kudankulam, four reactors in a February 2025 US Energy Information Administration review used Russian designs. What would a reporter miss by stopping there?',
      'Di Kudankulam, empat reaktor dalam tinjauan Badan Informasi Energi AS pada Februari 2025 memakai rancangan Rusia. Apa yang terlewat jika wartawan berhenti di sana?',
    ],
    [
      'The review lists seven nuclear reactors under development in India. The other three used Indian designs. A visit to one site can give an accurate account of the projects seen there while excluding an entire design origin from the story. The list also sets a limit: it covers projects under development.',
      'Tinjauan itu mencatat tujuh reaktor nuklir yang sedang dikembangkan di India. Tiga lainnya memakai rancangan India. Liputan di satu lokasi bisa akurat untuk proyek setempat tetapi sama sekali melewatkan rancangan dari negara lain. Cakupan daftar itu pun terbatas pada proyek yang sedang dikembangkan.',
    ],
    [
      'Draw seven squares, one per reactor. Bracket the four at Kudankulam. Write the fraction using Russian designs inside the bracket and across the full list. Draft a headline for each view. Cross out any wording that turns a count of reactors into a share of electricity.',
      'Gambar tujuh kotak, satu untuk tiap reaktor. Kurung empat kotak Kudankulam. Tulis pecahan yang menunjukkan bagian rancangan Rusia dalam kurung dan dalam daftar lengkap. Buat judul untuk tiap cakupan. Coret kata-kata yang mengubah jumlah reaktor menjadi pangsa produksi listrik.',
    ],
    [
      [
        [
          'What belongs in the denominator for the Russian design share across the February 2025 Indian reactor list?',
          'Apa penyebut untuk menghitung pangsa rancangan Rusia di seluruh daftar reaktor India pada Februari 2025?',
        ],
        ['Seven reactors under development', 'Tujuh reaktor yang sedang dikembangkan'],
        ['Four reactors at Kudankulam', 'Empat reaktor di Kudankulam'],
        [
          'Four counts the Russian designs. All seven listed reactors form the comparison group.',
          'Empat adalah jumlah reaktor rancangan Rusia. Pembandingnya ketujuh reaktor dalam daftar.',
        ],
      ],
      [
        [
          'Which design origin disappears if a reporter covers only the four listed Kudankulam reactors?',
          'Rancangan dari negara mana yang terlewat jika wartawan hanya meliput empat reaktor Kudankulam dalam daftar?',
        ],
        ['Indian designs', 'Rancangan India'],
        ['Russian designs', 'Rancangan Rusia'],
        [
          'The three Indian designs are outside the group of four selected at that site.',
          'Tiga reaktor rancangan India tidak termasuk dalam kelompok empat reaktor yang dipilih di lokasi itu.',
        ],
      ],
      [
        [
          'What would a reporter need to measure electricity output by reactor design rather than project counts?',
          'Apa yang diperlukan wartawan untuk mengukur produksi listrik menurut asal rancangan reaktor, bukan jumlah proyek?',
        ],
        ['Generation records by reactor', 'Catatan produksi listrik tiap reaktor'],
        ['A site list by design origin', 'Daftar lokasi menurut asal rancangan'],
        [
          'The review counts projects still in development. It assigns no amount of electricity to each one.',
          'Tinjauan itu menghitung proyek yang masih dikembangkan tanpa mencantumkan produksi listrik masing-masing.',
        ],
      ],
    ],
  ],
  [
    'summit-verbs',
    'relief',
    [
      'Which verb belongs in a Quad headline?',
      'Kata kerja apa yang cocok untuk judul berita Quad?',
    ],
    [
      'A 2024 Quad summit statement describes efforts to store relief supplies in advance. How far back can a writer trace the cooperation without backdating that particular plan?',
      'Pernyataan KTT Quad pada 2024 menguraikan upaya menyiapkan persediaan bantuan sebelum bencana. Sejak kapan kerja sama itu dapat ditelusuri tanpa menganggap rencana tersebut sudah ada sejak awal?',
    ],
    [
      'India, Australia, Japan and the United States coordinated relief after the 2004 Indian Ocean earthquake and tsunami. The four countries began the Quad dialogue later. The 2024 summit statement discusses preparations across the region. A description of preparations can support a sentence about intent even when the writer has no inventory or delivery records.',
      'India, Australia, Jepang, dan Amerika Serikat mengoordinasikan bantuan setelah gempa dan tsunami Samudra Hindia pada 2004. Dialog Quad antara keempat negara itu baru dimulai setelahnya. Pernyataan KTT 2024 membahas persiapan di kawasan itu. Uraian persiapan bisa menjadi dasar untuk menulis tentang rencana meski penulis belum memegang catatan stok atau penyaluran.',
    ],
    [
      'Write two dated lines for a school timeline. Start one with the partners joining forces and the other with what the summit described. Add two undated spaces for supplies stored and supplies received. Under each space, name the document needed before adding a date.',
      'Tulis dua entri bertanggal untuk lini masa sekolah. Awali entri pertama dengan terbentuknya kerja sama dan entri kedua dengan isi pernyataan KTT. Sisakan dua ruang tanpa tanggal untuk penyimpanan dan penerimaan bantuan. Di bawah tiap ruang, tulis dokumen yang diperlukan sebelum mengisi tanggalnya.',
    ],
    [
      [
        [
          'What did the four countries do in 2004, before the Quad dialogue began?',
          'Apa yang dilakukan keempat negara itu pada 2004, sebelum dialog Quad dimulai?',
        ],
        ['Partners joined in disaster relief', 'Para mitra bekerja sama memberi bantuan bencana'],
        [
          'The summit outlined regional storage efforts',
          'KTT menguraikan upaya penyimpanan bantuan di kawasan',
        ],
        [
          'The earthquake and tsunami prompted the initial cooperation. The storage statement belongs in 2024.',
          'Gempa dan tsunami mendorong kerja sama awal. Pernyataan tentang penyimpanan bantuan masuk dalam entri 2024.',
        ],
      ],
      [
        [
          'What can the 2024 Quad statement establish about emergency supplies?',
          'Apa yang dapat dipastikan dari pernyataan Quad tahun 2024 tentang persediaan darurat?',
        ],
        ['Partners described advance preparations', 'Para mitra memaparkan persiapan sejak dini'],
        ['Warehouses confirmed complete stocks', 'Gudang memastikan stok sudah lengkap'],
        [
          'The statement describes an effort. A dated stock check would show what a warehouse held.',
          'Pernyataan itu menjelaskan suatu upaya. Pemeriksaan stok bertanggal akan menunjukkan isi gudang.',
        ],
      ],
      [
        [
          'Which record dates the point when relief reaches residents rather than leaves storage?',
          'Catatan apa yang menunjukkan kapan bantuan sampai ke warga, bukan saat keluar dari gudang?',
        ],
        ['A community receipt', 'Tanda terima dari warga'],
        ['A dispatch slip', 'Surat jalan dari gudang'],
        [
          'A dispatch slip starts the journey. A receipt records the handover at the other end.',
          'Surat jalan menandai awal perjalanan. Tanda terima mencatat serah terima di tujuan.',
        ],
      ],
    ],
  ],
  [
    'rent-envelope',
    'remittances',
    ['How much of a pay cut travels home?', 'Seberapa besar dampak potongan upah terasa di rumah?'],
    [
      "A worker abroad sends money toward a parent's rent in India. If the worker's pay falls by a quarter, must the family budget shrink by a quarter too?",
      'Seorang pekerja di luar negeri ikut membayar sewa rumah orang tuanya di India. Jika upahnya turun seperempat, apakah anggaran keluarga juga pasti menyusut seperempat?',
    ],
    [
      'Use fictional monthly amounts in tokens. The household gets 80 locally and 20 from the worker. Compare two assumptions after the pay cut: the worker reduces the transfer in proportion to pay, or keeps sending 20 for one month. Local income stays fixed. Neither choice is a prediction about migrant workers.',
      'Gunakan angka bulanan rekaan dalam keping uang mainan. Keluarga mendapat 80 keping dari penghasilan setempat dan 20 dari pekerja itu. Bandingkan dua asumsi setelah pemotongan upah: kiriman ikut turun sebanding dengan upah, atau tetap 20 selama satu bulan. Penghasilan setempat tetap. Kedua pilihan ini bukan ramalan perilaku pekerja migran.',
    ],
    [
      'Draw a budget for each assumption. For the proportional cut, take a quarter of 20 before changing the household total. Decide what figure to use for a cautious one-month budget. Write the question you would ask the sender before using the higher figure.',
      'Buat anggaran untuk tiap asumsi. Untuk pemotongan yang sebanding, hitung dulu seperempat dari 20 sebelum mengubah total pendapatan keluarga. Pilih angka untuk menyusun anggaran sebulan secara berhati-hati. Tulis pertanyaan yang akan diajukan kepada pengirim sebelum memakai angka yang lebih tinggi.',
    ],
    [
      [
        [
          'What remains of a fictional 20-token remittance if it falls in line with a 25% pay cut?',
          'Berapa sisa kiriman rekaan 20 keping jika nilainya ikut turun sesuai potongan upah 25%?',
        ],
        ['15 tokens', '15 keping'],
        ['5 tokens', '5 keping'],
        [
          'Five is the reduction. Subtract it from the original twenty to get the new transfer.',
          'Lima keping adalah potongannya. Kurangi dua puluh dengan lima untuk mendapatkan kiriman baru.',
        ],
      ],
      [
        [
          'How much does total income fall in a sample budget with 80 local tokens and a transfer dropping from 20 to 15?',
          'Berapa penurunan total pendapatan dalam contoh dengan 80 keping penghasilan setempat dan kiriman yang turun dari 20 ke 15?',
        ],
        ['Five percent', 'Lima persen'],
        ['Twenty-five percent', 'Dua puluh lima persen'],
        [
          'The loss of five comes out of a household total of 100. Only the transfer falls by a quarter.',
          'Keluarga kehilangan lima dari total 100 keping. Hanya kirimannya yang turun seperempat.',
        ],
      ],
      [
        [
          "What decides whether a pay cut abroad affects next month's family income when local earnings are fixed?",
          'Apa yang menentukan apakah pemotongan upah di luar negeri memengaruhi pendapatan keluarga bulan depan jika penghasilan setempat tetap?',
        ],
        ['The amount the worker sends', 'Jumlah yang dikirim pekerja'],
        ['The percentage cut in pay alone', 'Besarnya persentase potongan upah saja'],
        [
          "The same pay cut fits both practice budgets. The missing link is the sender's decision.",
          'Potongan upahnya sama dalam kedua contoh anggaran. Yang belum diketahui adalah keputusan pengirim.',
        ],
      ],
    ],
  ],
  [
    'shared-provider',
    'reactors',
    ['Two design origins, one training provider?', 'Dua asal rancangan, satu penyedia pelatihan?'],
    [
      'In February 2025 the US Energy Information Administration counted four Russian-designed and three Indian-designed reactors under development in India. Would separate training contracts mean separate alternatives?',
      'Pada Februari 2025, Badan Informasi Energi AS mencatat empat reaktor rancangan Rusia dan tiga rancangan India yang sedang dikembangkan di India. Apakah kontrak pelatihan yang terpisah berarti pilihan penyedianya juga berbeda?',
    ],
    [
      'For a fictional contract exercise, give one project a list of four possible training providers and another a list of three. At first the lists share two names. Then try lists with no names in common. Assume each project can use only its own listed providers. These are not actual arrangements at either project.',
      'Dalam latihan kontrak rekaan, beri satu proyek daftar empat calon penyedia pelatihan dan proyek lain daftar tiga calon. Mula-mula ada dua nama yang muncul di kedua daftar. Lalu coba daftar tanpa nama yang sama. Anggap tiap proyek hanya bisa memakai penyedia dalam daftarnya sendiri. Ini bukan gambaran kontrak sebenarnya.',
    ],
    [
      'Draw overlapping circles and place a letter in each slot, counting a shared name once. Decide whether one provider could cover both projects. Redraw the circles for the second assumption and explain why more distinct providers can mean less scope for a joint contract.',
      'Gambar dua lingkaran beririsan dan isi tiap tempat dengan satu huruf. Hitung nama yang sama satu kali. Tentukan apakah satu penyedia bisa melayani kedua proyek. Gambar ulang untuk asumsi kedua dan jelaskan mengapa bertambahnya penyedia yang berbeda justru bisa mempersempit pilihan kontrak bersama.',
    ],
    [
      [
        [
          'How many distinct providers appear on fictional lists of four and three names with two in common?',
          'Berapa penyedia berbeda dalam dua daftar rekaan berisi empat dan tiga nama jika dua nama muncul di keduanya?',
        ],
        ['Five providers', 'Lima penyedia'],
        ['Seven providers', 'Tujuh penyedia'],
        [
          'Adding the lists counts each shared provider twice. Subtract the two duplicates from seven.',
          'Jika dijumlahkan, tiap penyedia bersama terhitung dua kali. Kurangi tujuh dengan dua nama ganda.',
        ],
      ],
      [
        [
          'If two sample training lists share two names, how many single providers qualify for both projects?',
          'Jika dua daftar pelatihan dalam contoh punya dua nama yang sama, berapa penyedia yang masing-masing memenuhi syarat untuk kedua proyek?',
        ],
        ['Two candidates', 'Dua calon'],
        ['Five candidates', 'Lima calon'],
        [
          "Only the overlap meets both lists' requirements. The wider pool includes firms eligible for just one project.",
          'Hanya nama di bagian irisan yang memenuhi syarat keduanya. Gabungan daftar juga memuat penyedia yang hanya memenuhi syarat satu proyek.',
        ],
      ],
      [
        [
          'In a model where each project must hire from its own list, what if the lists have no names in common?',
          'Dalam latihan, tiap proyek wajib memilih penyedia dari daftarnya sendiri. Apa akibatnya jika tidak ada nama yang sama di kedua daftar?',
        ],
        ['No listed provider can cover both', 'Tidak ada penyedia yang bisa menangani keduanya'],
        [
          'Either list can supply a joint provider',
          'Penyedia bersama bisa dipilih dari daftar mana pun',
        ],
        [
          'Each project must use its own list under the exercise rules. A joint choice needs a shared name.',
          'Aturan latihan mewajibkan tiap proyek memakai daftarnya sendiri. Pilihan bersama harus ada di kedua daftar.',
        ],
      ],
    ],
  ],
  [
    'truck-clock',
    'relief',
    ['The closer warehouse loses the race', 'Ketika gudang terdekat kalah cepat'],
    [
      "The Quad's 2024 statement described preparing relief supplies across the region. When would a shorter drive fail to produce an earlier handover?",
      'Pernyataan Quad pada 2024 menjelaskan persiapan persediaan bantuan di kawasan itu. Kapan perjalanan yang lebih pendek justru tidak membuat bantuan lebih cepat sampai?',
    ],
    [
      'Run a fictional delivery drill with identical supplies ready at both warehouses. From the same request time, the near warehouse waits five hours for a truck, then drives one hour. The far warehouse waits one hour and drives three. Assume handover takes no extra time. These are practice timings, not disaster records.',
      'Lakukan simulasi pengiriman rekaan dengan bantuan yang sama dan siap dikirim di kedua gudang. Sejak permintaan masuk serentak, gudang dekat menunggu truk lima jam lalu menempuh perjalanan satu jam. Gudang jauh menunggu satu jam lalu menempuh perjalanan tiga jam. Anggap serah terima tidak membutuhkan waktu tambahan. Ini angka latihan, bukan catatan bencana.',
    ],
    [
      'Draw one timeline per warehouse, using different marks for waiting and travel. Pick the faster option. Now give the near warehouse a truck after just one hour. Choose again, then find the waiting time there that would make both arrivals simultaneous.',
      'Gambar lini masa untuk tiap gudang. Bedakan tanda untuk waktu tunggu dan waktu tempuh. Pilih yang lebih cepat. Sekarang anggap truk di gudang dekat tersedia setelah satu jam. Pilih lagi, lalu cari waktu tunggu di sana yang membuat kedua kiriman tiba bersamaan.',
    ],
    [
      [
        [
          'In a drill, the near truck waits five hours and drives one. The far truck waits one hour and drives three. Which arrives first?',
          'Dalam simulasi, truk dari gudang dekat menunggu lima jam lalu melaju satu jam. Truk dari gudang jauh menunggu satu jam lalu melaju tiga jam. Truk mana yang tiba lebih dulu?',
        ],
        ['The three-hour drive', 'Kiriman dengan perjalanan tiga jam'],
        ['The one-hour drive', 'Kiriman dengan perjalanan satu jam'],
        [
          'The longer drive ends four hours after the request. The shorter one ends after six.',
          'Kiriman dengan perjalanan lebih panjang tiba empat jam sejak permintaan masuk. Yang jaraknya lebih dekat tiba setelah enam jam.',
        ],
      ],
      [
        [
          'What wait before a one-hour drive would tie a four-hour delivery in a practice run?',
          'Dalam latihan, berapa lama waktu tunggu sebelum perjalanan satu jam agar total waktu pengiriman menjadi empat jam?',
        ],
        ['Three hours of waiting', 'Menunggu tiga jam'],
        ['Four hours of waiting', 'Menunggu empat jam'],
        [
          'Reserve one of the four hours for travel. The remaining three are available for waiting.',
          'Sisihkan satu dari empat jam untuk perjalanan. Tersisa tiga jam untuk menunggu.',
        ],
      ],
      [
        [
          'How much sooner does a drill delivery with a one-hour wait and one-hour drive arrive than a four-hour delivery?',
          'Berapa selisih waktu tiba dalam simulasi jika satu kiriman menunggu satu jam dan menempuh perjalanan satu jam, sedangkan kiriman lain butuh total empat jam?',
        ],
        ['Two hours sooner', 'Dua jam lebih cepat'],
        ['Three hours sooner', 'Tiga jam lebih cepat'],
        [
          'Waiting and driving together take two hours. Counting the drive alone would overstate the saving.',
          'Menunggu dan berkendara memakan dua jam. Jika hanya menghitung perjalanan, penghematan waktu tampak terlalu besar.',
        ],
      ],
    ],
  ],
  [
    'outreach-desk',
    'remittances',
    [
      'Where should the budget clinic visit?',
      'Ke mana tim konsultasi anggaran sebaiknya berkunjung?',
    ],
    [
      "India led the World Bank's December 2023 estimates of remittance receipts for that year. A national ranking offers little guidance to a local team choosing one neighborhood to visit.",
      'India menempati urutan pertama penerima remitansi menurut taksiran Bank Dunia pada Desember 2023 untuk tahun itu. Peringkat nasional kurang membantu tim setempat yang harus memilih satu lingkungan untuk dikunjungi.',
    ],
    [
      'In a fictional exercise, a clinic offers advice to families getting at least half their income from money sent home. Complete local registers show that 6 of 10 families qualify in Hill and 9 of 30 in Lake. Assume the team can visit every family in one neighborhood. With less time, the team could visit only ten randomly chosen families there.',
      'Dalam latihan rekaan, tim konsultasi menawarkan saran kepada keluarga yang mendapat setidaknya separuh penghasilan dari kiriman perantau. Menurut daftar lengkap, 6 dari 10 keluarga di Bukit dan 9 dari 30 di Danau memenuhi syarat. Anggap tim bisa mendatangi semua keluarga di satu lingkungan. Jika waktunya dipersingkat, tim hanya bisa mengunjungi sepuluh keluarga yang dipilih secara acak di sana.',
    ],
    [
      'Write a recommendation for the clinic director. Compare the number reached on a full visit with the expected number from ten random visits. For the latter, multiply ten by each local fraction. Explain the cost of choosing by percentage alone and why the exercise says nothing about national prevalence.',
      'Tulis rekomendasi untuk kepala tim. Bandingkan jumlah keluarga sasaran yang terjangkau dalam kunjungan penuh dengan perkiraan hasil sepuluh kunjungan acak. Untuk perkiraan itu, kalikan sepuluh dengan proporsi setempat. Jelaskan akibat memilih berdasarkan persentase saja dan mengapa latihan ini tidak menunjukkan proporsi nasional.',
    ],
    [
      [
        [
          'In a simulation, 6 of 10 families qualify in Hill and 9 of 30 in Lake. Where would a team reach more eligible families by visiting every home?',
          'Dalam simulasi, 6 dari 10 keluarga di Bukit dan 9 dari 30 di Danau memenuhi syarat. Di mana tim bisa menjangkau lebih banyak keluarga sasaran jika semua rumah dikunjungi?',
        ],
        ['Lake, with nine families', 'Danau, dengan sembilan keluarga'],
        ['Hill, with six families', 'Bukit, dengan enam keluarga'],
        [
          'With time for every household, compare eligible counts. The larger neighborhood has more despite a lower rate.',
          'Jika semua rumah bisa dikunjungi, bandingkan jumlah keluarga sasaran. Lingkungan yang lebih besar punya lebih banyak keluarga sasaran walau proporsinya lebih rendah.',
        ],
      ],
      [
        [
          'If 9 of 30 families qualify in a fictional neighborhood, how many should a team expect in ten random visits?',
          'Jika 9 dari 30 keluarga memenuhi syarat di lingkungan rekaan, berapa perkiraan jumlah keluarga sasaran dalam sepuluh kunjungan acak?',
        ],
        ['Three on average', 'Rata-rata tiga keluarga'],
        ['Nine on average', 'Rata-rata sembilan keluarga'],
        [
          'The eligible share is 30%. Multiply by ten for an expectation, not a guaranteed result.',
          'Proporsi yang memenuhi syarat 30%. Kalikan dengan sepuluh untuk mendapat perkiraan, bukan hasil yang pasti.',
        ],
      ],
      [
        [
          'Why would two complete fictional neighborhood registers still be inadequate for estimating reliance on remittances across India?',
          'Mengapa dua daftar lengkap dari lingkungan rekaan belum memadai untuk menaksir ketergantungan pada remitansi di seluruh India?',
        ],
        ['They lack national representation', 'Keduanya tidak mewakili seluruh negeri'],
        ['They have unequal family counts', 'Jumlah keluarga di keduanya berbeda'],
        [
          'Unequal counts can be combined. Complete local coverage does not show how well those places represent other communities.',
          'Jumlah yang berbeda bisa digabungkan. Cakupan setempat yang lengkap tidak menunjukkan apakah kedua wilayah itu mewakili masyarakat lain.',
        ],
      ],
    ],
  ],
  [
    'contract-review',
    'reactors',
    [
      'Which reactor contract deserves a second look?',
      'Kontrak reaktor mana yang perlu ditelaah lagi?',
    ],
    [
      'Four projects at Kudankulam used Russian designs and three other reactors under development in India used Indian designs, according to the February 2025 review by the US Energy Information Administration. Which partner would be harder to replace?',
      'Menurut tinjauan Badan Informasi Energi AS pada Februari 2025, empat proyek di Kudankulam memakai rancangan Rusia dan tiga reaktor lain yang sedang dikembangkan di India memakai rancangan India. Mitra mana yang lebih sulit diganti?',
    ],
    [
      'Consider a fictional review of two service contracts, unrelated to any named site. A parts supplier has a documented replacement that could start in six months. A training provider must be ready in two months, but nobody has checked alternatives. The parts contract has eight months left. Assume the review team can investigate only one service this week.',
      'Bayangkan penelaahan dua kontrak jasa rekaan yang tidak terkait dengan lokasi tertentu. Menurut dokumen, pengganti pemasok suku cadang bisa mulai dalam enam bulan. Penyedia pelatihan harus siap dalam dua bulan, tetapi pilihan penggantinya belum diperiksa. Kontrak suku cadang masih berlaku delapan bulan. Anggap tim hanya bisa menelaah satu layanan pekan ini.',
    ],
    [
      'Send a short brief to the review chair. Calculate the spare time on parts, distinguish an unknown training delay from a proven shortage and choose which file to open first. Give the best objection to your choice. Would evidence that parts take nine months change your priority?',
      'Tulis catatan singkat untuk ketua tim. Hitung sisa waktu untuk pergantian pemasok suku cadang. Bedakan ketidakpastian waktu pelatihan dari kekurangan penyedia yang sudah terbukti, lalu pilih berkas yang diperiksa dahulu. Ajukan sanggahan terkuat atas pilihanmu. Apakah prioritasmu berubah jika pergantian pemasok ternyata memerlukan sembilan bulan?',
    ],
    [
      [
        [
          'How much time remains if a fictional parts supplier can be replaced in six months before a contract expires in eight?',
          'Berapa sisa waktu jika dalam simulasi pemasok suku cadang bisa diganti dalam enam bulan dan kontrak habis dalam delapan bulan?',
        ],
        ['Two months to spare', 'Masih ada dua bulan'],
        ['Six months to spare', 'Masih ada enam bulan'],
        [
          'The transition uses six of the eight available months, leaving two for possible delay.',
          'Pergantian memakan enam dari delapan bulan yang tersedia. Tersisa dua bulan untuk mengantisipasi keterlambatan.',
        ],
      ],
      [
        [
          'What does an unchecked list of training alternatives establish in a contract review?',
          'Apa kesimpulan yang tepat jika pilihan penyedia pelatihan pengganti belum diperiksa dalam penelaahan kontrak?',
        ],
        ['Readiness is unknown', 'Kesiapan belum diketahui'],
        ['A replacement is unavailable', 'Pengganti tidak tersedia'],
        [
          'A missing check leaves both possibilities open. Ask providers when they could start before concluding there is a gap.',
          'Tanpa pemeriksaan, kedua kemungkinan masih terbuka. Tanyakan kapan penyedia bisa mulai sebelum menyimpulkan akan ada kekosongan layanan.',
        ],
      ],
      [
        [
          'What changes if a model transition takes nine months but the existing contract ends in eight?',
          'Apa yang berubah jika pergantian dalam simulasi memakan sembilan bulan sementara kontrak lama berakhir dalam delapan bulan?',
        ],
        ['A one-month gap appears', 'Muncul jeda satu bulan'],
        ['A one-month margin remains', 'Tersisa kelonggaran satu bulan'],
        [
          'The replacement starts after expiry. This documented timing conflict can change which contract merits attention first.',
          'Pengganti baru mulai sesudah kontrak berakhir. Bukti benturan jadwal ini bisa mengubah urutan prioritas pemeriksaan.',
        ],
      ],
    ],
  ],
  [
    'last-handover',
    'relief',
    [
      'The last two deliveries in a classroom drill',
      'Dua pengiriman terakhir dalam latihan tentang Quad',
    ],
    [
      "The Quad's 2024 statement described preparing relief supplies in advance. How should a review panel judge a delivery plan that improves the average but leaves the last stop waiting longer?",
      'Pernyataan Quad pada 2024 menguraikan upaya menyiapkan bantuan sejak dini. Bagaimana jika rata-rata waktu pengiriman lebih singkat tetapi penerima terakhir justru menunggu lebih lama?',
    ],
    [
      'Use a fictional classroom drill, not Quad performance data. Ten teams each receive one practice kit after a common start signal. Under the central plan, eight teams sign at hour two and two at hour eight. Under the split plan, eight sign at hour four and two at hour five. Assume equal cost and a proposed five-hour deadline for every team.',
      'Gunakan simulasi kelas rekaan, bukan data kinerja Quad. Sepuluh tim masing-masing menerima satu paket latihan setelah aba-aba yang sama. Pada rencana terpusat, delapan tim menandatangani tanda terima pada jam kedua dan dua tim pada jam kedelapan. Pada rencana terbagi, delapan tim menerima pada jam keempat dan dua pada jam kelima. Anggap biayanya sama dan batas waktu yang diusulkan lima jam untuk tiap tim.',
    ],
    [
      'Brief the panel on paper. For each plan, add all ten waiting times and divide by ten. Record the last handover and count late teams. Recommend a plan if the deadline binds, then defend the rival plan under a different goal. Specify which signed records would let the panel check both measures.',
      'Tulis laporan singkat untuk tim penilai. Untuk tiap rencana, jumlahkan waktu tunggu kesepuluh tim lalu bagi sepuluh. Catat waktu serah terima terakhir dan hitung tim yang terlambat menerima paket. Pilih rencana jika tenggat wajib dipenuhi, lalu bela rencana lain dengan tujuan berbeda. Sebutkan catatan bertanda tangan yang diperlukan untuk memeriksa kedua ukuran itu.',
    ],
    [
      [
        [
          'In a drill with eight handovers at hour two and two at hour eight, what is the average wait per team?',
          'Dalam simulasi dengan delapan serah terima pada jam kedua dan dua pada jam kedelapan, berapa rata-rata waktu tunggu per tim?',
        ],
        ['3.2 hours', '3,2 jam'],
        ['5 hours', '5 jam'],
        [
          'The groups contribute 16 hours each. Divide 32 by ten teams. Averaging the two times directly gives both groups equal weight.',
          'Tiap kelompok menyumbang 16 jam. Bagi 32 dengan sepuluh tim. Jika kedua waktu langsung dirata-ratakan, bobot kedua kelompok jadi sama.',
        ],
      ],
      [
        [
          'How many teams miss a five-hour deadline if eight practice kits arrive at hour four and two at hour five?',
          'Berapa tim yang melewati tenggat lima jam jika delapan paket latihan tiba pada jam keempat dan dua pada jam kelima?',
        ],
        ['No teams', 'Tidak ada tim'],
        ['Two teams', 'Dua tim'],
        [
          'Handover at hour five meets the deadline. Only a later handover would count as late.',
          'Serah terima tepat pada jam kelima masih memenuhi tenggat. Hanya yang datang sesudahnya yang terlambat.',
        ],
      ],
      [
        [
          'What objective favors a drill plan averaging 3.2 hours with an eight-hour maximum over one averaging 4.2 with a five-hour maximum?',
          'Tujuan apa yang mengunggulkan rencana simulasi dengan rata-rata 3,2 jam dan waktu terlama delapan jam dibandingkan rata-rata 4,2 jam dan waktu terlama lima jam?',
        ],
        [
          'Minimize total waiting time for ten teams',
          'Meminimalkan total waktu tunggu sepuluh tim',
        ],
        [
          'Minimize the longest wait for any team',
          'Meminimalkan waktu tunggu terlama di antara tim',
        ],
        [
          'With ten teams in each drill, the lower mean saves ten team-hours overall. The other plan cuts the longest wait by three hours.',
          'Dengan sepuluh tim dalam tiap simulasi, rata-rata yang lebih rendah menghemat total sepuluh jam waktu tunggu. Rencana lainnya memangkas waktu tunggu terlama tiga jam.',
        ],
      ],
    ],
  ],
]
