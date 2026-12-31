import { constraints } from '../../domain/src/rank-challenge.ts'
// Original hypothetical exercises. Related atlas stories are further reading,
// never the source for a fictional country's numbers.
export type Pair = readonly [string, string]
export const ranks: Pair[] = [
  ['Explorer', 'Penjelajah'],
  ['Observer', 'Pengamat'],
  ['Analyst', 'Analis'],
  ['Strategist', 'Ahli strategi'],
  ['Specialist', 'Spesialis'],
  ['Expert', 'Pakar'],
]
export const fields: Pair[] = [
  ['Geography & territory', 'Geografi dan wilayah'],
  ['Economics & trade', 'Ekonomi dan perdagangan'],
  ['Energy & resources', 'Energi dan sumber daya'],
  ['International relations', 'Hubungan internasional'],
  ['Conflict & security', 'Konflik dan keamanan'],
  ['History & politics', 'Sejarah dan politik'],
  ['Evidence & reasoning', 'Bukti dan penalaran'],
]
function task(story: string, context: Pair, answer: Pair, distractor: Pair, reason: Pair) {
  return { story, context, answer, distractor, reason }
}
export type Task = ReturnType<typeof task>
export const placement = /* @__PURE__ */ buildPlacement()
function buildPlacement(): Task[] {
  return [
    task(
      'hormuz-week',
      [
        'Two oil suppliers ship through the same narrow strait. What risk do they share?',
        'Dua pemasok minyak melewati selat sempit yang sama. Apa risiko bersama mereka?',
      ],
      [
        'One closure could interrupt both deliveries',
        'Satu penutupan bisa menghambat kedua pengiriman',
      ],
      ['Two suppliers guarantee a second route', 'Dua pemasok menjamin adanya jalur kedua'],
      ['Trace the routes as well as the suppliers.', 'Telusuri jalur dan juga pemasoknya.'],
    ),
    task(
      'indonesia-nickel',
      [
        'A country mines most of a metal. Can we infer it makes most of the batteries?',
        'Suatu negara menambang sebagian besar suatu logam. Apakah negara itu pasti membuat sebagian besar baterai?',
      ],
      ['We need manufacturing data', 'Kita perlu data manufaktur'],
      ['Mining share determines battery output', 'Pangsa tambang menentukan produksi baterai'],
      [
        'Mining, refining and assembly can happen in different countries.',
        'Penambangan, pemurnian, dan perakitan bisa terjadi di negara berbeda.',
      ],
    ),
    task(
      'egypt-ukraine-grain',
      [
        'One buyer imports 80% of its wheat, another 20%. Which is more exposed to a global import ban, all else equal?',
        'Pembeli A mengimpor 80% gandumnya, B hanya 20%. Jika kondisi lain sama, siapa lebih rentan terhadap larangan impor global?',
      ],
      ['The 80% buyer', 'Pembeli A (80%)'],
      ['The 20% buyer', 'Pembeli B (20%)'],
      [
        'Compare the share of demand that depends on imports.',
        'Bandingkan porsi kebutuhan yang bergantung pada impor.',
      ],
    ),
    task(
      'cambodia-border',
      [
        'Two neighbors sign a pact to consult in a crisis. What can a third country count on?',
        'Dua negara bertetangga sepakat berkonsultasi saat krisis. Apa yang disepakati?',
      ],
      ['Talks between the neighbors', 'Perundingan kedua negara'],
      ['Automatic military assistance', 'Bantuan militer otomatis'],
      [
        'The wording defines the commitment. A promise to talk leaves the response open.',
        'Isi perjanjian menentukan kewajiban. Janji berunding masih membuka pilihan tindakan.',
      ],
    ),
    task(
      'china-gdp',
      [
        'Exports rose after a treaty. Demand also rose worldwide. How could you test the treaty’s effect?',
        'Ekspor naik setelah perjanjian. Permintaan dunia juga naik. Bagaimana menguji dampak perjanjian itu?',
      ],
      [
        'Compare trends with similar economies outside it',
        'Bandingkan tren dengan ekonomi serupa di luar perjanjian',
      ],
      [
        'Use the increase since signing as its effect',
        'Anggap seluruh kenaikan sejak penandatanganan sebagai dampaknya',
      ],
      [
        'A comparison helps separate the global trend from the treaty.',
        'Pembanding membantu memisahkan tren global dari dampak perjanjian.',
      ],
    ),
  ]
}

// Each consecutive group covers the seven skills in the same order.
export const cases = /* @__PURE__ */ buildCases()
function buildCases(): Task[] {
  return [
    // Explorer
    task(
      'kazakhstan-land',
      [
        'A landlocked exporter wants to reach the sea by rail. What does it need?',
        'Negara tanpa pantai ingin mengirim barang ke laut lewat kereta. Apa yang dibutuhkan?',
      ],
      ['Transit access across a neighbor', 'Izin transit melalui negara tetangga'],
      ['A longer domestic railway alone', 'Jalur kereta domestik yang lebih panjang saja'],
      [
        'Follow the route to the coast. At least one border lies in between.',
        'Ikuti rutenya ke pantai. Setidaknya ada satu perbatasan di antaranya.',
      ],
    ),
    task(
      'vietnam-exports',
      [
        'A factory sells 70 of every 100 units abroad. Which change directly threatens most sales?',
        'Pabrik menjual 70 dari 100 barang ke luar negeri. Perubahan apa yang langsung mengancam sebagian besar penjualan?',
      ],
      ['A ban in all foreign markets', 'Larangan di seluruh pasar luar negeri'],
      ['A ban in its home market', 'Larangan di pasar domestik'],
      [
        'Foreign markets take 70 units. The home market takes 30.',
        'Pasar luar negeri menyerap 70 unit. Pasar dalam negeri menyerap 30.',
      ],
    ),
    task(
      'australia-nickel-stock',
      [
        'A survey finds a large deposit. What would show that a mine is already operating?',
        'Survei menemukan cadangan besar. Apa bukti tambang sudah beroperasi?',
      ],
      ['Tonnes extracted this year', 'Jumlah ton yang ditambang tahun ini'],
      ['Tonnes estimated underground', 'Perkiraan jumlah ton di bawah tanah'],
      [
        'A reserve is a stock. Production measures extraction over time.',
        'Cadangan adalah stok. Produksi mengukur hasil pengambilan selama periode tertentu.',
      ],
    ),
    task(
      'cambodia-border',
      [
        'Two capitals reopen their embassies during a dispute. What has changed?',
        'Dua negara membuka kembali kedutaan saat bersengketa. Apa yang berubah?',
      ],
      [
        'They have a direct diplomatic channel again',
        'Saluran diplomatik langsung tersedia kembali',
      ],
      ['They have settled the border', 'Sengketa perbatasan telah selesai'],
      [
        'Communication can resume while disagreement continues.',
        'Komunikasi bisa pulih meski perselisihan berlanjut.',
      ],
    ),
    task(
      'us-defense',
      [
        'One country spends twice as much on defense. Which comparison does the figure support?',
        'Satu negara membelanjakan dua kali lipat untuk pertahanan. Apa yang didukung angka itu?',
      ],
      ['The size of the spending gap', 'Besarnya selisih belanja'],
      ['Which country would win a war', 'Negara mana yang akan memenangi perang'],
      [
        'Budgets measure inputs. Readiness and terrain also matter.',
        'Anggaran mengukur masukan. Kesiapan dan medan juga berpengaruh.',
      ],
    ),
    task(
      'mali-government',
      [
        'A government announces an election date. What evidence would establish that voting took place?',
        'Pemerintah mengumumkan tanggal pemilu. Apa bukti pemungutan suara benar-benar berlangsung?',
      ],
      ['Reports from polling stations on election day', 'Laporan dari TPS pada hari pemilu'],
      ['The original election timetable', 'Jadwal pemilu yang diumumkan sebelumnya'],
      [
        'A plan and a recorded event have different evidentiary value.',
        'Rencana dan peristiwa yang tercatat memiliki nilai bukti berbeda.',
      ],
    ),
    task(
      'kenya-phones',
      [
        'A map leaves one country gray for missing data. How should you describe its result?',
        'Peta menandai satu negara dengan warna abu-abu karena data kosong. Apa kesimpulannya?',
      ],
      ['Unknown in this source', 'Tidak diketahui dari sumber ini'],
      ['The lowest value on the map', 'Nilai terendah di peta'],
      [
        'Missing observations cannot be ranked as zero.',
        'Data kosong tidak bisa diberi peringkat sebagai nol.',
      ],
    ),
    // Observer
    task(
      'yemen-red-sea',
      [
        'Two ports serve separate coasts, but their only rail lines cross the same bridge. What could disable both routes?',
        'Dua pelabuhan berada di pantai berbeda, tetapi jalur keretanya melewati satu jembatan. Apa yang bisa memutus kedua rute?',
      ],
      ['A bridge closure', 'Penutupan jembatan'],
      ['Closure of just the eastern port', 'Penutupan pelabuhan timur saja'],
      [
        'Look inland for shared links. Port counts can hide a bottleneck.',
        'Telusuri jalur darat bersama. Jumlah pelabuhan bisa menyamarkan titik rawan.',
      ],
    ),
    task(
      'malaysia-imports',
      [
        'A buyer imports half its rice. One supplier provides half those imports. How much rice depends on that supplier?',
        'Pembeli mengimpor separuh berasnya. Satu pemasok menyediakan separuh impor itu. Berapa bagian kebutuhan yang bergantung padanya?',
      ],
      ['25% of total demand', '25% dari total kebutuhan'],
      ['50% of total demand', '50% dari total kebutuhan'],
      [
        'Half of a half is one quarter. Check the denominator.',
        'Setengah dari setengah adalah seperempat. Perhatikan angka pembaginya.',
      ],
    ),
    task(
      'hormuz-week',
      [
        'A port handling 4 million barrels daily shuts for three days. What does 12 million barrels measure?',
        'Pelabuhan yang menangani 4 juta barel per hari tutup tiga hari. Apa arti 12 juta barel?',
      ],
      ['Normal traffic exposed to disruption', 'Arus normal yang terdampak gangguan'],
      ['Permanent loss of production', 'Produksi yang hilang selamanya'],
      [
        'Some shipments could wait or take another route.',
        'Sebagian pengiriman bisa menunggu atau beralih jalur.',
      ],
    ),
    task(
      'egypt-ukraine-grain',
      [
        'A supplier provides all of a buyer’s grain. That buyer takes just 2% of the supplier’s exports. Who faces a bigger immediate gap if trade stops?',
        'Pemasok memenuhi seluruh gandum satu pembeli. Pembeli itu hanya menyerap 2% ekspor pemasok. Siapa menghadapi celah lebih besar jika perdagangan berhenti?',
      ],
      ['The buyer', 'Pembeli'],
      ['The supplier', 'Pemasok'],
      [
        'The buyer needs to replace its entire supply. Compare both sides of the relationship.',
        'Pembeli harus mengganti seluruh pasokannya. Bandingkan ketergantungan kedua pihak.',
      ],
    ),
    task(
      'uganda-asylum',
      [
        'A neighbor receives more refugees after a border opens. What else could explain the increase besides escalating conflict?',
        'Negara tetangga menerima lebih banyak pengungsi setelah perbatasan dibuka. Selain eskalasi konflik, apa penjelasan lain?',
      ],
      [
        'People previously blocked can now cross',
        'Orang yang sebelumnya tertahan kini bisa melintas',
      ],
      ['The increase alone proves escalation', 'Kenaikan itu sendiri membuktikan eskalasi'],
      [
        'Access affects recorded arrivals even if violence stays constant.',
        'Akses memengaruhi jumlah kedatangan meskipun tingkat kekerasan tetap.',
      ],
    ),
    task(
      'argentina-growth',
      [
        'A new cabinet takes office in December. Its supporters cite full-year growth. Which period best tests their claim?',
        'Kabinet baru menjabat pada Desember. Pendukungnya mengutip pertumbuhan setahun penuh. Periode mana yang lebih relevan?',
      ],
      ['The months after policies took effect', 'Bulan-bulan setelah kebijakan berlaku'],
      ['January through November of that year', 'Januari sampai November tahun itu'],
      [
        'A cause must precede the effect attributed to it.',
        'Sebab harus mendahului akibat yang dikaitkan dengannya.',
      ],
    ),
    task(
      'mongolia-density',
      [
        'Two countries have equal populations. One occupies twice the area. How does its average density compare?',
        'Dua negara berpenduduk sama. Luas negara pertama dua kali lipat. Bagaimana kepadatan rata-ratanya?',
      ],
      ['Half as dense', 'Setengahnya'],
      ['Twice as dense', 'Dua kali lipat'],
      [
        'Divide the same population by twice the land area.',
        'Bagi jumlah penduduk yang sama dengan luas dua kali lipat.',
      ],
    ),
    // Analyst
    task(
      'pakistan-border',
      [
        'A mountain pass is the shortest route but closes each winter. What should a year-round shipping contract compare?',
        'Jalur pegunungan terpendek tutup setiap musim dingin. Apa yang perlu dibandingkan untuk kontrak sepanjang tahun?',
      ],
      ['Seasonal access and alternative capacity', 'Akses musiman dan kapasitas jalur alternatif'],
      ['Straight-line distance between capitals', 'Jarak lurus antara kedua ibu kota'],
      [
        'A closed route has no capacity when shipments are due.',
        'Jalur tertutup tidak bisa melayani pengiriman saat dibutuhkan.',
      ],
    ),
    task(
      'singapore-exports',
      [
        'A hub imports components for 80 and exports the finished product for 100. Ignoring other inputs, what is added locally?',
        'Pusat perakitan mengimpor komponen senilai 80 dan mengekspor produk senilai 100. Abaikan masukan lain. Berapa nilai tambah lokal?',
      ],
      ['20 per unit', '20 per barang'],
      ['100 per unit', '100 per barang'],
      [
        'Gross exports include the imported components. Subtract 80 from 100.',
        'Ekspor bruto mencakup komponen impor. Kurangi 100 dengan 80.',
      ],
    ),
    task(
      'indonesia-nickel',
      [
        'A mine supplies 60% of world output and cuts its own production by 10%. Other mines hold steady. What is the global reduction?',
        'Sebuah tambang memasok 60% produksi dunia dan memangkas produksinya 10%. Tambang lain tetap. Berapa penurunan global?',
      ],
      ['6% globally', '6% secara global'],
      ['10% globally', '10% secara global'],
      [
        'Apply the cut to the mine’s share. 0.6 × 0.1 = 0.06.',
        'Kalikan pemangkasan dengan pangsa tambang. 0,6 × 0,1 = 0,06.',
      ],
    ),
    task(
      'mexico-germany-exports',
      [
        'A trade agreement cuts tariffs for members. Imports shift from a cheaper outsider to a costlier member. What explains this?',
        'Perjanjian memangkas tarif antaranggota. Impor beralih dari pemasok luar yang lebih murah ke anggota yang lebih mahal. Mengapa?',
      ],
      ['Tariffs can reverse the final price order', 'Tarif bisa membalik urutan harga akhir'],
      [
        'Membership proves greater productivity',
        'Keanggotaan membuktikan produktivitas lebih tinggi',
      ],
      [
        'Compare delivered prices including duties with underlying costs.',
        'Bandingkan harga termasuk bea dengan biaya dasarnya.',
      ],
    ),
    task(
      'syria-origin',
      [
        'Refugee registrations fall after two reception centers close. How could you test whether fewer people are fleeing?',
        'Pendaftaran pengungsi turun setelah dua pusat penerimaan tutup. Bagaimana menguji apakah lebih sedikit orang yang mengungsi?',
      ],
      [
        'Compare independent estimates of crossings',
        'Bandingkan perkiraan lintas batas independen',
      ],
      ['Treat registrations as the full count', 'Gunakan pendaftaran sebagai jumlah keseluruhan'],
      [
        'A change in reporting capacity can move the count.',
        'Perubahan kapasitas pencatatan bisa memengaruhi jumlah.',
      ],
    ),
    task(
      'central-asia-internet',
      [
        'Two regions share a language and a former rail network. Trade is high. What would help distinguish these explanations?',
        'Dua wilayah berbagi bahasa dan jaringan rel lama. Perdagangan tinggi. Apa yang membantu memisahkan kedua pengaruh itu?',
      ],
      [
        'Compare same-language regions without rail links',
        'Bandingkan wilayah sebahasa tanpa jalur rel',
      ],
      [
        'Count all shipments between the original pair',
        'Hitung seluruh kiriman antara dua wilayah awal',
      ],
      [
        'Hold one factor steady while varying the other.',
        'Pertahankan satu faktor saat faktor lain berubah.',
      ],
    ),
    task(
      'turkiye-prices',
      [
        'Nominal GDP rose 8% while the GDP price index rose 10%. What happened to real output?',
        'PDB nominal naik 8% dan indeks harga PDB naik 10%. Bagaimana produksi riil?',
      ],
      ['It fell slightly', 'Sedikit turun'],
      ['It rose 8%', 'Naik 8%'],
      [
        'The volume ratio is 1.08 divided by 1.10, below one.',
        'Rasio volume adalah 1,08 dibagi 1,10, kurang dari satu.',
      ],
    ),
    // Strategist
    task(
      'yemen-red-sea',
      [
        'A detour adds five days to each ten-day round trip. With the same fleet, how much cargo can move in 30 days?',
        'Jalan memutar menambah lima hari pada perjalanan pulang pergi sepuluh hari. Dengan armada tetap, berapa muatan dalam 30 hari?',
      ],
      ['Two thirds of the original volume', 'Dua pertiga volume awal'],
      ['Half of the original volume', 'Setengah volume awal'],
      [
        'A ship now completes two trips instead of three. Time and capacity move inversely.',
        'Kapal kini menyelesaikan dua dari tiga perjalanan semula. Waktu dan kapasitas berbanding terbalik.',
      ],
    ),
    task(
      'egypt-ukraine-grain',
      [
        'A food tariff raises revenue but hurts low-income households. Which evidence helps compare targeted relief with repeal?',
        'Tarif pangan menambah penerimaan tetapi membebani keluarga miskin. Bukti apa yang membantu membandingkan bantuan terarah dengan pencabutan tarif?',
      ],
      [
        'Household food shares and coverage of transfers',
        'Porsi belanja pangan rumah tangga dan cakupan bantuan',
      ],
      ['The average retail price alone', 'Harga eceran rata-rata saja'],
      [
        'Distribution determines who bears the cost and who receives relief.',
        'Distribusi menentukan siapa yang menanggung biaya dan menerima bantuan.',
      ],
    ),
    task(
      'japan-korea-coal',
      [
        'A grid replaces imported coal with solar. Panels use imported parts. Which vulnerability shifts?',
        'Jaringan listrik mengganti batu bara impor dengan tenaga surya. Panel memakai komponen impor. Apa yang berubah?',
      ],
      [
        'Exposure moves toward equipment and maintenance',
        'Risiko bergeser ke peralatan dan pemeliharaan',
      ],
      ['Foreign supply exposure disappears', 'Ketergantungan luar negeri hilang'],
      [
        'Separate recurring fuel purchases from equipment replacement cycles.',
        'Bedakan pembelian bahan bakar rutin dan siklus penggantian peralatan.',
      ],
    ),
    task(
      'cambodia-border',
      [
        'A mediator can verify a ceasefire but cannot enforce it. What can monitoring directly improve?',
        'Mediator bisa memverifikasi gencatan senjata tetapi tidak bisa memaksakannya. Apa manfaat langsung pemantauan?',
      ],
      ['Evidence about reported breaches', 'Bukti tentang dugaan pelanggaran'],
      ['A guarantee of compliance', 'Jaminan kepatuhan'],
      [
        'Observation reduces uncertainty. Enforcement requires a separate mechanism.',
        'Pengamatan mengurangi ketidakpastian. Penegakan memerlukan mekanisme tersendiri.',
      ],
    ),
    task(
      'ukraine-war',
      [
        'Two rivals each describe new defenses as precautionary. Both then increase spending. What would help assess a security dilemma?',
        'Dua rival menyebut pertahanan baru sebagai tindakan berjaga-jaga. Keduanya lalu menaikkan belanja. Apa yang membantu menilai dilema keamanan?',
      ],
      [
        'How each perceived and responded to the other’s moves',
        'Bagaimana masing-masing menafsirkan dan merespons langkah lawan',
      ],
      ['The combined budget without a timeline', 'Total anggaran tanpa urutan waktu'],
      [
        'The mechanism depends on perceptions and reciprocal reactions.',
        'Mekanismenya bergantung pada persepsi dan reaksi timbal balik.',
      ],
    ),
    task(
      'mali-government',
      [
        'A peace deal requires approval by every province. National support reaches 70%. What could still block it?',
        'Kesepakatan damai memerlukan persetujuan seluruh provinsi. Dukungan nasional mencapai 70%. Apa yang bisa menggagalkannya?',
      ],
      ['A veto from one province', 'Veto satu provinsi'],
      ['Only a national majority opposed', 'Hanya mayoritas nasional yang menentang'],
      [
        'The ratification rule gives each province a veto.',
        'Aturan pengesahan memberi hak veto kepada tiap provinsi.',
      ],
    ),
    task(
      'france-poland-power',
      [
        'Energy demand falls after a conservation policy during a mild winter. What estimate is more informative?',
        'Permintaan energi turun setelah kebijakan penghematan saat musim dingin ringan. Estimasi mana lebih berguna?',
      ],
      [
        'Usage relative to a weather-adjusted baseline',
        'Pemakaian dibandingkan acuan yang disesuaikan dengan cuaca',
      ],
      ['The raw decline since last winter', 'Penurunan mentah sejak musim dingin lalu'],
      [
        'Adjusting for heating needs addresses one competing explanation.',
        'Penyesuaian kebutuhan pemanasan mengurangi satu penjelasan alternatif.',
      ],
    ),
    // Specialist
    task(
      'hormuz-week',
      [
        'Two detours each carry 6 units daily but share a terminal capped at 8. How many units can they move together?',
        'Dua jalur alternatif masing-masing mengangkut 6 unit per hari tetapi berbagi terminal berkapasitas 8. Berapa total maksimum?',
      ],
      ['8 units per day', '8 unit per hari'],
      ['12 units per day', '12 unit per hari'],
      [
        'The common terminal constrains total throughput. Avoid double counting.',
        'Terminal bersama membatasi arus total. Hindari hitungan ganda.',
      ],
    ),
    task(
      'indonesia-coal-exports',
      [
        'A sanction reduces direct exports by 40 units. Shipments through a third market rise by 30. What would establish diversion?',
        'Sanksi mengurangi ekspor langsung 40 unit. Kiriman lewat pasar ketiga naik 30. Apa yang bisa memastikan pengalihan?',
      ],
      [
        'Matched product origins and final destinations',
        'Pencocokan asal barang dan tujuan akhirnya',
      ],
      ['Subtracting the two changes alone', 'Hanya mengurangi kedua perubahan itu'],
      [
        'The additional goods may have different origins or buyers.',
        'Barang tambahan mungkin memiliki asal atau pembeli berbeda.',
      ],
    ),
    task(
      'us-crude-price',
      [
        'A refinery has 30 days of stocks, but can release only half its daily shortfall. When does the first shortage occur?',
        'Kilang menyimpan stok 30 hari tetapi setiap hari hanya bisa mengeluarkan separuh kebutuhan yang kurang. Kapan kekurangan pertama terjadi?',
      ],
      ['On the first day', 'Pada hari pertama'],
      ['After 30 days', 'Setelah 30 hari'],
      [
        'Delivery rates can bind before stocks run out.',
        'Laju penyaluran bisa membatasi pasokan sebelum stok habis.',
      ],
    ),
    task(
      'mexico-germany-exports',
      [
        'A coalition promises market access after reforms. The largest member can revoke access unilaterally. What most affects the promise’s credibility?',
        'Koalisi menjanjikan akses pasar setelah reformasi. Anggota terbesar bisa mencabutnya sepihak. Apa yang paling memengaruhi kredibilitas janji itu?',
      ],
      ['The cost of reversing the commitment', 'Biaya membatalkan komitmen'],
      ['The length of the announcement', 'Panjang pengumuman'],
      [
        'Future incentives determine whether keeping the promise remains attractive.',
        'Insentif di masa depan menentukan apakah menepati janji tetap menarik.',
      ],
    ),
    task(
      'myanmar-conflicts',
      [
        'Conflict incidents decline in monitored districts but observers leave remote areas. What comparison can you defend?',
        'Insiden konflik turun di wilayah terpantau tetapi pengamat meninggalkan daerah terpencil. Perbandingan apa yang dapat dipertanggungjawabkan?',
      ],
      ['Trend in consistently monitored districts', 'Tren wilayah yang dipantau secara konsisten'],
      ['A national decline of the same magnitude', 'Penurunan nasional dengan besaran yang sama'],
      [
        'The uncovered districts could follow a different trend.',
        'Daerah tanpa pengamatan bisa mengalami tren berbeda.',
      ],
    ),
    task(
      'mexico-migration',
      [
        'Migration rises after a visa reform, mainly in towns with older migrant networks. Which hypothesis deserves testing?',
        'Migrasi naik setelah reformasi visa, terutama di kota dengan jaringan migran lama. Hipotesis apa yang layak diuji?',
      ],
      ['Existing ties amplified the policy effect', 'Hubungan lama memperkuat dampak kebijakan'],
      ['The policy worked identically in every town', 'Dampak kebijakan identik di semua kota'],
      [
        'Compare pre-reform trends and network strength across otherwise similar towns.',
        'Bandingkan tren sebelum reformasi dan kekuatan jaringan di kota-kota serupa.',
      ],
    ),
    task(
      'sudan-displacement',
      [
        'Three reports give the same displacement estimate. Each cites the same survey. How many independent measurements support it?',
        'Tiga laporan memuat estimasi pengungsian yang sama. Semuanya mengutip satu survei. Berapa pengukuran independen yang mendukungnya?',
      ],
      ['One measurement', 'Satu pengukuran'],
      ['Three measurements', 'Tiga pengukuran'],
      [
        'Trace the data back to its origin before counting corroboration.',
        'Telusuri asal data sebelum menghitung bukti penguat.',
      ],
    ),
    // Expert
    task(
      'pakistan-border',
      [
        'A bridge opens and local trade grows. Nearby crossings lose similar traffic. Which unit of analysis tests net new trade?',
        'Jembatan dibuka dan perdagangan lokal tumbuh. Perlintasan sekitar kehilangan arus serupa. Apa unit analisis untuk menguji tambahan perdagangan bersih?',
      ],
      [
        'The full corridor including competing crossings',
        'Seluruh koridor termasuk perlintasan pesaing',
      ],
      ['Only the new bridge’s busiest month', 'Hanya bulan tersibuk di jembatan baru'],
      [
        'A local gain may reflect redistribution. Compare total flows with a credible baseline.',
        'Kenaikan lokal bisa berasal dari pengalihan. Bandingkan arus total dengan acuan yang layak.',
      ],
    ),
    task(
      'vietnam-exports',
      [
        'A buyer diversifies among five firms. All rely on the same upstream chipmaker. What would most change your risk estimate?',
        'Pembeli membagi pesanan ke lima perusahaan yang bergantung pada satu pabrik cip. Apa yang paling mengubah estimasi risiko?',
      ],
      [
        'Verified capacity at an independent chipmaker',
        'Kapasitas terverifikasi di pabrik cip independen',
      ],
      ['An extra assembler using the same chips', 'Perakit tambahan dengan cip yang sama'],
      [
        'Model shared failures across tiers of the supply chain.',
        'Perhitungkan kegagalan bersama di berbagai tingkat rantai pasok.',
      ],
    ),
    task(
      'argentina-lithium',
      [
        'An export quota cuts shipments but raises prices. Export revenue rises. Has the country gained overall?',
        'Kuota ekspor mengurangi pengiriman tetapi menaikkan harga. Pendapatan ekspor naik. Apakah negara secara keseluruhan diuntungkan?',
      ],
      [
        'We need domestic costs and distributional effects',
        'Perlu biaya domestik dan dampak distribusi',
      ],
      ['Higher export revenue settles the question', 'Kenaikan penerimaan ekspor sudah cukup'],
      [
        'Revenue misses domestic users, adjustment costs and who captures the gain.',
        'Penerimaan mengabaikan pengguna lokal, biaya penyesuaian, dan pembagian keuntungan.',
      ],
    ),
    task(
      'yemen-red-sea',
      [
        'After joint talks, two states ease restrictions simultaneously. Both also face budget shocks. What best distinguishes coordination from parallel adjustment?',
        'Setelah perundingan bersama, dua negara melonggarkan pembatasan serentak. Keduanya juga mengalami guncangan anggaran. Apa bukti terbaik adanya koordinasi?',
      ],
      [
        'Dated records tying each concession to the other',
        'Catatan bertanggal yang mengaitkan kedua konsesi',
      ],
      ['The simultaneous timing on its own', 'Waktu yang bersamaan saja'],
      [
        'Conditional commitments distinguish bargaining from independent reactions.',
        'Komitmen bersyarat membedakan negosiasi dari reaksi independen.',
      ],
    ),
    task(
      'haiti-threshold',
      [
        'Reported violence falls from 26 incidents to 24. A database includes areas with at least 25. What happens to visibility?',
        'Laporan kekerasan turun dari 26 insiden menjadi 24. Basis data memuat wilayah dengan minimal 25 insiden. Apa dampaknya pada cakupan?',
      ],
      ['A small change removes the entire entry', 'Perubahan kecil menghapus seluruh entri'],
      [
        'Disappearance establishes an end to violence',
        'Hilangnya entri menandakan kekerasan berakhir',
      ],
      [
        'A reporting threshold can make gradual change look abrupt.',
        'Ambang pelaporan bisa membuat perubahan bertahap tampak mendadak.',
      ],
    ),
    task(
      'china-gdp',
      [
        'Regions adopting a reform early were already growing faster. What weakens a comparison of growth changes with late adopters?',
        'Wilayah yang lebih awal menerapkan reformasi sudah tumbuh lebih cepat. Apa yang melemahkan perbandingan perubahan pertumbuhan dengan wilayah lain?',
      ],
      [
        'Their prior trends may have diverged anyway',
        'Tren sebelumnya mungkin tetap berbeda tanpa reformasi',
      ],
      ['The number of regions alone', 'Jumlah wilayah saja'],
      [
        'Check the counterfactual assumption that both trends would have moved in parallel.',
        'Uji asumsi bahwa kedua tren akan bergerak sejajar tanpa reformasi.',
      ],
    ),
    task(
      'ukraine-war',
      [
        'A forecast gives a 30% chance of escalation. Escalation occurs. How can we judge calibration?',
        'Prakiraan memberi peluang eskalasi 30%. Eskalasi terjadi. Bagaimana menilai kalibrasinya?',
      ],
      [
        'Check the frequency across many comparable 30% forecasts',
        'Periksa frekuensi pada banyak prakiraan sejenis dengan peluang 30%',
      ],
      ['One event proves the forecast was wrong', 'Satu kejadian membuktikan prakiraan keliru'],
      [
        'Over many similar forecasts, roughly three in ten events should occur.',
        'Pada banyak prakiraan serupa, sekitar tiga dari sepuluh peristiwa seharusnya terjadi.',
      ],
    ),
  ]
}

export function exposure(days: number, flow: number, alternative: number, stocks: number) {
  const affected = days * flow
  const diverted = days * Math.min(flow, alternative)
  const released = Math.min(affected - diverted, stocks)
  return { affected, diverted, released, shortfall: affected - diverted - released }
}

// Two parallel three-part forms per rank. Adjacent UTC days use disjoint
// questions. The quantitative problems include both under- and overcounts.
const challenges = /* @__PURE__ */ buildChallenges()
function buildChallenges(): Task[][] {
  return [
    // Explorer
    [
      task(
        'kazakhstan-land',
        [
          'Two rail lines merge at one pass. The pass closes for three days. A town has food for five days. At normal use, what remains when the pass reopens?',
          'Dua rel bertemu di satu celah gunung. Celah ditutup tiga hari. Stok pangan kota cukup lima hari. Berapa sisa saat dibuka pada pemakaian biasa?',
        ],
        ['2 days', '2 hari'],
        ['3 days', '3 hari'],
        [
          'Both lines stop at the pass. Five days of supplies minus three leaves two.',
          'Kedua jalur terputus. Lima hari persediaan dikurangi tiga menyisakan dua.',
        ],
      ),
      task(
        'cambodia-border',
        [
          'A patrol staffs a disputed post. Which conclusion can you draw from a photo taken there today?',
          'Patroli menjaga pos sengketa. Kesimpulan apa yang didukung foto di sana hari ini?',
        ],
        ['The patrol was present at that post', 'Patroli berada di pos itu'],
        ['The patrol’s state owns the valley', 'Negara asal patroli memiliki lembah'],
        [
          'A dated photo documents presence at a point. Check boundary agreements for title.',
          'Foto bertanggal menunjukkan keberadaan di satu titik. Periksa perjanjian batas untuk hak wilayah.',
        ],
      ),
      task(
        'kazakhstan-land',
        [
          'A port reopens but the single railway inland is damaged. Which figure best indicates how much aid can reach inland towns?',
          'Pelabuhan dibuka tetapi satu-satunya rel ke pedalaman rusak. Angka apa yang paling menunjukkan banyaknya bantuan yang bisa sampai?',
        ],
        ['Working rail capacity', 'Kapasitas rel yang berfungsi'],
        ['Available unloading space', 'Ruang bongkar tersedia'],
        [
          'Unloading and inland delivery are separate stages. The broken link limits the second.',
          'Bongkar muat dan pengiriman ke pedalaman adalah tahap berbeda. Rel rusak membatasi tahap kedua.',
        ],
      ),
    ],
    [
      task(
        'pakistan-border',
        [
          'Two valleys share a language and an old trade route. Which evidence would best show how residents view the border today?',
          'Dua lembah berbagi bahasa dan jalur dagang lama. Bukti apa yang paling baik menunjukkan pandangan penduduk tentang batas saat ini?',
        ],
        ['A representative poll on both sides', 'Survei perwakilan di kedua sisi'],
        ['A map of languages in both valleys', 'Peta bahasa kedua lembah'],
        [
          'Political preferences need direct evidence from the populations concerned.',
          'Pilihan politik perlu bukti langsung dari penduduk terkait.',
        ],
      ),
      task(
        'mongolia-density',
        [
          'A map groups 4 districts in the low band and 3 in the high band. Two grey districts lack data. How many districts can you compare by band?',
          'Peta memuat 4 daerah di kelompok rendah dan 3 di kelompok tinggi. Dua daerah abu-abu tanpa data. Berapa daerah yang bisa dibandingkan menurut kelompok?',
        ],
        ['7 districts', '7 daerah'],
        ['4 districts', '4 daerah'],
        [
          'Both colored bands provide data. Grey districts cannot be assigned to either band.',
          'Kedua kelompok berwarna punya data. Daerah abu-abu belum bisa dimasukkan ke salah satunya.',
        ],
      ),
      task(
        'kazakhstan-land',
        [
          'A neighbour permits only medical cargo to cross. Grain trucks are waiting. Which change would directly remove the legal barrier?',
          'Negara tetangga hanya mengizinkan muatan medis lewat. Truk gandum menunggu. Perubahan apa yang langsung menghapus hambatan hukum?',
        ],
        ['Expand the transit permit to food', 'Perluas izin transit untuk pangan'],
        ['Lengthen the medical lane’s hours', 'Perpanjang jam jalur medis'],
        [
          'An extra hour cannot change which cargo qualifies. The permit must cover food.',
          'Tambahan waktu tak mengubah jenis muatan yang diizinkan. Izin perlu mencakup pangan.',
        ],
      ),
    ],
    // Observer
    [
      task(
        'indonesia-nickel',
        [
          'A processor sells metal for 110. Ore costs 60 and purchased power costs 15. These are its only intermediate inputs. What value does it add?',
          'Pengolah menjual logam seharga 110. Bijih seharga 60 dan listrik yang dibeli 15. Hanya itu input antaranya. Berapa nilai tambahnya?',
        ],
        ['35 units', '35 unit'],
        ['50 units', '50 unit'],
        [
          'Subtract both purchased inputs from 110. The remainder includes wages and operating surplus.',
          'Kurangi kedua input dari 110. Sisanya termasuk upah dan surplus usaha.',
        ],
      ),
      task(
        'indonesia-nickel',
        [
          'Ore deliveries resume while processing is still suspended. Which observation would establish that customers are receiving finished metal again?',
          'Kiriman bijih pulih saat pengolahan masih terhenti. Apa yang membuktikan pelanggan kembali menerima logam jadi?',
        ],
        ['Customer receipts for refined metal', 'Bukti penerimaan logam olahan'],
        ['Ore receipts at the plant', 'Bukti penerimaan bijih di pabrik'],
        [
          'The supply chain can stall after the mine. Track the product to the buyer.',
          'Rantai pasok bisa terhenti setelah tambang. Telusuri produk sampai pembeli.',
        ],
      ),
      task(
        'egypt-ukraine-grain',
        [
          'An armed group blocks the road to two mills. Both have grain, but the mountain village has one day of flour left. What would protect it first?',
          'Kelompok bersenjata memblokir jalan ke dua penggilingan. Keduanya punya gandum, tetapi desa pegunungan hanya punya tepung sehari. Apa prioritas desa?',
        ],
        ['Secure delivery of flour by another route', 'Amankan pengiriman tepung lewat jalur lain'],
        ['Increase stocks at the mills', 'Tambah stok di penggilingan'],
        [
          'The urgent constraint is safe delivery from storage to households.',
          'Kendala mendesak adalah pengiriman aman dari gudang ke rumah tangga.',
        ],
      ),
    ],
    [
      task(
        'hormuz-week',
        [
          'A strait closes for four days. Six tankers usually pass each day. A bypass takes two daily. How many tankers miss their scheduled passage after rerouting?',
          'Selat tutup empat hari. Biasanya enam tanker lewat tiap hari. Jalur lain bisa melayani dua per hari. Berapa tanker masih tertunda setelah pengalihan?',
        ],
        ['16 tankers', '16 tanker'],
        ['8 tankers', '8 tanker'],
        [
          'Of 24 scheduled tankers, eight can divert. The other 16 face delays.',
          'Dari 24 tanker, delapan bisa dialihkan. Sisa 16 tertunda.',
        ],
      ),
      task(
        'egypt-ukraine-grain',
        [
          'An upstream dam can earn more by generating later. Farms downstream need spring water. Which proposal addresses both interests?',
          'Bendungan hulu bisa untung lebih besar jika menunda pembangkitan. Petani hilir perlu air musim semi. Usul mana yang menjawab kedua kepentingan?',
        ],
        ['Pay for a guaranteed spring release', 'Bayar untuk jaminan aliran musim semi'],
        ['Guarantee an annual volume only', 'Jamin volume tahunan saja'],
        [
          'A seasonal guarantee protects crops. Payment can offset lost generation revenue.',
          'Jaminan musiman melindungi tanaman. Pembayaran bisa mengganti pendapatan listrik yang hilang.',
        ],
      ),
      task(
        'singapore-exports',
        [
          'A detour doubles the trip time of a fully used fleet. Port capacity is ample. What would help restore the previous delivery frequency?',
          'Jalur memutar menggandakan waktu perjalanan armada yang sudah terpakai penuh. Kapasitas pelabuhan cukup. Apa yang membantu memulihkan frekuensi kiriman?',
        ],
        ['Charter additional vessels', 'Sewa kapal tambahan'],
        ['Add unloading space', 'Tambah ruang bongkar'],
        [
          'Longer trips tie up vessels. There is already room to unload.',
          'Perjalanan lebih lama mengikat kapal. Ruang bongkar sudah cukup.',
        ],
      ),
    ],
    // Analyst
    [
      task(
        'argentina-growth',
        [
          'Exports fall from 100 to 60 and rise to 90. What is the increase from the low as a percentage of the low?',
          'Ekspor turun dari 100 ke 60 lalu naik ke 90. Berapa persen kenaikan dari titik terendah terhadap titik itu?',
        ],
        ['50 percent', '50 persen'],
        ['30 percent', '30 persen'],
        [
          'The gain of 30 is half of 60. The starting year answers a different question.',
          'Kenaikan 30 adalah separuh dari 60. Tahun awal menjawab pertanyaan berbeda.',
        ],
      ),
      task(
        'malaysia-imports',
        [
          'A supplier offers a price cut for exclusivity. Which cost should a trade ministry include when assessing vulnerability to a future embargo?',
          'Pemasok memberi diskon dengan syarat eksklusif. Biaya apa yang perlu diperhitungkan kementerian saat menilai kerentanan terhadap embargo kelak?',
        ],
        ['Time and cost to switch suppliers', 'Waktu dan biaya berganti pemasok'],
        ['Last year’s import invoice alone', 'Tagihan impor tahun lalu saja'],
        [
          'Exclusivity can leave firms without an approved substitute during a shock.',
          'Eksklusivitas bisa membuat perusahaan kehilangan pemasok alternatif yang disetujui saat krisis.',
        ],
      ),
      task(
        'mali-government',
        [
          'A tax dispute starts this year along a border drawn in 1920. Which evidence best explains why officials chose the original line?',
          'Sengketa pajak muncul tahun ini di batas yang dibuat pada 1920. Bukti mana paling menjelaskan pilihan garis awal?',
        ],
        ['Survey records from the negotiations', 'Catatan survei saat perundingan'],
        ['Current tax receipts at the crossing', 'Penerimaan pajak pos saat ini'],
        [
          'Use records from the decision period. Current revenue might explain why the line persists.',
          'Gunakan catatan masa keputusan. Pendapatan kini bisa menjelaskan mengapa garis bertahan.',
        ],
      ),
    ],
    [
      task(
        'singapore-exports',
        [
          'Restricted exports drop 18%. Comparable unrestricted exports drop 11%. How much larger is the first decline in percentage points?',
          'Ekspor yang dibatasi turun 18%. Ekspor pembanding tanpa pembatasan turun 11%. Berapa poin persentase selisih penurunannya?',
        ],
        ['7 points', '7 poin'],
        ['18 points', '18 poin'],
        [
          'Subtract 11 from 18. The gap alone does not identify the policy’s effect.',
          'Kurangi 18 dengan 11. Selisih saja belum menentukan dampak kebijakan.',
        ],
      ),
      task(
        'indonesia-coal-exports',
        [
          'A country caps coal exports to lower domestic prices. Which group has a direct incentive to lobby against the cap while foreign prices are higher?',
          'Negara membatasi ekspor batu bara demi menurunkan harga lokal. Siapa yang berkepentingan langsung menolak batas saat harga luar negeri lebih tinggi?',
        ],
        ['Mines losing export sales', 'Tambang yang kehilangan penjualan ekspor'],
        ['Local power plants buying coal', 'Pembangkit lokal pembeli batu bara'],
        [
          'The cap cuts access to premium prices abroad. Local customers may gain cheaper inputs.',
          'Batas mengurangi akses harga tinggi di luar negeri. Pembeli lokal bisa mendapat input murah.',
        ],
      ),
      task(
        'cambodia-border',
        [
          'Rivals reopen a crossing after talks. Freight demand also rebounds. Which comparison would help separate the effect of reopening from the demand recovery?',
          'Negara rival membuka kembali pos usai perundingan. Permintaan angkutan juga pulih. Pembanding mana membantu memisahkan efek pembukaan dari pemulihan permintaan?',
        ],
        [
          'A similar continuously open route facing the rebound',
          'Jalur serupa yang tetap buka dan mengalami pemulihan',
        ],
        ['Only the reopened post’s busiest day', 'Hari tersibuk di pos yang dibuka saja'],
        [
          'Use a comparable route exposed to the same demand change and check for diverted freight.',
          'Pilih jalur dengan perubahan permintaan serupa dan periksa pengalihan muatan.',
        ],
      ),
    ],
    // Strategist
    [
      task(
        'hormuz-week',
        [
          'A state needs 15 loads daily. A pact offers eight one-load bypass slots per day. Three are booked each day. Stocks cover 40 loads. How long can it meet demand with those free slots and stocks?',
          'Negara perlu 15 muatan per hari. Pakta memberi delapan slot per hari untuk satu muatan per slot. Tiga slot sudah dipesan tiap hari. Stok 40 muatan. Berapa lama kebutuhan terpenuhi dengan slot kosong dan stok?',
        ],
        ['4 days', '4 hari'],
        ['5 days', '5 hari'],
        [
          'Five free slots leave ten loads per day to draw from stocks. Forty covers four days.',
          'Lima slot kosong menyisakan kebutuhan sepuluh per hari dari stok. Empat puluh cukup empat hari.',
        ],
      ),
      task(
        'cambodia-border',
        [
          'A transit pact obliges parties to consult during a closure. A minister promises access. Which document would give shippers a stronger basis for expecting passage?',
          'Pakta transit mewajibkan konsultasi saat penutupan. Menteri menjanjikan akses. Dokumen apa paling menguatkan harapan pengirim bisa lewat?',
        ],
        ['A binding amendment guaranteeing access', 'Amendemen mengikat yang menjamin akses'],
        [
          'Minutes confirming consultation took place',
          'Risalah yang memastikan konsultasi berlangsung',
        ],
        [
          'A duty to consult can be satisfied while the crossing stays closed.',
          'Kewajiban konsultasi bisa terpenuhi meski pos tetap ditutup.',
        ],
      ),
      task(
        'pakistan-border',
        [
          'A patrol reaches a ridge once used as a staging point. It has also trained there each spring for ten years. What best tests the alarm raised by the old crisis?',
          'Patroli tiba di bukit yang dulu dipakai untuk persiapan operasi. Latihan juga berlangsung di sana tiap musim semi selama sepuluh tahun. Apa cara terbaik menilai kekhawatiran akibat krisis lama?',
        ],
        [
          'Compare equipment and timing with routine drills',
          'Bandingkan peralatan dan waktu dengan latihan rutin',
        ],
        [
          'Check only whether the location matches the crisis',
          'Periksa hanya apakah lokasi sama dengan krisis',
        ],
        [
          'Both accounts predict activity at the ridge. A departure from the seasonal pattern would be informative.',
          'Kedua penjelasan memprediksi aktivitas di bukit. Penyimpangan dari pola musiman memberi petunjuk.',
        ],
      ),
    ],
    [
      task(
        'kazakhstan-land',
        [
          'A dam releases 30 units. A tributary adds 12 before the border. Farms divert five between the junction and border. With no other changes, what crosses the border?',
          'Bendungan melepas 30 unit. Anak sungai menambah 12 sebelum perbatasan. Petani mengambil lima di antara pertemuan dan batas. Tanpa perubahan lain, berapa yang melintasi batas?',
        ],
        ['37 units', '37 unit'],
        ['25 units', '25 unit'],
        [
          'Trace the river in order. Add 12 to 30 and subtract five. The border reading alone cannot verify the dam release.',
          'Ikuti aliran. Tambahkan 12 ke 30 lalu kurangi lima. Angka di perbatasan saja tak memastikan pelepasan bendungan.',
        ],
      ),
      task(
        'singapore-exports',
        [
          'A regional body uses consensus unless its summit chooses another procedure. One state objects and no exception is agreed. Which step respects the rule?',
          'Badan kawasan memakai konsensus kecuali KTT memilih prosedur lain. Satu negara keberatan dan belum ada pengecualian. Langkah mana sesuai aturan?',
        ],
        ['Negotiate revised wording', 'Rundingkan redaksi baru'],
        ['Adopt by a show of majority support', 'Sahkan melalui dukungan mayoritas'],
        [
          'A majority has no agreed authority under the current procedure. Consultation remains available.',
          'Mayoritas belum berwenang menurut prosedur yang berlaku. Konsultasi masih tersedia.',
        ],
      ),
      task(
        'ukraine-war',
        [
          'A defence pact requires consultation and permits aid at each member’s discretion. Partners meet and decline aid. How should the decision be assessed?',
          'Pakta pertahanan mewajibkan konsultasi dan menyerahkan bantuan pada pilihan tiap anggota. Mitra bertemu dan menolak bantuan. Bagaimana menilai keputusan itu?',
        ],
        ['The stated procedural duty was met', 'Kewajiban prosedur itu terpenuhi'],
        ['The refusal itself violates the aid clause', 'Penolakan itu melanggar pasal bantuan'],
        [
          'A government can disappoint an ally while complying with a discretionary clause.',
          'Pemerintah bisa mengecewakan sekutu meski mematuhi pasal yang memberi kebebasan memilih.',
        ],
      ),
    ],
    // Specialist
    [
      task(
        'mexico-migration',
        [
          'A registry lists 180 entries. Thirty people each entered twice. All others entered once. How many different people entered?',
          'Daftar memuat 180 kedatangan. Tiga puluh orang masing-masing masuk dua kali. Sisanya sekali. Berapa orang berbeda yang masuk?',
        ],
        ['150 people', '150 orang'],
        ['120 people', '120 orang'],
        [
          'Keep one entry per person. Subtract the 30 extra records, not all 60 records for repeat entrants.',
          'Pertahankan satu catatan per orang. Kurangi hanya 30 catatan ganda dari 180.',
        ],
      ),
      task(
        'france-poland-power',
        [
          'A treaty rewards lower lifecycle emissions per turbine. A supplier reports cleaner assembly but outsources steelmaking. What evidence should the auditor request?',
          'Perjanjian memberi insentif bagi penurunan emisi daur hidup per turbin. Pemasok melaporkan perakitan lebih bersih tetapi mengalihdayakan pembuatan baja. Bukti apa yang perlu diminta pemeriksa?',
        ],
        [
          'Steel and assembly emissions per equivalent turbine in both years',
          'Emisi baja dan perakitan per turbin setara pada kedua tahun',
        ],
        [
          'The assembly plant’s new annual emissions total',
          'Total emisi tahunan terbaru pabrik perakitan',
        ],
        [
          'Keep both the product and the production boundary comparable when a stage moves abroad.',
          'Gunakan produk dan cakupan produksi yang sebanding saat satu tahap pindah ke luar negeri.',
        ],
      ),
      task(
        'yemen-red-sea',
        [
          'Two relief plans claim the same spare vessels for overlapping voyages. How should planners estimate joint capacity?',
          'Dua rencana bantuan mengandalkan kapal cadangan yang sama untuk perjalanan yang waktunya bertumpuk. Bagaimana menghitung kapasitas gabungan?',
        ],
        [
          'Assign each vessel once during the overlap',
          'Alokasikan tiap kapal sekali saat jadwal bertumpuk',
        ],
        [
          'Sum the capacity listed in both plans',
          'Jumlahkan kapasitas yang tercantum di kedua rencana',
        ],
        [
          'The same vessel cannot serve two simultaneous routes. Match departure windows to the fleet.',
          'Kapal yang sama tak bisa melayani dua rute serentak. Cocokkan jadwal dengan armada.',
        ],
      ),
    ],
    [
      task(
        'singapore-exports',
        [
          'A council needs 16 of 22 votes. Seven islands oppose the draft. How many more votes can supporters gain at most from the remaining members if they already have 12?',
          'Dewan perlu 16 dari 22 suara. Tujuh negara pulau menolak draf. Jika sudah punya 12 suara, berapa tambahan maksimal dari anggota yang tersisa?',
        ],
        ['3 votes', '3 suara'],
        ['4 votes', '4 suara'],
        [
          'At most 15 can support it, leaving only three more. The coalition can block adoption.',
          'Maksimal 15 mendukung sehingga hanya ada tiga suara tambahan. Koalisi bisa menghalangi pengesahan.',
        ],
      ),
      task(
        'kazakhstan-land',
        [
          'A rail guarantee covers revenue below a fixed target. Freight shifts to a new road. Which indicator best measures the immediate public liability?',
          'Jaminan rel menutup pendapatan di bawah target tetap. Muatan beralih ke jalan baru. Indikator mana paling mengukur kewajiban langsung negara?',
        ],
        [
          'The gap between guaranteed and collected revenue',
          'Selisih pendapatan terjamin dan penerimaan aktual',
        ],
        ['The road’s total cargo value', 'Nilai seluruh muatan jalan baru'],
        [
          'The guarantee pays against lost rail revenue. Cargo value alone does not reveal the payment.',
          'Jaminan menutup kekurangan pendapatan rel. Nilai muatan saja tak menunjukkan pembayarannya.',
        ],
      ),
      task(
        'hormuz-week',
        [
          'An exporter offers a pipeline bypass at a western terminal. Oil from the eastern field has no feeder line there. Which check comes before adding bypass capacity?',
          'Eksportir menawarkan pipa alternatif di terminal barat. Ladang timur tidak punya pipa penghubung ke sana. Apa yang perlu diperiksa sebelum menambah kapasitas alternatif?',
        ],
        [
          'Whether another link can move eastern crude west',
          'Apakah jalur lain bisa mengirim minyak timur ke barat',
        ],
        ['The bypass nameplate rating alone', 'Kapasitas nominal pipa saja'],
        [
          'A route contributes only to the extent that cargo can reach it and exit it.',
          'Jalur berkontribusi sebatas muatan bisa masuk dan keluar.',
        ],
      ),
    ],
    // Expert
    [
      task(
        'egypt-ukraine-grain',
        [
          'A drought pact sends 40% of verified inflow downstream and buys the gap below a 30-unit floor. Inflow is 50. How much must be purchased?',
          'Pakta kekeringan mengirim 40% aliran terverifikasi ke hilir lalu membeli kekurangan dari batas minimum 30 unit. Aliran 50. Berapa yang harus dibeli?',
        ],
        ['10 units', '10 unit'],
        ['20 units', '20 unit'],
        [
          'The river provides 20. The purchase covers the difference between 20 and 30.',
          'Sungai memberi 20. Pembelian menutup selisih antara 20 dan 30.',
        ],
      ),
      task(
        'us-crude-price',
        [
          'Prices fall after a reserve release just as demand contracts. Which comparison best tests the policy explanation?',
          'Harga turun setelah pelepasan cadangan saat permintaan juga menyusut. Perbandingan mana paling menguji penjelasan kebijakan?',
        ],
        [
          'A similar market facing the contraction without the release',
          'Pasar serupa yang mengalami kontraksi tanpa pelepasan',
        ],
        ['The same market during last year’s boom', 'Pasar yang sama saat lonjakan tahun lalu'],
        [
          'Match the demand shock and check that the reserve release did not spill over into the comparison market.',
          'Samakan guncangan permintaan dan periksa apakah dampak pelepasan merambat ke pasar pembanding.',
        ],
      ),
      task(
        'cambodia-border',
        [
          'A treaty was amended to require joint approval for military transit. Three outlets repeat one official’s claim that approval was granted. Which new evidence best tests compliance?',
          'Perjanjian diubah sehingga transit militer perlu persetujuan bersama. Tiga media mengulang klaim satu pejabat bahwa izin sudah diberikan. Bukti baru mana paling menguji kepatuhan?',
        ],
        [
          'Dated endorsements from both governments before transit',
          'Persetujuan bertanggal kedua pemerintah sebelum transit',
        ],
        ['A second photo of troops after crossing', 'Foto kedua pasukan setelah menyeberang'],
        [
          'A crossing can occur without permission. The amended rule requires evidence of prior joint approval.',
          'Penyeberangan bisa terjadi tanpa izin. Aturan baru perlu bukti persetujuan bersama sebelumnya.',
        ],
      ),
    ],
    [
      task(
        'indonesia-coal-exports',
        [
          'A fuel shock raises fertilizer quotes by 20%. A cooperative locked in 60% of its order at the old price. Assuming identical original unit prices, how much does the whole bill rise?',
          'Guncangan bahan bakar menaikkan harga pupuk 20%. Koperasi mengunci 60% pesanan pada harga lama. Jika harga awal per unit sama, berapa kenaikan seluruh tagihan?',
        ],
        ['8 percent', '8 persen'],
        ['4 percent', '4 persen'],
        [
          'Only 40% reprices. Multiplying that share by 20% gives an 8% increase before any change in quantity.',
          'Hanya 40% terkena harga baru. Kalikan bagian itu dengan 20% sehingga tagihan naik 8% pada jumlah tetap.',
        ],
      ),
      task(
        'yemen-red-sea',
        [
          'A blockade and fuel rationing start together. Similar ports face the same ration, but only one is blockaded. Which observation most weakens the fuel-only explanation?',
          'Blokade dan penjatahan bahan bakar mulai bersamaan. Pelabuhan sebanding mendapat jatah sama, tetapi hanya satu diblokade. Temuan mana paling melemahkan dugaan bahwa bahan bakar satu-satunya penyebab?',
        ],
        [
          'A new delay confined to the blockaded port',
          'Penundaan baru hanya di pelabuhan yang diblokade',
        ],
        ['Equal new delays across both ports', 'Penundaan baru yang sama di kedua pelabuhan'],
        [
          'Shared rationing predicts similar shifts under comparable conditions. A local difference calls for another explanation.',
          'Penjatahan sama memprediksi perubahan serupa dalam kondisi sebanding. Perbedaan lokal perlu penjelasan lain.',
        ],
      ),
      task(
        'pakistan-border',
        [
          'An archive shows a crossing was open before sanctions. A later decree permits medical convoys only. A new video shows ambulances. How should a briefing on commercial access change?',
          'Arsip menunjukkan pos terbuka sebelum sanksi. Aturan kemudian hanya mengizinkan konvoi medis. Video baru menunjukkan ambulans. Bagaimana memperbarui laporan akses niaga?',
        ],
        [
          'Confirm medical passage and seek commercial manifests',
          'Catat lintasan medis dan cari manifes niaga',
        ],
        [
          'Infer a return to the pre-sanctions policy',
          'Simpulkan kebijakan sebelum sanksi kembali berlaku',
        ],
        [
          'Both the exception and full reopening predict ambulances. Freight evidence would distinguish the two accounts.',
          'Pengecualian dan pembukaan penuh sama-sama memungkinkan ambulans. Bukti muatan niaga bisa membedakan keduanya.',
        ],
      ),
    ],
  ]
}

export function trialTasks(rank: number, day: number): Task[] {
  return challenges[2 * rank + (day % 2)]
}

// A final worked decision uses the same figures and option order in both
// languages. No answers or unfinished calculations go into shared URLs.
export function application(rank: number, day: number) {
  const {
    first: a,
    second: b,
    total,
    offset: k,
    days: d,
    quantity,
    decision,
  } = constraints(rank, day)
  function problem(context: Pair, unit: Pair, options: [Pair, Pair], reason: Pair) {
    return { context, options, unit, reason, quantity, decision }
  }
  switch (rank) {
    case 0:
      return problem(
        [
          `A border bus has ${total} seats. Medics need ${k} of them. The crossing allows ${b} evacuees. How many evacuees can travel on this bus, and what limits the number?`,
          `Bus perbatasan punya ${total} kursi. Petugas medis perlu ${k} kursi. Pos mengizinkan ${b} pengungsi lewat. Berapa pengungsi yang bisa ikut bus ini dan apa pembatasnya?`,
        ],
        ['Evacuees', 'Jumlah pengungsi'],
        [
          ['Seats after the medics board', 'Sisa kursi setelah petugas medis naik'],
          ['The crossing permit', 'Izin melintas'],
        ],
        [
          `The bus has ${total} − ${k} = ${a} seats left. The permit covers ${b} people. The lower limit allows ${quantity} to travel.`,
          `Sisa kursi bus ${total} − ${k} = ${a}. Izin mencakup ${b} orang. Batas terendah membuat ${quantity} orang bisa ikut.`,
        ],
      )
    case 1:
      return problem(
        [
          `A ferry can deliver ${a} crates a day. The island pier can unload ${b}. Over ${d} days, how many crate slots go unused on the faster side? Which side needs an upgrade to move more food?`,
          `Feri bisa mengirim ${a} peti per hari. Dermaga pulau bisa membongkar ${b} peti per hari. Selama ${d} hari, berapa slot peti yang tak terpakai di sisi yang lebih cepat? Sisi mana yang perlu ditingkatkan agar lebih banyak pangan sampai?`,
        ],
        ['Unused capacity in crates', 'Kapasitas tersisa dalam peti'],
        [
          ['Ferry', 'Feri'],
          ['Pier', 'Dermaga'],
        ],
        [
          `The two rates differ by ${Math.abs(a - b)} crates a day. Over ${d} days the gap is ${quantity}. Improving the slower step raises deliveries.`,
          `Selisih kapasitasnya ${Math.abs(a - b)} peti per hari. Selama ${d} hari selisihnya ${quantity} peti. Tingkatkan kapasitas tahap yang lebih lambat.`,
        ],
      )
    case 2:
      return problem(
        [
          `A mill has ${total} tonnes of flour. It must reserve ${k} for local shops. A buyer abroad can import up to ${b} tonnes. If the mill ships as much as possible, how many tonnes stay behind? Which rule must change to sell more abroad?`,
          `Pabrik punya ${total} ton tepung. Sebanyak ${k} ton wajib disisihkan untuk toko lokal. Pembeli luar negeri bisa mengimpor hingga ${b} ton. Jika pengiriman dimaksimalkan, berapa ton yang tersisa? Aturan mana yang perlu diubah agar ekspor bisa naik?`,
        ],
        ['Tonnes remaining', 'Ton tersisa'],
        [
          ['Domestic reserve', 'Cadangan domestik'],
          ['Import ceiling', 'Batas impor'],
        ],
        [
          `Setting aside the reserve leaves ${a} tonnes available. The buyer can take up to ${b}. Shipping the smaller amount leaves ${quantity} at home.`,
          `Setelah alokasi lokal, tersedia ${a} ton. Batas pembeli ${b} ton. Jika angka yang lebih kecil dikirim, sisa di dalam negeri ${quantity} ton.`,
        ],
      )
    case 3:
      return problem(
        [
          `Two states share a canal. The treaty allows ${a} tankers daily, while pilots can escort ${b}. Another route can take ${k} tankers in total. In ${d} days, how many can pass across both routes? Which change would increase that total?`,
          `Dua negara berbagi kanal. Perjanjian mengizinkan ${a} tanker per hari, sementara pandu mampu mengawal ${b} tanker per hari. Jalur lain bisa menampung total ${k} tanker. Dalam ${d} hari, berapa tanker bisa lewat di kedua jalur? Perubahan mana yang menaikkan jumlah itu?`,
        ],
        ['Tankers', 'Jumlah tanker'],
        [
          ['Negotiate a higher treaty limit', 'Negosiasikan kenaikan batas perjanjian'],
          ['Hire more pilots', 'Tambah tenaga pandu'],
        ],
        [
          `Use the lower daily limit for ${d} days. Add the other route once. That gives ${Math.min(a, b)} × ${d} + ${k} = ${quantity} tankers.`,
          `Pakai batas harian terkecil selama ${d} hari. Tambahkan jalur lain sekali saja. Hasilnya ${Math.min(a, b)} × ${d} + ${k} = ${quantity} tanker.`,
        ],
      )
    case 4:
      return problem(
        [
          `Two rail operators promise ${a - k} and ${k} wagons daily. Both use one terminal rated for ${b + k} wagons, including ${k} slots reserved for local freight. How many export wagons can pass daily? Where would an extra slot help?`,
          `Dua operator kereta menawarkan ${a - k} dan ${k} gerbong per hari. Keduanya memakai satu terminal berkapasitas ${b + k} gerbong, termasuk ${k} jatah muatan lokal. Berapa gerbong ekspor yang bisa lewat tiap hari? Di mana tambahan satu slot akan berguna?`,
        ],
        ['Wagons per day', 'Gerbong per hari'],
        [
          ['On either rail service', 'Di salah satu layanan kereta'],
          ['At the shared terminal', 'Di terminal bersama'],
        ],
        [
          `The operators offer ${a} wagons together. Local freight leaves ${b} terminal slots. Both stages must handle every export wagon, so ${quantity} get through.`,
          `Gabungan kedua operator menyediakan ${a} gerbong. Setelah jatah lokal, tersisa ${b} slot di terminal. Tiap gerbong melewati kedua tahap, jadi hanya ${quantity} yang lolos.`,
        ],
      )
    default: {
      const overlap = Math.min(k, b - 1)
      return problem(
        [
          `Two observers log aid convoys. The port lists ${a}, customs lists ${b}, and ${overlap} appear in both logs. Each log has no internal duplicates. How many distinct convoys are documented? Which log adds more unique sightings to the other?`,
          `Dua pengamat mencatat konvoi bantuan. Pelabuhan mencatat ${a}, bea cukai ${b}, dan ${overlap} tercatat di keduanya. Tiap daftar bebas duplikat internal. Berapa konvoi berbeda yang tercatat? Daftar mana yang menambah lebih banyak konvoi unik ke daftar lain?`,
        ],
        ['Distinct convoys', 'Konvoi berbeda'],
        [
          ['Customs', 'Bea cukai'],
          ['Port', 'Pelabuhan'],
        ],
        [
          `Count shared sightings once. ${a} + ${b} − ${overlap} = ${quantity}. The port alone records ${a - overlap} and customs alone records ${b - overlap}.`,
          `Hitung konvoi yang sama sekali saja. ${a} + ${b} − ${overlap} = ${quantity}. Hanya pelabuhan mencatat ${a - overlap} konvoi dan hanya bea cukai mencatat ${b - overlap} konvoi.`,
        ],
      )
    }
  }
}
