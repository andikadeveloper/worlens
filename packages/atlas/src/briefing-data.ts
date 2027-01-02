import type { Pair } from './geopolitics.ts'

export const regions = {
  asia: ['Asia', 'Asia'],
  africa: ['Africa', 'Afrika'],
  europe: ['Europe', 'Eropa'],
  middleEast: ['Middle East', 'Timur Tengah'],
  americas: ['Americas', 'Benua Amerika'],
  oceania: ['Oceania', 'Oseania'],
} as const

export const concepts = {
  straits: ['Straits', 'Selat'],
  borders: ['Borders', 'Perbatasan'],
  leverage: ['Bargaining power', 'Daya tawar'],
  security: ['Security', 'Keamanan'],
  order: ['International order', 'Tatanan internasional'],
  sanctions: ['Sanctions', 'Sanksi'],
  crisis: ['Crisis', 'Krisis'],
  geopolitics: ['Geopolitics', 'Geopolitik'],
} as const

export interface BriefingCase {
  story: string
  region: keyof typeof regions
  lesson: keyof typeof concepts
  period: Pair
  title: Pair
  summary: Pair
  stakes: Pair
  limit: Pair
  question: Pair
  answer: Pair
  check: Pair
}

// The event, explanation and evidence share one editorial ID. The related map
// may show a different year. Keep it separate from the event's dateline.
export const cases: readonly BriefingCase[] = [
  {
    story: 'indonesia-coal-exports',
    region: 'asia',
    lesson: 'security',
    period: ['January 2022', 'Januari 2022'],
    title: ['Indonesia held back coal ships', 'Indonesia menahan ekspor batu bara'],
    summary: [
      'A power station needed coal. So did an overseas buyer with a ship ready to load. Indonesia put its own power stations first.',
      'Pembangkit listrik butuh batu bara. Pembeli di luar negeri juga sudah menyiapkan kapal. Indonesia mendahulukan pembangkit dalam negeri.',
    ],
    stakes: [
      'A plant manager wants enough fuel to keep the lights on. A shipper paying by the day wants a firm loading date.',
      'Pengelola pembangkit perlu stok agar listrik tetap menyala. Penyewa kapal yang membayar per hari perlu kepastian tanggal muat.',
    ],
    limit: [
      'The announcement alone tells us neither which ships waited nor how much fuel reached each plant.',
      'Pengumuman itu tidak merinci kapal mana yang menunggu atau berapa banyak batu bara yang sampai ke tiap pembangkit.',
    ],
    question: ['Did the mines have to stop?', 'Apakah tambang harus berhenti beroperasi?'],
    answer: [
      'The restriction concerned exports. A mine could still supply a domestic customer.',
      'Pembatasan ini berlaku untuk ekspor. Tambang masih bisa memasok pembeli dalam negeri.',
    ],
    check: [
      'Compare loading records at the port with delivery receipts at power stations for the same week.',
      'Bandingkan catatan muat di pelabuhan dengan bukti penerimaan di pembangkit pada pekan yang sama.',
    ],
  },
  {
    story: 'chad-ethiopia-asylum',
    region: 'africa',
    lesson: 'crisis',
    period: ['2023', '2023'],
    title: ['Where to dig a well in eastern Chad?', 'Di mana perlu menggali sumur di Chad timur?'],
    summary: [
      'Families fleeing fighting in Sudan crossed into Chad. Water crews had to decide where to drill while people were still on the move.',
      'Keluarga yang mengungsi akibat pertempuran di Sudan menyeberang ke Chad. Tim penyedia air harus menentukan lokasi sumur saat para pengungsi masih berpindah.',
    ],
    stakes: [
      'For a family arriving on foot, the nearest safe water matters. A camp manager also has to plan for the next convoy.',
      'Bagi keluarga yang tiba dengan berjalan kaki, air bersih terdekat sangat penting. Pengelola kamp juga harus bersiap menyambut rombongan berikutnya.',
    ],
    limit: [
      'A year-end count cannot tell us how many people will sleep at a particular crossing tonight.',
      'Angka akhir tahun tidak menunjukkan berapa orang yang akan bermalam di satu pos perbatasan.',
    ],
    question: [
      'Why not divide water equally between sites?',
      'Mengapa air tidak dibagi rata saja?',
    ],
    answer: [
      'One site may have a working well and the other none. The same delivery would leave very different gaps.',
      'Satu lokasi mungkin punya sumur yang berfungsi, sedangkan lokasi lain tidak. Pasokan yang sama belum tentu mencukupi keduanya.',
    ],
    check: [
      'Count people at each site, test the water and measure how many litres each well can supply per day.',
      'Hitung penghuni tiap lokasi, uji kualitas air, lalu ukur berapa liter air yang dihasilkan tiap sumur per hari.',
    ],
  },
  {
    story: 'ukraine-war',
    region: 'europe',
    lesson: 'order',
    period: ['July 2022', 'Juli 2022'],
    title: ['A sea lane for Ukrainian grain', 'Jalur laut untuk gandum Ukraina'],
    summary: [
      'The Black Sea grain agreement gave ships a route out of Ukrainian ports during the war. Its coordination centre was in Istanbul.',
      'Kesepakatan biji-bijian Laut Hitam membuka jalur bagi kapal dari pelabuhan Ukraina saat perang berlangsung. Pusat koordinasinya berada di Istanbul.',
    ],
    stakes: [
      'A captain needs a route the parties recognise. A mill buying wheat needs to know when the cargo will arrive.',
      'Nakhoda perlu jalur yang diakui para pihak. Penggilingan yang membeli gandum perlu tahu kapan muatan akan tiba.',
    ],
    limit: [
      'Agreement on a passage did not guarantee the delivery date of any particular shipment.',
      'Kesepakatan tentang jalur pelayaran tidak menjamin tanggal tiba setiap kiriman.',
    ],
    question: ['Was this a peace agreement?', 'Apakah ini perjanjian damai?'],
    answer: [
      'No. The parties could coordinate grain shipments without resolving the war.',
      'Bukan. Para pihak bisa mengatur pengiriman biji-bijian meski perang belum berakhir.',
    ],
    check: [
      'For a particular cargo, compare its departure, the passage record and the receipt at the destination port.',
      'Untuk satu muatan, cocokkan waktu keberangkatan, catatan pelayaran, dan bukti penerimaan di pelabuhan tujuan.',
    ],
  },
  {
    story: 'us-saudi-oil',
    region: 'middleEast',
    lesson: 'straits',
    period: ['April–June 2024', 'April–Juni 2024'],
    title: ['Saudi oil took a shortcut to Suez', 'Jalan pintas minyak Saudi ke Suez'],
    summary: [
      'Attacks drove tankers away from the southern Red Sea. Saudi Arabia could send crude by pipeline to Yanbu, a port farther north.',
      'Serangan membuat kapal tanker menghindari bagian selatan Laut Merah. Arab Saudi bisa menyalurkan minyak mentah lewat pipa ke Yanbu, pelabuhan di utara jalur itu.',
    ],
    stakes: [
      'A captain bound for Suez can avoid one dangerous crossing. The exporter has to find room in the pipeline and a place to load at the port.',
      'Nakhoda yang menuju Suez bisa menghindari satu penyeberangan berbahaya. Eksportir perlu memastikan pipa masih punya kapasitas dan dermaga tersedia.',
    ],
    limit: [
      'A port’s share of exports does not tell us how much spare pipeline capacity was available.',
      'Pangsa ekspor suatu pelabuhan tidak menunjukkan sisa kapasitas pipa.',
    ],
    question: ['Did every tanker benefit?', 'Apakah semua kapal tanker diuntungkan?'],
    answer: [
      'No. A ship leaving Yanbu for the Indian Ocean via the Red Sea would still have to sail south through the strait.',
      'Tidak. Kapal yang berangkat dari Yanbu ke Samudra Hindia lewat Laut Merah tetap harus melintasi selat di selatan.',
    ],
    check: [
      'Separate cargoes by destination and compare the number of barrels loaded at each port, not just its share.',
      'Kelompokkan muatan menurut tujuan. Bandingkan jumlah barel yang dimuat di tiap pelabuhan, bukan hanya persentasenya.',
    ],
  },
  {
    story: 'guyana-crude',
    region: 'americas',
    lesson: 'geopolitics',
    period: ['December 2019', 'Desember 2019'],
    title: ['Guyana’s first oil came aboard a ship', 'Minyak pertama Guyana ditampung di kapal'],
    summary: [
      'Off Guyana’s coast, the vessel Liza Destiny received the first oil from the new field. Other ships could collect it at sea.',
      'Di lepas pantai Guyana, kapal Liza Destiny menampung minyak pertama dari ladang baru. Kapal lain bisa mengambilnya di laut.',
    ],
    stakes: [
      'The operator wants the field to keep producing. A tanker captain needs a safe time to approach and transfer the cargo.',
      'Operator ingin produksi terus berjalan. Nakhoda tanker perlu waktu yang aman untuk merapat dan memindahkan muatan.',
    ],
    limit: [
      'Storage capacity alone cannot tell us how long a delay the operator could absorb.',
      'Kapasitas tangki saja tidak menunjukkan berapa lama operator bisa menunggu.',
    ],
    question: [
      'Is a barrel in storage already an export?',
      'Apakah minyak di tangki sudah terhitung sebagai ekspor?',
    ],
    answer: [
      'A storage figure does not show a sale or a departure. Check the shipment record separately.',
      'Angka penyimpanan tidak membuktikan penjualan atau keberangkatan. Periksa catatan pengiriman secara terpisah.',
    ],
    check: [
      'Measure empty tank space and the daily inflow of oil before estimating the time until the tanks fill up.',
      'Ukur ruang kosong dalam tangki dan volume minyak yang masuk per hari sebelum memperkirakan kapan tangki penuh.',
    ],
  },
  {
    story: 'new-zealand-renewables',
    region: 'oceania',
    lesson: 'security',
    period: ['May–July 2024', 'Mei–Juli 2024'],
    title: ['New Zealand’s grid waited for rain', 'Listrik Selandia Baru menanti hujan'],
    summary: [
      'As hydro lakes ran low, New Zealand faced a choice: release water to make electricity or save it for a colder week.',
      'Saat air danau surut, Selandia Baru menghadapi pilihan: mengalirkan air untuk menghasilkan listrik atau menyimpannya untuk pekan yang lebih dingin.',
    ],
    stakes: [
      'Homes need heat on a cold night. A reservoir operator also has to consider how little water might flow in tomorrow.',
      'Rumah tangga butuh pemanas saat malam dingin. Pengelola waduk juga harus memperhitungkan kemungkinan kecilnya aliran air masuk esok hari.',
    ],
    limit: [
      'The annual generation mix cannot tell us which power station supplied a particular evening’s demand.',
      'Bauran listrik tahunan tidak menunjukkan pembangkit mana yang memasok listrik pada malam tertentu.',
    ],
    question: [
      'Why can’t a new turbine solve a water shortage?',
      'Mengapa turbin baru tidak bisa mengatasi kekurangan air?',
    ],
    answer: [
      'A turbine sets a limit on how fast a plant can generate. Water in the reservoir limits how long it can run.',
      'Turbin membatasi seberapa besar daya yang bisa dihasilkan. Persediaan air di waduk membatasi berapa lama turbin bisa beroperasi.',
    ],
    check: [
      'Compare lake levels and inflows with electricity demand and generation by fuel over the same weeks.',
      'Bandingkan tinggi muka air dan debit masuk dengan kebutuhan listrik serta produksi tiap jenis pembangkit pada pekan yang sama.',
    ],
  },
  {
    story: 'cambodia-border',
    region: 'asia',
    lesson: 'borders',
    period: ['August 2025', 'Agustus 2025'],
    title: [
      'Cambodian classrooms became shelters',
      'Ruang kelas di Kamboja jadi tempat pengungsian',
    ],
    summary: [
      'Near the border with Thailand, displaced families took shelter in Cambodian schools and pagodas, UNICEF reported.',
      'Di dekat perbatasan dengan Thailand, UNICEF melaporkan bahwa keluarga yang mengungsi berlindung di sekolah dan pagoda di Kamboja.',
    ],
    stakes: [
      'Teachers need space for pupils to return. A family sleeping in a classroom needs somewhere safe to spend the next night.',
      'Guru membutuhkan ruang untuk menyambut murid. Keluarga yang tidur di ruang kelas perlu tempat aman untuk bermalam berikutnya.',
    ],
    limit: [
      'A report covering several places cannot set a reopening date for one school.',
      'Laporan yang mencakup beberapa wilayah tidak bisa menentukan kapan satu sekolah siap dibuka kembali.',
    ],
    question: [
      'Does a border conflict count twice?',
      'Apakah konflik perbatasan dihitung dua kali?',
    ],
    answer: [
      'Both governments can appear on the map for the same dispute. Count the dispute once when comparing conflicts worldwide.',
      'Kedua pemerintah bisa muncul di peta untuk sengketa yang sama. Dalam perbandingan global, hitung sengketa itu satu kali.',
    ],
    check: [
      'Ask which classrooms are occupied, whether the route to school is safe and what alternative shelter is available.',
      'Periksa ruang kelas mana yang masih dihuni, apakah jalan ke sekolah aman, dan tempat tinggal lain apa yang tersedia.',
    ],
  },
  {
    story: 'zimbabwe-lithium',
    region: 'africa',
    lesson: 'leverage',
    period: ['December 2022', 'Desember 2022'],
    title: ['Zimbabwe wanted more than a mine', 'Zimbabwe ingin mengolah sendiri litiumnya'],
    summary: [
      'Zimbabwe tightened the rules on shipping raw lithium ore abroad. The decision changed where mine owners could look for a buyer.',
      'Zimbabwe memperketat aturan ekspor bijih litium mentah. Keputusan itu mengubah pilihan pasar bagi pemilik tambang.',
    ],
    stakes: [
      'A local processor needs a steady supply of ore. A mine with a full stockyard needs a customer who can take it soon.',
      'Pabrik lokal perlu pasokan bijih yang stabil. Tambang dengan gudang penuh butuh pembeli yang bisa segera menerima kiriman.',
    ],
    limit: [
      'An export rule by itself tells us little about the number of jobs created or how long they lasted.',
      'Aturan ekspor saja belum menunjukkan berapa banyak pekerjaan yang tercipta atau berapa lama pekerjaan itu bertahan.',
    ],
    question: ['Is mining the same as processing?', 'Apakah menambang sama dengan mengolah?'],
    answer: [
      'Mining extracts ore. Processing turns it into a form a customer can use. The two steps can take place in different countries.',
      'Penambangan mengambil bijih. Pengolahan mengubahnya menjadi bahan yang bisa digunakan pembeli. Keduanya bisa berlangsung di negara berbeda.',
    ],
    check: [
      'Compare factory opening dates, local hiring and actual throughput with the investment plans.',
      'Bandingkan tanggal pembukaan pabrik, perekrutan pekerja lokal, dan jumlah bijih yang diolah dengan rencana investasi.',
    ],
  },
  {
    story: 'finland-sweden-forest',
    region: 'europe',
    lesson: 'sanctions',
    period: ['July 2022', 'Juli 2022'],
    title: ['Finland lost a nearby timber supplier', 'Finlandia kehilangan pemasok kayu terdekat'],
    summary: [
      'Finland had extensive forests. Its mills still bought timber across the border, until supplies from Russia almost stopped.',
      'Hutan Finlandia luas. Pabriknya tetap membeli kayu dari negara tetangga, sampai pasokan dari Rusia nyaris terhenti.',
    ],
    stakes: [
      'A mill needs the right logs at the gate this month. A forest owner must consider when trees can be harvested and at what cost.',
      'Pabrik membutuhkan jenis kayu yang tepat bulan ini. Pemilik hutan harus memperhitungkan kapan pohon boleh ditebang dan berapa biayanya.',
    ],
    limit: [
      'The fall in imports does not tell us whether any particular mill slowed production.',
      'Penurunan impor tidak menunjukkan apakah pabrik tertentu mengurangi produksi.',
    ],
    question: [
      'Why not use any nearby forest?',
      'Mengapa tidak mengambil kayu dari hutan terdekat?',
    ],
    answer: [
      'Trees may be too young, protected or the wrong species for the mill. Forest cover includes all of them.',
      'Pohon bisa terlalu muda, dilindungi, atau tidak sesuai kebutuhan pabrik. Semuanya masuk dalam hitungan tutupan hutan.',
    ],
    check: [
      'Compare deliveries by origin with mill inventories and output before and after July.',
      'Bandingkan kiriman menurut asal, stok pabrik, dan hasil produksi sebelum serta sesudah Juli.',
    ],
  },
  {
    story: 'hormuz-week',
    region: 'middleEast',
    lesson: 'straits',
    period: ['January–June 2025', 'Januari–Juni 2025'],
    title: ['Where did oil passing Hormuz go?', 'Ke mana minyak yang melewati Hormuz dikirim?'],
    summary: [
      'Most crude oil and condensate passing through the Strait of Hormuz went to Asia. A delay off Oman could reach far beyond the Gulf.',
      'Sebagian besar minyak mentah dan kondensat yang melintasi Selat Hormuz menuju Asia. Dampak keterlambatan di lepas pantai Oman bisa terasa jauh di luar Teluk.',
    ],
    stakes: [
      'A refinery can draw down its tanks while waiting. A supplier may need space to store the next load until a ship can leave.',
      'Kilang bisa memakai stok sambil menunggu. Pemasok mungkin perlu tempat untuk menampung muatan berikutnya sampai kapal bisa berangkat.',
    ],
    limit: [
      'These figures describe traffic. A closure is a scenario, not an event recorded by those figures.',
      'Angka ini menggambarkan arus pengiriman. Penutupan selat adalah skenario, bukan kejadian yang tercatat dalam data itu.',
    ],
    question: ['Is delayed oil lost oil?', 'Apakah minyak yang tertunda berarti hilang?'],
    answer: [
      'A tanker could wait or take another route if one is available. The cargo could still reach its buyer later.',
      'Tanker bisa menunggu atau beralih jalur jika ada pilihan lain. Muatan masih bisa sampai ke pembeli meski terlambat.',
    ],
    check: [
      'For a particular buyer, compare days of fuel in storage with the wait for the next delivery.',
      'Untuk satu pembeli, bandingkan berapa hari stok bisa bertahan dengan waktu tunggu kiriman berikutnya.',
    ],
  },
  {
    story: 'us-crude-price',
    region: 'americas',
    lesson: 'leverage',
    period: ['20 April 2020', '20 April 2020'],
    title: ['A US oil price went below zero', 'Harga kontrak minyak AS turun di bawah nol'],
    summary: [
      'A futures contract for US crude was about to expire. Anyone left taking delivery needed space for the oil in Cushing, Oklahoma.',
      'Kontrak berjangka minyak mentah AS hampir jatuh tempo. Pihak yang harus menerima kiriman butuh tempat untuk menampung minyak di Cushing, Oklahoma.',
    ],
    stakes: [
      'A trader without a tank had little time to find one. Someone with space could wait for a better offer.',
      'Pedagang tanpa tangki hanya punya sedikit waktu untuk mencarinya. Pemilik tangki kosong bisa menunggu tawaran yang lebih baik.',
    ],
    limit: [
      'One contract’s price cannot tell us what every producer earned that day.',
      'Harga satu kontrak tidak menunjukkan pendapatan setiap produsen hari itu.',
    ],
    question: ['Was petrol free at the pump?', 'Apakah bensin di SPBU jadi gratis?'],
    answer: [
      'No such conclusion follows. The contract covered crude oil at one delivery point, not retail fuel.',
      'Tidak bisa disimpulkan begitu. Kontrak itu untuk minyak mentah di satu titik serah, bukan harga bahan bakar eceran.',
    ],
    check: [
      'Compare prices for delivery in different months and the cost of renting storage at the same location.',
      'Bandingkan harga untuk beberapa bulan penyerahan dengan biaya sewa tangki di lokasi yang sama.',
    ],
  },
  {
    story: 'australia-nickel-stock',
    region: 'oceania',
    lesson: 'geopolitics',
    period: ['2024', '2024'],
    title: ['An Australian nickel mine on pause', 'Tambang nikel di Australia berhenti sementara'],
    summary: [
      'BHP announced a pause at its Western Australian nickel business. It still planned to spend money looking after the facilities.',
      'BHP mengumumkan penghentian sementara operasi nikelnya di Australia Barat. Perusahaan tetap menganggarkan biaya perawatan fasilitas.',
    ],
    stakes: [
      'A buyer may welcome cheaper nickel. A producer facing the same price has to decide whether the next tonne will cover its costs.',
      'Pembeli mungkin senang saat harga nikel turun. Dengan harga yang sama, produsen harus menilai apakah penjualan satu ton berikutnya bisa menutup biaya.',
    ],
    limit: [
      'A maintenance plan is not a promise to restart on a particular date.',
      'Rencana perawatan bukan janji untuk kembali beroperasi pada tanggal tertentu.',
    ],
    question: ['Did the nickel run out?', 'Apakah nikelnya habis?'],
    answer: [
      'A pause does not show that a deposit is empty. Reserves and the amount mined in a year answer different questions.',
      'Penghentian operasi tidak membuktikan endapan nikel habis. Cadangan berbeda dari jumlah yang ditambang selama setahun.',
    ],
    check: [
      'Compare expected sales prices with operating costs and the one-off cost of getting equipment running again.',
      'Bandingkan perkiraan harga jual dengan biaya operasi dan biaya untuk mengaktifkan kembali peralatan.',
    ],
  },
]
