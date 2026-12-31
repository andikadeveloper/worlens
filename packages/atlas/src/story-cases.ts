import type { Task } from './geopolitics.ts'

// Hypothetical applications of the decision in each feature. Keep the
// explicit practice IDs stable across edits, translations and saved visits.
const applications: Record<string, Omit<Task, 'story'> & { id: number }> = {
  'hormuz-week': {
    id: 1000,
    context: [
      'A tanker is four days late. A refinery burns ten barrels a day and has 30 barrels left. How much extra oil keeps it running?',
      'Tanker terlambat empat hari. Kilang memakai sepuluh barel per hari dan stoknya 30 barel. Berapa tambahan minyak yang dibutuhkan?',
    ],
    answer: ['10 barrels', '10 barel'],
    distractor: ['40 barrels', '40 barel'],
    reason: [
      'Four days take 40 barrels. The refinery already has 30.',
      'Empat hari butuh 40 barel. Kilang sudah punya 30.',
    ],
  },
  'indonesia-nickel': {
    id: 1001,
    context: [
      'Ore exports stop. A foreign buyer can still order refined nickel. Which investment keeps that trade legal?',
      'Ekspor bijih dihentikan. Pembeli asing masih bisa memesan nikel olahan. Investasi mana yang memungkinkan perdagangan itu tetap sah?',
    ],
    answer: ['A smelter in the mining country', 'Pabrik peleburan di negara penambang'],
    distractor: ['An ore terminal in the buying country', 'Terminal bijih di negara pembeli'],
    reason: [
      'Processing before export changes what crosses the border. The smelter still needs ore.',
      'Pengolahan sebelum ekspor mengubah barang yang melintasi perbatasan. Pabrik tetap butuh bijih.',
    ],
  },
  'india-china-population': {
    id: 1002,
    context: [
      'An old headline dates a population crossover to 2026. A revised series puts it in 2024. What should the editor check first?',
      'Berita lama menyebut jumlah penduduk dua negara berbalik urutan pada 2026. Seri revisi menyebut 2024. Apa yang perlu diperiksa editor?',
    ],
    answer: [
      'Which estimates were available on publication day',
      'Estimasi yang tersedia saat berita terbit',
    ],
    distractor: [
      'Which country has more people today',
      'Negara yang kini lebih banyak penduduknya',
    ],
    reason: [
      'A revised estimate can move a historical crossover. Today’s ranking cannot date it.',
      'Revisi estimasi bisa menggeser tahun perubahan urutan. Peringkat hari ini tak memberi tahu kapan itu terjadi.',
    ],
  },
  'singapore-norway-crude': {
    id: 1003,
    context: [
      'An island sells jet fuel but has no oil wells. What would identify the origin of its crude?',
      'Sebuah pulau menjual bahan bakar pesawat tetapi tak punya sumur minyak. Bagaimana melacak asal minyak mentahnya?',
    ],
    answer: ['The refinery’s incoming cargo records', 'Catatan muatan yang masuk ke kilang'],
    distractor: ['The airport’s fuel sales', 'Penjualan bahan bakar di bandara'],
    reason: [
      'The incoming shipment links the refinery to a supplier. Outgoing sales describe the customer.',
      'Kiriman masuk menghubungkan kilang dengan pemasok. Penjualan keluar memberi informasi tentang pembeli.',
    ],
  },
  'china-gdp': {
    id: 1004,
    context: [
      'A frame maker moves abroad but still buys steel from its original supplier. Has exposure to that country ended?',
      'Pabrik rangka pindah ke luar negeri tetapi tetap membeli baja dari pemasok lama. Apakah ketergantungan pada negara asal sudah hilang?',
    ],
    answer: [
      'Steel deliveries still connect the two economies',
      'Pasokan baja masih menghubungkan kedua ekonomi',
    ],
    distractor: [
      'The new factory address ends the link',
      'Alamat pabrik baru memutus hubungan itu',
    ],
    reason: [
      'Follow the inputs one step upstream. A steel export ban could still delay the frames.',
      'Telusuri bahan baku satu tahap ke hulu. Larangan ekspor baja masih bisa menunda produksi rangka.',
    ],
  },
  'cambodia-border': {
    id: 1005,
    context: [
      'Fighting pauses. A school still shelters 80 families. What must the district arrange before reopening every classroom?',
      'Pertempuran mereda. Sekolah masih menampung 80 keluarga. Apa yang harus disiapkan pemerintah daerah agar semua kelas bisa dipakai lagi?',
    ],
    answer: ['Safe alternative accommodation', 'Tempat tinggal pengganti yang aman'],
    distractor: ['A copy of the ceasefire text', 'Salinan naskah gencatan senjata'],
    reason: [
      'A pause in fighting leaves the need for shelter unresolved.',
      'Berhentinya pertempuran belum menyelesaikan kebutuhan tempat tinggal.',
    ],
  },
  'kenya-phones': {
    id: 1006,
    context: [
      'A transfer arrives on a phone. The village shop takes only banknotes. What else does the customer need?',
      'Uang sudah masuk ke ponsel. Warung hanya menerima uang kertas. Apa lagi yang dibutuhkan pembeli?',
    ],
    answer: ['A nearby agent with enough cash', 'Agen terdekat dengan uang tunai yang cukup'],
    distractor: ['Another transfer confirmation', 'Satu lagi bukti transfer'],
    reason: [
      'The balance pays for goods only after the customer can turn it into cash at this shop.',
      'Karena warung hanya menerima tunai, pembeli harus bisa mencairkan saldo lebih dahulu.',
    ],
  },
  'congo-peru-copper': {
    id: 1007,
    context: [
      'A trial train reaches a new port in five days. A mine wants to promise weekly deliveries. Which figure is missing?',
      'Kereta uji coba tiba di pelabuhan baru dalam lima hari. Tambang ingin menjanjikan pengiriman mingguan. Angka apa yang kurang?',
    ],
    answer: ['Available departures per week', 'Jumlah keberangkatan yang tersedia per minggu'],
    distractor: ['Distance from port to capital', 'Jarak pelabuhan ke ibu kota'],
    reason: [
      'One fast journey says little about how often another train can depart.',
      'Satu perjalanan cepat belum menunjukkan seberapa sering kereta berikutnya bisa berangkat.',
    ],
  },
  'france-poland-power': {
    id: 1008,
    context: [
      'A power plant exports half its electricity. Where does a generation-based account record the plant’s emissions?',
      'Pembangkit mengekspor separuh listriknya. Dalam catatan berbasis produksi, di mana emisinya dicatat?',
    ],
    answer: ['In the country where the plant stands', 'Di negara lokasi pembangkit'],
    distractor: ['Half in each country', 'Separuh di masing-masing negara'],
    reason: [
      'Generation is recorded at the plant. A consumption account would follow the electricity to its users.',
      'Produksi dicatat di lokasi pembangkit. Catatan konsumsi menelusuri listrik hingga ke pengguna.',
    ],
  },
  'singapore-exports': {
    id: 1009,
    context: [
      'A workshop imports parts for $70 and exports a radio for $100. Parts are its only purchased input. What value does it add?',
      'Bengkel mengimpor komponen seharga 70 dolar lalu mengekspor radio seharga 100 dolar. Hanya komponen itu yang dibeli. Berapa nilai tambahnya?',
    ],
    answer: ['30 dollars', '30 dolar'],
    distractor: ['100 dollars', '100 dolar'],
    reason: [
      'Exports include the parts. Subtract the 70 dollars already made elsewhere.',
      'Nilai ekspor mencakup komponen. Kurangi 70 dolar yang sudah dihasilkan di tempat lain.',
    ],
  },
  'mongolia-density': {
    id: 1010,
    context: [
      'A herding family moves its tent four times a year. Which power project follows the household?',
      'Keluarga penggembala memindahkan tenda empat kali setahun. Proyek listrik mana yang bisa ikut berpindah?',
    ],
    answer: ['Portable panels and a battery', 'Panel portabel dan baterai'],
    distractor: ['A new cable to the winter camp', 'Kabel baru ke kemah musim dingin'],
    reason: [
      'A cable serves one location. A portable kit travels to each pasture.',
      'Kabel melayani satu lokasi. Perangkat portabel bisa dibawa ke tiap padang rumput.',
    ],
  },
  'us-defense': {
    id: 1011,
    context: [
      'A parliament approves a radar budget today. What would show that an ally can use the radar this winter?',
      'Parlemen menyetujui anggaran radar hari ini. Apa yang menunjukkan sekutu bisa memakai radar itu musim dingin ini?',
    ],
    answer: ['Delivery and crew readiness dates', 'Jadwal pengiriman dan kesiapan awak'],
    distractor: ['The annual budget increase', 'Kenaikan anggaran tahunan'],
    reason: [
      'Money starts a purchase. Equipment and trained operators must both arrive in time.',
      'Dana memungkinkan pembelian. Peralatan dan operator terlatih harus siap tepat waktu.',
    ],
  },
  'brazil-forest': {
    id: 1012,
    context: [
      'Forest area is unchanged. Did a plantation replace old forest?',
      'Luas hutan tetap. Apakah kebun kayu menggantikan hutan tua?',
    ],
    answer: [
      'Compare land cover at the same sites over time',
      'Bandingkan tutupan lahan di lokasi yang sama dari waktu ke waktu',
    ],
    distractor: ['Compare the national totals again', 'Bandingkan lagi jumlah nasional'],
    reason: [
      'A national total can hide losses in one place and gains in another.',
      'Jumlah nasional bisa menyamarkan kehilangan di satu tempat dan penambahan di tempat lain.',
    ],
  },
  'zimbabwe-lithium': {
    id: 1013,
    context: [
      'A permit covers concentrated lithium but excludes raw rock. What can a mine do before sending a shipment abroad?',
      'Izin mencakup konsentrat litium tetapi mengecualikan batuan mentah. Apa yang bisa dilakukan tambang sebelum mengirim ke luar negeri?',
    ],
    answer: ['Concentrate the ore locally', 'Mengolah bijih menjadi konsentrat di dalam negeri'],
    distractor: [
      'Buy a larger truck for the raw rock',
      'Membeli truk lebih besar untuk batuan mentah',
    ],
    reason: [
      'The permit sets a processing condition. Truck size does nothing to meet it.',
      'Izin menetapkan syarat pengolahan. Ukuran truk tak mengubah pemenuhan syarat itu.',
    ],
  },
  'central-asia-internet': {
    id: 1014,
    context: [
      'Almost everyone went online at least once in three months. Which test would reveal unreliable clinic connections?',
      'Hampir semua warga pernah memakai internet dalam tiga bulan terakhir. Uji apa yang menunjukkan masalah koneksi klinik?',
    ],
    answer: [
      'Measure the share of video calls that finish without a drop',
      'Hitung persentase panggilan video yang selesai tanpa putus',
    ],
    distractor: ['Repeat the same internet-use survey', 'Ulangi survei pemakaian internet tadi'],
    reason: [
      'A single login qualifies for the survey. A medical call needs a continuous connection.',
      'Sekali masuk sudah cukup untuk survei itu. Konsultasi medis membutuhkan sambungan yang stabil.',
    ],
  },
  'ukraine-war': {
    id: 1015,
    context: [
      'A shipping agreement requires joint inspection of every grain ship. Inspectors stop attending. What limits exports first?',
      'Kesepakatan pelayaran mewajibkan pemeriksaan bersama setiap kapal gandum. Pemeriksa berhenti hadir. Apa yang lebih dulu menghambat ekspor?',
    ],
    answer: ['Ships cannot obtain clearance', 'Kapal tak bisa memperoleh izin berlayar'],
    distractor: ['Farmers must stop harvesting', 'Petani harus berhenti panen'],
    reason: [
      'A port may have grain and ships while a missing inspection keeps both waiting.',
      'Gandum dan kapal bisa tersedia di pelabuhan tetapi tetap harus menunggu pemeriksaan.',
    ],
  },
  'vietnam-solar': {
    id: 1016,
    context: [
      'Two solar sites get equal sunshine. One feeds a crowded line, the other has spare grid capacity. Which is likely to sell more power?',
      'Dua lokasi surya sama cerah. Jaringan pertama sudah padat, jaringan kedua masih longgar. Mana yang berpeluang menjual lebih banyak listrik?',
    ],
    answer: ['The site with spare grid capacity', 'Lokasi dengan kapasitas jaringan tersisa'],
    distractor: ['Both will sell the same amount', 'Keduanya akan menjual jumlah yang sama'],
    reason: [
      'The grid must carry the electricity when the panels generate it.',
      'Jaringan harus mampu menyalurkan listrik saat panel menghasilkannya.',
    ],
  },
  'mexico-migration': {
    id: 1017,
    context: [
      'Net migration is +20,000. Could 120,000 people have arrived?',
      'Migrasi neto mencapai +20.000. Mungkinkah ada 120.000 orang yang datang?',
    ],
    answer: ['Yes, if 100,000 left', 'Bisa, jika 100.000 orang pergi'],
    distractor: [
      'No, arrivals are capped at 20,000',
      'Tidak, jumlah yang datang paling banyak 20.000',
    ],
    reason: [
      'Net migration subtracts departures from arrivals. Large flows can nearly cancel.',
      'Migrasi neto mengurangi jumlah kedatangan dengan jumlah keberangkatan. Dua arus besar bisa hampir seimbang.',
    ],
  },
  'uganda-asylum': {
    id: 1018,
    context: [
      'A district plans housing for new arrivals on privately held land. What must planners secure first?',
      'Kabupaten berencana menampung pendatang baru di tanah milik pribadi. Apa yang perlu diperoleh dulu?',
    ],
    answer: ['Permission from the landholders', 'Izin pemilik tanah'],
    distractor: ['A national population estimate', 'Estimasi penduduk nasional'],
    reason: [
      'The number of arrivals helps size the project. Land rights determine where it can go.',
      'Jumlah pendatang membantu menentukan skala proyek. Hak atas tanah menentukan lokasi yang bisa dipakai.',
    ],
  },
  'central-asia-gold': {
    id: 1019,
    context: [
      'Two shipments contain 100 bars each. Which figure settles whether they contain equal amounts of gold?',
      'Dua kiriman masing-masing berisi 100 batang. Angka mana yang menentukan apakah jumlah emasnya sama?',
    ],
    answer: ['Weight adjusted for purity', 'Berat setelah memperhitungkan kadar emas'],
    distractor: ['The bar count alone', 'Jumlah batang saja'],
    reason: [
      'Bars vary in weight and purity. Compare the mass of pure gold.',
      'Berat dan kadar tiap batang bisa berbeda. Bandingkan massa emas murninya.',
    ],
  },
  'qatar-income': {
    id: 1020,
    context: [
      'Two jobs pay the same wage. One offers a room. The other adds a cash allowance for rent. What would change on the payslip?',
      'Gaji pokok dua pekerjaan sama. Satu menyediakan kamar, satu lagi memberi tunjangan sewa tunai. Apa yang berbeda pada slip gaji?',
    ],
    answer: ['Cash received each month', 'Uang tunai yang diterima tiap bulan'],
    distractor: ['The basic monthly wage', 'Besarnya gaji pokok bulanan'],
    reason: [
      'The allowance adds cash, but rent comes out of it. Check local rents before deciding which offer leaves more to send home.',
      'Tunjangan menambah uang tunai, tetapi sewa masih harus dibayar. Cek harga sewa setempat untuk menaksir sisa uang yang bisa dikirim ke keluarga.',
    ],
  },
  'australia-spain-solar': {
    id: 1021,
    context: [
      'Rooftops supply 12 MW while homes use 9 MW. If all surplus feeds the grid, how much goes there?',
      'Panel atap menghasilkan 12 MW saat rumah memakai 9 MW. Jika semua kelebihan daya disalurkan ke jaringan, berapa jumlahnya?',
    ],
    answer: ['3 MW exported', '3 MW disalurkan keluar'],
    distractor: ['9 MW exported', '9 MW disalurkan keluar'],
    reason: [
      'Households use nine first. The remaining three flow outward.',
      'Rumah memakai sembilan lebih dulu. Tiga sisanya mengalir ke jaringan.',
    ],
  },
  'pakistan-border': {
    id: 1022,
    context: [
      'A food shipment clears the seaport but a second border crossing is closed. Where should the aid agency seek access?',
      'Kiriman pangan lolos dari pelabuhan, tetapi perlintasan berikutnya ditutup. Ke mana badan bantuan perlu meminta akses?',
    ],
    answer: ['The authority at the land crossing', 'Otoritas perbatasan darat'],
    distractor: ['The port’s unloading contractor', 'Kontraktor bongkar muat pelabuhan'],
    reason: [
      'Permission to unload leaves a second jurisdiction to cross.',
      'Setelah mendapat izin bongkar, kiriman masih harus melewati wilayah hukum lain.',
    ],
  },
  'philippines-nickel': {
    id: 1023,
    context: [
      'A buyer needs nickel next month. A supplier shows large underground reserves. What should the buyer ask for?',
      'Pembeli butuh nikel bulan depan. Pemasok menunjukkan cadangan besar di bawah tanah. Apa yang perlu diminta pembeli?',
    ],
    answer: [
      'Available production and processing slots',
      'Produksi yang tersedia dan jadwal pengolahan',
    ],
    distractor: ['A larger reserve estimate', 'Estimasi cadangan yang lebih besar'],
    reason: [
      'A reserve can support future extraction. The order needs production capacity now.',
      'Cadangan mendukung penambangan kelak. Pesanan ini memerlukan kapasitas produksi sekarang.',
    ],
  },
  'argentina-growth': {
    id: 1024,
    context: [
      'Output fell from 100 to 80 and then rose by 20%. Has it recovered?',
      'Produksi turun dari 100 menjadi 80 lalu naik 20%. Sudah pulih sepenuhnya?',
    ],
    answer: ['It reached 96', 'Produksi mencapai 96'],
    distractor: ['It returned to 100', 'Produksi kembali ke 100'],
    reason: [
      'The rise adds 16 because it starts from 80.',
      'Kenaikan menambah 16 karena dihitung dari 80.',
    ],
  },
  'kenya-power': {
    id: 1025,
    context: [
      'A home sits 500 metres from a transformer. The cable needs 650 metres around a river. Does it meet a 600-metre cable limit?',
      'Rumah berjarak 500 meter dari trafo. Kabel harus memutar 650 meter menghindari sungai. Apakah memenuhi batas kabel 600 meter?',
    ],
    answer: ['No, the route exceeds the limit', 'Tidak, jalur kabel melewati batas'],
    distractor: ['Yes, the home is close enough', 'Ya, rumah cukup dekat'],
    reason: [
      'The rule uses installed cable length. The river adds 150 metres.',
      'Aturan memakai panjang kabel terpasang. Sungai menambah jarak 150 meter.',
    ],
  },
  'us-crude-price': {
    id: 1026,
    context: [
      'A trader must take physical oil tomorrow. Storage is full. Why might paying someone to take the contract make sense?',
      'Pedagang harus menerima minyak besok. Tangki penuh. Mengapa ia mau membayar orang untuk mengambil alih kontraknya?',
    ],
    answer: [
      'Avoid a more expensive delivery obligation',
      'Menghindari kewajiban menerima minyak yang lebih mahal',
    ],
    distractor: [
      'Collect a higher sale price today',
      'Memperoleh harga jual lebih tinggi hari ini',
    ],
    reason: [
      'If accepting delivery costs more than handing off the contract, a payment can reduce the loss.',
      'Jika biaya menerima minyak lebih besar dari biaya mengalihkan kontrak, pembayaran itu mengurangi kerugian.',
    ],
  },
  'syria-origin': {
    id: 1027,
    context: [
      'A family returns to its intact house. The deed is gone and another claim is pending. What would help establish ownership?',
      'Keluarga kembali ke rumah yang masih utuh. Akta hilang dan ada klaim lain. Apa yang membantu membuktikan kepemilikan?',
    ],
    answer: ['Earlier land registry entries', 'Catatan lama di kantor pertanahan'],
    distractor: ['A photo of the undamaged roof', 'Foto atap yang masih utuh'],
    reason: [
      'A building can survive even when the records tying it to a family are missing.',
      'Bangunan bisa tetap utuh meski bukti kepemilikan keluarga hilang.',
    ],
  },
  'bangladesh-density': {
    id: 1028,
    context: [
      'A village needs a flood shelter but has no vacant plots. Which plan adds shelter without buying another site?',
      'Desa butuh tempat evakuasi banjir tetapi tak punya lahan kosong. Rencana mana yang tak memerlukan lahan baru?',
    ],
    answer: [
      'Rebuild the school with a safe upper floor',
      'Bangun ulang sekolah dengan lantai atas yang aman',
    ],
    distractor: [
      'Reserve a separate field for emergencies',
      'Sisihkan lahan terpisah untuk keadaan darurat',
    ],
    reason: [
      'A shared building can serve classes in ordinary weeks and shelter families during floods.',
      'Satu gedung bisa dipakai untuk belajar sehari-hari dan menampung keluarga saat banjir.',
    ],
  },
  'andes-lithium-stock': {
    id: 1029,
    context: [
      'The lithium price falls below extraction costs. Must rock leave the ground for economic reserves to fall?',
      'Harga litium turun di bawah biaya penambangan. Haruskah batuan diangkat agar cadangan ekonomis berkurang?',
    ],
    answer: [
      'No, some deposits may cease to qualify',
      'Tidak, sebagian endapan bisa tak lagi memenuhi syarat',
    ],
    distractor: [
      'Yes, only extraction reduces reserves',
      'Ya, hanya penambangan yang mengurangi cadangan',
    ],
    reason: [
      'The metal remains underground while the price changes what can be mined profitably.',
      'Logam tetap di bawah tanah saat harga mengubah jumlah yang menguntungkan untuk ditambang.',
    ],
  },
  'mexico-germany-exports': {
    id: 1030,
    context: [
      'A trade agreement requires 70% regional content. A locally assembled car has 65%. Does assembly alone meet the rule?',
      'Perjanjian dagang mensyaratkan 70% kandungan regional. Mobil rakitan lokal hanya punya 65%. Apakah perakitan saja cukup?',
    ],
    answer: ['It falls five percentage points short', 'Masih kurang lima poin persentase'],
    distractor: ['Assembly brings the share to 100%', 'Perakitan membuat porsinya 100%'],
    reason: [
      'The test follows qualifying content across the supply chain. The final factory is one step.',
      'Syarat ini menelusuri kandungan yang memenuhi ketentuan di seluruh rantai pasok. Perakitan hanya satu tahap.',
    ],
  },
  'indonesia-coal-exports': {
    id: 1031,
    context: [
      'Coal mines keep working during a temporary export ban. Can an overseas utility rely on this week’s output?',
      'Tambang batu bara tetap beroperasi selama larangan ekspor sementara. Bisakah pembangkit luar negeri mengandalkan produksi pekan ini?',
    ],
    answer: [
      'Only if its shipment has permission to leave',
      'Hanya jika kirimannya diizinkan berangkat',
    ],
    distractor: [
      'Yes, as long as mine output holds steady',
      'Bisa, selama produksi tambang stabil',
    ],
    reason: [
      'An export restriction can separate mine output from what foreign buyers receive.',
      'Pembatasan ekspor bisa membuat pasokan yang diterima pembeli asing berbeda dari hasil tambang.',
    ],
  },
  'mali-government': {
    id: 1032,
    context: [
      'A peace deal names the governor but leaves two districts disputed. Which question remains open?',
      'Kesepakatan damai menetapkan gubernur tetapi dua distrik masih disengketakan. Pertanyaan mana yang belum terjawab?',
    ],
    answer: ['Where the governor can exercise authority', 'Di mana gubernur berwenang'],
    distractor: ['Who holds the governor’s post', 'Siapa yang menjabat gubernur'],
    reason: [
      'Agreeing on a person can leave the territory under that person’s authority unsettled.',
      'Kesepakatan tentang pejabat bisa menyisakan sengketa tentang batas kewenangannya.',
    ],
  },
  'kazakhstan-land': {
    id: 1033,
    context: [
      'Most farmland in a district is pasture. What should a grain buyer check before booking trains?',
      'Sebagian besar lahan pertanian di suatu daerah berupa padang rumput. Apa yang perlu diperiksa pembeli biji-bijian sebelum memesan kereta?',
    ],
    answer: ['Harvested grain available for shipment', 'Hasil panen biji-bijian yang siap dikirim'],
    distractor: ['The total agricultural area', 'Luas seluruh lahan pertanian'],
    reason: [
      'Pasture supports livestock. Counting it as cropland overstates potential grain supply.',
      'Padang rumput menopang ternak. Menghitungnya sebagai lahan tanaman membuat perkiraan pasokan terlalu tinggi.',
    ],
  },
  'indonesia-internet': {
    id: 1034,
    context: [
      'An undersea cable reaches an island but homes still lack service. Which investment could close the gap?',
      'Kabel laut sudah mencapai pulau tetapi rumah belum terlayani. Investasi mana yang bisa menutup kesenjangan?',
    ],
    answer: [
      'Connections from the landing station to villages',
      'Sambungan dari stasiun pendaratan ke desa',
    ],
    distractor: [
      'A faster link between two distant capitals',
      'Jalur lebih cepat antara dua ibu kota yang jauh',
    ],
    reason: [
      'The cable brings capacity to shore. A local network carries it to homes.',
      'Kabel membawa kapasitas hingga pantai. Jaringan lokal meneruskannya ke rumah.',
    ],
  },
  'japan-nigeria-growth': {
    id: 1035,
    context: [
      'A town has fewer pupils and a waiting list for elder care. What would test whether a former school could help?',
      'Jumlah murid di kota turun sementara antrean layanan lansia panjang. Bagaimana menilai kegunaan bekas sekolah?',
    ],
    answer: [
      'Check renovation costs and local care needs',
      'Periksa biaya renovasi dan kebutuhan perawatan setempat',
    ],
    distractor: [
      'Use the national population growth rate',
      'Gunakan laju pertumbuhan penduduk nasional',
    ],
    reason: [
      'A national trend cannot tell the town whether this building will serve nearby residents.',
      'Tren nasional tak menjelaskan apakah gedung ini bisa melayani warga sekitar.',
    ],
  },
  'guyana-crude': {
    id: 1036,
    context: [
      'A floating production vessel fills its tanks while a storm delays the pickup tanker. What could force pumping to slow?',
      'Tangki kapal produksi penuh saat badai menunda kedatangan tanker pengangkut. Apa yang bisa memaksa produksi melambat?',
    ],
    answer: ['No room for more oil on board', 'Tak ada ruang lagi untuk minyak di kapal'],
    distractor: [
      'An immediate drop in underground reserves',
      'Cadangan bawah tanah langsung anjlok',
    ],
    reason: [
      'Storage connects the wells to the export schedule. A late pickup can halt that link.',
      'Penyimpanan menghubungkan sumur dengan jadwal ekspor. Pengangkutan yang terlambat bisa memutus aliran itu.',
    ],
  },
  'south-asia-phones': {
    id: 1037,
    context: [
      'A benefit requires an app. Every applicant owns a phone. Is the service accessible to everyone?',
      'Bantuan harus diajukan lewat aplikasi. Semua pemohon punya ponsel. Apakah semuanya bisa mengakses layanan itu?',
    ],
    answer: [
      'Check whether their phones can run the app',
      'Periksa apakah ponsel mereka bisa menjalankan aplikasi',
    ],
    distractor: ['Ownership settles the question', 'Kepemilikan ponsel sudah cukup sebagai bukti'],
    reason: [
      'A basic phone can make calls and still be unable to install the app.',
      'Ponsel sederhana bisa dipakai menelepon tetapi belum tentu bisa memasang aplikasi.',
    ],
  },
  'finland-sweden-forest': {
    id: 1038,
    context: [
      'A paper mill loses its imported timber. Nearby forests are extensive. What would show whether they can replace the imports this month?',
      'Pabrik kertas kehilangan kayu impor. Hutan sekitar luas. Apa yang menentukan apakah hutan itu bisa menggantikan impor bulan ini?',
    ],
    answer: ['Permitted harvests and delivery schedules', 'Izin penebangan dan jadwal pengiriman'],
    distractor: ['The country’s forest cover alone', 'Luas tutupan hutan nasional saja'],
    reason: [
      'The mill needs suitable logs delivered on time. Forest area gives no delivery date.',
      'Pabrik membutuhkan kayu yang sesuai dan tiba tepat waktu. Luas hutan tak memberi tanggal pengiriman.',
    ],
  },
  'haiti-threshold': {
    id: 1039,
    context: [
      'A dataset records a conflict between a government and an armed group. Can it qualify with one government involved?',
      'Basis data mencatat konflik pemerintah dengan kelompok bersenjata. Bisakah konflik itu masuk dengan satu pemerintah terlibat?',
    ],
    answer: ['Yes, if the other inclusion rules are met', 'Bisa, jika syarat lain terpenuhi'],
    distractor: ['A second government must join first', 'Pemerintah kedua harus ikut lebih dahulu'],
    reason: [
      'A state can fight an organized group within its borders. Check the dataset’s other thresholds too.',
      'Negara bisa melawan kelompok terorganisasi di wilayahnya. Periksa juga ambang lain dalam basis data.',
    ],
  },
  'argentina-lithium': {
    id: 1040,
    context: [
      'A supplier quotes tonnes of brine and another quotes tonnes of rock. Which comparison helps a battery maker?',
      'Satu pemasok menawarkan ton air garam dan yang lain ton batuan. Perbandingan apa yang berguna bagi pembuat baterai?',
    ],
    answer: [
      'Recoverable lithium in each shipment',
      'Jumlah litium yang bisa diperoleh dari tiap kiriman',
    ],
    distractor: ['Which shipment weighs more', 'Kiriman mana yang lebih berat'],
    reason: [
      'The raw materials contain different proportions of lithium. Compare the metal a processor can recover.',
      'Kadar litium kedua bahan berbeda. Bandingkan logam yang bisa diambil pengolah.',
    ],
  },
  'malaysia-imports': {
    id: 1041,
    context: [
      'A factory imports chips for assembly and re-exports them. What might an import delay do to exports?',
      'Pabrik mengimpor cip untuk dirakit lalu mengekspornya kembali. Apa dampak keterlambatan impor pada ekspor?',
    ],
    answer: ['Delay the finished orders too', 'Pesanan akhir ikut terlambat'],
    distractor: [
      'Leave exports unaffected because buyers are abroad',
      'Ekspor tetap lancar karena pembeli berada di luar negeri',
    ],
    reason: [
      'Both border crossings belong to one production chain.',
      'Kedua perjalanan lintas batas itu bagian dari satu rantai produksi.',
    ],
  },
  'nigeria-brazil': {
    id: 1042,
    context: [
      'A census counts a newborn whose birth has yet to be registered. What is still missing?',
      'Sensus menghitung bayi yang kelahirannya belum tercatat di catatan sipil. Apa yang masih kurang?',
    ],
    answer: ['A legal record of the birth', 'Catatan kelahiran yang sah'],
    distractor: ['A place in the census total', 'Pencantuman dalam jumlah sensus'],
    reason: [
      'Counting residents and registering a birth serve different purposes. The family may still need a certificate.',
      'Pendataan warga dan pencatatan kelahiran memiliki tujuan berbeda. Keluarga mungkin masih memerlukan akta.',
    ],
  },
  'indonesia-power': {
    id: 1043,
    context: [
      'A utility must pay for a guaranteed block of coal power even when unused. What happens when new solar power replaces it at noon?',
      'Perusahaan listrik wajib membayar sejumlah listrik batu bara meski tak terpakai. Apa yang terjadi saat listrik surya menggantikannya siang hari?',
    ],
    answer: ['The guaranteed payment can remain due', 'Kewajiban pembayaran bisa tetap berlaku'],
    distractor: [
      'The contract automatically ends at noon',
      'Kontrak otomatis berakhir pada siang hari',
    ],
    reason: [
      'The contract can keep costs on the bill after the source of generation changes.',
      'Kontrak bisa mempertahankan biaya dalam tagihan meski sumber pembangkitan berubah.',
    ],
  },
  'japan-korea-coal': {
    id: 1044,
    context: [
      'Gas prices jump. Which buyer can quickly boost coal imports to replace gas-fired electricity?',
      'Harga gas melonjak. Pembeli mana yang bisa segera menambah impor batu bara untuk mengganti listrik berbahan bakar gas?',
    ],
    answer: [
      'A utility with idle coal units and fuel access',
      'Perusahaan dengan unit batu bara menganggur dan akses bahan bakar',
    ],
    distractor: [
      'A utility operating only gas turbines',
      'Perusahaan yang hanya mengoperasikan turbin gas',
    ],
    reason: [
      'Fuel substitution depends on equipment that can burn the alternative fuel.',
      'Pergantian bahan bakar bergantung pada ketersediaan pembangkit yang bisa menggunakannya.',
    ],
  },
  'bangladesh-pakistan-asylum': {
    id: 1045,
    context: [
      'Two camps have equal populations. One uses twice as many shared kitchens, each needing the same refill. How should a fuel order be split?',
      'Dua kamp berpenduduk sama. Satu punya dua kali lebih banyak dapur bersama. Kebutuhan isi ulang tiap dapur sama. Bagaimana membagi bahan bakar?',
    ],
    answer: ['Two parts to one', 'Dua banding satu'],
    distractor: ['Equal shares', 'Sama rata'],
    reason: [
      'Count the kitchens receiving a refill. Here the number of people is a poor guide.',
      'Hitung dapur yang perlu diisi ulang. Dalam kasus ini jumlah orang kurang tepat sebagai patokan.',
    ],
  },
  'west-africa-gold': {
    id: 1046,
    context: [
      'A central bank buys more local gold while mine production stays flat. What could happen to the metal available for export?',
      'Bank sentral membeli lebih banyak emas lokal sementara produksi tambang tetap. Apa yang bisa terjadi pada emas yang tersedia untuk ekspor?',
    ],
    answer: ['Less may be available to foreign buyers', 'Jatah bagi pembeli asing bisa berkurang'],
    distractor: [
      'It must grow with central bank purchases',
      'Jumlahnya pasti bertambah mengikuti pembelian bank sentral',
    ],
    reason: [
      'A larger domestic purchase can redirect existing output without increasing it.',
      'Pembelian dalam negeri yang lebih besar bisa mengalihkan hasil tambang tanpa menaikkan produksi.',
    ],
  },
  'vietnam-exports': {
    id: 1047,
    context: [
      'A local firm wins an order but must buy materials months before payment. Which support directly helps it deliver?',
      'Perusahaan lokal mendapat pesanan tetapi harus membeli bahan berbulan-bulan sebelum dibayar. Bantuan mana yang langsung membantu pengiriman?',
    ],
    answer: ['Working capital for the purchase', 'Modal kerja untuk pembelian bahan'],
    distractor: ['A higher national export target', 'Target ekspor nasional yang lebih tinggi'],
    reason: [
      'Finance bridges the gap between paying suppliers and collecting the invoice.',
      'Pembiayaan menutup jeda antara pembayaran ke pemasok dan pelunasan tagihan.',
    ],
  },
  'turkiye-prices': {
    id: 1048,
    context: [
      'Imported towels become dearer while local prices stay fixed. Which index directly includes the imported towel bought by a household?',
      'Handuk impor naik harga sementara harga lokal tetap. Indeks mana yang langsung mencakup handuk impor yang dibeli rumah tangga?',
    ],
    answer: ['Consumer prices', 'Harga konsumen'],
    distractor: ['Prices of domestic output', 'Harga produksi dalam negeri'],
    reason: [
      'Households buy imports. The domestic output index covers production at home.',
      'Rumah tangga membeli barang impor. Indeks produksi domestik mencakup barang dan jasa yang dihasilkan di dalam negeri.',
    ],
  },
  'myanmar-conflicts': {
    id: 1049,
    context: [
      'Fewer conflicts are recorded this year. What would tell a mayor how many displaced people still need shelter?',
      'Konflik yang tercatat tahun ini berkurang. Apa yang membantu wali kota mengetahui jumlah pengungsi yang masih butuh tempat tinggal?',
    ],
    answer: [
      'Current displacement and return records',
      'Catatan pengungsian dan kepulangan terkini',
    ],
    distractor: ['The count of conflicts that ended', 'Jumlah konflik yang berakhir'],
    reason: [
      'People may be unable to return long after fighting ends.',
      'Warga mungkin belum bisa pulang meski pertempuran sudah lama berakhir.',
    ],
  },
  'new-zealand-renewables': {
    id: 1050,
    context: [
      'Reservoirs run low in winter. Which figure matters most to tonight’s electricity supply?',
      'Air waduk menipis pada musim dingin. Angka mana paling relevan untuk pasokan listrik malam ini?',
    ],
    answer: ['Backup power available this evening', 'Daya cadangan yang tersedia malam ini'],
    distractor: ['Last year’s renewable share', 'Porsi energi terbarukan tahun lalu'],
    reason: [
      'An annual average hides the hour when demand and water availability diverge.',
      'Rata-rata tahunan menyamarkan saat kebutuhan listrik dan ketersediaan air tak sejalan.',
    ],
  },
  'us-saudi-oil': {
    id: 1051,
    context: [
      'A port ships 20 cargoes in each year. National shipments fall from 100 to 80. What happens to the port’s share?',
      'Pelabuhan mengirim 20 muatan tiap tahun. Pengiriman nasional turun dari 100 ke 80. Apa yang terjadi pada pangsa pelabuhan?',
    ],
    answer: ['It rises to 25%', 'Naik menjadi 25%'],
    distractor: ['It stays at 20%', 'Tetap 20%'],
    reason: [
      'The port kept its volume. Dividing 20 by the smaller total of 80 raises its share.',
      'Volume pelabuhan tetap. Membagi 20 dengan jumlah yang lebih kecil, yaitu 80, menaikkan pangsanya.',
    ],
  },
  'philippines-medical-credit': {
    id: 1052,
    context: [
      'A hospital wants payment today. Insurance pays the family in a month. What would reduce the need for an immediate loan?',
      'Rumah sakit meminta pembayaran hari ini. Asuransi mengganti biaya sebulan lagi. Apa yang mengurangi kebutuhan meminjam sekarang?',
    ],
    answer: ['Direct payment to the hospital today', 'Pembayaran langsung ke rumah sakit hari ini'],
    distractor: ['A reminder of next month’s payment', 'Pengingat pembayaran bulan depan'],
    reason: [
      'The household needs funds when the bill falls due.',
      'Keluarga membutuhkan dana saat tagihan jatuh tempo.',
    ],
  },
  'sudan-displacement': {
    id: 1053,
    context: [
      'A border town receives 60 people each evening. Each stays for two nights. How many beds are needed once arrivals are steady?',
      'Kota perbatasan menerima 60 orang tiap sore. Semua menginap dua malam. Berapa ranjang yang dibutuhkan saat arus sudah stabil?',
    ],
    answer: ['120 beds', '120 ranjang'],
    distractor: ['60 beds', '60 ranjang'],
    reason: [
      'Two groups stay overnight at the same time. Faster onward travel could free beds.',
      'Dua rombongan menginap bersamaan. Perjalanan lanjutan yang lebih cepat bisa membebaskan ranjang.',
    ],
  },
  'australia-nickel-stock': {
    id: 1054,
    context: [
      'A nickel mine pauses sales but maintains equipment. What option is it paying to keep?',
      'Tambang nikel menghentikan penjualan sementara tetapi merawat alat. Pilihan apa yang dipertahankan dengan biaya itu?',
    ],
    answer: ['Restarting if prices recover', 'Beroperasi lagi jika harga pulih'],
    distractor: ['Guaranteeing higher prices next year', 'Menjamin harga lebih tinggi tahun depan'],
    reason: [
      'Maintenance can make reopening easier. Market prices remain outside the mine’s control.',
      'Perawatan bisa memudahkan pembukaan kembali. Harga pasar tetap di luar kendali tambang.',
    ],
  },
  'india-brazil-imports': {
    id: 1055,
    context: [
      'A country pays 70 for imports and receives 90 for exports. Does this trade leave a funding gap?',
      'Negara membayar 70 untuk impor dan menerima 90 dari ekspor. Apakah perdagangan ini menyisakan kekurangan dana?',
    ],
    answer: ['It leaves a surplus of 20', 'Ada surplus 20'],
    distractor: ['It leaves a gap of 70', 'Ada kekurangan 70'],
    reason: [
      'Subtract payments from receipts. Other flows would matter for the full currency position.',
      'Kurangi penerimaan dengan pembayaran. Arus lain juga perlu diperiksa untuk menilai posisi valuta secara menyeluruh.',
    ],
  },
  'egypt-ukraine-grain': {
    id: 1056,
    context: [
      'A country grows more wheat per hectare than its neighbour. What shows how much it can sell abroad?',
      'Suatu negara menghasilkan lebih banyak gandum per hektare daripada tetangganya. Apa yang menunjukkan jumlah yang bisa dijual ke luar negeri?',
    ],
    answer: [
      'The surplus after domestic use and reserves',
      'Sisa setelah pemakaian dalam negeri dan penyisihan cadangan',
    ],
    distractor: ['Yield per hectare alone', 'Hasil per hektare saja'],
    reason: [
      'A high yield on a small area can still leave little wheat for export.',
      'Hasil tinggi di lahan sempit bisa menyisakan sedikit gandum untuk ekspor.',
    ],
  },
  'yemen-red-sea': {
    id: 1057,
    context: [
      'A round trip grows from three weeks to four. How many ships are needed to keep one departure every Friday?',
      'Perjalanan pulang pergi bertambah dari tiga pekan menjadi empat. Berapa kapal agar tetap ada keberangkatan tiap Jumat?',
    ],
    answer: ['Four ships', 'Empat kapal'],
    distractor: ['Three ships', 'Tiga kapal'],
    reason: [
      'The first ship is away for the fourth Friday. Another ship must take that sailing.',
      'Kapal pertama belum kembali pada Jumat keempat. Kapal lain harus mengisi jadwal itu.',
    ],
  },
  'chad-ethiopia-asylum': {
    id: 1058,
    context: [
      'Families could move to another camp next month. What should a water team check before drilling a permanent well?',
      'Keluarga mungkin pindah kamp bulan depan. Apa yang perlu diperiksa tim air sebelum mengebor sumur permanen?',
    ],
    answer: [
      'Who will use the site after relocation',
      'Siapa yang akan memakai lokasi itu setelah relokasi',
    ],
    distractor: [
      'How many people crossed the border last year',
      'Berapa orang melintasi perbatasan tahun lalu',
    ],
    reason: [
      'A well stays in place. Future users determine whether the investment will serve the community.',
      'Sumur tetap di tempatnya. Pengguna kelak menentukan manfaat investasi bagi masyarakat.',
    ],
  },
  'venezuela-liquids': {
    id: 1059,
    context: [
      'A terminal needs imported light oil to move heavy crude through a pipeline. The light shipment stops. Which export risk follows?',
      'Terminal butuh minyak ringan impor untuk mengalirkan minyak berat lewat pipa. Kiriman minyak ringan berhenti. Apa risikonya bagi ekspor?',
    ],
    answer: [
      'Less heavy crude may reach the dock',
      'Minyak berat yang sampai di dermaga bisa berkurang',
    ],
    distractor: [
      'More heavy crude must reach the dock',
      'Minyak berat yang tiba di dermaga pasti bertambah',
    ],
    reason: [
      'The imported liquid makes the blend easier to pump. A missing input can cut exports.',
      'Cairan impor membuat campuran lebih mudah dipompa. Kekurangan bahan itu bisa mengurangi ekspor.',
    ],
  },
}
export function relatedCase(story: string) {
  if (!Object.hasOwn(applications, story)) return
  return { story, ...applications[story] }
}
