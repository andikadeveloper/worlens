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
const decisions = /* @__PURE__ */ buildDecisions()
function buildDecisions(): Task[] {
  return [
    task(
      'kazakhstan-land',
      [
        'A port reopens but the single connecting railway is damaged. What should you verify first?',
        'Pelabuhan dibuka tetapi satu-satunya jalur keretanya rusak. Apa yang perlu diperiksa dulu?',
      ],
      ['Inland delivery capacity', 'Kapasitas pengiriman darat'],
      ['The port’s original opening date', 'Tanggal peresmian pelabuhan'],
      [
        'Cargo must reach its users after unloading.',
        'Muatan harus mencapai pengguna setelah dibongkar.',
      ],
    ),
    task(
      'indonesia-nickel',
      [
        'Supply is restored but processing is still suspended. Which figure best shows recovery?',
        'Pasokan pulih tetapi pengolahan masih terhenti. Angka mana paling mencerminkan pemulihan?',
      ],
      ['Finished shipments to customers', 'Kiriman barang jadi ke pelanggan'],
      ['Raw materials arriving at the gate', 'Bahan mentah yang tiba di gerbang'],
      ['Each stage can constrain the next.', 'Setiap tahap bisa membatasi tahap berikutnya.'],
    ),
    task(
      'malaysia-imports',
      [
        'A supplier offers a lower price conditional on exclusivity. What cost could the headline price hide?',
        'Pemasok menawarkan harga lebih rendah dengan syarat eksklusivitas. Biaya apa yang mungkin tersembunyi?',
      ],
      ['Losing the ability to switch suppliers', 'Hilangnya pilihan berganti pemasok'],
      ['A guaranteed drop in demand', 'Penurunan permintaan yang pasti'],
      ['Flexibility has value in a disruption.', 'Fleksibilitas bernilai saat terjadi gangguan.'],
    ),
    task(
      'cambodia-border',
      [
        'Transit depends on a neighboring state. What would help distinguish a credible promise from a press statement?',
        'Transit bergantung pada negara tetangga. Apa yang membedakan janji yang kredibel dari sekadar siaran pers?',
      ],
      ['An enforceable access agreement', 'Kesepakatan akses yang dapat ditegakkan'],
      ['The length of the joint statement', 'Panjang pernyataan bersama'],
      [
        'Check obligations, enforcement and incentives to withdraw.',
        'Periksa kewajiban, penegakan, dan insentif untuk menarik diri.',
      ],
    ),
    task(
      'yemen-red-sea',
      [
        'Two relief plans both assume exclusive use of the same spare vessels. How should the joint estimate change?',
        'Dua rencana bantuan mengandalkan penggunaan eksklusif kapal cadangan yang sama. Bagaimana menghitung kapasitas gabungan?',
      ],
      ['Allocate each ship only once', 'Alokasikan tiap kapal hanya sekali'],
      ['Add both independent estimates', 'Jumlahkan kedua estimasi terpisah'],
      [
        'Shared assets create correlated limits.',
        'Aset bersama menimbulkan batas yang saling berkaitan.',
      ],
    ),
    task(
      'us-crude-price',
      [
        'Prices fall after the reserve release. A recession starts that week. What would help isolate the policy effect?',
        'Harga turun setelah pelepasan cadangan. Resesi dimulai pada pekan yang sama. Apa yang membantu memisahkan dampak kebijakan?',
      ],
      [
        'A comparable market facing the recession without the release',
        'Pasar sebanding yang mengalami resesi tanpa pelepasan cadangan',
      ],
      [
        'The price immediately after the announcement alone',
        'Harga sesaat setelah pengumuman saja',
      ],
      [
        'A useful comparison shares the demand shock without the intervention. Check spillovers too.',
        'Pembanding yang berguna mengalami guncangan permintaan tanpa intervensi itu. Periksa juga efek rambatan.',
      ],
    ),
  ]
}

export function trialTasks(rank: number, day: number): Task[] {
  const days = 3 + (day % 5) + rank,
    flow = 5 + rank,
    alt = 1 + (day % 3),
    stock = rank + 2
  const { affected, diverted, shortfall } = exposure(days, flow, alt, stock)
  const extra = rank >= 3 ? 2 : 0
  const context: Pair = [
    `A terminal closes for ${days} days. It normally delivers ${flow} loads daily. A second port has ${alt + extra} slots a day${extra ? ', of which 2 are already booked' : ''}.`,
    `Terminal tutup ${days} hari. Biasanya terminal mengirim ${flow} muatan per hari. Pelabuhan kedua memiliki ${alt + extra} slot per hari${extra ? ', termasuk 2 yang sudah dipesan' : ''}.`,
  ]
  const loads = (n: number): Pair => [`${n} loads`, `${n} muatan`]
  return [
    task(
      'hormuz-week',
      [
        context[0] + ' How many loads can be diverted?',
        context[1] + ' Berapa muatan yang bisa dialihkan?',
      ],
      loads(diverted),
      loads(extra ? diverted + days * extra : affected),
      [
        `${alt} free slots × ${days} days = ${diverted}.`,
        `${alt} slot kosong × ${days} hari = ${diverted}.`,
      ],
    ),
    task(
      'egypt-ukraine-grain',
      [
        `Of ${affected} loads, ${diverted} can take another route. Reserves cover ${stock} loads in total. How much demand remains unmet?`,
        `Dari ${affected} muatan, ${diverted} bisa dialihkan. Cadangan cukup untuk total ${stock} muatan. Berapa kebutuhan yang tersisa?`,
      ],
      loads(shortfall),
      loads(affected - diverted),
      [
        `Subtract both buffers. ${affected} − ${diverted} − ${stock} = ${shortfall}.`,
        `Kurangi kedua penyangga. ${affected} − ${diverted} − ${stock} = ${shortfall}.`,
      ],
    ),
    decisions[rank],
  ]
}
