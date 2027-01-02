import type { Course, CourseLesson } from './course-types.ts'
import type { Pair } from './geopolitics.ts'

type Source = CourseLesson['source']

function lesson(
  id: string,
  minutes: 3 | 4,
  title: Pair,
  hook: Pair,
  first: [title: Pair, body: Pair],
  second: [title: Pair, body: Pair],
  [source, ...more]: [Source, ...Source[]],
  activity: CourseLesson['activity'],
  quiz: CourseLesson['quiz'][number],
  [front, back]: [Pair, Pair],
): CourseLesson {
  return {
    id,
    minutes,
    title,
    hook,
    sections: [first, second].map(([title, body]) => ({ title, body })),
    source,
    ...(more.length ? { more } : {}),
    activity,
    quiz: [quiz],
    cards: [{ front, back }],
  }
}

export const historyCourses = /* @__PURE__ */ buildHistory()
function buildHistory(): Course[] {
  const advanced: CourseLesson[] = [
    lesson(
      'bypass',
      4,
      ['Can a pipeline replace a strait?', 'Bisakah pipa menggantikan selat?'],
      [
        'A map shows a way around Hormuz. How much oil could actually take it?',
        'Peta menunjukkan jalur lain di luar Hormuz. Berapa banyak minyak yang bisa dialihkan ke sana?',
      ],
      [
        ['Count the unused space', 'Hitung kapasitas yang tersisa'],
        [
          'Oil passing through the Strait of Hormuz averaged 20 million barrels a day in 2024. Saudi Arabia and the UAE have pipelines that bypass it. On an ordinary day, some of their capacity is already in use.',
          'Pada 2024, rata-rata 20 juta barel minyak melewati Selat Hormuz tiap hari. Arab Saudi dan Uni Emirat Arab punya pipa yang bisa menyalurkan minyak tanpa melalui selat itu. Sebagian kapasitasnya sudah terpakai untuk menyalurkan minyak mentah sehari-hari.',
        ],
      ],
      [
        ['Check the fit', 'Periksa sambungannya'],
        [
          'In its June 16, 2025 article, the US Energy Information Administration estimated that about 2.6 million barrels a day of pipeline capacity might be available. That could cushion a disruption. Before promising a particular buyer relief, check whether its supplier can reach the pipeline.',
          'Dalam artikel tertanggal 16 Juni 2025, Badan Informasi Energi AS memperkirakan kapasitas pipa yang masih tersedia sekitar 2,6 juta barel per hari. Ini bisa meredam dampak gangguan. Sebelum menjanjikan pasokan kepada pembeli tertentu, periksa dulu apakah pemasoknya punya akses ke pipa itu.',
        ],
      ],
      [
        {
          name: 'US EIA · Strait of Hormuz, June 2025',
          url: 'https://www.eia.gov/todayinenergy/detail.php?id=65504',
        },
      ],
      {
        href: '#read=hormuz-week',
        label: [
          'Find the weekly flow at risk and check which months set the average.',
          'Cari volume sepekan yang terancam tertunda. Rata-ratanya diambil dari bulan apa saja?',
        ],
      },
      {
        question: [
          'A spare line reaches a different oil field. What should the buyer verify first?',
          'Pipa cadangan terhubung ke ladang lain. Apa yang perlu dipastikan dulu oleh pembeli?',
        ],
        options: [
          ['The length of the sea detour', 'Panjang jalur memutar lewat laut'],
          ['A connection from its supplier', 'Sambungan dari pemasoknya'],
        ],
        correct: 1,
        why: [
          'Even an empty pipe cannot carry oil from a field with no way to feed it.',
          'Pipa kosong pun tak bisa menyalurkan minyak dari ladang yang tak terhubung.',
        ],
      },
      [
        ['What is spare capacity?', 'Apa itu kapasitas tersisa?'],
        [
          'The extra flow a route can handle above current use.',
          'Tambahan arus yang masih bisa ditampung di luar pemakaian saat ini.',
        ],
      ],
    ),
    lesson(
      'suez',
      3,
      ['Whose support did the plan need?', 'Dukungan siapa yang diperlukan?'],
      [
        'In 1956 two US allies sent troops into Egypt. Washington pressed them to stop. Why?',
        'Pada 1956, dua sekutu AS mengirim pasukan ke Mesir. Mengapa Washington justru mendesak mereka berhenti?',
      ],
      [
        ['Separate the aims', 'Bedakan tujuan tiap pihak'],
        [
          'Egyptian president Gamal Abdel Nasser nationalized the Suez Canal Company. Britain and France wanted to preserve their influence. They secretly planned an invasion with Israel, whose leaders saw Nasser as a threat. Israeli forces attacked first.',
          'Presiden Mesir Gamal Abdel Nasser menasionalisasi Perusahaan Terusan Suez. Inggris dan Prancis ingin mempertahankan pengaruh mereka. Keduanya diam-diam merencanakan invasi bersama Israel, yang pemimpinnya menganggap Nasser sebagai ancaman. Pasukan Israel menyerang lebih dulu.',
        ],
      ],
      [
        ['Look beyond the battlefield', 'Tengok ke luar medan tempur'],
        [
          'The United States feared Soviet intervention and wanted distance from European colonialism. It pressed Britain and France to accept a UN ceasefire. Counting troops might help predict a landing. It would miss the diplomatic pressure that could cut the operation short.',
          'AS mengkhawatirkan campur tangan Soviet dan ingin menjaga jarak dari kolonialisme Eropa. AS mendesak Inggris dan Prancis menerima usulan gencatan senjata dari PBB. Jumlah pasukan bisa membantu menilai peluang pendaratan, tetapi tak menunjukkan tekanan diplomatik yang bisa memperpendek operasi.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Suez Crisis',
          url: 'https://history.state.gov/milestones/1953-1960/suez',
        },
      ],
      {
        href: '#lesson=foundations.alliances',
        label: [
          'Name a commitment that would still leave room to oppose the Suez invasion.',
          'Cari contoh komitmen yang masih memberi ruang untuk menentang invasi ke Mesir.',
        ],
      },
      {
        question: [
          'An ally promises to defend your coast. Can you count on its backing for a landing abroad?',
          'Sekutu berjanji menjaga pantai negaramu. Bisakah dukungannya untuk pendaratan di luar negeri dianggap pasti?',
        ],
        options: [
          [
            'Check whether the pledge covers that operation',
            'Periksa apakah operasi itu termasuk dalam janji tadi',
          ],
          ['Count it as a naval commitment abroad', 'Anggap itu janji bantuan laut di luar negeri'],
        ],
        correct: 0,
        why: [
          'Protecting home territory and supporting an invasion impose different risks on the ally.',
          'Membela wilayah sendiri dan mendukung invasi membawa risiko berbeda bagi sekutu.',
        ],
      },
      [
        [
          'Which outside pressure mattered at Suez?',
          'Tekanan dari luar apa yang berpengaruh di Suez?',
        ],
        [
          'Washington pushed its own allies toward a ceasefire.',
          'Washington mendesak sekutunya sendiri menerima gencatan senjata.',
        ],
      ],
    ),
    lesson(
      'channels',
      4,
      ['What the announcement left out', 'Yang luput dari pengumuman'],
      [
        'If you read only the public statements in October 1962, which country might you miss?',
        'Jika hanya membaca pernyataan resmi Oktober 1962, negara mana yang mungkin luput dari perhatian?',
      ],
      [
        ['The offer to Moscow', 'Tawaran kepada Moskwa'],
        [
          'In October, US photographs revealed Soviet nuclear missile sites under construction in Cuba. President Kennedy offered a US guarantee against attacking Cuba in exchange for Soviet missile removal. On 28 October, Soviet leader Nikita Khrushchev announced that the missiles would come out.',
          'Pada Oktober, foto udara AS memperlihatkan lokasi peluncuran rudal nuklir Soviet yang sedang dibangun di Kuba. Presiden Kennedy menawarkan jaminan bahwa AS tak akan menyerang Kuba jika Soviet menarik rudalnya. Pada 28 Oktober, pemimpin Soviet Nikita Khrushchev mengumumkan rencana penarikan itu.',
        ],
      ],
      [
        ['The private assurance', 'Jaminan tertutup'],
        [
          'Robert Kennedy had privately told the Soviet ambassador that Washington already planned to withdraw its Jupiter missiles from Turkey soon. They left in April 1963. This changes our picture of the bargain, but cannot tell us whether Moscow would have accepted less.',
          'Secara tertutup, Robert Kennedy sudah memberi tahu duta besar Soviet bahwa Washington memang berencana segera menarik rudal Jupiter dari Turki. Penarikan terlaksana pada April 1963. Ini mengubah pemahaman kita tentang perundingan itu, tetapi belum menjawab apakah Moskwa bersedia menerima tawaran yang lebih kecil.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Cuban Missile Crisis',
          url: 'https://history.state.gov/milestones/1961-1968/cuban-missile-crisis',
        },
      ],
      {
        href: '#lesson=foundations.crisis',
        label: [
          'Draft a crisis message for the public and one for the other negotiator. What changes?',
          'Susun pesan krisis untuk publik dan satu lagi untuk pihak lawan dalam perundingan. Apa bedanya?',
        ],
      },
      {
        question: [
          'A memo confirms a private offer. Which headline fits the evidence?',
          'Sebuah memo membenarkan adanya tawaran rahasia. Judul berita mana yang sesuai?',
        ],
        options: [
          [
            'The offer alone ended the standoff',
            'Tawaran itu satu-satunya penyebab krisis berakhir',
          ],
          ['Negotiations included another concession', 'Ada konsesi lain dalam perundingan'],
        ],
        correct: 1,
        why: [
          'A memo can establish what was offered without revealing the minimum the other side would accept.',
          'Memo bisa membuktikan isi tawaran, tetapi belum tentu mengungkap batas minimum yang mau diterima lawan.',
        ],
      },
      [
        [
          'What was kept out of the public settlement?',
          'Apa yang tak diumumkan dalam penyelesaian krisis?',
        ],
        [
          'The assurance about US missiles in Turkey.',
          'Jaminan mengenai penarikan rudal AS dari Turki.',
        ],
      ],
    ),
  ]

  const relations: CourseLesson[] = [
    lesson(
      'treaty',
      3,
      ['When must allies act?', 'Kapan sekutu wajib bertindak?'],
      [
        'A government asks NATO for urgent talks. Has it already asked allies to fight?',
        'Sebuah pemerintah meminta NATO segera berunding. Apakah itu berarti sekutunya diminta ikut berperang?',
      ],
      [
        ['A threat brings talks', 'Ancaman memicu konsultasi'],
        [
          'Under Article 4 of the North Atlantic Treaty, any member can call for consultation if it sees a threat to a member’s territory, political independence or security. A government need not wait for an attack to raise the alarm.',
          'Menurut Pasal 4 Perjanjian Atlantik Utara, setiap anggota bisa meminta konsultasi jika menilai wilayah, kemerdekaan politik, atau keamanan anggota terancam. Pemerintah tak perlu menunggu serangan untuk memperingatkan sekutunya.',
        ],
      ],
      [
        ['An attack brings a duty', 'Serangan menimbulkan kewajiban'],
        [
          'An armed attack covered by Article 5 triggers a duty to assist. Each ally decides what action it considers necessary. The treaty expressly allows armed force but leaves room for allies to help in different ways.',
          'Serangan bersenjata yang tercakup dalam Pasal 5 mewajibkan sekutu memberi bantuan. Tiap sekutu menentukan tindakan yang dianggap perlu. Perjanjian ini secara tegas membolehkan penggunaan kekuatan bersenjata, tetapi bentuk bantuan tiap negara bisa berbeda.',
        ],
      ],
      [
        {
          name: 'NATO · North Atlantic Treaty, arts. 4–6',
          url: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/1949/04/04/the-north-atlantic-treaty',
        },
      ],
      {
        href: '#lesson=foundations.alliances',
        label: [
          'Sort two promises under “must consult” and “must assist”.',
          'Kelompokkan dua janji ke dalam “wajib berkonsultasi” dan “wajib membantu”.',
        ],
      },
      {
        question: [
          'Article 5 applies. Two allies propose different responses. What should a reporter check?',
          'Pasal 5 berlaku. Dua sekutu mengusulkan tanggapan berbeda. Apa yang perlu diperiksa wartawan?',
        ],
        options: [
          ['How each will assist', 'Cara masing-masing memberi bantuan'],
          [
            'Whether both deploy the same unit type',
            'Apakah keduanya mengirim jenis satuan yang sama',
          ],
        ],
        correct: 0,
        why: [
          'The common obligation is assistance. The treaty leaves the choice of action to each ally.',
          'Keduanya wajib membantu. Perjanjian menyerahkan pilihan tindakan kepada tiap sekutu.',
        ],
      },
      [
        [
          'Which NATO article provides for consultation over a threat?',
          'Pasal mana dalam perjanjian NATO yang mengatur konsultasi saat ada ancaman?',
        ],
        ['Article 4 of the North Atlantic Treaty.', 'Pasal 4 Perjanjian Atlantik Utara.'],
      ],
    ),
    lesson(
      'assembly',
      4,
      ['Who counts in a UN vote?', 'Siapa yang dihitung dalam pemungutan suara PBB?'],
      [
        'Two delegations miss a budget vote. Do they raise the number of yes votes needed?',
        'Dua delegasi tak hadir saat pemungutan suara soal anggaran. Apakah jumlah suara setuju yang diperlukan bertambah?',
      ],
      [
        ['Find the rule', 'Cari aturannya'],
        [
          'Article 18 of the UN Charter gives each General Assembly member one vote. Important questions, including the budget, require a two-thirds majority of members present and voting. For other questions the general rule is a simple majority.',
          'Pasal 18 Piagam PBB memberi setiap anggota Majelis Umum satu suara. Masalah penting, termasuk anggaran, memerlukan persetujuan dua pertiga anggota yang hadir dan memberikan suara. Untuk masalah lain, umumnya cukup lebih dari separuh suara.',
        ],
      ],
      [
        ['Try a small assembly', 'Coba dalam sidang kecil'],
        [
          'Imagine an assembly with eleven members. Two delegations are absent. Six vote yes and three vote no. Nine members are present and voting. Six out of nine reaches two thirds, even though six out of eleven would fall short.',
          'Bayangkan sebuah majelis kecil beranggotakan sebelas negara. Dua delegasi tidak hadir. Enam setuju dan tiga menolak. Ada sembilan anggota yang hadir dan memberikan suara. Enam dari sembilan tepat dua pertiga, sedangkan enam dari sebelas tak mencapai ambang itu.',
        ],
      ],
      [
        {
          name: 'UN Charter · art. 18 (ICJ)',
          url: 'https://www.icj-cij.org/charter-of-the-united-nations',
        },
      ],
      {
        href: '#lesson=foundations.order',
        label: [
          'Pick an international body. What voting rule would you check before predicting a decision?',
          'Pilih satu badan internasional. Aturan pemungutan suara apa yang perlu dicek sebelum memperkirakan hasilnya?',
        ],
      },
      {
        question: [
          'Twelve members vote yes or no on a budget; three more are absent. What is the minimum number of yes votes needed to pass the budget?',
          'Dua belas anggota memilih setuju atau menolak anggaran. Tiga lainnya tidak hadir. Berapa jumlah minimum suara setuju agar anggaran disahkan?',
        ],
        options: [
          ['Ten votes', 'Sepuluh suara'],
          ['Six votes', 'Enam suara'],
          ['Eight votes', 'Delapan suara'],
        ],
        correct: 2,
        why: [
          'Two thirds of twelve is eight. Counting absent members would incorrectly use fifteen as the base.',
          'Dua pertiga dari dua belas adalah delapan. Jika anggota yang absen ikut dihitung, pembaginya keliru menjadi lima belas.',
        ],
      },
      [
        [
          'What sets the denominator for a General Assembly budget vote?',
          'Apa pembagi dalam hitungan suara anggaran Majelis Umum?',
        ],
        ['Members present and voting.', 'Anggota yang hadir dan memberikan suara.'],
      ],
    ),
    lesson(
      'bandung',
      3,
      ['Who writes the agenda?', 'Siapa yang menyusun agenda?'],
      [
        'What could a government gain from Bandung without joining a military alliance?',
        'Apa manfaat Konferensi Bandung bagi negara yang tak ingin masuk aliansi militer?',
      ],
      [
        ['Choose the questions', 'Menentukan pokok bahasan'],
        [
          'In April 1955 delegates from 29 Asian and African governments met in Bandung, Indonesia. They discussed economic development and colonial rule alongside Cold War tensions. Convening the meeting gave its sponsors a say in which problems deserved international attention.',
          'Pada April 1955, utusan 29 pemerintah dari Asia dan Afrika bertemu di Bandung, Indonesia. Mereka membahas pembangunan ekonomi dan penjajahan di tengah ketegangan Perang Dingin. Sebagai penyelenggara, negara pemrakarsa ikut menentukan persoalan mana yang patut mendapat perhatian dunia.',
        ],
      ],
      [
        ['Read the joint statement', 'Baca pernyataan bersama'],
        [
          'Delegates backed self-determination and cultural cooperation. They also spoke up for peoples still under colonial rule. A joint statement could amplify those demands, though advocates at a conference could hardly speak for every community seeking independence.',
          'Para utusan mendukung hak menentukan nasib sendiri dan kerja sama kebudayaan. Mereka juga menyuarakan kepentingan bangsa yang masih dijajah. Pernyataan bersama bisa memperkuat tuntutan itu, meski para peserta tak mungkin mewakili semua kelompok yang memperjuangkan kemerdekaan.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Bandung Conference',
          url: 'https://history.state.gov/milestones/1953-1960/bandung-conf',
        },
      ],
      {
        href: '#lesson=foundations.power',
        label: [
          'Identify a way the Bandung hosts exercised power without deploying troops.',
          'Temukan cara tuan rumah KAA menggunakan pengaruh tanpa mengerahkan pasukan.',
        ],
      },
      {
        question: [
          'Small states get debt relief onto a summit agenda. Which gain is already visible?',
          'Negara kecil berhasil memasukkan keringanan utang ke agenda KTT. Hasil apa yang sudah terlihat?',
        ],
        options: [
          ['They shaped the discussion', 'Mereka ikut menentukan topik pembicaraan'],
          ['They secured new loan terms', 'Mereka memperoleh syarat pinjaman baru'],
        ],
        correct: 0,
        why: [
          'A place on the agenda makes negotiation possible. Creditors still have to agree to any change.',
          'Masuk agenda berarti bisa dirundingkan. Perubahan syarat masih perlu persetujuan kreditur.',
        ],
      },
      [
        [
          'What does self-determination mean here?',
          'Apa makna hak menentukan nasib sendiri di sini?',
        ],
        [
          'A people can choose its own political future.',
          'Suatu bangsa berhak menentukan masa depan politiknya sendiri.',
        ],
      ],
    ),
  ]

  const politicalEconomy: CourseLesson[] = [
    lesson(
      'tradeoffs',
      4,
      ['When the faster producer imports', 'Saat produsen yang lebih cepat justru mengimpor'],
      [
        'Why buy cloth abroad if your own workers can weave it faster?',
        'Mengapa membeli kain dari luar negeri jika penenun di negeri sendiri lebih cepat?',
      ],
      [
        ['Price cloth in baskets', 'Hitung harga kain dalam keranjang'],
        [
          'Imagine two villages. In a day, one worker in A makes four scarves or eight baskets. A worker in B makes two scarves or two baskets. A leads in both. Yet each scarf costs A two baskets in forgone output and B just one.',
          'Bayangkan dua desa. Dalam sehari, seorang pekerja di A membuat empat syal atau delapan keranjang. Pekerja di B membuat dua syal atau dua keranjang. A unggul dalam keduanya. Namun untuk satu syal, A mengorbankan dua keranjang, sedangkan B hanya satu.',
        ],
      ],
      [
        ['Who benefits?', 'Siapa yang untung?'],
        [
          'If B trades two scarves for three baskets, both villages gain compared with making those goods themselves. B has a comparative advantage in scarves. Even so, weavers in A could lose customers before they find other work.',
          'Jika B menukar dua syal dengan tiga keranjang, kedua desa untung dibandingkan bila membuatnya sendiri. B punya keunggulan komparatif dalam produksi syal. Meski begitu, penenun di A bisa kehilangan pelanggan sebelum mendapat pekerjaan lain.',
        ],
      ],
      [
        {
          name: 'IMF · International Trade: Commerce among Nations',
          url: 'https://www.imf.org/en/publications/fandd/issues/series/back-to-basics/trade',
        },
      ],
      {
        href: '#read=egypt-ukraine-grain',
        label: [
          'Compare grain yields. What other crop would you measure to estimate the trade-off?',
          'Bandingkan hasil serealia per hektare. Tanaman alternatif apa yang perlu diukur untuk menaksir biaya peluangnya?',
        ],
      },
      {
        question: [
          'One sack of rice costs the coast three fish and the valley five. Who gives up less to grow rice?',
          'Untuk menghasilkan sekarung beras, daerah pesisir mengorbankan tiga ikan dan lembah lima. Siapa yang mengorbankan lebih sedikit?',
        ],
        options: [
          ['They give up the same amount', 'Keduanya mengorbankan jumlah yang sama'],
          ['The valley', 'Daerah lembah'],
          ['The coast', 'Daerah pesisir'],
        ],
        correct: 2,
        why: [
          'Three fish forgone is a lower opportunity cost than five, regardless of total harvests.',
          'Mengorbankan tiga ikan berarti biaya peluang lebih rendah daripada lima, berapa pun total panennya.',
        ],
      },
      [
        ['What determines comparative advantage?', 'Apa penentu keunggulan komparatif?'],
        [
          'A lower opportunity cost than the other producer’s.',
          'Biaya peluang yang lebih rendah dibandingkan dengan produsen lain.',
        ],
      ],
    ),
    lesson(
      'tariffs',
      3,
      ['How farm protection spread', 'Dari perlindungan petani ke perlindungan industri'],
      [
        'How did a promise to help US farmers turn into protection for factories too?',
        'Bagaimana janji membantu petani AS meluas menjadi perlindungan bagi pabrik?',
      ],
      [
        ['Start with the crop', 'Mulai dari hasil tani'],
        [
          'Farm prices fell in the late 1920s as production outpaced demand. Herbert Hoover campaigned on higher agricultural tariffs. A tariff taxes imports, giving local sellers some shelter from cheaper competition. It can also leave buyers paying more.',
          'Pada akhir 1920-an, harga hasil tani merosot karena produksi melebihi permintaan. Herbert Hoover berkampanye untuk menaikkan bea masuk produk pertanian. Bea masuk melindungi penjual lokal dari persaingan barang impor murah. Namun harga yang dibayar pembeli bisa naik.',
        ],
      ],
      [
        ['Follow the bill', 'Ikuti pembahasan RUU'],
        [
          'Industrial groups pressed for protection as Congress revised the rates. The Smoot–Hawley tariff of 1930 reached well beyond farming. The lobbying helps explain the law’s scope. Historians still debate how much foreign retaliation deepened the Depression.',
          'Kelompok industri ikut menuntut perlindungan saat Kongres AS meninjau tarif. Cakupan UU Smoot–Hawley tahun 1930 jauh melampaui pertanian. Lobi itu membantu menjelaskan luasnya cakupan UU. Seberapa jauh tindakan balasan negara lain di bidang perdagangan memperparah Depresi Besar masih diperdebatkan.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Interwar protectionism',
          url: 'https://history.state.gov/milestones/1921-1936/protectionism',
        },
      ],
      {
        href: '#lesson=foundations.leverage',
        label: [
          'Name a group with bargaining power over import rules and a buyer who pays the cost.',
          'Sebutkan kelompok yang punya daya tawar soal aturan impor dan pembeli yang menanggung biayanya.',
        ],
      },
      {
        question: [
          'A duty on imported flour protects mills. Whose costs might rise next?',
          'Bea masuk tepung melindungi penggilingan lokal. Siapa yang biayanya mungkin ikut naik?',
        ],
        options: [
          ['Bakeries buying flour', 'Toko roti yang membeli tepung'],
          ['Growers selling wheat to mills', 'Petani yang menjual gandum ke penggilingan'],
        ],
        correct: 0,
        why: [
          'Bakers buy the taxed input. Growers sell a raw material to the protected industry.',
          'Pembuat roti membeli bahan yang terkena bea. Petani memasok bahan baku ke industri yang dilindungi.',
        ],
      },
      [
        [
          'Why did industrial tariffs enter a farm proposal?',
          'Mengapa tarif industri masuk usulan untuk petani?',
        ],
        [
          'Industrial groups lobbied while Congress was rewriting rates.',
          'Kelompok industri ikut melobi saat Kongres AS merevisi tarif.',
        ],
      ],
    ),
    lesson(
      'embargo',
      3,
      ['An embargo reaches a third buyer', 'Embargo berdampak pada pembeli lain'],
      [
        'Could a country left off an embargo list still face a higher oil bill?',
        'Bisakah biaya minyak naik di negara yang tak masuk daftar embargo?',
      ],
      [
        ['Two different restrictions', 'Dua pembatasan berbeda'],
        [
          'During the 1973 Arab–Israeli war, Arab members of the oil exporters’ group OPEC targeted the United States over its military resupply of Israel. The embargo restricted exports to named countries. Producers also cut output, leaving fewer barrels for buyers to compete over.',
          'Dalam perang Arab–Israel tahun 1973, negara Arab anggota organisasi pengekspor minyak OPEC menyasar AS karena mengirim pasokan militer ke Israel. Embargo membatasi ekspor ke negara tertentu. Produsen juga memangkas produksi sehingga pembeli memperebutkan pasokan yang lebih sedikit.',
        ],
      ],
      [
        ['Who has time to adjust?', 'Siapa yang punya waktu untuk beradaptasi?'],
        [
          'Imagine two importers paying the same market price. One can draw on stored oil while seeking another seller. The other needs a shipment this week. Both face the price shock, but only one has to buy immediately.',
          'Bayangkan dua importir menghadapi harga pasar yang sama. Satu bisa memakai stok sambil mencari penjual lain. Yang satu lagi perlu kiriman pekan ini. Keduanya menghadapi lonjakan harga, tetapi hanya satu yang harus segera membeli.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Oil Embargo, 1973–74',
          url: 'https://history.state.gov/milestones/1969-1976/oil-embargo',
        },
      ],
      {
        href: '#read=malaysia-imports',
        label: [
          'Use Malaysia’s import ratio to list two missing facts about exposure to a cutoff.',
          'Lihat rasio impor Malaysia. Sebutkan dua informasi yang masih kurang untuk menilai risiko terputusnya pasokan.',
        ],
      },
      {
        question: [
          'Even buyers outside the ban bid up prices. Which fact helps explain this?',
          'Pembeli di luar sasaran embargo pun menawar lebih tinggi. Fakta mana yang membantu menjelaskannya?',
        ],
        options: [
          ['The list of targets was published', 'Daftar sasaran diumumkan'],
          ['Total production also fell', 'Total produksi juga turun'],
        ],
        correct: 1,
        why: [
          'A production cut shrinks the supply available even to buyers free to trade.',
          'Pemangkasan produksi mengurangi pasokan bahkan bagi pembeli yang bebas berdagang.',
        ],
      },
      [
        ['What can a stockpile buy during an embargo?', 'Apa manfaat stok cadangan saat embargo?'],
        [
          'Time to find another supplier before the next purchase.',
          'Waktu untuk mencari pemasok lain sebelum pembelian berikutnya.',
        ],
      ],
    ),
  ]

  const empires: CourseLesson[] = [
    lesson(
      'company',
      3,
      ['When a company collects taxes', 'Saat kongsi dagang memungut pajak'],
      [
        'A merchant charges a price. What changes when the merchant can also demand a tax?',
        'Pedagang menetapkan harga. Apa yang berubah jika ia juga bisa memungut pajak?',
      ],
      [
        ['From trading posts to armies', 'Dari pos dagang ke angkatan perang'],
        [
          'The British East India Company recruited troops to guard its settlements in India. Many soldiers were Indian. Victories at Plassey in 1757 and Buxar in 1764 helped turn a trading company into a territorial power.',
          'Kongsi dagang Inggris, East India Company, merekrut pasukan untuk menjaga permukimannya di India. Banyak prajuritnya orang India. Kemenangan di Plassey pada 1757 dan Buxar pada 1764 turut mengubah kongsi itu menjadi penguasa wilayah.',
        ],
      ],
      [
        ['A new source of income', 'Sumber pemasukan baru'],
        [
          'In 1765 the Mughal emperor granted the company rights to collect taxes and customs duties in Bengal. Revenue could now come from people who never bought its goods. Obtaining that right still differed from enforcing it in each district.',
          'Pada 1765, Kaisar Mughal memberi kongsi itu hak memungut pajak dan bea di Benggala. Kini orang yang tak pernah membeli barangnya pun bisa menjadi sumber pemasukan. Namun memperoleh hak pungut dan menjalankannya di tiap daerah adalah dua hal berbeda.',
        ],
      ],
      [
        {
          name: 'National Army Museum · Armies of the East India Company',
          url: 'https://www.nam.ac.uk/explore/armies-east-india-company',
        },
      ],
      {
        href: '#lesson=foundations.power',
        label: [
          'Compare two kinds of power the company could exercise over a port.',
          'Bandingkan dua bentuk kekuasaan yang bisa dijalankan kongsi itu di pelabuhan.',
        ],
      },
      {
        question: [
          'Which record best shows a trading firm exercising government authority?',
          'Catatan mana yang paling jelas menunjukkan kongsi dagang menjalankan wewenang pemerintahan?',
        ],
        options: [
          ['A district tax register in its name', 'Daftar pajak daerah atas nama kongsi'],
          ['A warehouse inventory of imported tea', 'Daftar stok teh impor di gudang'],
        ],
        correct: 0,
        why: [
          'A warehouse shows commerce. A tax register records claims over residents’ payments.',
          'Gudang menandakan kegiatan niaga. Daftar pajak mencatat kewajiban warga membayar kepada kongsi.',
        ],
      },
      [
        ['What changed in Bengal in 1765?', 'Apa yang berubah di Benggala pada 1765?'],
        [
          'The company gained tax and customs collection rights.',
          'Kongsi memperoleh hak memungut pajak dan bea.',
        ],
      ],
    ),
    lesson(
      'roads',
      3,
      ['One road, two purposes', 'Satu jalan, dua tujuan'],
      [
        'Imagine a courier and a merchant sharing a road. Who was it built for?',
        'Bayangkan kurir dan pedagang menempuh jalan yang sama. Untuk siapa jalan itu dibangun?',
      ],
      [
        ['Governing at a distance', 'Memerintah dari jauh'],
        [
          'Mongol rulers built roads in China chiefly to help govern. A messenger carrying orders could travel between administrative centres. Merchants could use the same connections, even when trade was a secondary reason for building them.',
          'Penguasa Mongol membangun jalan di Tiongkok terutama untuk memudahkan pemerintahan. Kurir bisa mengantar perintah dari satu pusat pemerintahan ke pusat lainnya. Pedagang bisa memanfaatkan jalur yang sama meski perdagangan bukan tujuan utama pembangunannya.',
        ],
      ],
      [
        ['Look for a second clue', 'Cari petunjuk lain'],
        [
          'The rulers also expanded the circulation of paper money and backed its value with precious metals. That policy gives us separate evidence of efforts to encourage exchange. A busy road alone tells us more about use than about the builder’s intentions.',
          'Penguasa juga memperluas peredaran uang kertas dan menjamin nilainya dengan logam mulia. Kebijakan itu memberi bukti lain tentang upaya mendorong perdagangan. Ramainya jalan lebih banyak bercerita tentang penggunaannya daripada niat pembangunnya.',
        ],
      ],
      [
        {
          name: 'Columbia University · Mongols and trade',
          url: 'https://afe.easia.columbia.edu/mongols/history/history4.htm',
        },
      ],
      {
        href: '#lesson=foundations.geopolitics',
        label: [
          'Sketch a route between two towns. How might an official and a trader value it differently?',
          'Gambar jalur antara dua kota. Apa beda manfaatnya bagi pejabat dan pedagang?',
        ],
      },
      {
        question: [
          'Caravan tracks survive beside an old road. What could reveal its original purpose?',
          'Jejak kafilah ditemukan di sisi jalan kuno. Apa yang bisa mengungkap tujuan awal jalan itu?',
        ],
        options: [
          ['More tracks from later centuries', 'Jejak tambahan dari abad berikutnya'],
          ['Orders authorizing construction', 'Surat perintah pembangunan'],
        ],
        correct: 1,
        why: [
          'Later travellers show who used the road. A building order may name the intended users.',
          'Jejak pelintas menunjukkan siapa yang memakai jalan. Perintah pembangunan mungkin menyebut calon penggunanya.',
        ],
      },
      [
        [
          'What was the main purpose of Mongol road building in China?',
          'Apa tujuan utama pembangunan jalan oleh Mongol di Tiongkok?',
        ],
        ['To help rulers govern across distance.', 'Memudahkan pemerintahan di wilayah yang luas.'],
      ],
    ),
    lesson(
      'succession',
      4,
      ['When one empire becomes several', 'Saat satu kekaisaran terpecah'],
      [
        'If two Mongol rulers fought each other, had Mongol rule already ended?',
        'Jika dua penguasa Mongol saling berperang, apakah kekuasaan Mongol sudah berakhir?',
      ],
      [
        ['A disputed succession', 'Perebutan takhta'],
        [
          'By about 1260 rival claims to leadership had weakened the unity of the Mongol Empire. Rulers also differed over how far to adopt the customs of settled populations. Different answers mattered when governing both herders and farmers.',
          'Sekitar 1260, perebutan kepemimpinan telah melemahkan persatuan Kekaisaran Mongol. Para penguasa juga berbeda pendapat tentang sejauh mana adat masyarakat yang hidup menetap perlu diadopsi. Pilihan itu memengaruhi cara mereka memerintah penggembala maupun petani.',
        ],
      ],
      [
        ['Regional power survives', 'Penguasa daerah bertahan'],
        [
          'The Golden Horde and the Ilkhanids, two Mongol powers, clashed over trade routes and grazing rights near present-day Azerbaijan. A map of their rivalry shows central authority breaking apart while regional rulers still had resources worth defending.',
          'Golden Horde dan Ilkhanat, dua kekuatan Mongol, berselisih soal jalur dagang serta hak menggembala di sekitar Azerbaijan sekarang. Peta persaingan itu menunjukkan pecahnya kekuasaan pusat, sementara penguasa daerah masih punya sumber daya yang mereka pertahankan.',
        ],
      ],
      [
        {
          name: 'Columbia University · The Collapse of the Empire',
          url: 'https://afe.easia.columbia.edu/mongols/conquests/conquests_4.htm',
        },
      ],
      {
        href: '#read=kazakhstan-land',
        label: [
          'Check why Kazakhstan’s agricultural land includes pasture. How could two herding groups value one valley?',
          'Cari tahu mengapa lahan pertanian Kazakhstan mencakup padang rumput. Mengapa satu lembah penting bagi dua kelompok penggembala?',
        ],
      },
      {
        question: [
          'Two former provinces now charge separate tolls at their frontier. What does that suggest?',
          'Dua bekas provinsi kini memungut bea sendiri di perbatasan. Apa artinya?',
        ],
        options: [
          ['Trade between them has ended', 'Perdagangan antarkeduanya terhenti'],
          ['Revenue authority has split', 'Wewenang memungut bea terpecah'],
        ],
        correct: 1,
        why: [
          'Separate collectors suggest rival jurisdictions. Tolls can exist precisely because trade continues.',
          'Pemungut berbeda menandakan wilayah kewenangan yang terpisah. Bea justru bisa dipungut karena perdagangan masih berlangsung.',
        ],
      },
      [
        [
          'How does fragmentation differ from the end of local rule?',
          'Apa beda perpecahan kekaisaran dan berakhirnya pemerintahan setempat?',
        ],
        [
          'A centre can lose control while regional governments endure.',
          'Pusat bisa kehilangan kendali sementara pemerintahan daerah bertahan.',
        ],
      ],
    ),
  ]

  const worldWarOne: CourseLesson[] = [
    lesson(
      'july',
      3,
      ['The month after Sarajevo', 'Sebulan setelah Sarajevo'],
      [
        'Why leave a month of space between the first two marks on a war timeline?',
        'Mengapa dua tanda pertama pada garis waktu perang berjarak sebulan?',
      ],
      [
        ['An assassination', 'Pembunuhan di Sarajevo'],
        [
          'On 28 June 1914, Gavrilo Princip killed Archduke Franz Ferdinand, heir to the Austro-Hungarian throne, and his wife Sophie in Sarajevo. Tensions between Austria-Hungary and Serbia already ran deep. Vienna used the killings as a pretext for war.',
          'Pada 28 Juni 1914, Gavrilo Princip membunuh Franz Ferdinand, pewaris takhta Austria-Hongaria, dan istrinya, Sophie, di Sarajevo. Hubungan Austria-Hongaria dan Serbia sudah lama tegang. Pemerintah di Wina menjadikan pembunuhan itu alasan untuk berperang.',
        ],
      ],
      [
        ['A series of decisions', 'Serangkaian keputusan'],
        [
          'Austria-Hungary declared war on Serbia on 28 July. In August Germany declared war on Russia and France, and Britain declared war on Germany. Dating each decision lets us ask why governments widened a conflict that began with two opponents.',
          'Austria-Hongaria menyatakan perang terhadap Serbia pada 28 Juli. Pada Agustus, Jerman menyatakan perang terhadap Rusia dan Prancis, lalu Inggris terhadap Jerman. Dengan mencatat tanggal tiap keputusan, kita bisa meneliti mengapa pemerintah lain memperluas perang yang semula melibatkan dua pihak.',
        ],
      ],
      [
        {
          name: 'National WWI Museum and Memorial · Key Dates',
          url: 'https://theworldwar.org/learn/about-wwi/key-dates',
        },
        {
          name: 'National WWI Museum and Memorial · On the Brink',
          url: 'https://theworldwar.org/exhibitions/brink',
        },
      ],
      {
        href: '#lesson=foundations.crisis',
        label: [
          'Choose one decision in July and propose a diplomatic alternative, without assuming it would work.',
          'Pilih satu keputusan pada Juli dan usulkan jalur diplomasi tanpa menganggapnya pasti berhasil.',
        ],
      },
      {
        question: [
          'A caption jumps from the shooting to Britain at war. Which event would best fill the gap?',
          'Keterangan foto langsung melompat dari penembakan ke Inggris berperang. Peristiwa mana yang perlu disisipkan?',
        ],
        options: [
          ['A later battle in France', 'Pertempuran berikutnya di Prancis'],
          ['Vienna’s declaration against Serbia', 'Pernyataan perang Wina terhadap Serbia'],
        ],
        correct: 1,
        why: [
          'The declaration marks the move from a political crisis to war before Britain joined.',
          'Pernyataan itu menandai perubahan krisis politik menjadi perang sebelum Inggris ikut serta.',
        ],
      },
      [
        [
          'What separates 28 June and 28 July 1914?',
          'Apa beda peristiwa 28 Juni dan 28 Juli 1914?',
        ],
        [
          'The assassination came first; the declaration of war followed a month later.',
          'Pembunuhan terjadi lebih dulu, lalu pernyataan perang sebulan kemudian.',
        ],
      ],
    ),
    lesson(
      'carriers',
      3,
      ['Who carried the war inland?', 'Siapa yang mengangkut pasokan ke pedalaman?'],
      [
        'A railway on a campaign map stops short of the troops. How did food reach them?',
        'Di peta operasi, jalur kereta berakhir jauh dari pasukan. Bagaimana makanan sampai ke mereka?',
      ],
      [
        ['A front in East Africa', 'Medan perang di Afrika Timur'],
        [
          'In German East Africa, commander Paul von Lettow-Vorbeck sought to tie down Allied troops who might otherwise fight elsewhere. African soldiers served in his force and also fought on the Allied side. European flags on a map hide that experience.',
          'Di Afrika Timur Jerman, komandan Paul von Lettow-Vorbeck berupaya menahan pasukan Sekutu agar tak bisa bertempur di tempat lain. Prajurit Afrika bertugas di pasukannya maupun di pihak Sekutu. Bendera Eropa di peta menyamarkan pengalaman mereka.',
        ],
      ],
      [
        ['Beyond the railway', 'Selepas ujung rel'],
        [
          'African porters carried supplies for Allied forces under Jan Smuts through areas with few roads or railways. Capturing a railway could help an army advance. Keeping it supplied still depended on people walking the remaining distance.',
          'Para pemikul Afrika mengangkut perbekalan pasukan Sekutu pimpinan Jan Smuts melewati wilayah yang minim jalan dan rel. Merebut jalur kereta bisa membantu pasukan maju. Untuk menjaga pasokan, mereka tetap mengandalkan orang yang berjalan kaki menempuh sisa jarak.',
        ],
      ],
      [
        {
          name: 'National Army Museum · East Africa campaign',
          url: 'https://www.nam.ac.uk/explore/east-africa-campaign',
        },
      ],
      {
        href: '#lesson=foundations.geopolitics',
        label: [
          'Draw the last stretch from a railhead to a camp. Whose labour is missing from the map?',
          'Gambar jalur dari ujung rel ke perkemahan. Tenaga siapa yang tak terlihat di peta?',
        ],
      },
      {
        question: [
          'Two camps get equal trainloads. Which detail helps explain a shortage at one camp?',
          'Dua perkemahan mendapat muatan kereta yang sama. Apa yang bisa menjelaskan kekurangan pasokan di salah satunya?',
        ],
        options: [
          [
            'A much longer walk from the station',
            'Jarak jalan kaki dari stasiun jauh lebih panjang',
          ],
          ['The same number of wagons', 'Jumlah gerbong yang sama'],
        ],
        correct: 0,
        why: [
          'A longer trip on foot can reduce how often porters reach camp with supplies.',
          'Perjalanan kaki yang lebih jauh bisa mengurangi frekuensi pengiriman perbekalan oleh pemikul.',
        ],
      },
      [
        [
          'Who linked railways to inland troops under Smuts?',
          'Siapa penghubung jalur kereta dan pasukan Smuts di pedalaman?',
        ],
        [
          'African porters in the Carrier Corps.',
          'Para pemikul Afrika dalam kesatuan Carrier Corps.',
        ],
      ],
    ),
    lesson(
      'armistice',
      3,
      ['What ended in November?', 'Apa yang berakhir pada November?'],
      [
        'A French family and a family in northern Russia might remember different endings to the same war. Why?',
        'Mengapa keluarga di Prancis dan di Rusia utara bisa mengingat akhir perang yang sama secara berbeda?',
      ],
      [
        ['Name the front', 'Sebutkan medannya'],
        [
          'The armistice of 11 November 1918 stopped fighting on the Western Front. Soldiers there could put down their weapons. Hostilities continued elsewhere, including in northern Russia, and people still died from wounds and disease.',
          'Gencatan senjata 11 November 1918 menghentikan pertempuran di Front Barat. Prajurit di sana bisa meletakkan senjata. Pertempuran berlanjut di tempat lain, termasuk Rusia utara. Luka dan penyakit pun masih merenggut nyawa.',
        ],
      ],
      [
        ['Name the document', 'Sebutkan dokumennya'],
        [
          'The Treaty of Versailles was signed on 28 June 1919. Negotiating peace terms was a different task from halting fire. A date for a diplomatic agreement may tell us little about when a particular family felt safe enough to return home.',
          'Perjanjian Versailles ditandatangani pada 28 Juni 1919. Merundingkan syarat perdamaian berbeda dengan menghentikan tembakan. Tanggal kesepakatan diplomatik belum tentu memberi tahu kapan sebuah keluarga merasa cukup aman untuk pulang.',
        ],
      ],
      [
        {
          name: 'National WWI Museum and Memorial · 1919: Peace?',
          url: 'https://theworldwar.org/exhibitions/1919-peace',
        },
      ],
      {
        href: '#read=ukraine-war',
        label: [
          'Check what two country markers count. Could they date the last fighting in a village?',
          'Periksa arti dua penanda negara. Bisakah keduanya menunjukkan kapan pertempuran terakhir di suatu desa terjadi?',
        ],
      },
      {
        question: [
          'A nurse treated wounded soldiers in December 1918. Does her diary contradict the armistice?',
          'Seorang perawat merawat prajurit terluka pada Desember 1918. Apakah catatannya bertentangan dengan gencatan senjata?',
        ],
        options: [
          ['No, earlier wounds still needed care', 'Tidak, luka sebelumnya masih perlu dirawat'],
          [
            'Yes, treatment dates prove fresh fighting',
            'Ya, tanggal perawatan membuktikan pertempuran baru',
          ],
        ],
        correct: 0,
        why: [
          'The diary dates the care. It might not date the injury or even identify the front.',
          'Catatan itu memuat waktu perawatan. Waktu terluka dan lokasi pertempuran belum tentu tercantum.',
        ],
      },
      [
        [
          'What happened on the Western Front on 11 November 1918?',
          'Apa yang terjadi di Front Barat pada 11 November 1918?',
        ],
        [
          'Fighting stopped under an armistice.',
          'Pertempuran berhenti berdasarkan kesepakatan gencatan senjata.',
        ],
      ],
    ),
  ]

  const worldWarTwo: CourseLesson[] = [
    lesson(
      'calendars',
      3,
      ['When did the war begin?', 'Kapan perang dimulai?'],
      [
        'Why might a history of the war in China open years before a history of the war in Europe?',
        'Mengapa sejarah perang di Tiongkok bisa dimulai bertahun-tahun sebelum sejarah perang di Eropa?',
      ],
      [
        ['Change the starting point', 'Geser titik awal'],
        [
          'Japan invaded China on a large scale in July 1937. In Europe, Nazi Germany invaded Poland on 1 September 1939. Britain and France declared war on Germany two days later, acting on their guarantee to Poland.',
          'Jepang melancarkan invasi besar-besaran ke Tiongkok pada Juli 1937. Di Eropa, Jerman Nazi menyerbu Polandia pada 1 September 1939. Dua hari kemudian, Inggris dan Prancis menyatakan perang terhadap Jerman untuk memenuhi jaminan mereka kepada Polandia.',
        ],
      ],
      [
        ['Distinguish entry from outbreak', 'Bedakan awal perang dan saat ikut berperang'],
        [
          'Japan attacked Pearl Harbor in December 1941. The United States then declared war on Japan. That date belongs on a timeline of US entry. Starting a world timeline there would erase years of fighting that people in China had already endured.',
          'Jepang menyerang Pearl Harbor pada Desember 1941. AS kemudian menyatakan perang terhadap Jepang. Tanggal itu penting dalam kronologi keterlibatan AS. Jika kronologi perang dunia dimulai dari sana, pengalaman penduduk Tiongkok yang sudah bertahun-tahun menghadapi perang akan terabaikan.',
        ],
      ],
      [
        {
          name: 'US Holocaust Memorial Museum · World War II timeline',
          url: 'https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates',
        },
        {
          name: 'US Office of the Historian · Road to Pearl Harbor',
          url: 'https://history.state.gov/milestones/1937-1945/pearl-harbor',
        },
      ],
      {
        href: '#lesson=foundations.alliances',
        label: [
          'Trace the link between the guarantee to Poland and the British and French decisions.',
          'Telusuri kaitan jaminan kepada Polandia dengan keputusan Inggris dan Prancis.',
        ],
      },
      {
        question: [
          'A museum opens its 1939 exhibit with Poland. Which heading fits best?',
          'Pameran tahun 1939 di museum dibuka dengan kisah Polandia. Judul mana yang paling sesuai?',
        ],
        options: [
          ['The outbreak of war in Europe', 'Pecahnya perang di Eropa'],
          ['The first fighting in East Asia', 'Pertempuran pertama di Asia Timur'],
        ],
        correct: 0,
        why: [
          'By September 1939, large-scale fighting in China had already lasted over two years.',
          'Pada September 1939, perang besar di Tiongkok sudah berlangsung lebih dari dua tahun.',
        ],
      },
      [
        ['What did December 1941 mark for the US?', 'Apa arti Desember 1941 bagi AS?'],
        [
          'Entry into the war after the attack on Pearl Harbor.',
          'AS masuk perang setelah serangan ke Pearl Harbor.',
        ],
      ],
    ),
    lesson(
      'holocaust',
      4,
      ['Reading evidence of the Holocaust', 'Membaca bukti Holokaus'],
      [
        'What could a railway timetable reveal about the persecution of a family?',
        'Apa yang bisa diungkap jadwal kereta tentang persekusi terhadap sebuah keluarga?',
      ],
      [
        ['Identify the perpetrators', 'Kenali pelakunya'],
        [
          'Nazi Germany, its allies and collaborators murdered six million European Jews in the Holocaust. Antisemitism drove this genocide. Persecution began before the war and escalated to mass murder, including mass shootings and killings at specially built centres.',
          'Dalam Holokaus, Jerman Nazi bersama sekutu dan para kolaboratornya membunuh enam juta orang Yahudi Eropa. Antisemitisme mendorong genosida ini. Persekusi bermula sebelum perang dan meningkat menjadi pembunuhan massal, baik lewat penembakan massal maupun di fasilitas yang khusus dibangun untuk membunuh para korban.',
        ],
      ],
      [
        ['Read records together', 'Baca berbagai arsip bersama'],
        [
          'German officials disguised deportations as resettlement. The transport ministry arranged trains that took Jews to killing centres in occupied Poland. A timetable can show how officials organized a journey. To learn what happened to one family, look for names and testimony too.',
          'Pejabat Jerman menyamarkan deportasi sebagai pemindahan ke permukiman baru. Kementerian perhubungan mengatur perjalanan kereta yang membawa orang Yahudi ke pusat pembunuhan di wilayah Polandia yang diduduki. Jadwal menunjukkan pengaturan perjalanan. Untuk menelusuri nasib satu keluarga, cari juga daftar nama dan kesaksian.',
        ],
      ],
      [
        {
          name: 'US Holocaust Memorial Museum · Introduction to the Holocaust',
          url: 'https://encyclopedia.ushmm.org/content/en/article/introduction-to-the-holocaust',
        },
      ],
      {
        href: '#read=haiti-threshold',
        label: [
          'Find the atlas threshold for deaths in battle. Why is it the wrong measure for genocide?',
          'Cari ambang kematian akibat pertempuran di atlas. Mengapa ukuran itu tidak tepat untuk menilai genosida?',
        ],
      },
      {
        question: [
          'An official file calls a deportation a move for work. How should a curator check that account?',
          'Arsip resmi menyebut deportasi sebagai perpindahan untuk bekerja. Bagaimana kurator memeriksanya?',
        ],
        options: [
          ['Use the filing label as proof of purpose', 'Jadikan label arsip sebagai bukti tujuan'],
          [
            'Compare destinations and survivor accounts',
            'Bandingkan tujuan perjalanan dengan kesaksian penyintas',
          ],
        ],
        correct: 1,
        why: [
          'The officials organizing deportations used misleading labels. Independent accounts can expose what those words concealed.',
          'Penyelenggara deportasi memakai istilah yang menyesatkan. Kesaksian dari sumber lain bisa mengungkap apa yang disembunyikan.',
        ],
      },
      [
        ['What prejudice drove the Holocaust?', 'Prasangka apa yang mendorong Holokaus?'],
        [
          'Antisemitism, hostility toward Jews.',
          'Antisemitisme, yaitu permusuhan terhadap orang Yahudi.',
        ],
      ],
    ),
    lesson(
      'surrender',
      4,
      ['Three dates for an ending', 'Tiga tanggal untuk akhir perang'],
      [
        'A newspaper says the war ended in May 1945. What would you ask its editor?',
        'Surat kabar menyatakan perang berakhir pada Mei 1945. Apa yang akan kamu tanyakan kepada redaksinya?',
      ],
      [
        ['Check the clock', 'Periksa waktunya'],
        [
          'Germany’s surrender document set the end of military operations for 23:01 CET (Central European Time) on 8 May 1945. In Moscow it was already 9 May. Compare the time specified in the document with Moscow time, not the wall clocks of two capitals. Fighting against Japan continued.',
          'Dokumen penyerahan diri Jerman menetapkan penghentian operasi militer pada 8 Mei 1945 pukul 23.01 CET (Waktu Eropa Tengah). Di Moskwa saat itu sudah 9 Mei. Bandingkan waktu yang tercantum dalam dokumen dengan waktu Moskwa, bukan jam setempat di dua ibu kota. Pertempuran melawan Jepang masih berlangsung.',
        ],
      ],
      [
        ['Separate sequence from cause', 'Bedakan urutan dan penyebab'],
        [
          'In August the United States dropped atomic bombs on Hiroshima and Nagasaki, and the Soviet Union entered the war against Japan. Japan formally surrendered on 2 September. A timeline places these events in order but cannot tell us how heavily each weighed on Japanese leaders.',
          'Pada Agustus, AS menjatuhkan bom atom di Hiroshima dan Nagasaki, dan Uni Soviet ikut berperang melawan Jepang. Jepang resmi menyerah pada 2 September. Kronologi menunjukkan urutan peristiwa, tetapi tak cukup untuk menilai bobot tiap peristiwa dalam keputusan pemimpin Jepang.',
        ],
      ],
      [
        {
          name: 'US Holocaust Memorial Museum · World War II timeline',
          url: 'https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates',
        },
        {
          name: 'Yale Avalon Project · Act of Military Surrender, article 2',
          url: 'https://avalon.law.yale.edu/wwii/gs11.asp',
        },
      ],
      {
        href: '#read=india-china-population',
        label: [
          'Compare annual population estimates. Why is the exact day harder to establish there than for a surrender?',
          'Bandingkan estimasi penduduk tahunan. Mengapa tanggal persisnya lebih sulit diketahui daripada tanggal penyerahan diri?',
        ],
      },
      {
        question: [
          'Two witnesses in different capitals give dates a day apart for the same broadcast. What should you check first?',
          'Dua saksi di ibu kota berbeda mencatat tanggal siaran yang sama berselisih sehari. Apa yang perlu dicek dulu?',
        ],
        options: [
          ['Local time at each location', 'Waktu setempat di tiap lokasi'],
          [
            'Which report reached the archive first',
            'Laporan mana yang diterima arsiparis lebih dulu',
          ],
        ],
        correct: 0,
        why: [
          'A broadcast near midnight can reach listeners on different calendar dates.',
          'Siaran menjelang tengah malam bisa diterima pada tanggal berbeda di tempat lain.',
        ],
      },
      [
        ['What does 2 September 1945 date?', 'Peristiwa apa yang terjadi pada 2 September 1945?'],
        ['Japan’s formal surrender.', 'Penyerahan diri Jepang secara resmi.'],
      ],
    ),
  ]

  const coldWar: CourseLesson[] = [
    lesson(
      'airlift',
      3,
      ['How Berlin stayed supplied', 'Bagaimana Berlin tetap mendapat pasokan?'],
      [
        'How could a city surrounded by Soviet-controlled territory keep receiving food from the West?',
        'Bagaimana kota yang dikelilingi wilayah kekuasaan Soviet tetap mendapat makanan dari Barat?',
      ],
      [
        ['Locate the pressure point', 'Cari titik tekan'],
        [
          'After World War II, the Western Allies controlled parts of Berlin deep inside the Soviet occupation zone of Germany. In June 1948 Soviet forces blocked road, rail and water access to those sectors. Their location gave Moscow leverage.',
          'Seusai Perang Dunia II, Sekutu Barat menguasai sebagian Berlin, jauh di dalam zona pendudukan Soviet di Jerman. Pada Juni 1948, pasukan Soviet memblokir akses darat, kereta, dan perairan ke sana. Letak Berlin memberi Moskwa daya tawar.',
        ],
      ],
      [
        ['An agreement mattered', 'Perjanjian ikut menentukan'],
        [
          'Earlier agreements left air corridors open. British and American aircraft flew food and fuel into Berlin instead of forcing a land convoy through. The airlift still depended on access to the skies. Soviet forces lifted the blockade in May 1949.',
          'Berdasarkan kesepakatan sebelumnya, koridor udara tetap terbuka. Inggris dan AS menerbangkan makanan dan bahan bakar ke Berlin alih-alih memaksa konvoi darat menerobos blokade. Jembatan udara ini tetap bergantung pada akses ke ruang udara. Pasukan Soviet mencabut blokade pada Mei 1949.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Berlin Airlift',
          url: 'https://history.state.gov/milestones/1945-1952/berlin-airlift',
        },
      ],
      {
        href: '#lesson=foundations.leverage',
        label: [
          'Explain how an alternative route changed Moscow’s bargaining power.',
          'Jelaskan bagaimana jalur alternatif mengubah daya tawar Moskwa.',
        ],
      },
      {
        question: [
          'A landlocked city has an airport but no agreed overflight rights. Which Berlin condition is missing?',
          'Kota tanpa akses laut punya bandara, tetapi belum ada kesepakatan hak lintas udara. Kondisi Berlin mana yang tak terpenuhi?',
        ],
        options: [
          ['A railway to the city', 'Jalur kereta menuju kota'],
          ['Permission to use the air corridor', 'Izin menggunakan koridor udara'],
        ],
        correct: 1,
        why: [
          'The runway is only the endpoint. Aircraft also needed an agreed path across Soviet-controlled territory.',
          'Landasan hanya titik akhir. Pesawat juga perlu jalur yang disepakati untuk melintasi wilayah kekuasaan Soviet.',
        ],
      },
      [
        ['What did the Berlin airlift carry?', 'Apa muatan jembatan udara Berlin?'],
        [
          'Food and fuel for the blockaded sectors.',
          'Makanan dan bahan bakar bagi sektor yang diblokade.',
        ],
      ],
    ),
    lesson(
      'korea',
      4,
      ['Who signed in Korea?', 'Siapa yang menandatangani gencatan senjata di Korea?'],
      [
        'On a Cold War map Korea may look like two coloured blocks. Who sat across the negotiating table?',
        'Di peta Perang Dingin, Korea mungkin tampak seperti dua blok warna. Siapa yang duduk di meja perundingan?',
      ],
      [
        ['More than two sponsors', 'Bukan cuma dua negara pendukung'],
        [
          'The Soviet Union backed the North Korean government and the United States backed the South. North Korean troops invaded the South in June 1950. The US and other UN members sent troops to support South Korea.',
          'Uni Soviet mendukung pemerintah Korea Utara dan AS mendukung Korea Selatan. Pasukan Korea Utara menyerbu Korea Selatan pada Juni 1950. AS dan anggota PBB lainnya mengirim pasukan untuk membantu Korea Selatan.',
        ],
      ],
      [
        ['A military agreement', 'Kesepakatan militer'],
        [
          'In July 1953 negotiators representing the UN Command, the Korean People’s Army and the Chinese People’s Volunteers signed an armistice. It created a buffer zone and a commission to address violations. It stopped open fighting without settling the political division of Korea.',
          'Pada Juli 1953, perunding yang mewakili Komando PBB, Tentara Rakyat Korea, dan Pasukan Sukarelawan Rakyat Tiongkok menandatangani gencatan senjata. Kesepakatan ini membentuk zona penyangga dan komisi untuk menangani pelanggaran. Pertempuran terbuka berhenti, tetapi perpecahan politik Korea belum terselesaikan.',
        ],
      ],
      [
        {
          name: 'US National Archives · Korean Armistice Agreement',
          url: 'https://www.archives.gov/milestone-documents/armistice-agreement-restoration-south-korean-state',
        },
      ],
      {
        href: '#lesson=foundations.proxies',
        label: [
          'Separate the roles of sponsor, combatant and negotiator in Korea. Who played more than one?',
          'Bedakan peran pendukung, pihak yang bertempur, dan perunding di Korea. Siapa yang merangkap peran?',
        ],
      },
      {
        question: [
          'A patrol crosses the agreed line. Which part of the armistice provides a way to raise the issue?',
          'Patroli melintasi garis yang disepakati. Bagian mana dari gencatan senjata yang memberi jalur pengaduan?',
        ],
        options: [
          ['The commission for violations', 'Komisi penanganan pelanggaran'],
          ['The width of the buffer zone', 'Lebar zona penyangga'],
          ['The date the truce took effect', 'Tanggal berlakunya gencatan senjata'],
        ],
        correct: 0,
        why: [
          'The zone separates forces. The commission gives them a place to discuss a breach.',
          'Zona memisahkan pasukan. Komisi menyediakan forum untuk membahas pelanggaran.',
        ],
      },
      [
        [
          'What remained unresolved after the Korean armistice?',
          'Apa yang belum tuntas setelah gencatan senjata Korea?',
        ],
        [
          'A permanent political peace settlement.',
          'Kesepakatan politik untuk perdamaian permanen.',
        ],
      ],
    ),
    lesson(
      'openings',
      3,
      ['The route around the Berlin Wall', 'Jalur memutar melewati Tembok Berlin'],
      [
        'How could a Hungarian border decision put pressure on East Germany in 1989?',
        'Bagaimana keputusan Hungaria soal perbatasan menekan Jerman Timur pada 1989?',
      ],
      [
        ['An exit through another country', 'Jalur keluar lewat negara lain'],
        [
          'Hungary opened its border with the West. East Germans could now leave through another country. A government trying to restrict movement had to reckon with decisions made far from its own checkpoints.',
          'Hungaria membuka perbatasannya dengan Barat. Warga Jerman Timur kini bisa pergi lewat negara lain. Pemerintah yang hendak membatasi pergerakan warganya harus memperhitungkan keputusan yang dibuat jauh dari pos perbatasannya sendiri.',
        ],
      ],
      [
        ['Pressure at home', 'Tekanan dari dalam negeri'],
        [
          'Large crowds also marched in East German cities. On 9 November, an announcement about travel rules helped open the Berlin Wall. Pictures from that night capture a dramatic turning point. The earlier departures and protests help explain why the government was under pressure.',
          'Massa juga berunjuk rasa di berbagai kota Jerman Timur. Pada 9 November, pengumuman aturan perjalanan turut membuka Tembok Berlin. Foto malam itu merekam titik balik yang dramatis. Gelombang kepergian warga dan aksi protes sebelumnya membantu menjelaskan tekanan yang dihadapi pemerintah.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Eastern Europe, 1989',
          url: 'https://history.state.gov/milestones/1989-1992/fall-of-communism',
        },
      ],
      {
        href: '#lesson=foundations.borders',
        label: [
          'Draw a closed border and a possible route around it. Whose permission matters along the way?',
          'Gambar perbatasan tertutup dan jalur memutarnya. Izin siapa yang diperlukan di sepanjang jalan?',
        ],
      },
      {
        question: [
          'Direct crossings stay closed but departures rise. What would you check on a regional map?',
          'Pos lintas langsung tetap ditutup, tetapi makin banyak warga pergi. Apa yang perlu dicek di peta kawasan?',
        ],
        options: [
          ['Rules on connecting routes abroad', 'Aturan di jalur penghubung lewat negara lain'],
          ['Opening hours at the direct crossings', 'Jam buka pos lintas langsung'],
        ],
        correct: 0,
        why: [
          'An indirect exit can open even while the nearest gate stays shut.',
          'Jalur memutar bisa terbuka meski pintu terdekat tetap tertutup.',
        ],
      },
      [
        [
          'Why did Hungary matter to East German travellers?',
          'Mengapa Hungaria penting bagi pelintas dari Jerman Timur?',
        ],
        [
          'Its open border offered another way west.',
          'Perbatasannya yang terbuka menyediakan jalur lain ke Barat.',
        ],
      ],
    ),
  ]

  const decolonization: CourseLesson[] = [
    lesson(
      'markets',
      3,
      ['Who sets the terms of trade?', 'Siapa yang menentukan syarat perdagangan?'],
      [
        'Two ships carry identical cargoes of raw materials. Can the manifests tell us which sailed under colonial rule?',
        'Dua kapal mengangkut bahan mentah yang sama. Bisakah daftar muatan menunjukkan mana yang berlayar di bawah kekuasaan kolonial?',
      ],
      [
        ['Follow the authority', 'Telusuri wewenangnya'],
        [
          'European imperial powers sought raw materials and labour in Africa and Asia. Some also wanted protected markets for their factories after World War II. Colonial rule let an outside power shape economic decisions in the territory it governed.',
          'Negara imperialis Eropa mencari bahan mentah dan tenaga kerja di Afrika dan Asia. Sebagian juga menginginkan pasar yang terlindung bagi hasil pabrik mereka seusai Perang Dunia II. Penjajahan memberi kekuatan asing wewenang untuk mengatur perekonomian wilayah jajahannya.',
        ],
      ],
      [
        ['What independence changes', 'Apa yang berubah setelah merdeka?'],
        [
          'An independent government might keep exporting the same crop while changing who writes the rules. Check who can levy duties or negotiate with buyers. A cargo list records products but tells us little about political authority.',
          'Pemerintah negara merdeka bisa tetap mengekspor hasil bumi yang sama, meski pembuat aturannya telah berganti. Periksa siapa yang bisa menetapkan bea atau berunding dengan pembeli. Daftar muatan mencatat produk, tetapi tak banyak menjelaskan wewenang politik.',
        ],
      ],
      [
        {
          name: 'US Office of the Historian · Decolonization of Asia and Africa',
          url: 'https://history.state.gov/milestones/1945-1952/asia-and-africa',
        },
      ],
      {
        href: '#read=indonesia-nickel',
        label: [
          'Read the nickel estimate. What evidence would you need to identify who sets export rules?',
          'Baca estimasi nikel. Bukti apa yang diperlukan untuk mengetahui siapa yang menetapkan aturan ekspor?',
        ],
      },
      {
        question: [
          'Tea exports stayed level after independence. Which record could still show a change of power?',
          'Ekspor teh tetap sama setelah kemerdekaan. Catatan mana yang bisa menunjukkan peralihan kekuasaan?',
        ],
        options: [
          ['A law transferring tariff authority', 'UU yang mengalihkan wewenang penetapan bea'],
          ['The weight of tea loaded each month', 'Berat teh yang dimuat setiap bulan'],
        ],
        correct: 0,
        why: [
          'A law identifies who may set duties even if producers ship the same quantity.',
          'UU menunjukkan siapa yang berhak menetapkan bea meski jumlah kiriman produsen tetap sama.',
        ],
      },
      [
        [
          'What did a protected market offer imperial manufacturers?',
          'Apa manfaat pasar yang dilindungi bagi produsen di negara penjajah?',
        ],
        [
          'Access to buyers with less competition from outside sellers.',
          'Akses ke pembeli dengan lebih sedikit persaingan dari penjual luar.',
        ],
      ],
    ),
    lesson(
      'proclamation',
      4,
      ['Indonesia’s two dates', 'Dua tanggal penting bagi Indonesia'],
      [
        'Why do accounts of Indonesian independence mention both August 1945 and December 1949?',
        'Mengapa sejarah kemerdekaan Indonesia menyebut Agustus 1945 dan Desember 1949?',
      ],
      [
        ['A declaration in Jakarta', 'Proklamasi di Jakarta'],
        [
          'On 17 August 1945 Sukarno read Indonesia’s proclamation of independence in Jakarta. News took days or even weeks to reach parts of the archipelago. The date of the proclamation and the day a distant village heard it could differ.',
          'Pada 17 Agustus 1945, Sukarno membacakan Proklamasi Kemerdekaan Indonesia di Jakarta. Kabar itu baru sampai ke sebagian wilayah Nusantara beberapa hari atau bahkan beberapa minggu kemudian. Tanggal proklamasi bisa berbeda dari hari saat warga desa yang jauh mendengarnya.',
        ],
      ],
      [
        ['Conflict and diplomacy', 'Perjuangan dan diplomasi'],
        [
          'Indonesians defended independence through years of fighting and negotiation. On 27 December 1949 the Netherlands formally transferred sovereignty. A record of that transfer documents a change in Dutch control. It does not replace the date Indonesians declared independence.',
          'Rakyat Indonesia mempertahankan kemerdekaan lewat pertempuran dan perundingan selama bertahun-tahun. Pada 27 Desember 1949, Belanda secara resmi menyerahkan kedaulatan. Catatan penyerahan itu mendokumentasikan perubahan kekuasaan Belanda, bukan menetapkan ulang tanggal kemerdekaan Indonesia.',
        ],
      ],
      [
        { name: 'Rijksmuseum · Sukarno', url: 'https://www.rijksmuseum.nl/en/story/story-sukarno' },
        {
          name: 'Rijksmuseum · Revolusi!',
          url: 'https://www.rijksmuseum.nl/en/press/press-releases/revolusi-indonesia-independent',
        },
      ],
      {
        href: '#lesson=foundations.order',
        label: [
          'Explain how declaring independence differs from securing another government’s acceptance.',
          'Jelaskan beda memproklamasikan kemerdekaan dan memperoleh pengakuan dari pemerintah lain.',
        ],
      },
      {
        question: [
          'A local diary records first hearing the news in September 1945. What can it date most directly?',
          'Buku harian warga mencatat ia baru mendengar kabar itu pada September 1945. Peristiwa apa yang paling jelas waktunya dari catatan ini?',
        ],
        options: [
          ['The Dutch transfer of sovereignty', 'Penyerahan kedaulatan oleh Belanda'],
          ['The original reading in Jakarta', 'Pembacaan proklamasi di Jakarta'],
          [
            'The writer’s first news of independence',
            'Saat penulis pertama kali mendengar kabar kemerdekaan',
          ],
        ],
        correct: 2,
        why: [
          'News travelled unevenly across the islands. The diary records its arrival for one person.',
          'Kabar menyebar antarpulau dengan kecepatan berbeda. Catatan itu menunjukkan kapan kabar diterima satu orang.',
        ],
      },
      [
        ['Which event belongs to 27 December 1949?', 'Apa yang berlangsung pada 27 Desember 1949?'],
        [
          'The Dutch transfer of sovereignty, after the 1945 proclamation.',
          'Penyerahan kedaulatan oleh Belanda setelah Proklamasi 1945.',
        ],
      ],
    ),
    lesson(
      'partition',
      4,
      ['A border through a community', 'Perbatasan yang membelah masyarakat'],
      [
        'Could a family become a minority in a new country without leaving its village?',
        'Bisakah sebuah keluarga menjadi bagian dari kelompok minoritas di negara baru tanpa meninggalkan desanya?',
      ],
      [
        ['Independence and division', 'Kemerdekaan dan pemisahan'],
        [
          'In 1947 British rule ended as India and Pakistan became independent. Partition divided British India. Pakistan initially included two regions separated by Indian territory. A map that only shows today’s states misses the geography families faced then.',
          'Pada 1947, kekuasaan Inggris berakhir seiring kemerdekaan India dan Pakistan. Wilayah India Britania terbagi. Pakistan semula terdiri atas dua bagian yang dipisahkan wilayah India. Peta negara masa kini tak memperlihatkan kondisi geografis yang dihadapi keluarga saat itu.',
        ],
      ],
      [
        ['Why people moved', 'Mengapa warga mengungsi?'],
        [
          'Violence had already spread before independence. As borders divided communities, millions fled their homes. A map can show which side a village fell on. To understand why one family left and another stayed, seek accounts of local threats and choices.',
          'Kekerasan sudah menyebar sebelum kemerdekaan. Saat perbatasan memisahkan masyarakat, jutaan orang mengungsi. Peta bisa menunjukkan suatu desa masuk wilayah negara mana. Untuk memahami mengapa satu keluarga pergi dan yang lain bertahan, carilah kesaksian tentang ancaman dan pilihan warga setempat.',
        ],
      ],
      [
        {
          name: 'National Army Museum · Independence and Partition, 1947',
          url: 'https://www.nam.ac.uk/explore/independence-and-partition-1947',
        },
      ],
      {
        href: '#read=uganda-asylum',
        label: [
          'Check Uganda’s refugee count. Why might a similar count miss people who had already returned home?',
          'Periksa jumlah pengungsi di Uganda. Mengapa hitungan serupa bisa melewatkan mereka yang sudah pulang?',
        ],
      },
      {
        question: [
          'A family stayed in one house while the border changed. Which source best shows its new jurisdiction?',
          'Sebuah keluarga tetap tinggal di rumahnya ketika perbatasan berubah. Sumber mana yang paling jelas menunjukkan wilayah hukumnya yang baru?',
        ],
        options: [
          ['A passenger list from a refugee train', 'Daftar penumpang kereta pengungsi'],
          [
            'A dated boundary map showing the village',
            'Peta perbatasan bertanggal yang memuat desa itu',
          ],
        ],
        correct: 1,
        why: [
          'The map places the village under a government. A train list records only people who travelled.',
          'Peta menunjukkan pemerintah yang membawahi desa itu. Daftar kereta hanya mencatat orang yang bepergian.',
        ],
      },
      [
        [
          'Why use a 1947 map to study Pakistan at independence?',
          'Mengapa memakai peta 1947 untuk mempelajari Pakistan saat merdeka?',
        ],
        [
          'It shows both the eastern and western regions of the new state.',
          'Peta itu menunjukkan bagian timur dan barat negara yang baru berdiri.',
        ],
      ],
    ),
  ]

  return [
    {
      id: 'advanced',
      title: ['Advanced geopolitical thinking', 'Analisis geopolitik lanjutan'],
      summary: [
        'Test a pipeline workaround, an invasion plan and a public account of a missile deal.',
        'Uji rencana pengalihan minyak, rencana invasi, dan penjelasan resmi soal kesepakatan rudal.',
      ],
      lessons: advanced,
    },
    {
      id: 'relations',
      title: ['International Relations', 'Hubungan Internasional'],
      summary: [
        'Read an alliance treaty, count UN votes and see how Asian and African governments set an agenda in Bandung.',
        'Baca perjanjian aliansi, hitung suara di PBB, dan telusuri cara negara Asia dan Afrika menyusun agenda di Bandung.',
      ],
      lessons: relations,
    },
    {
      id: 'political-economy',
      title: ['Political economy', 'Ekonomi politik'],
      summary: [
        'Work out who gains from trade, who seeks protection and how an embargo reaches buyers abroad.',
        'Telusuri siapa yang untung dari perdagangan, siapa yang meminta perlindungan, dan bagaimana embargo berdampak pada pembeli di luar negeri.',
      ],
      lessons: politicalEconomy,
    },
    {
      id: 'empires',
      title: ['Rise and fall of empires', 'Bangkit dan runtuhnya imperium'],
      summary: [
        'Follow the money in Bengal, the roads in China and rival claims to Mongol rule.',
        'Telusuri sumber dana di Benggala, jalan di Tiongkok, dan perebutan kekuasaan di Kekaisaran Mongol.',
      ],
      lessons: empires,
    },
    {
      id: 'ww1',
      title: ['World War I', 'Perang Dunia I'],
      summary: [
        'Trace the decisions after Sarajevo, follow supplies in East Africa and ask what the armistice ended.',
        'Telusuri keputusan setelah peristiwa Sarajevo, jalur pasokan di Afrika Timur, dan cakupan gencatan senjata.',
      ],
      lessons: worldWarOne,
    },
    {
      id: 'ww2',
      title: ['World War II', 'Perang Dunia II'],
      summary: [
        'Compare wartime calendars in Asia and Europe, examine evidence of the Holocaust and date the surrenders.',
        'Bandingkan kronologi perang di Asia dan Eropa, telaah bukti Holokaus, dan bedakan tanggal penyerahan diri.',
      ],
      lessons: worldWarTwo,
    },
    {
      id: 'cold-war',
      title: ['Cold War', 'Perang Dingin'],
      summary: [
        'Compare an airlift in Berlin, a military truce in Korea and border openings across Europe.',
        'Bandingkan jembatan udara di Berlin, gencatan senjata di Korea, dan pembukaan perbatasan di Eropa.',
      ],
      lessons: coldWar,
    },
    {
      id: 'decolonization',
      title: ['Colonialism & Decolonization', 'Kolonialisme dan Dekolonisasi'],
      summary: [
        'Investigate colonial trade, Indonesia’s independence and the human consequences of Partition in South Asia.',
        'Pelajari perdagangan kolonial, kemerdekaan Indonesia, dan dampak pemisahan India dan Pakistan bagi penduduk Asia Selatan.',
      ],
      lessons: decolonization,
    },
  ]
}
