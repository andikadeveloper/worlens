import type { CourseLesson } from './course-types.ts'

export const firstHalf: CourseLesson[] = [
  {
    id: 'geopolitics',
    title: ['What is geopolitics?', 'Apa itu geopolitik?'],
    minutes: 5,
    hook: [
      'Turn on a tap in Singapore. The story of your glass of water might begin upriver in Malaysia, where the tide can push salt water inland.',
      'Buka keran di Singapura. Kisah segelas air itu bisa bermula jauh di hulu sungai di Malaysia. Saat laut pasang, air asin bisa merambat masuk ke sungai.',
    ],
    sections: [
      {
        title: ['Follow the water upstream', 'Susuri sungai ke hulu'],
        body: [
          'Geopolitics asks how places shape the choices people in power can make, and how those choices reshape places. A river gives a city access to fresh water. If the intake lies across a border, the city also needs a working relationship with whoever can authorize withdrawals. Now a public utility has a reason to care about diplomacy.',
          'Geopolitik membahas bagaimana kondisi suatu tempat memengaruhi pilihan para pengambil keputusan, dan bagaimana keputusan mereka mengubah tempat itu. Sungai bisa memasok air tawar bagi kota. Kalau titik pengambilan air berada di negara tetangga, kota itu perlu bekerja sama dengan pihak yang berwenang memberi izin. Diplomasi pun menjadi urusan perusahaan air minum.',
        ],
      },
      {
        title: ['Two promises in one agreement', 'Dua janji dalam satu perjanjian'],
        body: [
          'Under a 1962 agreement with Johor, Singapore may draw up to 250 million gallons of raw water a day from the Johor River. In return, Johor is entitled to treated water up to 2% of the volume Singapore imports. Sketch both arrows. Label one “raw” and the other “treated”, then mark who supplies each kind of water.',
          'Berdasarkan perjanjian dengan Johor pada 1962, Singapura boleh mengambil hingga 250 juta galon air baku per hari dari Sungai Johor. Sebagai imbalan, Johor berhak menerima air olahan hingga 2% dari volume yang diimpor Singapura. Gambarkan dua anak panah. Beri label “air baku” dan “air olahan”, lalu tandai siapa pemasoknya.',
        ],
      },
      {
        title: ['A signature cannot hold back the sea', 'Tanda tangan tak bisa menahan air laut'],
        body: [
          'A right to take water is little comfort if the river turns salty. In 1990 the two sides agreed to build the Linggiu Reservoir. Releasing collected rainwater strengthens the river’s flow and can push seawater back. Engineers changed what Singapore could reliably draw without moving the border or renegotiating the daily allowance.',
          'Hak mengambil air tak banyak gunanya kalau sungai menjadi asin. Pada 1990 kedua pihak sepakat membangun Waduk Linggiu. Pelepasan air hujan yang tertampung di waduk memperbesar aliran sungai sehingga bisa mendesak air laut kembali ke hilir. Para insinyur membuat pasokan lebih andal tanpa menggeser perbatasan atau mengubah jatah harian.',
        ],
      },
      {
        title: ['What would change your answer?', 'Apa yang bisa mengubah kesimpulanmu?'],
        body: [
          'Suppose someone argues that the upstream side can always dictate terms. Ask how much treated water Johor would have to replace and how quickly Singapore could find other supplies. The map suggests who might depend on whom. To judge how much that matters during a dry spell, you need to know what each side could do instead.',
          'Misalkan ada yang bilang pihak di hulu selalu bisa mendikte syarat. Berapa banyak air olahan yang harus dicari Johor dari sumber lain? Seberapa cepat Singapura bisa mendapat pasokan pengganti? Peta memberi petunjuk tentang siapa yang bergantung pada siapa. Untuk menilai dampaknya saat kemarau, periksa pilihan cadangan masing-masing pihak.',
        ],
      },
    ],
    source: {
      name: 'Singapore MFA · Water Agreements',
      url: 'https://www.mfa.gov.sg/about-mfa/key-issues/water-agreements/',
    },
    activity: {
      label: [
        'Trace imported inputs in Singapore’s exports',
        'Telusuri bahan impor dalam ekspor Singapura',
      ],
      href: '#read=singapore-exports',
    },
    quiz: [
      {
        question: [
          'How would you turn a map of the Johor River into a geopolitical question?',
          'Bagaimana mengubah pengamatan atas peta Sungai Johor menjadi pertanyaan geopolitik?',
        ],
        options: [
          ['Where does the river bend most sharply?', 'Di mana tikungan sungai paling tajam?'],
          [
            'Whose consent does the city need to draw water?',
            'Siapa yang perlu memberi izin agar kota bisa mengambil air?',
          ],
          ['How far inland does salt water reach?', 'Seberapa jauh air asin masuk ke daratan?'],
        ],
        correct: 1,
        why: [
          'Consent connects the location of the intake to a decision another authority can make. The other questions describe the river itself.',
          'Izin menghubungkan letak titik pengambilan air dengan keputusan pihak yang berwenang. Dua pertanyaan lain membahas ciri sungainya saja.',
        ],
      },
      {
        question: [
          'What difficulty can a release from Linggiu address?',
          'Masalah apa yang bisa diatasi dengan mengalirkan air dari Waduk Linggiu?',
        ],
        options: [
          ['Seawater reaching the intake', 'Air laut yang mencapai titik pengambilan air'],
          ['The expiry of a water agreement', 'Berakhirnya masa berlaku perjanjian air'],
          ['A shortage of treatment equipment', 'Kekurangan alat pengolahan air'],
        ],
        correct: 0,
        why: [
          'Extra river flow can push salt water downstream. It cannot extend a legal right or install equipment.',
          'Tambahan aliran sungai bisa mendorong air asin ke hilir, tetapi tak bisa memperpanjang izin atau memasang peralatan.',
        ],
      },
      {
        question: [
          'A valley town can reach a hospital only by crossing another country. Which change reduces its reliance on border hours?',
          'Warga lembah harus melintasi negara lain untuk ke rumah sakit. Apa yang mengurangi ketergantungan mereka pada jam buka perbatasan?',
        ],
        options: [
          ['Faster ambulances on the same road', 'Ambulans lebih cepat di jalan yang sama'],
          ['A larger car park at the crossing', 'Area parkir lebih luas di perbatasan'],
          ['A tunnel to a hospital on their side', 'Terowongan ke rumah sakit di negara sendiri'],
        ],
        correct: 2,
        why: [
          'The tunnel removes the need to cross. Faster travel still leaves a patient waiting at a closed gate.',
          'Lewat terowongan, pasien tak perlu menyeberang. Ambulans yang lebih cepat pun harus menunggu kalau gerbang tutup.',
        ],
      },
    ],
    cards: [
      {
        front: ['Geopolitics', 'Geopolitik'],
        back: [
          'How geography and political choices shape each other.',
          'Hubungan timbal balik antara geografi dan pilihan politik.',
        ],
      },
      {
        front: ['What is an intake?', 'Apa itu titik pengambilan air?'],
        back: [
          'The place where water enters a supply system.',
          'Tempat air masuk ke jaringan pasokan.',
        ],
      },
      {
        front: [
          'What did Singapore receive under the 1962 deal?',
          'Apa yang diperoleh Singapura dalam perjanjian 1962?',
        ],
        back: [
          'A right to draw raw water from the Johor River.',
          'Hak mengambil air baku dari Sungai Johor.',
        ],
      },
      {
        front: ['What could Johor claim in return?', 'Apa hak Johor sebagai imbalan?'],
        back: [
          'Treated water, up to 2% of Singapore’s imports under the deal.',
          'Air olahan hingga 2% dari volume impor Singapura menurut perjanjian.',
        ],
      },
      {
        front: [
          'How can a reservoir protect a river intake?',
          'Bagaimana waduk bisa melindungi titik pengambilan air?',
        ],
        back: [
          'Release fresh water to push back seawater.',
          'Mengalirkan air tawar untuk mendesak air laut ke hilir.',
        ],
      },
    ],
  },
  {
    id: 'borders',
    title: ['Who draws a border?', 'Siapa yang menentukan garis perbatasan?'],
    minutes: 6,
    hook: [
      'A line on a paper map runs north of a temple. A barbed wire fence cuts the ruins off from the rest of the ridge. Whose soil lies between the two lines?',
      'Di peta kertas, garis batas melintas di utara candi. Di lapangan, pagar kawat berduri memisahkan reruntuhan dari bagian lain punggung bukit. Siapa yang berdaulat atas tanah di antara kedua garis itu?',
    ],
    sections: [
      {
        title: ['Two jobs for a survey team', 'Dua tugas tim ukur'],
        body: [
          'Imagine two countries agreeing to follow a ridge. First they must define which ridge and where the line leaves it. Lawyers call that delimitation. Then a joint team might set numbered pillars along the agreed route. That is demarcation. A fence put up by one side can show where it patrols without doing either job.',
          'Bayangkan dua negara sepakat menjadikan punggung bukit sebagai batas. Mereka harus memperjelas bukit mana yang dimaksud dan di mana garis batas berbelok meninggalkannya. Ini disebut delimitasi. Berikutnya, tim gabungan bisa memasang patok bernomor di sepanjang garis yang disepakati. Inilah demarkasi. Pagar yang dipasang sepihak bisa menunjukkan batas patroli tanpa memenuhi salah satu dari kedua fungsi tadi.',
        ],
      },
      {
        title: ['How a map acquired weight', 'Mengapa sebuah peta punya kekuatan hukum'],
        body: [
          'In 1907 French officers mapped part of the frontier between Siam, now Thailand, and French Indochina. Their line left the temple of Preah Vihear on the Cambodian side. What made the map important in court decades later? The International Court of Justice reasoned that the parties had accepted it as part of their treaty settlement. The cartographers’ pens alone had no such authority.',
          'Pada 1907 sejumlah perwira Prancis memetakan sebagian perbatasan Siam, kini Thailand, dengan Indochina Prancis. Garis yang mereka tarik menempatkan Candi Preah Vihear di sisi Kamboja. Mengapa peta itu penting di pengadilan puluhan tahun kemudian? Menurut Mahkamah Internasional, kedua pihak telah menerima peta itu sebagai bagian dari kesepakatan mereka. Pembuat peta sendiri tak punya wewenang sebesar itu.',
        ],
      },
      {
        title: ['Where did the ruling stop?', 'Sejauh mana putusan itu berlaku?'],
        body: [
          'In 1962 the Court found that the temple stood on territory under Cambodian sovereignty. Thailand withdrew from the buildings and erected a fence separating the ruins from the rest of the rocky spur. In 2013 the Court clarified that its earlier finding covered the whole spur. It had not decided who held sovereignty over Phnom Trap, the hill across the valley.',
          'Pada 1962 Mahkamah memutuskan bahwa candi itu berada di wilayah kedaulatan Kamboja. Thailand menarik pasukannya dari bangunan candi lalu memasang pagar yang memisahkan reruntuhan dari bagian lain punggung bukit berbatu itu. Pada 2013 Mahkamah memperjelas bahwa putusan terdahulu mencakup seluruh punggung bukit tersebut. Putusan itu tidak menentukan kedaulatan atas Phnom Trap, bukit di seberang lembah.',
        ],
      },
      {
        title: ['Read the legend before the line', 'Baca legenda sebelum menafsirkan garis'],
        body: [
          'Try writing three captions for the same photograph: who claims the land, who controls access today and what a particular judgment decided. A picture of a checkpoint might help with the second caption. For the third, find the actual ruling and check its geographic limits before extending it even one hill farther.',
          'Coba tulis tiga keterangan untuk satu foto: siapa yang mengklaim wilayah itu, siapa yang mengatur akses saat ini, dan apa yang diputuskan pengadilan. Foto pos pemeriksaan mungkin membantu menjawab pertanyaan kedua. Untuk yang ketiga, baca putusannya dan periksa cakupan wilayahnya sebelum menarik kesimpulan tentang bukit sebelah.',
        ],
      },
    ],
    source: {
      name: 'ICJ · Preah Vihear, 11 November 2013',
      url: 'https://www.icj-cij.org/node/103956',
    },
    activity: {
      label: [
        'Check what the Cambodia conflict map counts',
        'Periksa apa yang dihitung peta konflik Kamboja',
      ],
      href: '#read=cambodia-border',
    },
    quiz: [
      {
        question: [
          'Why did the 1907 map carry legal weight in the temple case?',
          'Mengapa peta tahun 1907 punya bobot hukum dalam perkara candi itu?',
        ],
        options: [
          ['Its authors also built the fence', 'Pembuatnya juga mendirikan pagar'],
          ['It showed every patrol on the ridge', 'Peta itu memuat semua jalur patroli di bukit'],
          [
            'The Court found that both parties had accepted it',
            'Mahkamah menilai kedua pihak telah menerimanya',
          ],
        ],
        correct: 2,
        why: [
          'Acceptance connected the map to the treaty settlement. A drawing by one party alone would not establish that link.',
          'Penerimaan kedua pihak menjadikan peta bagian dari kesepakatan. Gambar buatan satu pihak saja belum menunjukkan hubungan itu.',
        ],
      },
      {
        question: [
          'What remained outside the scope of the 1962 judgment as clarified in 2013?',
          'Apa yang tidak tercakup dalam putusan 1962 menurut penjelasan Mahkamah pada 2013?',
        ],
        options: [
          ['The ground beneath the temple', 'Tanah tempat candi berdiri'],
          [
            'Sovereignty over the hill across the valley',
            'Kedaulatan atas bukit di seberang lembah',
          ],
          ['The rest of the spur around the temple', 'Bagian lain punggung bukit di sekitar candi'],
        ],
        correct: 1,
        why: [
          'The valley separates Phnom Trap from the spur the Court identified. A ruling on the spur did not settle the neighbouring hill’s status.',
          'Lembah memisahkan Phnom Trap dari punggung bukit yang dimaksud Mahkamah. Putusan tentang punggung bukit itu tidak menentukan status bukit di sebelahnya.',
        ],
      },
      {
        question: [
          'Two states have agreed on coordinates. A joint crew sets stone posts at those points. What is the crew doing?',
          'Dua negara telah menyepakati koordinat batas. Tim gabungan memasang patok batu di titik itu. Apa nama pekerjaan tim tersebut?',
        ],
        options: [
          ['Demarcating the boundary', 'Melakukan demarkasi batas'],
          ['Negotiating the boundary’s course', 'Merundingkan letak garis batas'],
          ['Deciding which state may collect duties', 'Menentukan negara yang berhak memungut bea'],
        ],
        correct: 0,
        why: [
          'The agreement already defines the line. The crew makes that line visible to people on the ground.',
          'Kesepakatan sudah menetapkan garisnya. Tim itu membuat batas tersebut terlihat di lapangan.',
        ],
      },
    ],
    cards: [
      {
        front: ['Delimitation', 'Delimitasi'],
        back: ['Defining where a boundary runs.', 'Menentukan letak garis batas.'],
      },
      {
        front: ['Demarcation', 'Demarkasi'],
        back: [
          'Marking an agreed boundary on the ground.',
          'Menandai batas yang disepakati di lapangan.',
        ],
      },
      {
        front: ['Territorial sovereignty', 'Kedaulatan teritorial'],
        back: [
          'A state’s legal authority over an area.',
          'Kewenangan hukum negara atas suatu wilayah.',
        ],
      },
      {
        front: ['What can a checkpoint show?', 'Apa yang bisa ditunjukkan pos pemeriksaan?'],
        back: [
          'Who controls passage there at a given time.',
          'Siapa yang mengatur lalu lintas di sana pada waktu tertentu.',
        ],
      },
      {
        front: [
          'What did the 2013 interpretation clarify?',
          'Apa yang diperjelas lewat tafsir tahun 2013?',
        ],
        back: [
          'The earlier ruling covered the whole Preah Vihear spur.',
          'Putusan terdahulu mencakup seluruh punggung bukit Preah Vihear.',
        ],
      },
    ],
  },
  {
    id: 'straits',
    title: ['Why narrow straits matter', 'Mengapa selat sempit begitu penting?'],
    minutes: 8,
    hook: [
      'Imagine buying two cargoes of oil from different ports as insurance against delay. Then the captains radio in. Both ships are waiting to enter the same stretch of water.',
      'Bayangkan kamu membeli dua muatan minyak dari pelabuhan berbeda untuk berjaga-jaga kalau salah satunya terlambat. Lalu kedua nakhoda memberi kabar lewat radio. Kapal mereka sama-sama mengantre untuk memasuki perairan yang sama.',
    ],
    sections: [
      {
        title: ['A shortcut you cannot easily skip', 'Jalan pintas yang sulit dihindari'],
        body: [
          'A strait is a narrow passage connecting larger bodies of water. It becomes a chokepoint when a great deal of traffic depends on it and other routes cannot readily take the load. Width alone tells you little. Close a narrow channel beside a wide, deep alternative and the main cost might be a few minutes of sailing.',
          'Selat adalah jalur sempit yang menghubungkan dua perairan yang lebih luas. Selat menjadi titik rawan ketika banyak kapal bergantung padanya dan jalur lain sulit menampung arus itu. Lebar saja tak banyak menjelaskan. Kalau ada jalur lain yang lebar dan dalam di sebelahnya, penutupan alur sempit mungkin hanya menambah waktu berlayar beberapa menit.',
        ],
      },
      {
        title: ['Count barrels passing a point', 'Hitung barel yang melintas'],
        body: [
          'Between Iran and Oman, the Strait of Hormuz connects the Persian Gulf to the Gulf of Oman. The US Energy Information Administration puts total oil traffic there at an average of 20.9 million barrels per day from January through June 2025. That includes crude oil, condensate and petroleum products. A tanker contributes to this count when it crosses, wherever the oil was pumped.',
          'Di antara Iran dan Oman, Selat Hormuz menghubungkan Teluk Persia dengan Teluk Oman. Menurut Badan Informasi Energi AS, rata-rata 20,9 juta barel minyak per hari melintasinya sepanjang Januari–Juni 2025. Angka ini mencakup minyak mentah, kondensat, dan produk olahan minyak. Muatan tanker masuk hitungan saat melintasi selat, di mana pun minyaknya dipompa.',
        ],
      },
      {
        title: ['Put a clock on a closure', 'Berapa lama selat ditutup?'],
        body: [
          'Suppose traffic stopped completely for three days at that historical pace. Multiply 20.9 million by three: 62.7 million barrels would need to wait or travel another way. Try seven days before opening the exercise. Neither calculation says that a closure happened or that wells stopped producing. You are counting scheduled movement under an assumption.',
          'Andaikan lalu lintas berhenti total selama tiga hari dengan patokan rata-rata tadi. Kalikan 20,9 juta dengan tiga. Pengiriman 62,7 juta barel perlu ditunda atau dialihkan. Coba hitung untuk tujuh hari sebelum membuka latihan. Kedua hitungan itu tidak berarti selat pernah ditutup atau sumur minyak berhenti berproduksi. Yang dihitung adalah volume yang semestinya melintas dalam skenario tadi.',
        ],
      },
      {
        title: ['A detour for whom?', 'Siapa yang bisa memutar?'],
        body: [
          'Pipelines in Saudi Arabia and the United Arab Emirates can bypass Hormuz for some oil. A pipe helps only if the supplier can reach it and there is room for the extra flow. A refinery with full tanks may ride out a delay that forces another to slow down. Ask how long each buyer can keep running before the next cargo arrives.',
          'Sebagian minyak bisa melewati jalur pipa di Arab Saudi dan Uni Emirat Arab tanpa melalui Hormuz. Pipa baru berguna kalau pemasok punya akses dan masih ada kapasitas untuk tambahan minyak. Kilang dengan tangki penuh mungkin bisa bertahan saat kilang lain harus mengurangi produksi. Berapa lama tiap pembeli bisa tetap beroperasi sambil menunggu kiriman berikutnya?',
        ],
      },
    ],
    source: {
      name: 'U.S. EIA · World Oil Transit Chokepoints, Table 3',
      url: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
    },
    activity: {
      label: [
        'Test your seven-day estimate at Hormuz',
        'Uji perkiraanmu untuk tujuh hari di Hormuz',
      ],
      href: '#read=hormuz-week',
    },
    quiz: [
      {
        question: [
          'What turns a narrow passage into a major chokepoint?',
          'Apa yang membuat sebuah selat sempit menjadi titik rawan utama?',
        ],
        options: [
          [
            'Heavy traffic with little room on other routes',
            'Arus padat dan kapasitas jalur pengganti terbatas',
          ],
          [
            'A winding coastline with many sheltered bays',
            'Pantai berliku dengan banyak teluk yang terlindung',
          ],
          [
            'A short crossing between two nearby ports',
            'Penyeberangan singkat antara dua pelabuhan terdekat',
          ],
        ],
        correct: 0,
        why: [
          'The disruption spreads when other routes cannot absorb the traffic. Coastline shape and crossing time alone tell us little about that capacity.',
          'Gangguan meluas saat jalur lain tak sanggup menampung arus yang dialihkan. Bentuk pantai dan waktu tempuh saja tak mengungkap kapasitas itu.',
        ],
      },
      {
        question: [
          'At the same rate, what would 41.8 million barrels represent in a two-day closure scenario?',
          'Dengan laju yang sama, apa arti 41,8 juta barel dalam skenario penutupan dua hari?',
        ],
        options: [
          ['Oil permanently lost at the wells', 'Minyak yang hilang selamanya di sumur'],
          [
            'Oil already booked into spare pipelines',
            'Minyak yang sudah mendapat jatah di pipa cadangan',
          ],
          [
            'Oil that would normally have crossed in that time',
            'Minyak yang biasanya melintas selama kurun itu',
          ],
        ],
        correct: 2,
        why: [
          'Two days times 20.9 million barrels a day gives expected traffic. Dividing it between waiting ships and pipelines takes more information.',
          'Dalam dua hari, arusnya diperkirakan dua kali lipat dari 20,9 juta barel. Perlu data lain untuk membaginya antara kapal yang menunggu dan jalur pipa.',
        ],
      },
      {
        question: [
          'A ferry is delayed four days. One island has six days of flour, another has two. Both use flour steadily and have no other deliveries. Which runs out first?',
          'Feri terlambat empat hari. Stok tepung di satu pulau cukup untuk enam hari, di pulau lain dua hari. Laju pemakaian tetap dan tak ada kiriman lain. Mana yang kehabisan tepung lebih dulu?',
        ],
        options: [
          ['The island with six days of stock', 'Pulau dengan stok enam hari'],
          ['The island with two days of stock', 'Pulau dengan stok dua hari'],
          [
            'Both run out when the ferry is delayed',
            'Keduanya langsung kehabisan saat feri terlambat',
          ],
        ],
        correct: 1,
        why: [
          'Two days of supplies leave a gap before day four. The island with six days can cover the entire delay.',
          'Stok dua hari habis sebelum hari keempat. Stok enam hari cukup untuk menutup seluruh masa keterlambatan.',
        ],
      },
    ],
    cards: [
      {
        front: ['What is a strait?', 'Apa itu selat?'],
        back: [
          'A narrow waterway connecting larger waters.',
          'Jalur sempit yang menghubungkan perairan yang lebih luas.',
        ],
      },
      {
        front: ['Which gulfs does Hormuz connect?', 'Teluk apa saja yang dihubungkan Hormuz?'],
        back: ['The Persian Gulf and the Gulf of Oman.', 'Teluk Persia dan Teluk Oman.'],
      },
      {
        front: ['Flow versus stock', 'Arus dan stok'],
        back: [
          'Amount moving per period versus amount held at one time.',
          'Jumlah yang mengalir per periode dan jumlah yang tersimpan pada suatu saat.',
        ],
      },
      {
        front: [
          'How do you estimate traffic delayed or diverted?',
          'Bagaimana menaksir arus yang tertunda atau dialihkan?',
        ],
        back: [
          'Multiply normal daily flow by days fully closed.',
          'Kalikan arus harian normal dengan jumlah hari penutupan total.',
        ],
      },
      {
        front: ['What makes a bypass usable?', 'Kapan jalur alternatif bisa dipakai?'],
        back: [
          'Access to the route and spare capacity for that cargo.',
          'Ada akses ke jalur itu dan kapasitas tersisa untuk muatan tersebut.',
        ],
      },
    ],
  },
  {
    id: 'leverage',
    title: ['Who has leverage?', 'Siapa yang punya daya tawar?'],
    minutes: 7,
    hook: [
      'A ship sits ready to load nickel ore. The mine wants a sale, the smelter needs a shipment and the government wants the next smelter built at home. Who can afford to say no?',
      'Sebuah kapal siap memuat bijih nikel. Pengusaha tambang ingin menjualnya, pengelola pabrik peleburan menanti kiriman, dan pemerintah ingin pabrik berikutnya dibangun di dalam negeri. Siapa yang sanggup menolak kesepakatan?',
    ],
    sections: [
      {
        title: ['What would it cost to walk away?', 'Hitung ongkos jika perundingan gagal'],
        body: [
          'Leverage is the ability to get someone to change a decision by changing the cost of their alternatives. Start with a specific demand. If a buyer wants a discount, can the seller find another customer by Friday? Can the buyer keep the furnaces running without this shipment? The side with a tolerable fallback can more credibly refuse a bad deal.',
          'Daya tawar adalah kemampuan memengaruhi keputusan pihak lain dengan mengubah untung rugi pilihan yang tersedia baginya. Mulailah dari permintaan konkret. Kalau pembeli meminta potongan harga, bisakah penjual mencari pelanggan lain sebelum Jumat? Bisakah pembeli menjaga tungku tetap menyala tanpa kiriman ini? Pihak yang punya pilihan cadangan layak lebih meyakinkan saat mengancam akan menolak tawaran.',
        ],
      },
      {
        title: ['Indonesia changes the offer', 'Indonesia mengubah syarat penjualan'],
        body: [
          'On 1 January 2020 Indonesia put a ban on nickel ore exports into effect. The government wanted companies to process ore in Indonesian smelters so that more of the work would happen locally. Notice the point in the production chain where the rule applied. Buying ore to smelt abroad and buying metal after processing in Indonesia became very different propositions.',
          'Pada 1 Januari 2020 Indonesia memberlakukan larangan ekspor bijih nikel. Pemerintah ingin perusahaan mengolah bijih di pabrik peleburan di Indonesia agar lebih banyak tahapan produksi berlangsung di dalam negeri. Perhatikan tahap yang terkena aturan. Membeli bijih untuk dilebur di luar negeri kini sangat berbeda dari membeli logam yang sudah diolah di Indonesia.',
        ],
      },
      {
        title: ['Buy elsewhere or build here?', 'Beli di tempat lain atau bangun di sini?'],
        body: [
          'The International Energy Agency describes two responses among Chinese refiners. They looked for ore from the Philippines or New Caledonia and explored investments in Indonesia. Both make sense. A new supplier could keep an existing plant busy. Building closer to Indonesian mines could secure access to ore, but would tie up money in a new plant.',
          'Badan Energi Internasional mencatat dua tanggapan dari kalangan pengusaha pemurnian nikel di Tiongkok. Mereka mencari pasokan bijih dari Filipina atau Kaledonia Baru sekaligus menjajaki investasi di Indonesia. Keduanya masuk akal. Pemasok baru bisa menjaga pabrik lama tetap beroperasi. Membangun pabrik dekat tambang di Indonesia bisa menjamin akses ke bijih, tetapi menyerap modal.',
        ],
      },
      {
        title: ['Change the deadline', 'Geser tenggatnya'],
        body: [
          'Run the negotiation twice, once for next week and once for five years from now. A buyer might find a replacement mine over five years. A producer might attract several competing smelters. Either change could shift bargaining power. When you open the mining figures, name one fact about the buyer that the production share leaves out.',
          'Ulangi perundingan untuk dua tenggat: pekan depan dan lima tahun lagi. Dalam lima tahun, pembeli mungkin menemukan tambang pengganti. Produsen mungkin berhasil menarik beberapa perusahaan peleburan yang saling bersaing. Keduanya bisa menggeser daya tawar. Saat membuka data tambang, sebutkan satu hal tentang pembeli yang tak terlihat dari pangsa produksi.',
        ],
      },
    ],
    source: {
      name: 'IEA · Reliable supply of minerals',
      url: 'https://www.iea.org/reports/the-role-of-critical-minerals-in-clean-energy-transitions/reliable-supply-of-minerals',
    },
    activity: {
      label: [
        'Read Indonesia’s share and name a missing fact',
        'Lihat pangsa Indonesia, lalu sebutkan satu data yang belum ada',
      ],
      href: '#read=indonesia-nickel',
    },
    quiz: [
      {
        question: [
          'Which activity did Indonesia’s January 2020 ban directly restrict?',
          'Kegiatan mana yang langsung terkena larangan Indonesia pada Januari 2020?',
        ],
        options: [
          ['Building a smelter near a mine', 'Membangun pabrik peleburan dekat tambang'],
          ['Selling ore to a local plant', 'Menjual bijih ke pabrik dalam negeri'],
          ['Shipping nickel ore abroad', 'Mengirim bijih nikel ke luar negeri'],
        ],
        correct: 2,
        why: [
          'The restriction applied to ore crossing the border. Processing it domestically was the policy goal.',
          'Larangan menyasar bijih yang dikirim ke luar negeri. Pengolahan di dalam negeri justru menjadi tujuan kebijakan.',
        ],
      },
      {
        question: [
          'Why could a refiner seek Philippine ore and invest in Indonesia at the same time?',
          'Mengapa perusahaan pemurnian bisa mencari bijih dari Filipina sambil berinvestasi di Indonesia?',
        ],
        options: [
          [
            'One move supplies an existing plant, the other builds future access',
            'Satu langkah memasok pabrik lama, langkah lain membuka akses di masa depan',
          ],
          [
            'Both moves require shipping Indonesian ore abroad',
            'Keduanya mengharuskan ekspor bijih dari Indonesia',
          ],
          [
            'The new plant can supply metal before construction begins',
            'Pabrik baru bisa memasok logam sebelum dibangun',
          ],
        ],
        correct: 0,
        why: [
          'Ore from another supplier can reach an operating furnace while the proposed plant is still on the drawing board.',
          'Bijih dari pemasok lain bisa masuk ke tungku yang sudah beroperasi saat pabrik baru masih dalam tahap perencanaan.',
        ],
      },
      {
        question: [
          'A grower must sell ripe berries today. The only local buyer demands a discount. What most improves the grower’s leverage today?',
          'Petani harus menjual stroberi matang hari ini. Satu-satunya pembeli setempat meminta diskon. Apa yang paling memperkuat daya tawar petani hari ini?',
        ],
        options: [
          ['A promise of more land next year', 'Janji tambahan lahan tahun depan'],
          [
            'A refrigerated truck to another market this morning',
            'Truk berpendingin ke pasar lain pagi ini',
          ],
          [
            'A larger harvest waiting in the sun',
            'Panen lebih banyak yang menunggu di bawah terik matahari',
          ],
        ],
        correct: 1,
        why: [
          'The truck opens a second market before the fruit spoils. More fruit with the same deadline could make refusal costlier.',
          'Truk membuka akses ke pasar lain sebelum buah membusuk. Lebih banyak buah dengan tenggat yang sama justru bisa memperbesar kerugian jika tawaran ditolak.',
        ],
      },
    ],
    cards: [
      {
        front: ['Bargaining leverage', 'Daya tawar'],
        back: [
          'The ability to influence the terms another party accepts.',
          'Kemampuan memengaruhi syarat yang bersedia diterima pihak lain.',
        ],
      },
      {
        front: ['What is a fallback?', 'Apa itu pilihan cadangan?'],
        back: [
          'What you can actually do if talks fail.',
          'Langkah yang benar-benar bisa ditempuh jika perundingan gagal.',
        ],
      },
      {
        front: ['What makes a refusal credible?', 'Kapan ancaman menolak tawaran bisa dipercaya?'],
        back: [
          'The party can bear the cost of walking away.',
          'Pihak itu mampu menanggung kerugian jika kesepakatan batal.',
        ],
      },
      {
        front: [
          'Which stage did Indonesia want to attract?',
          'Tahap produksi apa yang ingin dikembangkan Indonesia?',
        ],
        back: [
          'Processing ore in domestic smelters.',
          'Pengolahan bijih di pabrik peleburan dalam negeri.',
        ],
      },
      {
        front: ['Why ask about the deadline?', 'Mengapa tenggat penting dalam perundingan?'],
        back: [
          'A substitute available next year may be useless today.',
          'Pengganti yang tersedia tahun depan mungkin tak menolong hari ini.',
        ],
      },
    ],
  },
  {
    id: 'power',
    title: ['The different forms of power', 'Berbagai bentuk kekuasaan'],
    minutes: 7,
    hook: [
      'A transport plane lands in Berlin carrying fuel. No shots are fired. A military crew has just made it harder for another government to get its way. What kind of power is that?',
      'Pesawat angkut mendarat di Berlin membawa bahan bakar. Tak ada tembakan. Namun, awak pesawat militer itu baru saja mempersulit pemerintah negara lain mencapai tujuannya. Kekuasaan macam apa ini?',
    ],
    sections: [
      {
        title: ['Start with the intended effect', 'Mulai dari hasil yang diinginkan'],
        body: [
          'Power is the ability to shape an outcome. Coercion raises the cost of refusing a demand. An incentive makes agreement more rewarding. Attraction works when people adopt a goal because they admire or trust the example behind it. To tell these apart, listen for the reason someone changed course. A uniform tells you who acted, not why anyone responded.',
          'Kekuasaan adalah kemampuan memengaruhi hasil. Paksaan memperbesar kerugian jika seseorang menolak tuntutan. Insentif membuat persetujuan lebih menguntungkan. Daya tarik bekerja ketika orang menerima suatu tujuan karena mengagumi atau memercayai pihak yang memberi teladan. Untuk membedakannya, cari alasan orang mengubah sikap. Seragam hanya menunjukkan siapa yang bertindak, bukan alasan orang lain menanggapinya.',
        ],
      },
      {
        title: ['Pressure on a divided city', 'Tekanan terhadap kota yang terbelah'],
        body: [
          'After the Second World War, the western sectors of Berlin lay deep inside the Soviet occupation zone in Germany. On 24 June 1948 Soviet forces blocked road, rail and water access to those sectors. Control of the approaches offered a way to exert pressure: keeping the city supplied would become far more costly for the Western Allies.',
          'Seusai Perang Dunia II, sektor-sektor barat Berlin berada jauh di dalam zona pendudukan Soviet di Jerman. Pada 24 Juni 1948 pasukan Soviet memblokir akses lewat jalan raya, rel kereta api, dan jalur air menuju sektor-sektor itu. Dengan menguasai jalur masuk, Soviet bisa menekan Sekutu Barat karena biaya memasok kebutuhan kota akan melonjak.',
        ],
      },
      {
        title: ['Making pressure less effective', 'Mengurangi dampak tekanan'],
        body: [
          'The United States and Britain flew in food and fuel using air corridors covered by earlier agreements. Each successful delivery gave the Western Allies more room to resist. This was logistical power: the ability to move the right supplies to the right place repeatedly. An aircraft count misses the importance of landing slots, crews and permission to fly.',
          'Amerika Serikat dan Inggris mengirim makanan serta bahan bakar lewat koridor udara yang sudah diatur dalam perjanjian terdahulu. Setiap kiriman yang tiba memperbesar kemampuan Sekutu Barat untuk bertahan. Inilah kekuatan logistik: kemampuan mengirim pasokan yang dibutuhkan ke tempat yang tepat berulang kali. Menghitung pesawat saja mengabaikan jadwal pendaratan, awak, dan izin terbang.',
        ],
      },
      {
        title: ['Who persuaded whom?', 'Siapa yang meyakinkan siapa?'],
        body: [
          'The US Office of the Historian credits a mass demonstration by West Berliners with helping convince Western leaders to keep flying. The blockade ended in May 1949. It would be tempting to credit the aircraft alone. That leaves out residents who influenced the decision to continue, and says little about what Soviet officials weighed when they lifted the blockade.',
          'Menurut catatan sejarawan Departemen Luar Negeri AS, unjuk rasa besar warga Berlin Barat turut meyakinkan para pemimpin Barat agar tetap mengirim bantuan lewat udara. Blokade berakhir pada Mei 1949. Kalau kita menganggap keberhasilan itu semata-mata berkat pesawat, peran warga dalam keputusan melanjutkan penerbangan luput dari perhatian. Pertimbangan pejabat Soviet saat mencabut blokade pun belum terjelaskan.',
        ],
      },
    ],
    source: {
      name: 'U.S. Office of the Historian · The Berlin Airlift, 1948–1949',
      url: 'https://history.state.gov/milestones/1945-1952/berlin-airlift',
    },
    activity: {
      label: [
        'Do coal export figures prove timely delivery?',
        'Apakah data ekspor batu bara membuktikan ketepatan waktu pengiriman?',
      ],
      href: '#read=indonesia-coal-exports',
    },
    quiz: [
      {
        question: [
          'How did the blockade put pressure on the Western Allies?',
          'Bagaimana blokade itu menekan Sekutu Barat?',
        ],
        options: [
          ['It offered cheaper access to the city', 'Blokade menawarkan akses lebih murah ke kota'],
          [
            'It raised the cost of supplying the city',
            'Blokade menaikkan biaya memasok kebutuhan kota',
          ],
          [
            'It persuaded residents to prefer Soviet rule',
            'Blokade membuat warga lebih menyukai pemerintahan Soviet',
          ],
        ],
        correct: 1,
        why: [
          'Closing surface routes forced the Allies to find a harder way to supply Berlin. That pressure did not require winning residents’ trust.',
          'Penutupan jalur darat dan air memaksa Sekutu menempuh cara yang lebih sulit untuk memasok Berlin. Tekanan ini bisa bekerja tanpa merebut kepercayaan warga.',
        ],
      },
      {
        question: [
          'Which record best tests whether a fleet could keep a city supplied over winter?',
          'Catatan mana yang paling berguna untuk menilai kemampuan armada memasok kota sepanjang musim dingin?',
        ],
        options: [
          ['The purchase price of each plane', 'Harga beli setiap pesawat'],
          ['The size of the fleet at a parade', 'Jumlah pesawat yang ikut parade'],
          [
            'Daily deliveries against daily needs',
            'Jumlah kiriman harian dibandingkan dengan kebutuhan harian',
          ],
        ],
        correct: 2,
        why: [
          'A delivery record captures what crews actually moved under winter conditions. The fleet’s price and size measure resources before they are used.',
          'Catatan kiriman menunjukkan muatan yang benar-benar diangkut saat musim dingin. Harga dan jumlah pesawat hanya mengukur sumber daya yang tersedia.',
        ],
      },
      {
        question: [
          'A port copies another city’s safety rules. Which finding points to attraction rather than a financial incentive?',
          'Sebuah pelabuhan meniru aturan keselamatan kota lain. Temuan mana yang menunjukkan pengaruh daya tarik alih-alih insentif keuangan?',
        ],
        options: [
          [
            'Workers admired the city’s safety culture and asked for the rules',
            'Pekerja mengagumi budaya keselamatan kota itu dan meminta aturan serupa',
          ],
          [
            'A lender offered a lower interest rate for adopting them',
            'Pemberi pinjaman menawarkan bunga lebih rendah jika aturan itu diterapkan',
          ],
          [
            'A donor promised new cranes in return',
            'Donatur menjanjikan derek baru sebagai imbalan',
          ],
        ],
        correct: 0,
        why: [
          'Admiration changed what workers wanted. The loan discount and the cranes would instead change the payoff for adopting the rules.',
          'Kekaguman mengubah keinginan pekerja. Sebaliknya, potongan bunga dan hadiah derek mengubah keuntungan yang diperoleh dari penerapan aturan.',
        ],
      },
    ],
    cards: [
      {
        front: ['Coercion', 'Paksaan'],
        back: [
          'Making refusal more costly to influence a choice.',
          'Memengaruhi pilihan dengan memperbesar kerugian jika menolak.',
        ],
      },
      {
        front: ['Incentive', 'Insentif'],
        back: [
          'A benefit offered for taking a particular action.',
          'Manfaat yang ditawarkan agar seseorang mengambil tindakan tertentu.',
        ],
      },
      {
        front: ['Attraction as power', 'Daya tarik sebagai sumber pengaruh'],
        back: [
          'People want to follow an example they admire.',
          'Orang ingin mengikuti teladan yang mereka kagumi.',
        ],
      },
      {
        front: ['Logistical power', 'Kekuatan logistik'],
        back: [
          'The ability to sustain deliveries where needed.',
          'Kemampuan menjaga kelancaran pasokan ke tempat yang membutuhkan.',
        ],
      },
      {
        front: [
          'What gave Berlin’s airlift a route?',
          'Apa dasar penggunaan jalur udara ke Berlin?',
        ],
        back: [
          'Earlier agreements on air corridors.',
          'Perjanjian terdahulu tentang koridor udara.',
        ],
      },
    ],
  },
  {
    id: 'order',
    title: ['Who sets the rules?', 'Siapa yang menentukan aturan?'],
    minutes: 7,
    hook: [
      'Eleven votes in favour, one against, three abstentions. The proposal fails. Two days later the same countries vote the same way and a proposal passes. What changed?',
      'Sebelas suara mendukung, satu menolak, tiga abstain. Usul kandas. Dua hari kemudian, dengan susunan suara yang sama persis, sebuah usul lolos. Apa yang berubah?',
    ],
    sections: [
      {
        title: ['A rule about making rules', 'Aturan untuk mengambil keputusan'],
        body: [
          'International order includes the arrangements governments use to make decisions together. When states create an institution, they can give everyone a voice but reserve particular powers for a few members. The drafters of the United Nations Charter did just that. To understand the result of a vote, first identify the body voting and the kind of decision before it.',
          'Tatanan internasional mencakup tata cara yang dipakai pemerintah berbagai negara untuk mengambil keputusan bersama. Saat mendirikan sebuah lembaga, negara-negara bisa memberi semua anggota hak suara tetapi membatasi wewenang tertentu pada segelintir anggota. Itulah pilihan para perumus Piagam Perserikatan Bangsa-Bangsa (PBB). Untuk memahami hasil pemungutan suara, kenali dulu badan yang bersidang dan jenis keputusan yang akan diambil.',
        ],
      },
      {
        title: ['Nine votes, with a condition', 'Sembilan suara, dengan satu syarat'],
        body: [
          'Each of the fifteen members of the UN Security Council has one vote. A procedural decision needs at least nine votes in favour. For a substantive decision, such as a demand to halt a military offensive, nine votes may fall short: any of the five permanent members can block adoption by voting against. This is a veto. Abstaining does not have that effect.',
          'Masing-masing dari lima belas anggota Dewan Keamanan PBB punya satu suara. Keputusan prosedural memerlukan sedikitnya sembilan suara setuju. Untuk keputusan substantif, misalnya tuntutan menghentikan serangan militer, sembilan suara belum tentu cukup. Salah satu dari lima anggota tetap bisa menggagalkannya dengan memberikan suara menolak. Inilah veto. Kalau anggota tetap itu abstain, usul masih bisa lolos.',
        ],
      },
      {
        title: ['Two votes on Ukraine', 'Dua pemungutan suara tentang Ukraina'],
        body: [
          'On 25 February 2022 Russia vetoed a draft aimed at ending its military offensive against Ukraine. Eleven Council members supported the draft. On 27 February the Council voted to call an emergency special session of the General Assembly. Russia again voted against and the same eleven voted in favour. Calling the session was procedural, so resolution 2623 passed.',
          'Pada 25 Februari 2022 Rusia memveto rancangan resolusi yang bertujuan menghentikan serangan militernya terhadap Ukraina. Sebelas anggota Dewan mendukung rancangan itu. Pada 27 Februari Dewan menggelar pemungutan suara untuk meminta sidang khusus darurat Majelis Umum. Rusia kembali menolak dan sebelas negara yang sama mendukung. Permintaan sidang itu bersifat prosedural sehingga resolusi 2623 disahkan.',
        ],
      },
      {
        title: ['What did the winners win?', 'Apa yang berhasil diperjuangkan?'],
        body: [
          'The second vote opened a different forum. It did not enact the first draft or bring fighting to a halt. A small coalition might lack the votes to secure its preferred policy yet still win a hearing. When a headline says “the UN decided”, look for the verb in the text. Convening a meeting and demanding a withdrawal are different achievements.',
          'Pemungutan suara kedua membuka forum lain. Hasilnya tidak mengesahkan rancangan pertama ataupun menghentikan pertempuran. Sebuah koalisi kecil mungkin gagal menggalang dukungan untuk kebijakannya, tetapi masih bisa memperjuangkan agar persoalan itu dibahas. Kalau judul berita berbunyi “PBB memutuskan”, cari kata kerja dalam naskah keputusan. Menggelar sidang dan menuntut penarikan pasukan adalah dua hasil yang berbeda.',
        ],
      },
    ],
    source: {
      name: 'United Nations · Security Council in 2022, SC/15172',
      url: 'https://press.un.org/en/2023/sc15172.doc.htm',
    },
    more: [
      {
        name: 'UN Security Council · Voting system',
        url: 'https://main.un.org/securitycouncil/en/content/voting-system',
      },
    ],
    activity: {
      label: [
        'Identify the parties on the Ukraine war map',
        'Kenali pihak yang terlibat di peta perang Ukraina',
      ],
      href: '#read=ukraine-war',
    },
    quiz: [
      {
        question: [
          'Why could the second proposal pass despite Russia’s opposition?',
          'Mengapa usul kedua bisa lolos meski Rusia menolak?',
        ],
        options: [
          [
            'Calling the session was a procedural decision',
            'Permintaan sidang merupakan keputusan prosedural',
          ],
          ['Russia had lost its permanent seat', 'Rusia telah kehilangan kursi tetapnya'],
          [
            'The General Assembly cast the second vote',
            'Majelis Umum yang melakukan pemungutan suara kedua',
          ],
        ],
        correct: 0,
        why: [
          'The Security Council voted both times. On the procedural question, eleven supporters cleared the nine-vote threshold and no veto applied.',
          'Kedua pemungutan suara berlangsung di Dewan Keamanan. Untuk urusan prosedural, sebelas suara melampaui ambang sembilan suara dan veto tak berlaku.',
        ],
      },
      {
        question: ['What did resolution 2623 achieve?', 'Apa hasil resolusi 2623?'],
        options: [
          ['It adopted the draft of 25 February', 'Mengesahkan rancangan 25 Februari'],
          [
            'It called an emergency special session of the General Assembly',
            'Meminta sidang khusus darurat Majelis Umum',
          ],
          ['It changed the Charter’s voting threshold', 'Mengubah ambang suara dalam Piagam PBB'],
        ],
        correct: 1,
        why: [
          'The Council used an existing procedure to bring the issue before another body. The earlier veto still stood.',
          'Dewan memakai prosedur yang sudah ada untuk membawa masalah ke badan lain. Veto sebelumnya tetap berlaku.',
        ],
      },
      {
        question: [
          'A new substantive Council draft gets nine votes in favour. All other members abstain, including one permanent member. What happens?',
          'Rancangan substantif baru di Dewan mendapat sembilan suara setuju. Semua anggota lainnya abstain, termasuk satu anggota tetap. Bagaimana hasilnya?',
        ],
        options: [
          [
            'It fails because a permanent member abstained',
            'Gagal karena satu anggota tetap abstain',
          ],
          ['It needs one more vote in favour', 'Masih perlu satu suara setuju'],
          [
            'It passes because nobody vetoed it and nine voted yes',
            'Lolos karena tak ada veto dan sembilan anggota setuju',
          ],
        ],
        correct: 2,
        why: [
          'An abstention adds nothing to the yes count but does not block adoption. The draft already has the nine votes it needs.',
          'Abstain tidak menambah suara setuju, tetapi juga tidak menghalangi pengesahan. Rancangan itu sudah mengantongi sembilan suara yang diperlukan.',
        ],
      },
    ],
    cards: [
      {
        front: ['International order', 'Tatanan internasional'],
        back: [
          'Rules and arrangements that structure relations among states.',
          'Aturan dan kesepakatan yang mengatur hubungan antarnegara.',
        ],
      },
      {
        front: ['Security Council membership', 'Keanggotaan Dewan Keamanan'],
        back: [
          'Fifteen seats, five of them permanent.',
          'Lima belas kursi, lima di antaranya tetap.',
        ],
      },
      {
        front: ['Threshold for a procedural vote', 'Ambang suara untuk keputusan prosedural'],
        back: [
          'At least nine votes in favour in the Security Council.',
          'Sedikitnya sembilan suara setuju di Dewan Keamanan.',
        ],
      },
      {
        front: [
          'Who can veto a substantive Council draft?',
          'Siapa yang bisa memveto rancangan substantif di Dewan?',
        ],
        back: ['Any one of the five permanent members.', 'Salah satu dari lima anggota tetap.'],
      },
      {
        front: ['How does an abstention count?', 'Bagaimana suara abstain dihitung?'],
        back: [
          'It supplies neither a yes vote nor a veto.',
          'Abstain bukan suara setuju dan bukan veto.',
        ],
      },
    ],
  },
]
