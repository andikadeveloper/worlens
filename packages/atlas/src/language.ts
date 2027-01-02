import { isIndonesian, type Language } from './locale.ts'
import type { ExploreTopic } from './explore-types.ts'

interface ProductLabel {
  title: string
  titleId: string
  definition: string
}
interface Region {
  id: string
  n: string
  two?: string
}
type Topic = Pick<ExploreTopic, 'title' | 'unit' | 'definition' | 'group' | 'scope' | 'idLabels'>
interface LanguageTools {
  coreApi: {
    $(selector: string): Element
    places: readonly Region[]
    byID: ReadonlyMap<string, Region>
    names: Record<string, string>
    name(place: Region): string
  }
  readerApi: { reader: Element; content: Element }
  exploreApi: { groups: Record<string, string>; all: readonly Topic[] }
}
interface LanguageLinks {
  atlasApi: { state(): { opened: readonly boolean[]; y: number }; render(): void }
}
interface Translation {
  source: string
  translated: string
}
type Attribute = 'aria-label' | 'placeholder'
interface Original extends Partial<Record<Attribute | 'data', Translation>> {
  definition?: string
}

export function createLanguage(
  { tradeProducts, sample }: { tradeProducts: readonly ProductLabel[]; sample: boolean },
  { coreApi, readerApi, exploreApi }: LanguageTools,
  late: LanguageLinks,
) {
  const { $, places, byID, names, name } = coreApi
  const { reader, content } = readerApi
  const { groups, all } = exploreApi
  // Keep source titles, identifiers and view codes in the canonical data language.
  // This table is only for the existing reader's presentation and local search.
  const idLabels: Record<string, string> = {
    // Extension labels must not override shared controls or existing translations.
    ...Object.fromEntries(
      all.flatMap((topic) =>
        topic.idLabels
          ? (['title', 'unit', 'definition', 'scope'] as const).map((key) => [
              topic[key],
              topic.idLabels?.[key],
            ])
          : [],
      ),
    ),
    'percentage points': 'poin persentase',
    'Country observation.': 'Data negara.',
    'Barrels per day, 2020 to 2025. All values in annual figures below.':
      'Barel per hari, 2020 hingga 2025. Lihat semua nilai pada tabel tahunan di bawah.',
    'Change since 2020, 2020 to 2025. All values in annual figures below.':
      'Perubahan sejak 2020, dari 2020 hingga 2025. Lihat semua nilai pada tabel tahunan di bawah.',
    'Explore EIA International data ↗': 'Jelajahi data internasional EIA ↗',
    'GDP ↗': 'PDB ↗',
    'Population ↗': 'Jumlah penduduk ↗',
    '[2] EIA · U.S. refinery yields ↗': '[2] EIA · hasil pengilangan di AS ↗',
    '[3] NIST · U.S. gallons to litres ↗': '[3] NIST · galon AS ke liter ↗',
    '[4] Indonesia · Energy ministry, 5 Aug 2024 ↗':
      '[4] Indonesia · Kementerian ESDM, 5 Agustus 2024 ↗',
    '[5] EIA · Indonesia brief, 25 Aug 2025 (PDF) ↗':
      '[5] EIA · ringkasan Indonesia, 25 Agustus 2025 (PDF) ↗',
    'EIA · Table 3, oil flows based on Vortexa tanker data ↗':
      'EIA · Tabel 3, arus minyak berdasarkan data kapal tanker Vortexa ↗',
    'March 2026': 'Maret 2026',
    'Table 3.2': 'Tabel 3.2',
    'No baseline': 'Tanpa nilai acuan',
    'than in 2020. A percentage change from zero is not defined.':
      'dibandingkan 2020. Persentase perubahan dari nol tidak terdefinisi.',
    'The two years have the same reported daily average. A percentage change from zero is not defined.':
      'Rata-rata harian yang dilaporkan sama untuk kedua tahun. Persentase perubahan dari nol tidak terdefinisi.',
    'Other places': 'Wilayah lain',
    Selected: 'Dipilih',
    'Dry cereal grain harvested per hectare, not the total food supply. Excludes crops cut for forage.':
      'Berat biji serealia kering yang dipanen per hektare, bukan total pasokan pangan. Tidak termasuk tanaman yang dipotong untuk pakan ternak.',
    'Share of land used for arable farming, permanent crops or permanent pasture.':
      'Persentase lahan yang digunakan untuk tanaman semusim, tanaman tahunan, atau padang penggembalaan permanen.',
    'Share of land covered by natural or planted forest. Excludes orchards and urban parks.':
      'Persentase lahan yang tertutup hutan alam atau hutan tanaman. Tidak termasuk kebun buah dan taman kota.',
    'Share of the population with access to electricity. This does not measure reliability or hours of supply.':
      'Persentase penduduk yang memiliki akses listrik. Angka ini tidak mengukur keandalan atau lama pasokan listrik.',
    'Goods and services bought from nonresidents relative to GDP. This ratio can exceed 100%.':
      'Nilai barang dan jasa yang dibeli dari nonresiden dibandingkan dengan PDB. Rasio ini bisa melebihi 100%.',
    'Goods and services sold to nonresidents relative to GDP. This ratio can exceed 100%.':
      'Nilai barang dan jasa yang dijual kepada nonresiden dibandingkan dengan PDB. Rasio ini bisa melebihi 100%.',
    'Share of people living on less than $3.00 a day per person at 2021 purchasing power parity. Not a national poverty line.':
      'Persentase penduduk yang hidup dengan kurang dari 3,00 dolar AS per orang per hari berdasarkan paritas daya beli 2021. Ini bukan garis kemiskinan nasional.',
    'Gini index from 0 (equal distribution) to 100 (maximum inequality). Surveys can measure income or consumption.':
      'Indeks Gini berkisar dari 0 (merata) hingga 100 (ketimpangan maksimum). Survei dapat mengukur pendapatan atau konsumsi.',
    'World Bank education score from 0 to 188 combining expected schooling, learning outcomes and tertiary completion. Not an enrollment rate.':
      'Skor pendidikan World Bank dari 0 hingga 188 yang menggabungkan harapan lama sekolah, hasil belajar, dan tingkat kelulusan pendidikan tinggi. Bukan angka partisipasi sekolah.',
    'World Bank health score from 0 to 50 reflecting survival to working age and early physical growth. Not a rating of hospitals.':
      'Skor kesehatan World Bank dari 0 hingga 50 yang mencerminkan peluang bertahan hidup hingga usia kerja dan pertumbuhan fisik pada usia dini. Bukan penilaian rumah sakit.',
    'People under the UNHCR refugee mandate, including people in refugee-like situations, by place of asylum. Not annual arrivals.':
      'Pengungsi di bawah mandat UNHCR, termasuk orang dalam situasi serupa pengungsi, menurut tempat suaka. Bukan jumlah kedatangan per tahun.',
    'People under the UNHCR refugee mandate, including people in refugee-like situations, by place of origin. Not total migration.':
      'Pengungsi di bawah mandat UNHCR, termasuk orang dalam situasi serupa pengungsi, menurut tempat asal. Bukan total migrasi.',
    'Share of respondents aged 15 or older who used the internet in the previous three months.':
      'Persentase responden berusia 15 tahun ke atas yang menggunakan internet dalam tiga bulan terakhir.',
    'Share of respondents aged 15 or older who own a mobile phone they use for personal calls. Not a count of subscriptions.':
      'Persentase responden berusia 15 tahun ke atas yang memiliki ponsel untuk panggilan pribadi. Bukan jumlah langganan.',
    'Share of respondents aged 15 or older who borrowed money for health or medical needs in the past year. Not total health spending.':
      'Persentase responden berusia 15 tahun ke atas yang meminjam uang untuk keperluan kesehatan atau pengobatan dalam setahun terakhir. Bukan total belanja kesehatan.',
    'Electricity produced from all sources, not consumption or installed capacity.':
      'Listrik yang dihasilkan dari semua sumber, bukan konsumsi atau kapasitas terpasang.',
    'Electricity from renewables including hydro, wind, solar and bioenergy. Excludes nuclear power.':
      'Listrik dari sumber terbarukan, termasuk air, angin, matahari, dan bioenergi. Tidak termasuk tenaga nuklir.',
    'Electricity generated from sunlight. A subset of renewable generation, not panel capacity.':
      'Listrik yang dihasilkan dari sinar matahari. Termasuk dalam produksi listrik terbarukan, bukan kapasitas panel surya.',
    'Estimated lifecycle greenhouse gas emissions per kilowatt-hour of electricity generated. Not economy-wide emissions.':
      'Perkiraan emisi gas rumah kaca sepanjang siklus hidup per kilowatt-jam listrik yang dihasilkan. Bukan emisi seluruh sektor ekonomi.',
    'US Department of Defense military outlays by fiscal year, in current dollars. Excludes atomic energy defense and other defense-related activities.':
      'Realisasi belanja militer Departemen Pertahanan AS per tahun fiskal dalam dolar pada harga berlaku. Tidak termasuk pertahanan nuklir dan kegiatan lain terkait pertahanan.',
    'Gini points': 'poin Gini',
    points: 'poin',
    'million USD': 'juta USD',
    'No mapped observations for this period': 'Tidak ada data yang dipetakan untuk periode ini',
    'kWh used per household per year': 'Pemakaian listrik per rumah tangga per tahun (kWh)',
    'Does not deduct grid losses or other users.':
      'Belum dikurangi kehilangan daya di jaringan atau pemakaian oleh pengguna lain.',
    'December 2026 extract. Includes estimates. Coverage varies by year; world figures come from Ember.':
      'Data diambil pada Desember 2026. Termasuk perkiraan. Cakupan berbeda tiap tahun. Angka dunia berasal dari Ember.',
    'United States only. Actual federal outlays under subfunction 051, not budget authority or a global comparison.':
      'Khusus Amerika Serikat. Realisasi belanja federal untuk subfungsi 051, bukan pagu anggaran atau perbandingan global.',
    '208 places with EIA credit. The published world series includes places outside the selection.':
      '208 wilayah dengan atribusi EIA. Data dunia yang diterbitkan mencakup wilayah di luar pilihan ini.',
    'Links identify primary government parties, not fighting locations or supporting states. Onset refers to the first recorded battle death, not necessarily this episode. An unlisted place is not evidence of safety.':
      'Negara yang ditandai menunjukkan pihak pemerintah utama, bukan lokasi pertempuran atau negara pendukung. Tanggal awal mengacu pada kematian pertama yang tercatat akibat pertempuran, belum tentu dalam episode ini. Wilayah yang tidak tercantum belum tentu aman.',
    'Survey methods differ.': 'Metode survei berbeda-beda.',
    'Compare cautiously across countries and years.':
      'Berhati-hatilah saat membandingkan antarnegara dan antartahun.',
    'World data are incomplete.': 'Data dunia tidak lengkap.',
    'No world figure reported.': 'Tidak ada angka dunia yang dilaporkan.',
    'Reporting varies.': 'Pelaporan bervariasi.',
    'Asylum and origin totals differ; do not add them.':
      'Jumlah menurut tempat suaka dan tempat asal berbeda. Jangan menjumlahkan keduanya.',
    'Survey years only; coverage varies.': 'Hanya tahun survei yang tersedia. Cakupan bervariasi.',
    'Best estimate (sum of low estimates–sum of high estimates), not a confidence interval. 2021: 199,816 (194,530–225,723); 2022: 284,981 (255,298–378,706); 2023: 138,917 (132,011–224,509); 2024: 155,038 (131,580–195,831); 2025: 153,643 (141,388–237,196).':
      'Perkiraan terbaik (jumlah perkiraan terendah–jumlah perkiraan tertinggi), bukan selang kepercayaan. 2021: 199.816 (194.530–225.723); 2022: 284.981 (255.298–378.706); 2023: 138.917 (132.011–224.509); 2024: 155.038 (131.580–195.831); 2025: 153.643 (141.388–237.196).',
    'Terms ↗': 'Ketentuan ↗',
    'Cereal yield': 'Hasil panen serealia per hektare',
    'Agricultural land': 'Lahan pertanian',
    'Forest cover': 'Tutupan hutan',
    'Access to electricity': 'Akses listrik',
    'Imports as a share of GDP': 'Impor terhadap PDB',
    'Exports as a share of GDP': 'Ekspor terhadap PDB',
    'Extreme poverty': 'Kemiskinan ekstrem',
    'Income or consumption inequality': 'Ketimpangan pendapatan atau konsumsi',
    'Education score · HCI+': 'Skor pendidikan · HCI+',
    'Health score · HCI+': 'Skor kesehatan · HCI+',
    'Refugees by place of asylum': 'Pengungsi menurut tempat suaka',
    'Refugees by place of origin': 'Pengungsi menurut tempat asal',
    'Internet use · age 15+': 'Penggunaan internet · usia 15+',
    'Mobile phone ownership · age 15+': 'Kepemilikan ponsel · usia 15+',
    'Borrowing for healthcare · age 15+': 'Pinjaman untuk biaya kesehatan · usia 15+',
    'Electricity generation': 'Produksi listrik',
    'Renewable electricity': 'Listrik dari energi terbarukan',
    'Solar electricity': 'Listrik tenaga surya',
    'Emissions intensity of electricity': 'Intensitas emisi pembangkitan listrik',
    'Military expenditure · US DoD': 'Belanja militer · Departemen Pertahanan AS',
    'Community demo': 'Demo komunitas',
    'not live': 'bukan data waktu nyata',
    'Community Edition': 'Edisi Komunitas',
    'Historical data': 'Data historis',
    'dated snapshot': 'data pada tanggal tertentu',
    'Your window to the world': 'Jendela Anda ke dunia',
    'What do you want to explore?': 'Apa yang ingin Anda jelajahi?',
    'Explore Worlens': 'Jelajahi Worlens',
    'Worlens home': 'Beranda Worlens',
    'Topics ↓': 'Topik ↓',
    'Find a country': 'Cari negara',
    Sources: 'Sumber',
    'Sources & notes': 'Sumber dan catatan',
    'Sources & definitions': 'Sumber dan definisi',
    'Explore topics': 'Jelajahi topik',
    'Daily discovery': 'Temuan hari ini',
    Search: 'Pencarian',
    'Search oil, GDP, nickel…': 'Cari minyak, PDB, nikel…',
    'Country name or code': 'Nama atau kode negara',
    'Name, city or code': 'Nama, kota, atau kode',
    'No matches. Try a country code like IDN for Indonesia.':
      'Tidak ada hasil. Coba kode negara, misalnya IDN untuk Indonesia.',
    'Try another country. You can also search by code.':
      'Coba negara lain. Anda juga bisa mencari dengan kode negara.',
    'No matching topics. Try a shorter search like nickel.':
      'Tidak ada topik yang cocok. Coba kata yang lebih singkat, misalnya nikel.',
    'No topics found here. Choose All subjects to search the whole atlas.':
      'Topik tidak ditemukan di kategori ini. Pilih Semua kategori untuk mencari di seluruh atlas.',
    'Start here': 'Mulai di sini',
    'Quick access': 'Akses cepat',
    Earthquakes: 'Gempa bumi',
    'Shipping routes': 'Jalur pelayaran',
    'Explore country profiles': 'Jelajahi profil negara',
    'Browse by subject': 'Pilih kategori',
    '← All subjects': '← Semua kategori',
    'Explore next': 'Topik terkait',
    'reference only': 'hanya sebagai acuan',
    'Country profiles': 'Profil negara',
    Profiles: 'Profil',
    'Country profile': 'Profil negara',
    'Place profile': 'Profil wilayah',
    'At a glance': 'Sekilas',
    'On the map': 'Di peta',
    'Shared edges on this map:': 'Berbatasan langsung di peta ini:',
    'No shared land edges on this map.': 'Tidak ada perbatasan darat di peta ini.',
    'Generalized outlines can omit small borders or include disputed boundaries. They do not show sea borders.':
      'Peta ini disederhanakan. Beberapa batas pendek mungkin tidak terlihat dan sebagian batas masih disengketakan. Batas laut tidak ditampilkan.',
    'No headline readings in this edition. Missing data does not mean zero.':
      'Edisi ini belum memuat angka utama. Data yang tidak tersedia bukan berarti nol.',
    'general profile': 'profil umum',
    'Present-day geography': 'Geografi masa kini',
    'Interactive globe': 'Globe interaktif',
    'World globe. Arrow keys rotate, plus and minus zoom. Use Find a country to select by keyboard.':
      'Globe dunia. Putar dengan tombol panah, perbesar dengan plus, perkecil dengan minus. Gunakan Cari negara untuk memilih dengan papan ketik.',
    'Zoom in': 'Perbesar',
    'Zoom out': 'Perkecil',
    'Recenter globe': 'Kembalikan posisi globe',
    'Drag to rotate': 'Geser untuk memutar',
    'Select a country to explore': 'Pilih negara untuk menjelajah',
    'Atlas reader': 'Pembaca atlas',
    'Close dialog': 'Tutup dialog',
    'Atlas · dated readings': 'Atlas · data historis',
    'Atlas  /  Country profile': 'Atlas / Profil negara',
    'Annual average': 'Rata-rata tahunan',
    'Crude oil including lease condensate': 'Minyak mentah termasuk kondensat di lapangan',
    Geopolitics: 'Geopolitik',
    'People & society': 'Penduduk dan masyarakat',
    People: 'Penduduk',
    Economy: 'Ekonomi',
    Energy: 'Energi',
    'War & conflict': 'Perang dan konflik',
    Minerals: 'Mineral',
    'Sea routes': 'Jalur laut',
    'Natural resources': 'Sumber daya alam',
    Resources: 'Sumber daya',
    Environment: 'Lingkungan',
    'Food & agriculture': 'Pangan dan pertanian',
    'Technology & infrastructure': 'Teknologi dan infrastruktur',
    Health: 'Kesehatan',
    History: 'Sejarah',
    Oil: 'Minyak bumi',
    'Oil production': 'Produksi minyak mentah',
    'Oil & shipping routes': 'Jalur pelayaran dan minyak',
    'Selected earthquakes': 'Gempa bumi pilihan',
    Population: 'Jumlah penduduk',
    'Population growth': 'Pertumbuhan penduduk',
    'Population density': 'Kepadatan penduduk',
    'Net migration': 'Migrasi neto',
    GDP: 'PDB',
    'GDP per capita': 'PDB per kapita',
    'Real GDP growth': 'Pertumbuhan PDB riil',
    'Inflation · GDP deflator': 'Inflasi · deflator PDB',
    Nickel: 'Nikel',
    'Coal production': 'Produksi batu bara',
    'Coal imports': 'Impor batu bara',
    'Coal exports': 'Ekspor batu bara',
    'Coal reserves': 'Cadangan batu bara',
    'Petroleum and other liquids consumption': 'Konsumsi minyak bumi dan cairan lainnya',
    'Petroleum and other liquids production': 'Produksi minyak bumi dan cairan lainnya',
    'U.S. crude oil first purchase price': 'Harga pembelian pertama minyak mentah AS',
    'U.S. crude oil exports': 'Ekspor minyak mentah AS',
    'U.S. crude oil imports': 'Impor minyak mentah AS',
    'U.S. proved oil reserves': 'Cadangan terbukti minyak AS',
    Wars: 'Perang',
    'State-based armed conflicts': 'Konflik bersenjata yang melibatkan negara',
    'Battle-related deaths · estimates': 'Kematian akibat pertempuran · perkiraan',
    'estimated battle-related deaths': 'perkiraan kematian akibat pertempuran',
    'armed conflicts': 'konflik bersenjata',
    wars: 'perang',
    'thousand metric tons': 'ribu ton metrik',
    'million short tons': 'juta ton pendek AS',
    'USD/barrel': 'USD/barel',
    'thousand barrels per day': 'ribu barel per hari',
    'million barrels': 'juta barel',
    people: 'jiwa',
    'people per km²': 'jiwa per km²',
    tonnes: 'ton',
    'Oil layers': 'Topik minyak',
    Reserves: 'Cadangan',
    Use: 'Konsumsi',
    Imports: 'Impor',
    'All oil layers →': 'Semua topik minyak →',
    'The global picture': 'Gambaran dunia',
    'of the world’s crude oil.': 'dari seluruh minyak mentah dunia.',
    'Did Indonesia follow the world trend?': 'Apakah tren Indonesia mengikuti tren dunia?',
    'How much oil did Indonesia produce?': 'Berapa banyak minyak yang diproduksi Indonesia?',
    'Share of world output (%)': 'Pangsa produksi dunia (%)',
    'Million barrels per day': 'Juta barel per hari',
    'barrels per day': 'barel per hari',
    'barrels/day': 'barel/hari',
    'Barrels/day': 'Barel/hari',
    'Barrels per day': 'Barel per hari',
    producers: 'produsen',
    'top 3 share': 'pangsa 3 teratas',
    'World share': 'Pangsa dunia',
    'of world output': 'dari produksi dunia',
    '% of world': '% dari total dunia',
    World: 'Dunia',
    Measure: 'Ukuran',
    Amount: 'Jumlah',
    Year: 'Tahun',
    Period: 'Periode',
    'Observation period': 'Periode pengamatan',
    'Previous period': 'Periode sebelumnya',
    'Next period': 'Periode berikutnya',
    'Figures by period': 'Angka per periode',
    'Trend, readings in the table below': 'Tren, lihat angka pada tabel di bawah',
    Reference: 'Acuan',
    'No data': 'Tanpa data',
    'Not listed': 'Tidak tercantum',
    Listed: 'Tercantum',
    Zero: 'Nol',
    Reported: 'Dilaporkan',
    'Reported zero': 'Dilaporkan nol',
    'No observation': 'Tidak ada pengamatan',
    'No matching records.': 'Tidak ada data yang cocok.',
    'places listed': 'wilayah tercantum',
    'linked places': 'wilayah terkait',
    'Cited records': 'Catatan bersumber',
    'All places': 'Semua wilayah',
    'By country': 'Per negara',
    'Coverage filter': 'Filter cakupan',
    'Map and list measure': 'Ukuran pada peta dan daftar',
    'Show fewer': 'Tampilkan lebih sedikit',
    'Show top rows ↑': 'Tampilkan baris teratas ↑',
    'Save view': 'Simpan tampilan',
    'Open saved view': 'Buka tampilan tersimpan',
    'Data, coverage & credits ↗': 'Data, cakupan, dan sumber ↗',
    'Data & credits': 'Data dan sumber',
    'Map software notices': 'Lisensi perangkat lunak peta',
    'Geography & software': 'Geografi dan perangkat lunak',
    Terms: 'Ketentuan',
    'Compare with': 'Bandingkan dengan',
    'Compare +': 'Bandingkan +',
    'Compare →': 'Bandingkan →',
    Comparison: 'Perbandingan',
    'Change country': 'Ganti negara',
    '⇄ Swap': '⇄ Tukar',
    'End comparison': 'Akhiri perbandingan',
    'Find another country': 'Cari negara lain',
    'How much is that?': 'Seberapa banyak?',
    'How is it calculated?': 'Bagaimana menghitungnya?',
    'See calculation': 'Lihat perhitungan',
    'How?': 'Caranya?',
    'Why?': 'Mengapa?',
    'What does it mean?': 'Apa artinya?',
    'See the gap': 'Lihat selisih',
    'Calculation and sources': 'Perhitungan dan sumber',
    'Change since 2020': 'Perubahan sejak 2020',
    'Each line starts at 0% in 2020. Select a year on the chart.':
      'Setiap garis dimulai dari 0% pada 2020. Pilih tahun pada grafik.',
    'Both lines use the same scale. Select a year on the chart.':
      'Kedua garis memakai skala yang sama. Pilih tahun pada grafik.',
    'No percentage change from a zero baseline. Select a year on the chart.':
      'Persentase perubahan tidak dapat dihitung dari nol. Pilih tahun pada grafik.',
    'Annual figures': 'Angka tahunan',
    'There is no matching EIA series for this place in the snapshot. It is not counted as zero.':
      'Data EIA untuk wilayah ini tidak tersedia dalam edisi ini. Nilainya tidak dianggap nol.',
    'My atlas': 'Atlas saya',
    '☆ Watch': '☆ Simpan',
    '★ Saved': '★ Tersimpan',
    Share: 'Bagikan',
    'Data & API': 'Data dan API',
    'Compare years': 'Bandingkan tahun',
    'Try a question': 'Coba jawab',
    'Take a quiz': 'Ikuti kuis',
    'How much nickel comes from Indonesia?': 'Berapa banyak nikel yang berasal dari Indonesia?',
    'What if the Strait of Hormuz closed?': 'Bagaimana jika Selat Hormuz ditutup?',
    'How can fewer people produce more GDP?':
      'Bagaimana negara berpenduduk lebih sedikit bisa menghasilkan PDB lebih besar?',
    'How many fuel tanks could a day’s oil fill?':
      'Berapa tangki BBM yang setara dengan produksi minyak sehari?',
    'Nickel mine production': 'Produksi tambang nikel',
    'Nickel reserves': 'Cadangan nikel',
    'Estimated nickel content of reserves, not all known resources. 2025 labels the reporting cycle, not a common survey date.':
      'Perkiraan kandungan nikel dalam cadangan, bukan seluruh sumber daya yang diketahui. Tahun 2025 menunjukkan periode pelaporan, bukan tanggal survei yang seragam.',
    'Gold mine production': 'Produksi tambang emas',
    'Gold reserves': 'Cadangan emas',
    'Estimated gold content of reserves, not all known resources. 2025 labels the reporting cycle, not a common survey date.':
      'Perkiraan kandungan emas dalam cadangan, bukan seluruh sumber daya yang diketahui. Tahun 2025 menunjukkan periode pelaporan, bukan tanggal survei yang seragam.',
    'Copper mine production': 'Produksi tambang tembaga',
    'Copper reserves': 'Cadangan tembaga',
    'Estimated copper content of reserves, not all known resources. 2025 labels the reporting cycle, not a common survey date.':
      'Perkiraan kandungan tembaga dalam cadangan, bukan seluruh sumber daya yang diketahui. Tahun 2025 menunjukkan periode pelaporan, bukan tanggal survei yang seragam.',
    'Lithium mine production': 'Produksi tambang litium',
    'Lithium reserves': 'Cadangan litium',
    'Estimated lithium content of reserves, not all known resources. 2025 labels the reporting cycle, not a common survey date.':
      'Perkiraan kandungan litium dalam cadangan, bukan seluruh sumber daya yang diketahui. Tahun 2025 menunjukkan periode pelaporan, bukan tanggal survei yang seragam.',
    'Estimated number of residents at midyear, regardless of citizenship.':
      'Perkiraan jumlah penduduk pada pertengahan tahun, tanpa membedakan kewarganegaraan.',
    'Annual exponential growth rate of the midyear population.':
      'Laju pertumbuhan eksponensial tahunan berdasarkan jumlah penduduk pada pertengahan tahun.',
    'Midyear population divided by land area, excluding inland waters.':
      'Jumlah penduduk pada pertengahan tahun dibagi luas daratan, tanpa perairan darat.',
    'Immigrants minus emigrants over the year. Negative values mean more people left than arrived.':
      'Jumlah orang yang masuk dikurangi yang keluar selama setahun. Angka negatif berarti lebih banyak orang keluar daripada masuk.',
    'Gross domestic product at current prices in US dollars, not adjusted for inflation.':
      'Produk domestik bruto (PDB) atas dasar harga berlaku dalam dolar AS, tanpa penyesuaian inflasi.',
    'Gross domestic product in current US dollars per person, not household income.':
      'Produk domestik bruto per orang dalam dolar AS pada harga berlaku, bukan pendapatan rumah tangga.',
    'Annual percentage change in gross domestic product at constant prices.':
      'Persentase perubahan tahunan produk domestik bruto atas dasar harga konstan.',
    'Annual change in the GDP deflator: current-price GDP divided by constant-price GDP in local currency. This measures prices across domestic output, not consumer prices (CPI). The world figure is a median.':
      'Perubahan tahunan deflator PDB, yaitu PDB atas dasar harga berlaku dibagi PDB atas dasar harga konstan dalam mata uang setempat. Ukuran ini mencakup harga seluruh produksi domestik, bukan harga konsumen (IHK). Angka dunia adalah median.',
    'Metal content of nickel mined during the year. 2025 is estimated. China also has an estimate for 2024.':
      'Kandungan logam nikel yang ditambang selama setahun. Angka 2025 berupa perkiraan, begitu pula angka Tiongkok untuk 2024.',
    'Metal content of gold mined during the year. 2025 is estimated. 2024 estimates: Brazil, Canada, Indonesia, Kazakhstan and Russia.':
      'Kandungan emas yang ditambang selama setahun. Angka 2025 berupa perkiraan, begitu pula angka 2024 untuk Brasil, Kanada, Indonesia, Kazakhstan, dan Rusia.',
    'Metal content of copper mined during the year. 2025 is estimated. Mine output only, not refinery output.':
      'Kandungan tembaga yang ditambang selama setahun. Angka 2025 berupa perkiraan. Hanya produksi tambang, bukan hasil pemurnian.',
    'Metal content of lithium mined during the year. 2025 is estimated. 2024 also estimated except Argentina and Chile. World excludes withheld U.S. output.':
      'Kandungan litium yang ditambang selama setahun. Angka 2025 berupa perkiraan, begitu pula angka 2024 kecuali untuk Argentina dan Cile. Total dunia tidak mencakup angka produksi AS yang dirahasiakan.',
    'Selected places. USGS rounds the world total.':
      'Hanya wilayah tertentu. USGS membulatkan total dunia.',
    'Selected places. Reserve criteria can differ between countries.':
      'Hanya wilayah tertentu. Kriteria cadangan dapat berbeda antarnegara.',
    'Selected places. Reserve criteria can differ between countries. The world figure is a lower bound and is omitted.':
      'Hanya wilayah tertentu. Kriteria cadangan dapat berbeda antarnegara. Angka dunia hanya berupa batas bawah sehingga tidak ditampilkan.',
    'Estimated coal mined during the year.':
      'Perkiraan jumlah batu bara yang ditambang selama setahun.',
    'Estimated coal brought in during the year.':
      'Perkiraan jumlah batu bara yang diimpor selama setahun.',
    'Estimated coal shipped out during the year.':
      'Perkiraan jumlah batu bara yang diekspor selama setahun.',
    'Estimated coal reserves, not annual output. Units are short tons, not metric tons.':
      'Perkiraan cadangan batu bara, bukan produksi tahunan. Satuannya ton pendek AS, bukan ton metrik.',
    'Estimated daily use averaged over the year. Includes more than crude oil.':
      'Perkiraan rata-rata konsumsi harian selama setahun. Cakupannya lebih luas dari minyak mentah.',
    'Estimated daily supply averaged over the year. Broader than crude oil. EIA reports some negative values.':
      'Perkiraan rata-rata pasokan harian selama setahun. Cakupannya lebih luas dari minyak mentah. Sejumlah angka yang dilaporkan EIA bernilai negatif.',
    'Partial coverage varies by year. Only estimates credited to EIA are shown. World is not the sum of listed places.':
      'Cakupan tidak lengkap dan berbeda tiap tahun. Hanya perkiraan yang mencantumkan EIA sebagai sumber yang ditampilkan. Angka dunia bukan penjumlahan wilayah yang tercantum.',
    'United States only. No world series or international comparison.':
      'Hanya Amerika Serikat. Tidak ada data dunia atau perbandingan antarnegara.',
    'Annual U.S. price at first purchase of domestic crude, not a global spot price.':
      'Harga tahunan saat minyak mentah produksi AS pertama kali dibeli di AS, bukan harga pasar spot dunia.',
    'Average daily volume of crude oil leaving the United States.':
      'Rata-rata volume harian minyak mentah yang diekspor Amerika Serikat.',
    'Average daily volume of crude oil entering the United States.':
      'Rata-rata volume harian minyak mentah yang diimpor Amerika Serikat.',
    'Estimated proved reserves of U.S. crude oil and lease condensate on December 31. Not oil in storage.':
      'Perkiraan cadangan terbukti minyak mentah dan kondensat di lapangan AS per 31 Desember. Bukan stok minyak di tempat penyimpanan.',
    'Average daily production of crude oil including lease condensate.':
      'Produksi harian rata-rata minyak mentah termasuk kondensat di lapangan.',
    'Government-side links': 'Keterkaitan pihak pemerintah',
    'not fighting locations': 'bukan lokasi pertempuran',
    'Named in a record': 'Disebut dalam catatan',
    War: 'Perang',
    'Armed conflict': 'Konflik bersenjata',
    'Armed conflicts over government or territory involving at least one state government and at least 1,000 battle-related deaths in the selected calendar year.':
      'Konflik bersenjata untuk memperebutkan pemerintahan atau wilayah yang melibatkan setidaknya satu pemerintah negara dan menewaskan setidaknya 1.000 orang akibat pertempuran pada tahun kalender yang dipilih.',
    'Armed conflicts over government or territory involving at least one state government and at least 25 battle-related deaths in the selected calendar year. Includes wars.':
      'Konflik bersenjata untuk memperebutkan pemerintahan atau wilayah yang melibatkan setidaknya satu pemerintah negara dan menewaskan setidaknya 25 orang akibat pertempuran pada tahun kalender yang dipilih. Termasuk perang.',
    'Each conflict counts once worldwide. Multiple governments can be linked to one conflict.':
      'Setiap konflik dihitung sekali di seluruh dunia. Beberapa pemerintah dapat terlibat dalam konflik yang sama.',
    'Estimated deaths of combatants and civilians directly from fighting in state-based armed conflicts, including wars. Excludes indirect deaths, one-sided attacks on civilians and conflicts between non-state groups.':
      'Perkiraan jumlah kombatan dan warga sipil yang tewas langsung akibat pertempuran dalam konflik bersenjata yang melibatkan negara, termasuk perang. Tidak termasuk kematian tidak langsung, serangan sepihak terhadap warga sipil, dan konflik antarkelompok nonnegara.',
    'World only. Worlens summed UCDP’s best estimates once per conflict and year. These are not confirmed totals or estimates for individual countries.':
      'Hanya angka dunia. Worlens menjumlahkan perkiraan terbaik UCDP satu kali untuk setiap konflik per tahun. Angka ini bukan jumlah terkonfirmasi atau perkiraan per negara.',
    'No country values for this reference. Select a country to explore its profile.':
      'Tidak tersedia angka per negara untuk acuan ini. Pilih negara untuk melihat profilnya.',
    'UCDP issue and party labels': 'Isu dan pihak menurut UCDP',
    'not the extent of fighting': 'bukan luas wilayah pertempuran',
    'Selected coastal links only. Lines are schematic, not sailing directions or measurements of cargo.':
      'Hanya hubungan dengan pesisir tertentu. Garis sekadar ilustrasi, bukan panduan pelayaran atau ukuran muatan.',
    'Selected coasts': 'Pesisir pilihan',
    Passage: 'Lintasan',
    'Strait of Hormuz': 'Selat Hormuz',
    'Strait of Malacca': 'Selat Malaka',
    'Sunda Strait': 'Selat Sunda',
    'The Persian Gulf reaches the Gulf of Oman through this narrow passage.':
      'Selat sempit ini menghubungkan Teluk Persia dengan Teluk Oman.',
    'An interruption would affect tanker traffic leaving the Gulf.':
      'Gangguan di sini akan memengaruhi lalu lintas kapal tanker yang keluar dari teluk.',
    'Pipelines can move some oil to other ports, but cannot carry all tanker volumes.':
      'Pipa bisa mengalirkan sebagian minyak ke pelabuhan lain, tetapi tidak mampu menampung seluruh muatan kapal tanker.',
    'Sumatra and the Malay Peninsula flank a shipping lane between the Indian Ocean and the Singapore Strait.':
      'Sumatra dan Semenanjung Malaya mengapit jalur pelayaran yang menghubungkan Samudra Hindia dan Selat Singapura.',
    'A closure could lengthen journeys to East Asia.':
      'Penutupan selat bisa memperpanjang perjalanan ke Asia Timur.',
    'Some ships could divert through Sunda or Lombok, depending on their size.':
      'Sebagian kapal bisa beralih ke Selat Sunda atau Selat Lombok, tergantung ukurannya.',
    'The islands of Sumatra and Java frame this entrance to the Java Sea.':
      'Pintu masuk ke Laut Jawa ini terletak di antara Pulau Sumatra dan Pulau Jawa.',
    'A disruption would remove one alternative to Malacca.':
      'Gangguan di sini akan menutup salah satu jalur alternatif Selat Malaka.',
    'Ship size and water depth limit which routes can substitute for each other.':
      'Ukuran kapal dan kedalaman air menentukan jalur alternatif yang bisa dilalui.',
    'No comparable flow series.': 'Tidak tersedia data arus yang dapat dibandingkan.',
    'Who uses it? What if it closes?': 'Siapa yang melintasinya? Bagaimana jika ditutup?',
    'Try a closure scenario →': 'Coba simulasi penutupan →',
    'illustrative links': 'ilustrasi keterkaitan',
    Other: 'Lainnya',
    Coast: 'Pesisir',
    Origin: 'Asal',
    Destination: 'Tujuan',
    coasts: 'Pesisir',
    origins: 'Asal',
    destinations: 'Tujuan',
    'No linked passage': 'Tidak ada lintasan terkait',
    'Places in the sample': 'Wilayah dalam sampel',
    '18 selected earthquake records. The map highlights associated places, not epicenters or current risk.':
      '18 catatan gempa bumi pilihan. Peta menandai wilayah terkait, bukan pusat gempa atau tingkat risiko saat ini.',
    'Selected observations linked to this place, including nearby events. Not a hazard assessment.':
      'Pengamatan pilihan terkait wilayah ini, termasuk kejadian di sekitarnya. Bukan penilaian bahaya.',
    'Two places, one question': 'Dua wilayah, satu pertanyaan',
    'Which had the higher reading?': 'Mana yang nilainya lebih tinggi?',
    'Next question': 'Pertanyaan berikutnya',
    'A pause at Hormuz': 'Jika Selat Hormuz ditutup',
    Scenario: 'Simulasi',
    'not a forecast': 'bukan prakiraan',
    'In the first half of 2025, oil shipments through the strait averaged 20.9 million barrels a day. What if traffic at that historical rate stopped?':
      'Pada paruh pertama 2025, rata-rata 20,9 juta barel minyak melewati selat ini per hari. Apa yang terjadi jika arus sebesar itu terhenti?',
    'Days closed': 'Lama penutupan (hari)',
    'Rerouted (%)': 'Dialihkan (%)',
    'Enter whole days (1–365) and a rerouted share from 0 to 100%.':
      'Masukkan jumlah hari (1–365) dan persentase yang dialihkan (0–100%) dalam bilangan bulat.',
    'would need to wait or find another route.': 'harus menunggu atau dikirim melalui rute lain.',
    'The rerouted share is your assumption. Pipelines have limits. Delays, storage and other supplies mean this is not a prediction of lost production or prices.':
      'Porsi yang dialihkan adalah asumsi Anda. Kapasitas pipa terbatas. Karena ada penundaan, stok, dan sumber pasokan lain, simulasi ini bukan prediksi penurunan produksi atau perubahan harga.',
    'See the passage →': 'Lihat selat →',
    'Your watchlist': 'Daftar pantau Anda',
    'Storage unavailable. Changes last only in this tab.':
      'Penyimpanan tidak tersedia. Perubahan hanya berlaku di tab ini.',
    'Views you save stay in this browser. Anyone using this browser profile can see them.':
      'Tampilan tersimpan di peramban ini. Siapa pun yang memakai profil peramban ini dapat melihatnya.',
    'Open a topic or place and choose ☆ Watch to save it here.':
      'Buka topik atau wilayah, lalu pilih ☆ Simpan untuk menambahkannya ke sini.',
    Remove: 'Hapus',
    Profile: 'Profil',
    'This tab only': 'Hanya di tab ini',
    'These counts reset on reload. Worlens sends no activity or watchlist data to a server.':
      'Hitungan diulang saat halaman dimuat ulang. Worlens tidak mengirim aktivitas atau daftar pantau ke server.',
    'Clear watchlist and activity': 'Hapus daftar pantau dan aktivitas',
    '40 views saved. Remove a view to add another.':
      'Sudah ada 40 tampilan. Hapus satu untuk menambah yang lain.',
    'Share this view': 'Bagikan tampilan ini',
    'Open this link to see the same topic, year and selection.':
      'Buka tautan ini untuk melihat topik, tahun, dan pilihan yang sama.',
    'View link': 'Tautan tampilan',
    'Copy link': 'Salin tautan',
    'Copied.': 'Berhasil disalin.',
    'Link selected. Copy it using your browser.': 'Tautan dipilih. Salin lewat peramban Anda.',
    'Save this view': 'Simpan tampilan ini',
    'Open a saved view': 'Buka tampilan tersimpan',
    'Keep this code and the atlas file together.': 'Simpan kode ini bersama berkas atlas.',
    'Paste an Atlas or Oil view code.': 'Tempel kode tampilan Atlas atau Oil.',
    'View code': 'Kode tampilan',
    'Copy code': 'Salin kode',
    'Open view': 'Buka tampilan',
    'Code selected. Use your browser’s Copy command.':
      'Kode dipilih. Gunakan perintah Salin pada peramban.',
    'Invalid view code.': 'Kode tampilan tidak valid.',
    'Compare periods': 'Bandingkan periode',
    From: 'Dari',
    To: 'Hingga',
    'From period': 'Periode awal',
    'To period': 'Periode akhir',
    'Only periods with data for both endpoints are available. Figures use the original measure, before rounding. This comparison does not establish cause.':
      'Hanya periode dengan data awal dan akhir yang tersedia. Angka memakai satuan asli sebelum pembulatan. Perbandingan ini tidak menjelaskan sebabnya.',
    'Choose an end period after the beginning.': 'Pilih periode akhir setelah periode awal.',
    'no percentage from zero': 'persentase dari nol tidak terdefinisi',
    'Dated observations, not live.': 'Data historis, bukan data waktu nyata.',
    'Dated observations, not live. Source links open online. Calculations precede display rounding.':
      'Data historis, bukan data waktu nyata. Tautan sumber memerlukan internet. Penghitungan dilakukan sebelum pembulatan.',
    'Natural Earth 5.1.2 · present-day reference outlines, not a position on borders. Use search for small islands.':
      'Natural Earth 5.1.2 · Garis batas masa kini hanya sebagai acuan, bukan pernyataan sikap atas perbatasan. Gunakan pencarian untuk pulau kecil.',
    Car: 'Mobil',
    Motorbike: 'Motor',
    Truck: 'Truk',
    Pools: 'Kolam',
    Tank: 'Tangki',
    litres: 'liter',
    Efficiency: 'Efisiensi',
    Distance: 'Jarak',
    'km/day': 'km/hari',
    Example: 'Contoh',
    'U.S. refinery yields': 'hasil pengilangan di AS',
    'lower estimate': 'perkiraan bawah',
    'Days per tank ↓': 'Hari per tangki ↓',
    'Hide details ↑': 'Tutup rincian ↑',
    About: 'Sekitar',
    'Volume only': 'Hanya volume',
    'no refining': 'tanpa pengilangan',
    'Imagine a pool 50 m long, 25 m wide and 2 m deep. It holds 2.5 million litres.':
      'Bayangkan kolam sepanjang 50 m, lebar 25 m, dan kedalaman 2 m. Kapasitasnya 2,5 juta liter.',
    'This is a petrol estimate, not actual fuel output. Refineries also make diesel and jet fuel. Local yields vary.':
      'Ini perkiraan jumlah bensin, bukan produksi BBM aktual. Kilang juga menghasilkan solar dan avtur. Hasil tiap kilang berbeda.',
    'Assumes all the U.S. distillate yield is used as diesel. Some is used for heating. Local yields vary.':
      'Diandaikan seluruh hasil distilasi di AS menjadi solar. Sebagian sebenarnya dipakai untuk pemanas. Hasil tiap kilang berbeda.',
    'These are adjustable examples, not measured driving habits.':
      'Contoh ini bisa disesuaikan dan bukan hasil pengukuran kebiasaan berkendara.',
    'These are approximate full-tank equivalents, not actual vehicles supplied. The example applies U.S. crude yields to the full volume including lease condensate.':
      'Ini perkiraan jumlah pengisian tangki penuh, bukan jumlah kendaraan yang dipasok. Contoh ini menerapkan tingkat hasil pengilangan minyak mentah di AS pada seluruh volume termasuk kondensat di lapangan.',
    'Check the inputs to see the estimate.': 'Periksa isian untuk melihat perkiraan.',
    'Annual average daily crude oil production, including lease condensate. Calculations use unrounded EIA values. Displayed figures are rounded.':
      'Rata-rata produksi harian minyak mentah selama setahun, termasuk kondensat di lapangan. Penghitungan memakai angka EIA sebelum pembulatan. Angka yang ditampilkan sudah dibulatkan.',
    '1 barrel = 42 U.S. gallons × 3.785412 ≈ 159 litres. [2][3]':
      '1 barel = 42 galon AS × 3,785412 ≈ 159 liter. [2][3]',
    'Crude litres per day ÷ (50 × 25 × 2 × 1,000 litres) = pool volumes per day.':
      'Liter minyak mentah per hari ÷ (50 × 25 × 2 × 1.000 liter) = volume kolam per hari.',
    'Less than 1': 'Kurang dari 1',
    'Imagine the scale': 'Bayangkan skalanya',
    'Seats in one stadium': 'Kursi per stadion',
    'A size comparison, not people at an event.':
      'Perbandingan skala, bukan jumlah penonton suatu acara.',
    'Kilograms per load': 'Kilogram per muatan',
    'A weight comparison, not a shipment estimate.':
      'Perbandingan berat, bukan perkiraan pengiriman.',
    'Dollars per project': 'Dolar per proyek',
    'Output is not money available to spend.':
      'Nilai produksi bukan dana yang tersedia untuk dibelanjakan.',
    'Enter a number from 1 to 1,000,000,000.': 'Masukkan angka dari 1 hingga 1.000.000.000.',
    'Why did production fall?': 'Mengapa produksi turun?',
    'In 2024, Indonesia’s energy ministry pointed to older fields and a shortage of new discoveries to replace lost output. [4]':
      'Pada 2024, Kementerian ESDM menyebut lapangan minyak yang menua dan kurangnya penemuan baru untuk menggantikan produksi yang hilang. [4]',
    'In its 2025 review of the 2024 decline, the EIA also cited limited exploration and uncertainty about oil and gas policy. [5]':
      'Dalam tinjauan tahun 2025 tentang penurunan pada 2024, EIA juga menyebut terbatasnya eksplorasi dan ketidakpastian kebijakan minyak dan gas. [5]',
    'These sources don’t assign a share of the drop to each factor or explain the small change in 2025.':
      'Kedua sumber ini tidak merinci besarnya pengaruh setiap faktor atau menjelaskan perubahan kecil pada 2025.',
    'These sources don’t assign a share of the drop to each factor.':
      'Kedua sumber ini tidak merinci besarnya pengaruh setiap faktor.',
    'The figures show when output changed. No source explaining the cause for this period is included.':
      'Angka ini menunjukkan kapan produksi berubah. Tidak ada sumber yang menjelaskan penyebabnya untuk periode ini.',
    'What changed?': 'Apa yang berubah?',
    'Average barrels per day [1]': 'Rata-rata barel per hari [1]',
    '2020 baseline': 'Acuan 2020',
    'Zero in 2020': 'Nol pada 2020',
    'From zero': 'Dari nol',
    '2020 is the first available year.': 'Data tersedia mulai 2020.',
    'A percentage change from zero would require dividing by zero, so only raw volumes are compared.':
      'Persentase perubahan dari nol memerlukan pembagian dengan nol. Karena itu, hanya volume yang dibandingkan.',
    'The two years have the same reported daily average.':
      'Rata-rata harian yang dilaporkan sama untuk kedua tahun.',
    'This is the first year in the snapshot. Select a later year to compare it with 2020.':
      'Ini tahun pertama dalam edisi ini. Pilih tahun berikutnya untuk membandingkannya dengan 2020.',
    'than in 2020.': 'dibandingkan 2020.',
    'had already happened by 2022.': 'sudah terjadi hingga 2022.',
    'Why a smaller share?': 'Mengapa pangsanya mengecil?',
    'Why a larger share?': 'Mengapa pangsanya membesar?',
    'Why the same share?': 'Mengapa pangsanya tetap?',
    'In 2020, the share was': 'Pada 2020, pangsanya sebesar',
    'What’s the world share?': 'Berapa pangsanya di dunia?',
    'Who counts as a producer?': 'Siapa yang dihitung sebagai produsen?',
    'Who makes up the top three?': 'Siapa tiga produsen terbesar?',
    'How is rank calculated?': 'Bagaimana peringkat dihitung?',
    'Nearby in the ranking': 'Peringkat terdekat',
    'Only positive production earns a rank. The source reports zero here, not a missing value.':
      'Hanya produksi positif yang mendapat peringkat. Sumber melaporkan nol, bukan data yang tidak tersedia.',
    'Rank = 1 + the number of producers with strictly higher unrounded output. Ties share a rank. Switching to world share does not change the order.':
      'Peringkat = 1 + jumlah produsen dengan produksi lebih tinggi sebelum pembulatan. Nilai yang sama mendapat peringkat sama. Urutan tidak berubah saat melihat pangsa dunia.',
    'places on the globe': 'wilayah di globe',
    'Missing means we don’t have a value. Zero means the source reported zero. Browse either group under “By country”.':
      'Tanpa data berarti tidak ada angka yang tersedia. Nol berarti sumber melaporkan nol. Lihat kedua kelompok di bagian “Per negara”.',
    'Count places with output greater than zero, before rounding. This is coverage in this snapshot, not a count of sovereign states.':
      'Hitung wilayah dengan produksi di atas nol sebelum pembulatan. Ini cakupan edisi ini, bukan jumlah negara berdaulat.',
    'How big is the gap?': 'Berapa selisihnya?',
    'Both reported the same daily average.': 'Keduanya melaporkan rata-rata harian yang sama.',
    'This difference does not tell us how much oil the two countries traded or why their production differs.':
      'Selisih ini tidak menunjukkan berapa banyak minyak yang diperdagangkan antara kedua negara atau mengapa produksinya berbeda.',
    'How to read this map': 'Cara membaca peta',
    'Share of the world': 'Pangsa dunia',
    'Comparing the two': 'Perbandingan keduanya',
    'These observations show when the change occurred. No verified cause is attached to this period.':
      'Data ini menunjukkan kapan perubahan terjadi. Tidak ada penjelasan terverifikasi tentang penyebabnya untuk periode ini.',
    'The difference between two percentage readings is measured in percentage points.':
      'Selisih dua angka persentase diukur dalam poin persentase.',
    'A percentage change from zero is undefined; the absolute difference is shown.':
      'Persentase perubahan dari nol tidak terdefinisi. Yang ditampilkan adalah selisih absolut.',
    'The absolute difference avoids a misleading percentage across negative values.':
      'Selisih absolut digunakan agar persentase dengan nilai negatif tidak menyesatkan.',
    'Indonesia’s share': 'Pangsa Indonesia',
    'People × output per person': 'Jumlah penduduk × produksi per orang',
    'Read →': 'Baca →',
    'Dated snapshot': 'Data historis',
    'International Energy Statistics · Annual average daily crude oil production, including lease condensate. This is not total petroleum liquids, consumption, reserves or trade.':
      'International Energy Statistics · Rata-rata produksi harian minyak mentah selama setahun, termasuk kondensat di lapangan. Bukan total cairan minyak bumi, konsumsi, cadangan, atau perdagangan.',
    'Snapshot: 25 Dec 2026 UTC. Historical estimates can change. Trends describe observations, not causes.':
      'Data per 25 Desember 2026 UTC. Perkiraan historis dapat berubah. Tren menggambarkan pengamatan, bukan penyebabnya.',
    'Geography: Natural Earth 5.1.2 via @cublya/world-atlas (50m). Outlines are for navigation and do not imply a position on borders. Use search for small islands.':
      'Geografi: Natural Earth 5.1.2 melalui @cublya/world-atlas (50m). Garis batas hanya untuk navigasi, bukan pernyataan sikap atas perbatasan. Gunakan pencarian untuk pulau kecil.',
    'EIA thousand barrels per day × 1,000. World share uses the EIA world total for the same year. M means million. Ranks use unrounded positive output and ties share rank.':
      'Angka EIA dalam ribu barel per hari × 1.000. Pangsa dunia memakai total dunia EIA pada tahun yang sama. Singkatan jt berarti juta. Peringkat memakai produksi positif sebelum pembulatan. Nilai sama mendapat peringkat sama.',
    'No series available.': 'Tidak ada seri data.',
    '<0.1': '<0,1',
    '0.1–<1': '0,1–<1',
  }
  function idLabel(text: string) {
    return Object.hasOwn(idLabels, text) ? idLabels[text] : text
  }
  function languageTopic(t: Topic) {
    return isIndonesian()
      ? [idLabel(t.title), idLabel(groups[t.group]), idLabel(t.definition)].join(' ')
      : ''
  }
  // Match the complete published product scope. If a pack changes its wording,
  // retain the original rather than dropping new exclusions or qualifiers.
  function idTradeDefinition(f: ProductLabel) {
    const qualifications = new Map([
      ['', ''],
      ['Excludes nickel mattes.', 'Tidak termasuk matte nikel.'],
      [
        'Includes manufactured coal fuels; excludes lignite.',
        'Termasuk bahan bakar olahan dari batu bara, tidak termasuk lignit.',
      ],
      [
        'Including agglomerated lignite; excludes jet.',
        'Termasuk lignit yang dipadatkan, tidak termasuk batu jet.',
      ],
      [
        'Includes crude oils from bituminous minerals, not refined fuels.',
        'Termasuk minyak mentah dari mineral beraspal, bukan bahan bakar hasil pengilangan.',
      ],
      ['Excludes roasted iron pyrites.', 'Tidak termasuk pirit besi yang dipanggang.'],
      [
        'Crude or refined, not chemically modified.',
        'Mentah atau dimurnikan, tanpa modifikasi kimia.',
      ],
    ])
    const method =
      '2024 exporter to importer, reconciled FOB value in current USD. Shares use all recorded partners for this product and direction, including unmapped partners. Provisional; not physical supply or consumption.'
    if (!f.definition.startsWith(f.title + ' ') || !f.definition.endsWith(method)) return null
    const scope = f.definition
      .slice(f.title.length + 1, -method.length)
      .trim()
      .match(/^(\(HS 2022: \d{6}(?:, \d{6})*\)\.) *(.*)$/)
    if (!scope || !qualifications.has(scope[2])) return null
    return [
      f.titleId,
      scope[1],
      qualifications.get(scope[2]),
      'Perdagangan dari eksportir ke importir pada 2024 berdasarkan nilai FOB yang telah direkonsiliasi dalam dolar AS pada harga berlaku. Pangsa dihitung dari semua mitra yang tercatat untuk produk dan arah perdagangan ini, termasuk yang tidak dipetakan. Data sementara, bukan ukuran pasokan fisik atau konsumsi.',
    ]
      .filter(Boolean)
      .join(' ')
  }
  const tradeDefinitions = new Map(tradeProducts.map((f) => [f.definition, idTradeDefinition(f)]))
  const compoundTitles = new Set(all.map((t) => t.title).filter((title) => title.includes(' · ')))
  const idUnits = new Set([
    ...all.map((t) => t.unit),
    'barrels per day',
    'barrels/day',
    'percentage points',
  ])
  const localPlaceNames = new Set<string>()
  const idDate = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', dateStyle: 'long' })
  function idPart(text: string): string {
    if (Object.hasOwn(idLabels, text)) return idLabels[text]
    if (/^The global picture\s+\//.test(text))
      return text.replace('The global picture', 'Gambaran dunia')
    // Avoid running sentence patterns on every country and compact number in long lists.
    if (
      text.length > 700 ||
      /^-?[\d\s+−.,%≥<>–#]+(?:rb|jt|M|T)?$/.test(text) ||
      localPlaceNames.has(text)
    )
      return text
    if (/^\d{4}-\d{2}-\d{2}$/.test(text) && Number.isFinite(Date.parse(text)))
      return idDate.format(Date.parse(text))
    // The reader emits the same unit after a value, a subtraction, a pair of
    // endpoints or a quiz answer. Match only those numeric slots, never prose.
    const reading = text.match(
      /^(.*\d(?:\s(?:rb|jt|M|T))?) ([^().]+?)( since \d{4}|\)\.|\.(?: Same measure and period\. This difference is not a flow between the countries\.)?)?$/,
    )
    if (reading && idUnits.has(reading[2]) && /^(?:[+−<\d-]|[^:]+: [−+<\d-])/.test(reading[1])) {
      const [, value, unit, suffix = ''] = reading
      text = value + ' ' + idLabel(unit) + suffix
    }
    const scale = (value: string) =>
      value.replace(
        /(\d) (billion|million)\b/g,
        (_, n, magnitude) => n + (magnitude === 'billion' ? ' miliar' : ' juta'),
      )
    const movement = text.match(
      /^\. Since then, local output (fell|rose|was unchanged)( \([^)]+\))?, while world output (fell|rose|was unchanged)( \([^)]+\))\.$/,
    )
    if (movement) {
      const verb: Record<string, string> = { fell: 'turun', rose: 'naik', 'was unchanged': 'tetap' }
      const [, local, rate, global, total] = movement
      return `. Sejak itu, produksi setempat ${verb[local]}${rate || ''}, sedangkan produksi dunia ${verb[global]}${total}.`
    }
    const conflict =
      ' Linked countries identify the government side, not every participant or the location of fighting. This is not a live map.'
    if (text.endsWith(conflict))
      return (
        idLabel(text.slice(0, -conflict.length)) +
        ' Negara yang ditandai menunjukkan pihak pemerintah, bukan semua pihak yang terlibat atau lokasi pertempuran. Peta ini tidak menampilkan situasi secara langsung.'
      )
    const reference = text.match(/^(<?[−+\d.,-]+) (.+?)\. (.+)$/)
    if (reference && idUnits.has(reference[2]))
      return `${reference[1]} ${idLabel(reference[2])}. ${idPart(reference[3])}`
    const release = text.match(
      /^(World Development Indicators|Global Findex Database), release (\d{4}-\d{2}-\d{2})\. Missing observations are not zero\.(.*)$/,
    )
    if (release) {
      const notes = release[3]
        .trim()
        .split(/(?<=\.) /)
        .map(idLabel)
      return [
        `${release[1]} terbitan ${idPart(release[2])}. Data yang tidak tersedia bukan berarti nol.`,
        ...notes,
      ]
        .join(' ')
        .trim()
    }
    const scope = text.match(
      /^WDI release (\d{4}-\d{2}-\d{2})\. Annual observations; missing values are not zero\.(?: World series ends in (\d{4})\.)?$/,
    )
    if (scope)
      return `WDI terbitan ${idPart(scope[1])}. Data tahunan. Data yang tidak tersedia bukan berarti nol.${scope[2] ? ` Data dunia berakhir pada ${scope[2]}.` : ''}`
    if (text.includes('countries and territories have a linked record for this view.')) {
      return text
        .replace(
          /^(\d+) higher readings \+ 1\. Equal values share a rank\. /,
          '$1 angka lebih tinggi + 1. Nilai yang sama mendapat peringkat sama. ',
        )
        .replace(
          /(\d+) of (\d+) countries and territories have a linked record for this view\. The others are not counted as zero\. /,
          '$1 dari $2 negara dan wilayah memiliki catatan untuk tampilan ini. Sisanya tidak dianggap nol. ',
        )
        .replace(
          'Colors show coverage, not a ranking. Compare periods within one country only.',
          'Warna menunjukkan cakupan, bukan peringkat. Bandingkan periode hanya untuk negara yang sama.',
        )
        .replace('This is not a ranking.', 'Ini bukan peringkat.')
        .replace(
          'The color cutoffs stay fixed across years. They use quartiles of distinct nonzero values from all years. Bars use absolute magnitude.',
          'Batas warna tetap sama setiap tahun. Batas ini ditentukan dari kuartil nilai unik selain nol dari semua tahun. Panjang batang menunjukkan nilai absolut.',
        )
        .replace(
          'The colors group distinct nonzero values by ordered quarters of the scale; the cutoffs change with the period. Bars use absolute magnitude.',
          'Warna mengelompokkan nilai unik selain nol menjadi empat bagian sesuai urutannya. Batas tiap kelompok berubah menurut periode. Panjang batang menunjukkan nilai absolut.',
        )
    }
    return text
      .replace(/^World aggregate\. /, 'Total dunia. ')
      .replace(/^World: /, 'Dunia: ')
      .replace(/^([\d.,<]+) b\/d$/, '$1 barel/hari')
      .replace(
        /^Both reported the same daily production in (\d{4})\.$/,
        'Keduanya melaporkan produksi harian yang sama pada $1.',
      )
      .replace(
        /^than (.+)\. The gap in world share was (.+) percentage points\.$/,
        'daripada $1. Selisih pangsa dunia sebesar $2 poin persentase.',
      )
      .replace(
        /^(.+) barrels\/day\. Divide the unrounded difference by (.+) and multiply by 100 to compare shares\.$/,
        '$1 barel/hari. Bagi selisih sebelum pembulatan dengan $2 lalu kalikan dengan 100 untuk membandingkan pangsa.',
      )
      .replace(
        /^For every (.+) barrels produced worldwide, (.+) accounted for none in (\d+)\.$/,
        (_, n, place, y) =>
          `Dari setiap ${n.replaceAll(',', '.')} barel yang diproduksi dunia pada ${y}, tidak ada yang berasal dari ${place}.`,
      )
      .replace(/^(.+) of the drop$/, '$1 dari penurunan')
      .replace(
        /^had already happened by 2022\. Output then barely changed from 2024 to 2025, falling by about (.+) barrels a day\.$/,
        'sudah terjadi hingga 2022. Dari 2024 ke 2025, produksi hampir tidak berubah, hanya turun sekitar $1 barel per hari.',
      )
      .replace(
        /^Daily drop: (.+) barrels\. Rounding the two inputs first can shift the result by one barrel\.$/,
        'Penurunan harian: $1 barel. Jika kedua angka dibulatkan lebih dahulu, hasilnya bisa berbeda satu barel.',
      )
      .replace(/^Share of the drop by 2022: /, 'Porsi penurunan hingga 2022: ')
      .replace(/^(.+) fewer barrels a day$/, '$1 barel lebih sedikit per hari')
      .replace(/^(.+) more barrels a day$/, '$1 barel lebih banyak per hari')
      .replace(/^(.+) of world output$/, '$1 dari produksi dunia')
      .replace(
        /^For every (.+) barrels produced worldwide, (.+) accounted for about$/,
        (_, n, country) =>
          `Dari setiap ${n.replaceAll(',', '.')} barel yang diproduksi dunia, ${country} menyumbang sekitar`,
      )
      .replace(/^in (\d{4})\.$/, 'pada $1.')
      .replace(/^(\d+) producers$/, '$1 produsen')
      .replace(/^(.+) from three producers$/, '$1 dari tiga produsen')
      .replace(
        /^Of every 100 barrels in (\d+), about (\d+) came from these three countries\.$/,
        'Dari setiap 100 barel pada $1, sekitar $2 berasal dari ketiga negara ini.',
      )
      .replace(/^All others combined: /, 'Gabungan produsen lainnya: ')
      .replace(
        /^Add the three largest daily averages\. Divide that total by world production for (\d+)\.$/,
        'Jumlahkan tiga rata-rata harian tertinggi, lalu bagi dengan produksi dunia pada $1.',
      )
      .replace(
        /^These countries and territories reported some crude output in (\d+)\. Even a very small positive amount counts\.$/,
        'Negara dan wilayah ini melaporkan produksi minyak mentah pada $1. Produksi sekecil apa pun tetap dihitung jika di atas nol.',
      )
      .replace(/^− (\d+) without this series$/, '− $1 tanpa data ini')
      .replace(/^− (\d+) reporting zero$/, '− $1 melaporkan nol')
      .replace(/^= (\d+) with positive output$/, '= $1 dengan produksi positif')
      .replace(
        /^(No producer|One producer|\d+ producers) reported higher output in (\d+)\.$/,
        (_, who, year) =>
          `${who === 'No producer' ? 'Tidak ada produsen' : who === 'One producer' ? 'Satu produsen' : who.split(' ')[0] + ' produsen'} yang melaporkan produksi lebih tinggi pada ${year}.`,
      )
      .replace(
        /^(?:(\d+) producers? had higher output\. )?This measures production, not reserves, exports or consumption\.$/,
        (_, n) =>
          (n ? `${n} produsen memiliki produksi lebih tinggi. ` : '') +
          'Angka ini mengukur produksi, bukan cadangan, ekspor, atau konsumsi.',
      )
      .replace(
        /^Share = local output divided by the world total for the same year, multiplied by 100\.(?: The difference from 2020 is (.+) percentage points\.)?$/,
        (_, n) =>
          'Pangsa = produksi setempat dibagi total dunia pada tahun yang sama, lalu dikalikan 100.' +
          (n ? ` Selisih dari 2020 sebesar ${n} poin persentase.` : ''),
      )
      .replace(
        /^Their shares of world output differed by (.+) percentage points\.$/,
        'Selisih pangsa produksi dunia keduanya sebesar $1 poin persentase.',
      )
      .replace(
        /^(.+) produced more than (.+) in (\d+)\.$/,
        'Produksi $1 lebih besar daripada $2 pada $3.',
      )
      .replace(/^Gap: /, 'Selisih: ')
      .replace(/^Green: /, 'Hijau: ')
      .replace(/^Copper: /, 'Tembaga: ')
      .replace(/^Difference ÷ /, 'Selisih ÷ ')
      .replace(/^Largest observed step: /, 'Perubahan terbesar yang teramati: ')
      .replace(/^(.+) worldwide × 100 ≈$/, '$1 di dunia × 100 ≈')
      .replace(
        /^Both observations use (.+) in (.+)\. This is a share of the published world figure, not just the listed places\.$/,
        (_, unit, y) =>
          `Kedua angka memakai satuan ${idLabel(unit)} pada ${y}. Pangsa ini memakai angka dunia yang diterbitkan, bukan hanya wilayah yang tercantum.`,
      )
      .replace(
        /\. Same measure and period\. This difference is not a flow between the countries\.$/,
        '. Ukuran dan periodenya sama. Selisih ini bukan arus antarnegara.',
      )
      .replace(
        /^(.+) residents, regardless of citizenship\.(?: About (.+) out of every 1,000 people worldwide lived here\.)?$/,
        (_, n, share) =>
          `${n} penduduk, tanpa membedakan kewarganegaraan.` +
          (share ? ` Sekitar ${share} dari setiap 1.000 penduduk dunia tinggal di sini.` : ''),
      )
      .replace(
        /^(.+) residents ≈ (.+) of output per resident\. Not income paid to each person\.$/,
        '$1 penduduk ≈ $2 nilai produksi per penduduk. Bukan pendapatan yang dibayarkan kepada setiap orang.',
      )
      .replace(
        /^Spread across 365 days, that’s about (.+) of output per resident per day\. Not a daily wage\.$/,
        'Jika dibagi rata selama 365 hari, nilai produksi per penduduk sekitar $1 per hari. Ini bukan upah harian.',
      )
      .replace(
        /^(.+) per 100 of the defined base, or (.+) per unit\. The base is defined below\.$/,
        '$1 per 100 satuan dasar atau $2 per satuan. Lihat definisi dasar perhitungan di bawah.',
      )
      .replace(
        /^(.+) tonnes worldwide ≈ (.+) of mined nickel content in (\d+)\.$/,
        '$1 ton di seluruh dunia ≈ $2 dari kandungan nikel yang ditambang pada $3.',
      )
      .replace(
        /^In 2024, demand from new and existing processing plants pushed up mine output, according to USGS\. That explains part of the history, not how much each factor contributed to the (\d+) share\.$/,
        'Menurut USGS, permintaan dari pabrik pengolahan baru dan lama mendorong produksi tambang pada 2024. Informasi ini memberi konteks, tetapi tidak menunjukkan besarnya pengaruh setiap faktor terhadap pangsa tahun $1.',
      )
      .replace(/^(.+) people × /, '$1 jiwa × ')
      .replace(
        /^(.+) had fewer residents but enough extra output per person to outweigh the difference in population\.$/,
        'Penduduk $1 lebih sedikit, tetapi produksi per orangnya cukup tinggi untuk mengimbangi selisih jumlah penduduk.',
      )
      .replace(
        /^Current US dollars, (.+)\. GDP per resident here is GDP divided by population, not a paycheck or a measure of how evenly income is shared\. Exchange rates also affect dollar comparisons\.$/,
        'Dolar AS pada harga berlaku, $1. PDB per orang adalah PDB dibagi jumlah penduduk, bukan gaji atau ukuran pemerataan pendapatan. Kurs juga memengaruhi perbandingan dalam dolar.',
      )
      .replace(
        /Snapshot: 25 Dec 2026 UTC\. Sources open online\.$/,
        'Data per 25 Desember 2026 UTC. Tautan sumber memerlukan internet.',
      )
      .replace(
        /^(\d+): (\d+) producers, (\d+) reported zeros and (\d+) without a matching series across (\d+) countries and territories\. Zero is not the same as missing\.$/,
        '$1: dari $5 negara dan wilayah, $2 produsen, $3 melaporkan nol dan $4 tidak memiliki seri yang sesuai. Nol tidak sama dengan tanpa data.',
      )
      .replace(/^Source: /, 'Sumber: ')
      .replace(/^Correct\. (.+) had the higher reading\.$/, 'Benar. Nilai $1 lebih tinggi.')
      .replace(/^The higher reading was for (.+)\.$/, 'Nilai yang lebih tinggi tercatat di $1.')
      .replace(
        /^(\d+) correct out of (\d+) this session\.$/,
        '$1 dari $2 jawaban benar pada sesi ini.',
      )
      .replace(
        /^20\.9 million × (\d+) days? × (\d+)% not rerouted$/,
        '20,9 juta × $1 hari × $2% yang tidak dialihkan',
      )
      .replace(/^(\d+) topics opened$/, '$1 topik dibuka')
      .replace(/^(\d+) correct out of (\d+) quiz answers\.$/, '$1 dari $2 jawaban kuis benar.')
      .replace(/^Remove view (\d+)$/, 'Hapus tampilan $1')
      .replace(
        /^(.+) of crude oil on an average day in (\d{4})\.$/,
        '$1 minyak mentah rata-rata per hari pada $2.',
      )
      .replace(
        /^of crude oil on an average day in (\d{4})\.$/,
        'minyak mentah rata-rata per hari pada $1.',
      )
      .replace(
        /^Reported zero for (\d+)\. No crude output in this series means no fuel equivalent\. It does not mean there was no fuel use or no imported oil\.$/,
        'Produksi pada $1 dilaporkan nol sehingga tidak ada nilai setara BBM. Ini bukan berarti tidak ada konsumsi BBM atau impor minyak.',
      )
      .replace(
        /^full (.+)-litre tanks of (petrol|diesel)$/,
        (_, n, fuel) =>
          `pengisian penuh tangki ${fuel === 'petrol' ? 'bensin' : 'solar'} berkapasitas ${n} liter`,
      )
      .replace(/^Each symbol ≈ (.+) tank fills$/, 'Tiap simbol ≈ $1 pengisian tangki')
      .replace(
        /^Enter (.+) from (.+) to (.+), up to three decimals\.$/,
        (_, field, lo, hi) =>
          `Masukkan nilai ${field} dari ${lo.replace('.', ',')} sampai ${hi}, maksimal tiga angka di belakang koma.`,
      )
      .replace(
        /^One tank ≈ (.+) (days|hours|minutes)$/,
        (_, n, u: 'days' | 'hours' | 'minutes') =>
          `Satu tangki ≈ ${n} ${{ days: 'hari', hours: 'jam', minutes: 'menit' }[u]}`,
      )
      .replace(/^(.+) km per tank at (.+) km\/day\.$/, '$1 km per tangki jika menempuh $2 km/hari.')
      .replace(
        /^One day’s estimated fuel could cover one day of driving for roughly (.+) vehicles at these settings\.$/,
        (_, n) =>
          `Dengan asumsi ini, perkiraan BBM sehari cukup untuk perjalanan sehari sekitar ${scale(n)} kendaraan.`,
      )
      .replace(
        /^For each barrel, use (.+) U\.S\. gallons of (petrol|distillate)\. Multiply by daily barrels and 3\.785412 litres per gallon\. \[2\]\[3\]$/,
        (_, n, fuel) =>
          `Tiap barel menghasilkan ${n} galon AS ${fuel === 'petrol' ? 'bensin' : 'distilat'}. Kalikan dengan jumlah barel harian dan 3,785412 liter per galon. [2][3]`,
      )
      .replace(/^(.+) thousand barrels\/day × 1,000 ≈$/, '$1 ribu barel/hari × 1.000 ≈')
      .replace(
        /^(.+) litres ÷ (.+) litres per tank\.$/,
        (_, v, n) => `${scale(v)} liter ÷ ${n} liter per tangki.`,
      )
      .replace(
        /^Days per tank = (.+) km\/day\. Vehicle-days = fuel litres × km\/L ÷ daily km\.$/,
        'Hari per tangki = $1 km/hari. Hari-kendaraan = liter BBM × km/L ÷ km per hari.',
      )
      .replace(/^(.+ ≈ \S+) household-years$/, '$1 rumah tangga selama satu tahun')
      .replace(/^(\S+) pools$/, (_, n) => `${n.replace('<0.01', '<0,01')} kolam`)
      .replace(/^([\d.,]+) litres$/, '$1 liter')
      .replace(
        /^(\S+) (million|billion)( litres)?$/,
        (_, n, scale, unit) =>
          `${n} ${scale === 'million' ? 'juta' : 'miliar'}${unit ? ' liter' : ''}`,
      )
      .replace(
        /^(.*) (stadiums|loads|projects)$/,
        (_, result, unit: 'stadiums' | 'loads' | 'projects') =>
          result + ' ' + { stadiums: 'stadion', loads: 'muatan', projects: 'proyek' }[unit],
      )
      .replace(/^All (\d+) topics →$/, 'Semua topik ($1) →')
      .replace(/^(\d+) place profiles →$/, 'Profil wilayah ($1) →')
      .replace(/^Watchlist \((\d+)\)$/, 'Daftar pantau ($1)')
      .replace(/^(\d+) results$/, '$1 hasil')
      .replace(/^(\d+) places across periods$/, '$1 wilayah lintas periode')
      .replace(/^(\d+) places$/, '$1 wilayah')
      .replace(/^More topics for (.+)$/, 'Topik lain untuk $1')
      .replace(/^(.+)  \/  Atlas$/, (_, group) => idLabel(group) + ' / Atlas')
      .replace(/^dated readings$/, 'data historis')
      .replace(/^Below /, 'Di bawah ')
      .replace(/^since /, 'sejak ')
      .replace(
        /^Show all (\d+)(?: (producers|places) ↓)?$/,
        (_, n, kind) => `Tampilkan semua (${n})${kind ? ' ↓' : ''}`,
      )
      .replace(/^Producers \(/, 'Produsen (')
      .replace(/^Zero output \(/, 'Produksi nol (')
      .replace(/^No data \(/, 'Tanpa data (')
      .replace(/^#(\d+) of (\d+) listed$/, 'Peringkat $1 dari $2')
      .replace(/^#(\d+) of (\d+) producers$/, 'Peringkat $1 dari $2 produsen')
      .replace(/^(\d{4}) average$/, 'Rata-rata $1')
      .replace(/^(.+) since (\d{4})$/, '$1 sejak $2')
      .replace(/^(.+) of world$/, '$1 dari total dunia')
      .replace(/^Explore (.+) →$/, 'Jelajahi $1 →')
      .replace(/^vs /, 'dengan ')
      .replace(/^The (.+), (.+) and (.+) produced$/, '$1, $2, dan $3 menghasilkan')
      .replace(/^In (\d{4}), (.+) produced$/, 'Pada $1, produksi $2')
      .replace(/^(.+) more barrels per day$/, 'lebih banyak $1 barel per hari')
      .replace(/^than (.+)\.$/, 'daripada $1.')
      .replace(
        /^No (.+) record for (.+) in (.+)\. This is not a zero\.$/,
        (_, what, where, when) =>
          `Data ${idLabel(what)} untuk ${where} pada ${when} tidak tersedia. Ini bukan berarti nol.`,
      )
      .replace(/^See (\d+) →$/, 'Lihat $1 →')
      .replace(
        /^First recorded onset: (.+)\. Activity can be intermittent\.$/,
        (_, date) =>
          `Awal konflik yang tercatat: ${idPart(date)}. Konflik dapat berlangsung terputus-putus.`,
      )
      .replace(
        /^Low to high estimates: (.+)\. These are sums of estimates, not a statistical confidence interval\.$/,
        'Perkiraan terendah hingga tertinggi: $1. Angka ini merupakan penjumlahan perkiraan, bukan selang kepercayaan statistik.',
      )
      .replace(/^Selected links for (.+):$/, 'Lintasan terkait $1:')
      .replace(/^magnitude (\d+)\.(\d+)$/, 'magnitudo $1,$2')
      .replace(
        /(\d+)\.(\d+)°([NSWE])/g,
        (_, x, y, dir: 'N' | 'S' | 'W' | 'E') =>
          `${x},${y}° ${{ N: 'LU', S: 'LS', W: 'BB', E: 'BT' }[dir]}`,
      )
  }
  function idText(text: string): string {
    if (Object.hasOwn(idLabels, text)) return idLabels[text]
    if (text.startsWith('· ')) return '· ' + idPart(text.slice(2))
    if (text.startsWith('Enter ') || text.startsWith('Source: ')) return idPart(text)
    if (text.startsWith('← ')) return '← ' + idLabel(text.slice(2))
    if (text.endsWith(' →') && Object.hasOwn(idLabels, text.slice(0, -2)))
      return idLabel(text.slice(0, -2)) + ' →'
    if (text.includes('The approximate center of this map outline is ')) {
      // The map caption is generated by Worlens, not a quoted archive field.
      text = text.replace(/^.+? · ([A-Z0-9]{3})\. The approximate center/, (prefix, code) => {
        const place = byID.get(code)
        return place ? `${name(place)} · ${code}. The approximate center` : prefix
      })
      return idPart(
        text
          .replace(
            'The approximate center of this map outline is ',
            'Perkiraan titik tengah wilayah pada peta ini adalah ',
          )
          .replace(
            'For islands and irregular borders, that point can fall offshore. It is not a capital or a population center.',
            'Untuk pulau atau wilayah berbatas tidak beraturan, titik ini bisa berada di laut. Titik ini tidak menunjukkan ibu kota atau pusat permukiman.',
          ),
      )
    }
    // A metric title may itself contain the same separator as the caption.
    const parts = text.split(' · ')
    const translated = []
    for (let i = 0; i < parts.length; i++) {
      const title = parts[i] + ' · ' + parts[i + 1]
      if (compoundTitles.has(title)) {
        translated.push(idLabel(title))
        i++
      } else translated.push(idPart(parts[i]))
    }
    return translated.join(' · ')
  }

  // The language is a reader preference, never part of a saved view's data.
  function installLanguage() {
    const key = 'worlens.language'
    const button = document.createElement('button')
    button.id = 'language'
    button.type = 'button'
    $('.tool').append(button)
    // Observe only while reading in Indonesian. Disconnect during our own writes;
    // translating text nodes in place preserves event handlers, focus and form values.
    const originals = new WeakMap<Node, Original>()
    const attributes: Attribute[] = ['aria-label', 'placeholder']
    function update(node: Element | Text, key: Attribute | 'data', value: string | null) {
      if (value === null) return
      const old = originals.get(node)?.[key]
      const source = old?.translated === value ? old.source : value
      const translated = isIndonesian()
        ? source.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, start, s, end) => start + idText(s) + end)
        : source
      if (translated === value) return
      const entry = originals.get(node) ?? {}
      entry[key] = { source, translated }
      originals.set(node, entry)
      if (node instanceof window.Text) node.data = translated
      else node.setAttribute(key, translated)
    }
    function translate(node: Node) {
      if (node instanceof window.HTMLElement && node.matches('#tradeBody p[lang]')) {
        const source = originals.get(node)?.definition || node.textContent
        const localized = isIndonesian() && tradeDefinitions.get(source)
        if (localized || originals.has(node)) {
          originals.set(node, { definition: source })
          node.textContent = localized || source
          node.lang = localized ? 'id' : 'en'
        }
        return
      }
      if (node instanceof window.Text) {
        if (
          node.data.trim() &&
          !node.parentElement?.closest(
            'pre,code,script,style,template,textarea,[contenteditable=true]',
          )
        )
          update(node, 'data', node.data)
        return
      }
      if (
        !(node instanceof window.Element) ||
        node.matches('script,style,template,pre,code,noscript,#language,[lang]')
      )
        return
      // Published earthquake titles, conflict issues and party names are verbatim.
      if (sample && node.matches('.entry h3, .entry h3 + small + p')) {
        node.setAttribute('lang', 'en')
        return
      }
      // Archive fields have their own reviewed translations or quoted originals.
      if (sample && node.matches('#background p, #background li')) return
      if (
        node.matches('a[href^="https:"]') &&
        !Object.hasOwn(idLabels, node.textContent) &&
        !/^(?:Source: |Population · \d{4} ↗$)/.test(node.textContent) &&
        !(node.firstChild && originals.has(node.firstChild))
      )
        return
      for (const key of attributes)
        if (node.hasAttribute(key)) update(node, key, node.getAttribute(key))
      for (const child of node.childNodes) translate(child)
    }
    function sourceNote(box: Element) {
      const note = box.querySelector('.source-language')
      if (!isIndonesian() || !box.querySelector('a[href^="https:"],pre,.entry')) {
        note?.remove()
      } else if (!note) {
        const label = document.createElement('small')
        label.className = 'source-language'
        const archive = box.querySelector('#background')
        const entry = box.querySelector('.entry')
        if (archive) {
          label.textContent = 'Sebagian kutipan arsip dan judul sumber tetap dalam bahasa Inggris.'
          archive.querySelector('.kicker')?.after(label)
        } else if (entry) {
          label.textContent =
            'Judul dan nama pihak dari sumber asli dipertahankan dalam bahasa Inggris.'
          entry.before(label)
        } else {
          label.textContent =
            'Judul sumber, atribusi, dan lisensi dapat ditampilkan dalam bahasa Inggris sesuai aslinya.'
          box.append(label)
        }
      }
    }
    const observer = new window.MutationObserver((changes) => {
      observer.disconnect()
      try {
        let checkContent = false,
          checkReader = false
        for (const change of changes) {
          if (
            !change.target.isConnected ||
            change.target === button ||
            change.target.parentElement === button
          )
            continue
          if (
            change.target instanceof window.Element &&
            change.target.closest(
              'pre,code,script,style,template,textarea,[contenteditable=true]',
            ) &&
            change.type !== 'attributes'
          )
            continue
          if (change.type === 'attributes') {
            const key = attributes.find((name) => name === change.attributeName)
            if (key && change.target instanceof window.Element && change.target.hasAttribute(key))
              update(change.target, key, change.target.getAttribute(key))
          } else if (change.type === 'characterData') translate(change.target)
          else {
            for (const node of change.addedNodes) if (node.isConnected) translate(node)
            if (
              change.target === content ||
              (change.target instanceof window.Element && change.target.id === 'tradeBody')
            )
              checkContent = true
            if (change.target === reader) checkReader = true
          }
        }
        if (checkContent) sourceNote(content)
        if (checkReader) sourceNote(reader)
      } finally {
        observe()
      }
    })
    function observe() {
      if (isIndonesian())
        observer.observe(document.body, {
          subtree: true,
          childList: true,
          characterData: true,
          attributeFilter: attributes,
        })
    }
    // These two Natural Earth features have no ISO alpha-2 code in the bundled map.
    const missingNames: Record<string, string> = { FRA: 'Prancis', NOR: 'Norwegia' }
    const englishNames = { ...names }
    const regions =
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames('id', { type: 'region', fallback: 'none' })
        : null
    function selectLanguage(lang: Language) {
      document.documentElement.lang = lang
      button.textContent = isIndonesian() ? 'EN' : 'ID'
      button.title = isIndonesian() ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'
      button.lang = isIndonesian() ? 'en' : 'id'
      button.setAttribute('aria-label', `${button.textContent} · ${button.title}`)
      observer.disconnect()
      localPlaceNames.clear()
      for (const place of places) {
        const localized =
          isIndonesian() &&
          (missingNames[place.id] ??
            (place.two && /^[A-Z]{2}$/.test(place.two) && regions?.of(place.two)))
        if (localized) names[place.id] = localized
        else if (Object.hasOwn(englishNames, place.id)) names[place.id] = englishNames[place.id]
        else delete names[place.id]
        localPlaceNames.add(name(place))
      }
      translate(document.body)
      sourceNote(reader)
      sourceNote(content)
      observe()
    }
    let lang = new URLSearchParams(location.search).get('lang')
    const reloadLanguage = history.state?.updateLanguage
    if (reloadLanguage === 'id' || reloadLanguage === 'en') lang = reloadLanguage
    if (lang !== 'id' && lang !== 'en') {
      try {
        lang = window.localStorage.getItem(key)
      } catch {
        /* Offline files may not have storage. */
      }
    }
    selectLanguage(lang === 'id' ? 'id' : 'en')
    button.onclick = () => {
      const next = isIndonesian() ? 'en' : 'id'
      const { opened, y } = late.atlasApi.state()
      selectLanguage(next)
      try {
        window.localStorage.setItem(key, next)
      } catch {
        /* Tab-only preference. */
      }
      const url = new URL(location.href)
      if (url.searchParams.has('lang') && location.protocol !== 'file:') {
        url.searchParams.set('lang', next)
        history.replaceState(history.state, '', url)
      }
      late.atlasApi.render()
      reader.querySelectorAll('details').forEach((el, i) => {
        el.open = !!opened[i]
      })
      scrollTo(0, y)
    }
  }
  installLanguage()

  return { idLabel, languageTopic, tradeDefinitions }
}
