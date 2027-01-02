import type { CourseLesson } from './course-types.ts'

export const secondHalf: CourseLesson[] = [
  {
    id: 'security',
    title: ['Why countries feel threatened', 'Mengapa negara merasa terancam'],
    minutes: 7,
    hook: [
      'A ferry captain sees patrol boats on both sides of a strait. Each government says it sent them to keep the ferries safe. Why is the captain more nervous than yesterday?',
      'Seorang nakhoda feri melihat kapal patroli di kedua sisi selat. Kedua pemerintah mengaku ingin menjaga keselamatan feri. Mengapa hari ini ia justru lebih waswas?',
    ],
    sections: [
      {
        title: ['A view from the deck', 'Dari geladak feri'],
        body: [
          'Imagine that one coast guard adds a night patrol after a collision. Across the water, fishing crews see unfamiliar lights near their nets. They ask their government for an escort. Now the first coast guard faces a ship it never expected to meet there. Each side can point to something the other actually did to justify sending another boat.',
          'Bayangkan penjaga pantai menambah patroli malam setelah terjadi tabrakan. Di seberang selat, para nelayan melihat cahaya lampu yang tak biasa di dekat jaring mereka. Mereka meminta pengawalan kepada pemerintah. Kini penjaga pantai tadi berpapasan dengan kapal yang tak mereka duga akan melintas di sana. Tiap pihak punya alasan nyata untuk menambah kapal lagi, yakni tindakan pihak seberang.',
        ],
      },
      {
        title: ['How a precaution feeds a fear', 'Ketika langkah berjaga-jaga memicu kecemasan'],
        body: [
          'This loop is a security dilemma. Even governments that prefer peace can make each other less secure. A ship’s presence tells you something about capability: its crew could interrupt fishing. Intent is harder to see. The cost of guessing wrong also matters. A village with only one fishing ground stands to lose a season’s income if access disappears.',
          'Pola ini disebut dilema keamanan. Dua pemerintah yang sama-sama menginginkan perdamaian pun bisa membuat satu sama lain merasa kurang aman. Kehadiran kapal memberi petunjuk tentang kemampuan awaknya, misalnya untuk menghentikan kegiatan menangkap ikan. Niat mereka lebih sulit diketahui. Pertimbangkan juga akibat salah menilai keadaan. Desa yang hanya punya satu daerah tangkapan bisa kehilangan penghasilan semusim jika aksesnya tertutup.',
        ],
      },
      {
        title: ['Visitors in Norway', 'Tamu di Norwegia'],
        body: [
          'In 2018 NATO held a large military exercise called Trident Juncture in Norway. Under the Vienna Document, participating countries give advance notice of certain large exercises and invite observers when the relevant conditions apply. NATO reported that observers could attend briefings and speak to troops. Visitors from Russia and Ukraine were among those at a special event on 30 October.',
          'Pada 2018 NATO menggelar latihan besar bernama Trident Juncture di Norwegia. Berdasarkan Dokumen Wina, negara peserta wajib memberitahukan rencana latihan besar tertentu sebelumnya dan mengundang pengamat jika syaratnya terpenuhi. Menurut NATO, pengamat berkesempatan mengikuti pengarahan dan berbicara dengan prajurit. Tamu dari Rusia dan Ukraina turut hadir dalam acara khusus pada 30 Oktober.',
        ],
      },
      {
        title: ['What could change your mind?', 'Apa yang bisa mengubah penilaianmu?'],
        body: [
          'Observers can compare what a host announced with what they see. An invitation alone cannot establish peaceful intent. Back at the strait, suppose the patrol keeps blocking nets long after the advertised safety checks end. That would weaken the accident prevention explanation. Calling every confrontation a misunderstanding can hide deliberate pressure. Look for conduct that separates those explanations before assigning blame.',
          'Pengamat bisa membandingkan pengumuman tuan rumah dengan apa yang mereka saksikan. Undangan saja belum membuktikan niat damai. Kembali ke selat tadi, misalkan patroli terus menghalangi nelayan memasang jaring, padahal jadwal pemeriksaan keselamatan sudah lama berakhir. Alasan mencegah kecelakaan pun jadi kurang meyakinkan. Jika semua perselisihan dianggap salah paham, tekanan yang disengaja bisa luput dari perhatian. Cari tindakan yang membedakan kedua kemungkinan itu sebelum menyalahkan siapa pun.',
        ],
      },
    ],
    source: {
      name: 'NATO · Trident Juncture 2018',
      url: 'https://www.nato.int/en/news-and-events/articles/news/2018/11/01/international-observers-visit-exercise-trident-juncture-2018',
    },
    activity: {
      label: [
        'Read the Cambodia border map. Name the two parties and one thing the shading cannot tell you about intent.',
        'Baca peta perbatasan Kamboja. Sebutkan kedua pihak dan satu hal tentang niat mereka yang tak bisa diketahui dari warna peta.',
      ],
      href: '#read=cambodia-border',
    },
    quiz: [
      {
        question: [
          'What turns a precaution into a security dilemma?',
          'Kapan tindakan berjaga-jaga menimbulkan dilema keamanan?',
        ],
        options: [
          ['One side spends more than the other.', 'Belanja salah satu pihak lebih besar.'],
          [
            'Each side’s protective move alarms the other into responding.',
            'Langkah perlindungan tiap pihak membuat pihak lain cemas dan bereaksi.',
          ],
          ['Both sides know a collision happened.', 'Kedua pihak tahu telah terjadi tabrakan.'],
        ],
        correct: 1,
        why: [
          'The dilemma comes from the feedback between precautions and fear. A spending gap can exist without that reaction.',
          'Dilema muncul saat langkah berjaga-jaga dan rasa takut saling memperkuat. Selisih belanja bisa saja terjadi tanpa reaksi semacam itu.',
        ],
      },
      {
        question: [
          'What could visitors to Trident Juncture check for themselves?',
          'Apa yang bisa diperiksa sendiri oleh pengamat Trident Juncture?',
        ],
        options: [
          [
            'Whether future leaders would honor a promise',
            'Apakah pemimpin mendatang akan menepati janji',
          ],
          [
            'Whether all neighboring states felt safer',
            'Apakah semua negara tetangga merasa lebih aman',
          ],
          [
            'Whether visible activity matched the briefing',
            'Apakah kegiatan yang terlihat sesuai dengan pengarahan',
          ],
        ],
        correct: 2,
        why: [
          'Visitors could compare the account with conduct on the ground. Their access did not reveal every government’s private assessment.',
          'Pengamat bisa mencocokkan penjelasan dengan kegiatan di lapangan. Mereka tak punya akses ke penilaian internal setiap pemerintah.',
        ],
      },
      {
        question: [
          'Two neighbors call new border roads flood precautions. Which finding most challenges that explanation?',
          'Dua negara bertetangga mengaku membangun jalan perbatasan untuk menghadapi banjir. Temuan mana yang paling meragukan alasan itu?',
        ],
        options: [
          [
            'Officials bar evacuation buses even during floods.',
            'Petugas melarang bus evakuasi lewat bahkan saat banjir.',
          ],
          ['The roads can carry heavy vehicles.', 'Jalan itu bisa dilalui kendaraan berat.'],
          ['Both countries paved their roads.', 'Kedua negara mengaspal jalan masing-masing.'],
        ],
        correct: 0,
        why: [
          'Denying access during a flood conflicts with the stated purpose. Load capacity alone fits civilian relief as well as other uses.',
          'Larangan lewat saat banjir bertentangan dengan tujuan awal. Jalan yang kuat juga berguna untuk mengangkut bantuan bagi warga.',
        ],
      },
    ],
    cards: [
      {
        front: ['Security dilemma', 'Dilema keamanan'],
        back: [
          'Mutual precautions can leave both sides feeling less safe.',
          'Langkah pengamanan kedua pihak bisa membuat keduanya makin cemas.',
        ],
      },
      {
        front: ['Capability', 'Kemampuan'],
        back: [
          'What an actor has the means to do.',
          'Apa yang sanggup dilakukan suatu pihak dengan sarana yang ada.',
        ],
      },
      {
        front: ['Intent', 'Niat'],
        back: [
          'What an actor plans to do with those means.',
          'Rencana suatu pihak untuk menggunakan sarana itu.',
        ],
      },
      {
        front: ['Exposure to loss', 'Risiko kerugian'],
        back: [
          'What is at stake if a feared event occurs.',
          'Apa yang bisa hilang jika kekhawatiran menjadi kenyataan.',
        ],
      },
      {
        front: ['Advance notice', 'Pemberitahuan awal'],
        back: [
          'Sharing plans early enough for others to check what follows.',
          'Menyampaikan rencana sejak awal agar pihak lain bisa memeriksa pelaksanaannya.',
        ],
      },
    ],
  },
  {
    id: 'alliances',
    title: ['Why countries form alliances', 'Mengapa negara membentuk aliansi'],
    minutes: 7,
    hook: [
      'An island cabinet gets two offers: a promise to meet within hours and a promise to help if attacked. Which would you put in the emergency plan?',
      'Pemerintah sebuah negara kepulauan mendapat dua tawaran: janji untuk segera berunding dan janji untuk membantu jika terjadi serangan. Mana yang akan kamu masukkan dalam rencana darurat?',
    ],
    sections: [
      {
        title: ['A commitment made before a crisis', 'Janji sebelum krisis'],
        body: [
          'Suppose the island has a busy harbor and its neighbor has a fleet of cargo planes. Neither can move relief supplies quickly on its own. They could bargain over landing rights after an attack, when every hour counts. An alliance lets them agree in advance on mutual support and practice working together. A potential attacker must then consider a response from more than one country.',
          'Bayangkan pulau itu punya pelabuhan yang ramai dan negara tetangganya punya armada pesawat angkut. Keduanya sulit menyalurkan bantuan dengan cepat jika bekerja sendiri. Mereka bisa saja merundingkan izin mendarat setelah serangan terjadi, saat setiap jam begitu berharga. Lewat aliansi, mereka bisa menyepakati bentuk dukungan sejak awal dan berlatih bersama. Calon penyerang pun harus memperhitungkan kemungkinan tanggapan dari lebih dari satu negara.',
        ],
      },
      {
        title: ['Two different promises', 'Dua janji yang berbeda'],
        body: [
          'Read the North Atlantic Treaty, signed in 1949. Article 4 calls for consultation if any NATO ally sees a threat to its own or another member’s security, political independence or territorial integrity. Under Article 5, a covered armed attack on one counts as an attack on all. Each ally must assist and chooses the action it considers necessary. That can include armed force. The treaty also sets geographic limits.',
          'Perhatikan Perjanjian Atlantik Utara yang ditandatangani pada 1949. Menurut Pasal 4, para sekutu NATO berunding bila salah satu anggota menilai keamanan, kemerdekaan politik, atau keutuhan wilayah suatu negara anggota terancam. Menurut Pasal 5, serangan bersenjata terhadap satu anggota yang tercakup dalam perjanjian dianggap sebagai serangan terhadap semua anggota. Setiap sekutu wajib membantu dan menentukan sendiri tindakan yang dianggap perlu, termasuk kemungkinan menggunakan kekuatan bersenjata. Ada pula batas geografis yang berlaku.',
        ],
      },
      {
        title: ['Who watched the skies?', 'Siapa yang menjaga wilayah udara?'],
        body: [
          'After the attacks on the United States on 11 September 2001, NATO invoked Article 5 for the first time. On 2 October the North Atlantic Council confirmed that the attacks qualified. One result was visible over the United States itself: NATO radar aircraft helped patrol American skies. Crews came from thirteen member countries, according to NATO’s account.',
          'Setelah serangan 11 September 2001 di Amerika Serikat, NATO untuk pertama kalinya menerapkan Pasal 5. Pada 2 Oktober, Dewan Atlantik Utara memastikan bahwa serangan itu memenuhi ketentuan pasal tersebut. Salah satu hasilnya terlihat di wilayah udara AS sendiri. Pesawat radar NATO turut berpatroli di sana. Menurut catatan NATO, awaknya berasal dari tiga belas negara anggota.',
        ],
      },
      {
        title: ['Read it from the other chair', 'Coba duduk di kursi seberang'],
        body: [
          'The island may fear abandonment: will help arrive in time? Its neighbor may fear entrapment: could a reckless island government pull it into a dispute? A narrow promise can ease the second fear while deepening the first. Before counting allies, write down the event that triggers help, who decides its form and what preparation you can actually verify.',
          'Negara kepulauan itu mungkin khawatir ditinggal sendirian. Akankah bantuan datang tepat waktu? Tetangganya justru takut terseret sengketa jika pemerintah pulau itu bertindak gegabah. Janji yang terbatas bisa menenangkan pihak kedua sekaligus menambah kecemasan pihak pertama. Sebelum menghitung jumlah sekutu, catat kapan kewajiban membantu berlaku, siapa yang menentukan bentuk bantuan, dan persiapan apa yang bisa kamu periksa.',
        ],
      },
    ],
    source: {
      name: 'NATO · The North Atlantic Treaty, Articles 3–6',
      url: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/1949/04/04/the-north-atlantic-treaty',
    },
    more: [
      {
        name: 'NATO · Collective defence and Article 5',
        url: 'https://www.nato.int/en/what-we-do/introduction-to-nato/collective-defence-and-article-5',
      },
    ],
    activity: {
      label: [
        'Check US defense spending. What does an outlay show, and which alliance promise can’t you infer from it?',
        'Periksa belanja pertahanan AS. Apa yang terlihat dari realisasi belanja dan janji apa kepada sekutu yang tak bisa disimpulkan dari angka itu?',
      ],
      href: '#read=us-defense',
    },
    quiz: [
      {
        question: [
          'A member reports a threat and seeks talks. Which North Atlantic Treaty provision fits?',
          'Anggota NATO melaporkan ancaman dan meminta perundingan. Ketentuan mana yang sesuai?',
        ],
        options: [
          ['Article 5 on collective defense', 'Pasal 5 tentang pertahanan bersama'],
          ['Article 6 on geographic scope', 'Pasal 6 tentang cakupan wilayah'],
          ['Article 4 on consultation', 'Pasal 4 tentang konsultasi'],
        ],
        correct: 2,
        why: [
          'A perceived threat can prompt consultation under Article 4 before anyone establishes that a covered armed attack occurred.',
          'Pasal 4 memungkinkan anggota berunding ketika merasa terancam, bahkan sebelum ada kepastian tentang serangan bersenjata yang tercakup dalam perjanjian.',
        ],
      },
      {
        question: [
          'Why do the patrols after September 2001 help explain Article 5?',
          'Apa hubungan patroli setelah September 2001 dengan Pasal 5?',
        ],
        options: [
          [
            'Assistance can include patrolling an ally’s skies.',
            'Bantuan bisa berupa patroli di wilayah udara sekutu.',
          ],
          [
            'Each ally owed the same number of planes.',
            'Setiap sekutu wajib mengirim pesawat dalam jumlah yang sama.',
          ],
          [
            'Consultations alone fulfilled every duty.',
            'Berunding saja sudah memenuhi semua kewajiban.',
          ],
        ],
        correct: 0,
        why: [
          'NATO aircraft helped over US territory. The treaty requires assistance but leaves each ally a choice of measures.',
          'Pesawat NATO ikut berpatroli di wilayah AS. Perjanjian mewajibkan pemberian bantuan, tetapi tiap sekutu bisa memilih bentuknya.',
        ],
      },
      {
        question: [
          'A partner wants to exclude disputes its ally starts. Which risk worries it most?',
          'Sebuah negara ingin mengecualikan sengketa yang dimulai sekutunya dari perjanjian. Risiko apa yang paling dikhawatirkannya?',
        ],
        options: [
          ['Being left without help', 'Tak mendapat bantuan'],
          [
            'Being drawn into a fight it didn’t choose',
            'Terseret ke dalam konflik yang tak dikehendaki',
          ],
          ['Paying more for joint training', 'Menanggung kenaikan biaya latihan bersama'],
        ],
        correct: 1,
        why: [
          'The proposed limit targets entrapment. An ally worried about being deserted would usually seek firmer assurances of help.',
          'Batasan itu bertujuan agar negara tersebut tak terseret konflik. Sekutu yang takut ditinggalkan biasanya justru meminta jaminan bantuan yang lebih tegas.',
        ],
      },
    ],
    cards: [
      {
        front: ['Alliance', 'Aliansi'],
        back: [
          'An agreement between states to cooperate on security.',
          'Kesepakatan antarnegara untuk bekerja sama di bidang keamanan.',
        ],
      },
      {
        front: ['Consultation', 'Konsultasi'],
        back: ['A promise to discuss a threat together.', 'Janji untuk membahas ancaman bersama.'],
      },
      {
        front: ['Collective defense', 'Pertahanan bersama'],
        back: [
          'Members agree to help one another against a covered attack.',
          'Anggota sepakat saling membantu menghadapi serangan yang tercakup dalam perjanjian.',
        ],
      },
      {
        front: ['Abandonment', 'Ditinggalkan sekutu'],
        back: [
          'An ally fails to provide expected support.',
          'Sekutu tak memberikan dukungan yang diharapkan.',
        ],
      },
      {
        front: ['Entrapment', 'Terseret konflik'],
        back: [
          'A partner’s choices pull you into an unwanted fight.',
          'Keputusan sekutu menyeretmu ke dalam konflik yang tak kamu inginkan.',
        ],
      },
    ],
  },
  {
    id: 'deterrence',
    title: [
      'Why enemies sometimes avoid war',
      'Mengapa pihak yang bermusuhan kadang menghindari perang',
    ],
    minutes: 8,
    hook: [
      'At dawn the border crossing opens as usual. A minister credits last night’s warning. How would you check a claim about a war that never started?',
      'Saat fajar, pos perbatasan buka seperti biasa. Seorang menteri menyebutnya hasil peringatan semalam. Bagaimana caramu menguji klaim tentang perang yang tak pernah terjadi?',
    ],
    sections: [
      {
        title: ['A decision in someone else’s office', 'Keputusan di pihak lawan'],
        body: [
          'Deterrence means trying to keep someone from acting by changing what they expect will happen. A government might abandon a plan because success looks unlikely, or because even success would carry costs it cannot accept. Either way, the judgment that matters belongs to the other side. A warning that sounds firm at home may sound implausible abroad.',
          'Penangkalan adalah upaya mencegah pihak lain bertindak dengan mengubah perkiraannya tentang akibat tindakan itu. Suatu pemerintah mungkin membatalkan rencana karena kecil peluangnya untuk berhasil. Bisa juga karena sekalipun berhasil, harga yang harus dibayar terlalu mahal. Dalam kedua situasi itu, penilaian pihak lawanlah yang menentukan. Peringatan yang terdengar tegas di dalam negeri belum tentu dipercaya di luar negeri.',
        ],
      },
      {
        title: ['Two messages about Cuba', 'Dua pesan tentang Kuba'],
        body: [
          'In October 1962 the United States and the Soviet Union came close to nuclear war over Soviet missiles in Cuba. President John F. Kennedy offered assurances against an attack on Cuba as part of a proposed settlement. In private, his brother Robert also told the Soviet ambassador that the United States planned to remove missiles from Turkey soon. On 28 October Nikita Khrushchev announced that the Soviet missiles would leave Cuba.',
          'Pada Oktober 1962, Amerika Serikat dan Uni Soviet nyaris terlibat perang nuklir akibat penempatan rudal Soviet di Kuba. Dalam usulan penyelesaian krisis, Presiden John F. Kennedy menawarkan jaminan bahwa AS tidak akan menyerang Kuba. Lewat pertemuan tertutup, adiknya, Robert, juga memberi tahu duta besar Soviet bahwa AS berencana segera menarik rudal dari Turki. Pada 28 Oktober, Nikita Khrushchev mengumumkan bahwa Uni Soviet akan menarik rudalnya dari Kuba.',
        ],
      },
      {
        title: ['The missing comparison', 'Pembanding yang tak bisa kita amati'],
        body: [
          'Fear of escalation may help explain restraint. The negotiations also gave each side a reason to accept a settlement. We cannot replay that week without the warnings to isolate their effect. For the minister’s claim, look for records showing that the other government seriously considered an attack and revised its plans because of the warning. A quiet morning fits other explanations too.',
          'Kekhawatiran bahwa konflik akan meluas mungkin ikut membuat kedua pihak menahan diri. Perundingan juga memberi masing-masing pihak alasan untuk bersepakat. Kita tak bisa mengulang pekan itu tanpa peringatan untuk mengukur pengaruhnya secara terpisah. Untuk menguji klaim sang menteri, cari catatan yang menunjukkan bahwa pemerintah lawan sempat mempertimbangkan serangan dengan serius lalu mengubah rencana karena peringatan tersebut. Pagi yang tenang bisa punya sebab lain.',
        ],
      },
      {
        title: ['Who gets to accept the risk?', 'Siapa yang berhak menerima risiko itu?'],
        body: [
          'A family living near the crossing has no seat at the negotiating table. In a nuclear crisis the stakes extend far beyond the border. The International Committee of the Red Cross warns that a nuclear explosion in a populated area would cause mass casualties and overwhelm relief efforts. Even if a threat influences a leader, ask whose lives it puts at risk and whether a negotiated assurance could reduce that danger.',
          'Keluarga yang tinggal di dekat pos perbatasan tak ikut duduk di meja perundingan. Dalam krisis nuklir, bahayanya menjangkau jauh melewati perbatasan. Komite Internasional Palang Merah memperingatkan bahwa ledakan nuklir di kawasan berpenduduk akan menimbulkan korban massal dan melampaui kemampuan tim penolong. Sekalipun ancaman memengaruhi keputusan pemimpin, pertimbangkan siapa yang mempertaruhkan nyawa dan apakah jaminan yang disepakati lewat perundingan bisa mengurangi bahaya itu.',
        ],
      },
    ],
    source: {
      name: 'U.S. Office of the Historian · The Cuban Missile Crisis, October 1962',
      url: 'https://history.state.gov/milestones/1961-1968/cuban-missile-crisis',
    },
    more: [
      {
        name: 'ICRC · Humanitarian impacts and risks of use of nuclear weapons',
        url: 'https://www.icrc.org/en/document/humanitarian-impacts-and-risks-use-nuclear-weapons',
      },
    ],
    activity: {
      label: [
        'Try the Hormuz scenario. Separate the cost of a possible closure from evidence that a warning prevented one.',
        'Coba skenario Hormuz. Bedakan dampak jika selat ditutup dari bukti bahwa peringatan berhasil mencegah penutupan.',
      ],
      href: '#read=hormuz-week',
    },
    quiz: [
      {
        question: [
          'Which decision best illustrates deterrence?',
          'Keputusan mana yang paling jelas menunjukkan penangkalan?',
        ],
        options: [
          [
            'A cabinet abandons an attack plan because it expects heavy losses.',
            'Pemerintah membatalkan rencana serangan karena memperkirakan kerugiannya terlalu besar.',
          ],
          [
            'Two governments settle a fishing quota by lottery.',
            'Dua pemerintah menyepakati kuota tangkap lewat undian.',
          ],
          [
            'A court orders compensation after a clash.',
            'Pengadilan memerintahkan ganti rugi setelah bentrokan.',
          ],
        ],
        correct: 0,
        why: [
          'The prospect of costs changed a choice before the attack. Compensation imposed afterward need not have affected that decision.',
          'Perkiraan kerugian mengubah keputusan sebelum serangan terjadi. Ganti rugi setelah bentrokan belum tentu memengaruhi keputusan sebelumnya.',
        ],
      },
      {
        question: [
          'What does the private conversation about Turkey add to the Cuba case?',
          'Apa arti pembicaraan tertutup tentang Turki bagi pemahaman kita tentang krisis Kuba?',
        ],
        options: [
          ['The two sides had stopped negotiating.', 'Kedua pihak sudah berhenti berunding.'],
          [
            'The crisis ended before any offers were made.',
            'Krisis berakhir sebelum ada tawaran apa pun.',
          ],
          [
            'Private assurances also shaped the options under discussion.',
            'Jaminan yang disampaikan secara tertutup ikut menentukan pilihan yang dibahas.',
          ],
        ],
        correct: 2,
        why: [
          'Robert Kennedy discussed a planned withdrawal. Public warnings alone leave out a possible incentive to settle.',
          'Robert Kennedy membahas rencana penarikan rudal. Jika hanya melihat peringatan terbuka, kita melewatkan salah satu alasan untuk bersepakat.',
        ],
      },
      {
        question: [
          'A port stays open after a warning. A leaked diary says closure was never considered. If authentic, what changes?',
          'Pelabuhan tetap buka setelah ada peringatan. Menurut catatan harian yang bocor, penutupan tak pernah dipertimbangkan. Jika catatan itu asli, apa yang berubah?',
        ],
        options: [
          ['The warning looks more credible.', 'Peringatan itu makin meyakinkan.'],
          [
            'The claim that the warning changed the decision weakens.',
            'Klaim bahwa peringatan mengubah keputusan makin lemah.',
          ],
          ['The cost of closure must have fallen.', 'Biaya penutupan pasti turun.'],
        ],
        correct: 1,
        why: [
          'If nobody planned to close the port, it might have stayed open without a warning. The diary says nothing about financial costs.',
          'Jika tak ada rencana penutupan, pelabuhan mungkin tetap buka tanpa peringatan. Catatan tadi tak membahas biaya penutupan.',
        ],
      },
    ],
    cards: [
      {
        front: ['Deterrence', 'Penangkalan'],
        back: [
          'Changing expectations to discourage an action.',
          'Mengubah perkiraan pihak lain agar ia urung bertindak.',
        ],
      },
      {
        front: ['Credibility', 'Kredibilitas'],
        back: [
          'How believable a promise or warning seems to its recipient.',
          'Seberapa jauh penerima memercayai janji atau peringatan.',
        ],
      },
      {
        front: ['Escalation', 'Eskalasi'],
        back: ['A conflict grows in intensity or scope.', 'Konflik makin sengit atau meluas.'],
      },
      {
        front: ['Assurance', 'Jaminan'],
        back: [
          'A commitment that eases fears about accepting a deal.',
          'Janji yang meredakan kekhawatiran jika kesepakatan diterima.',
        ],
      },
      {
        front: ['Counterfactual', 'Situasi pembanding hipotetis'],
        back: [
          'What would have happened without the warning?',
          'Apa yang akan terjadi tanpa peringatan itu?',
        ],
      },
    ],
  },
  {
    id: 'sanctions',
    title: ['Economic warfare', 'Perang ekonomi'],
    minutes: 8,
    hook: [
      'A tanker is full, the crew is ready and the cargo has a buyer. The sale may still depend on a signature at an insurance office thousands of kilometers away.',
      'Kapal tanker sudah punya pembeli untuk seluruh muatannya. Awak kapal pun siap berangkat. Namun, transaksi masih bisa bergantung pada tanda tangan di kantor asuransi ribuan kilometer jauhnya.',
    ],
    sections: [
      {
        title: ['Who can say no to a sale?', 'Siapa yang bisa menggagalkan transaksi?'],
        body: [
          'Governments use economic sanctions to restrict dealings with a country, company or person. A ban on buying a product works through customers. A restriction on insurance works through a different relationship. A shipowner faces losses if an accident happens, and a port may require proof of coverage. That gives countries where insurers operate influence over sales between other countries.',
          'Pemerintah menggunakan sanksi ekonomi untuk membatasi transaksi dengan negara, perusahaan, atau orang tertentu. Larangan membeli suatu produk menyasar pembelinya. Pembatasan asuransi bekerja lewat hubungan lain. Pemilik kapal menanggung risiko kerugian jika terjadi kecelakaan, sedangkan pengelola pelabuhan bisa meminta bukti pertanggungan. Karena itu, negara tempat perusahaan asuransi beroperasi bisa memengaruhi transaksi antara dua negara lain.',
        ],
      },
      {
        title: ['A ceiling with two aims', 'Satu batas harga, dua tujuan'],
        body: [
          'On 2 December 2022 the US Treasury described a plan by the G7, the European Union and Australia. For Russian crude oil transported by sea, the coalition would restrict services such as maritime insurance and trade finance unless the buyer paid US$60 a barrel or less. That was the original cap. The coalition wanted to reduce Russia’s oil revenue while keeping oil available to buyers during Russia’s war in Ukraine.',
          'Pada 2 Desember 2022, Departemen Keuangan AS menjelaskan rencana G7, Uni Eropa, dan Australia. Untuk minyak mentah asal Rusia yang diangkut lewat laut, koalisi itu akan membatasi layanan seperti asuransi pelayaran dan pembiayaan perdagangan, kecuali jika pembeli membayar paling tinggi US$60 per barel. Itulah batas harga awalnya. Koalisi ingin mengurangi pendapatan Rusia dari minyak sekaligus menjaga pasokan bagi pembeli selama perang Rusia di Ukraina.',
        ],
      },
      {
        title: ['Follow the money and the barrels', 'Telusuri uang dan volume minyaknya'],
        body: [
          'Suppose a seller ships the same number of barrels as before but receives less for each one. Gross sales revenue falls even though export volume holds steady. Now suppose world prices were falling anyway. To estimate what the cap changed, compare the seller’s price with prices for similar oil over the same period. Check whether transport costs are included on both sides.',
          'Misalkan penjual mengirim minyak dalam jumlah yang sama seperti sebelumnya, tetapi menerima pembayaran yang lebih rendah per barel. Pendapatan kotor turun meskipun volume ekspor tetap. Bagaimana jika harga dunia memang sedang turun? Untuk menaksir pengaruh batas harga, bandingkan harga yang diterima penjual dengan harga minyak sejenis pada periode yang sama. Periksa apakah kedua harga sama-sama memperhitungkan ongkos angkut.',
        ],
      },
      {
        title: ['A bus fare is another test', 'Periksa juga ongkos bus'],
        body: [
          'A broad embargo might cut sales more sharply. If it also left buyers competing for scarce supply, a bus operator abroad could face higher fuel bills and raise fares. That possibility helps explain the narrower design. Judge the policy separately on seller revenue, supply and costs to households. None of those measures alone tells you whether a government changed course.',
          'Embargo yang luas mungkin memangkas penjualan lebih tajam. Jika pembeli kemudian berebut pasokan yang langka, pengusaha bus di negara lain bisa menghadapi lonjakan biaya bahan bakar lalu menaikkan tarif. Kemungkinan ini membantu menjelaskan mengapa cakupan kebijakan tadi lebih sempit. Nilai dampak kebijakan terhadap pendapatan penjual, pasokan, dan pengeluaran keluarga secara terpisah. Satu ukuran saja tak cukup untuk mengetahui apakah pemerintah mengubah sikap.',
        ],
      },
    ],
    source: {
      name: 'U.S. Treasury · Price cap on Russian oil, December 2022',
      url: 'https://home.treasury.gov/news/press-releases/jy1141',
    },
    activity: {
      label: [
        'Read Malaysia’s import ratio. Which supplier and price details would you still need to estimate the cost of a cutoff?',
        'Baca rasio impor Malaysia. Data pemasok dan harga apa yang masih kamu perlukan untuk menaksir biaya jika pasokan terputus?',
      ],
      href: '#read=malaysia-imports',
    },
    quiz: [
      {
        question: [
          'What did the original US$60 cap condition access to?',
          'Apa yang bergantung pada batas harga awal US$60 itu?',
        ],
        options: [
          ['Every sale of fuel at a filling station', 'Semua penjualan bahan bakar di SPBU'],
          [
            'Coalition services for seaborne Russian crude',
            'Layanan dari negara koalisi untuk minyak mentah Rusia yang diangkut lewat laut',
          ],
          ['All crude production worldwide', 'Seluruh produksi minyak mentah dunia'],
        ],
        correct: 1,
        why: [
          'The rule linked services such as maritime insurance to the purchase price per barrel. It did not set a retail fuel price.',
          'Aturan itu mengaitkan layanan seperti asuransi pelayaran dengan harga beli per barel. Aturan tersebut tak menetapkan harga eceran bahan bakar.',
        ],
      },
      {
        question: [
          'Why might the coalition want exports to continue?',
          'Mengapa koalisi ingin ekspor tetap berlangsung?',
        ],
        options: [
          [
            'To limit the risk of shortages for buyers',
            'Untuk mengurangi risiko kelangkaan bagi pembeli',
          ],
          [
            'To guarantee the seller’s previous revenue',
            'Untuk menjamin pendapatan penjual tetap seperti sebelumnya',
          ],
          [
            'To replace insurance with a production quota',
            'Untuk mengganti asuransi dengan kuota produksi',
          ],
        ],
        correct: 0,
        why: [
          'Keeping oil on the market was one stated aim. A lower price could still reduce the seller’s receipts on that volume.',
          'Menjaga pasokan di pasar merupakan salah satu tujuan koalisi. Harga yang lebih rendah tetap bisa mengurangi penerimaan penjual untuk volume yang sama.',
        ],
      },
      {
        question: [
          'After a restriction, a cocoa exporter earns less on unchanged volume. Which comparison helps test the restriction’s effect?',
          'Setelah ada pembatasan, pendapatan eksportir kakao turun meski volumenya tetap. Perbandingan mana yang membantu menguji dampak pembatasan itu?',
        ],
        options: [
          [
            'Its bean price against retail chocolate sales',
            'Harga bijinya dengan penjualan cokelat eceran',
          ],
          [
            'This year’s shipments against last year’s output',
            'Pengiriman tahun ini dengan produksi tahun lalu',
          ],
          [
            'Its price trend against similar unrestricted beans',
            'Tren harganya dengan tren harga biji sejenis yang tak terkena pembatasan',
          ],
        ],
        correct: 2,
        why: [
          'A common price decline could explain the drop. Comparing similar beans over the same dates helps distinguish that from a seller-specific discount.',
          'Penurunan harga di seluruh pasar bisa menjelaskan berkurangnya pendapatan. Perbandingan dengan biji sejenis pada periode yang sama membantu menguji apakah hanya penjual itu yang harus memberi potongan harga.',
        ],
      },
    ],
    cards: [
      {
        front: ['Economic sanction', 'Sanksi ekonomi'],
        back: [
          'A restriction on economic dealings used to exert pressure.',
          'Pembatasan transaksi ekonomi untuk memberi tekanan.',
        ],
      },
      {
        front: ['Embargo', 'Embargo dagang'],
        back: ['A ban on specified trade.', 'Larangan atas kegiatan perdagangan tertentu.'],
      },
      {
        front: ['Price cap', 'Batas harga'],
        back: [
          'The highest price allowed under a particular rule.',
          'Harga tertinggi yang diizinkan menurut aturan tertentu.',
        ],
      },
      {
        front: ['Gross sales revenue', 'Pendapatan kotor penjualan'],
        back: [
          'Price times quantity sold, before costs.',
          'Harga dikali jumlah yang terjual, sebelum dikurangi biaya.',
        ],
      },
      {
        front: ['Cost pass-through', 'Penerusan biaya'],
        back: [
          'A business raises customer prices to cover higher costs.',
          'Perusahaan membebankan kenaikan biaya kepada pelanggan lewat kenaikan harga.',
        ],
      },
    ],
  },
  {
    id: 'proxies',
    title: ['Fighting through others', 'Berperang lewat pihak lain'],
    minutes: 8,
    hook: [
      'The minister who pays an armed group signs a truce. The road to the clinic stays closed. Whose agreement did the negotiators miss?',
      'Menteri yang mendanai sebuah kelompok bersenjata menandatangani gencatan senjata. Jalan menuju klinik masih ditutup. Siapa yang belum diajak bersepakat?',
    ],
    sections: [
      {
        title: ['Two reasons to fight', 'Dua alasan untuk berperang'],
        body: [
          'In a proxy conflict, an outside power backs another actor to fight in pursuit of its own aims. Imagine a foreign government keen to put pressure on a rival without sending its own forces. A local armed group accepts its support because the group wants control of a provincial council. They may agree about whom to oppose and disagree about when to stop.',
          'Dalam perang proksi, negara luar berusaha mencapai tujuannya dengan mendukung pihak lain yang bertempur di lapangan. Bayangkan pemerintah asing ingin menekan lawan tanpa mengirim pasukannya sendiri. Sebuah kelompok bersenjata setempat menerima bantuan itu karena ingin menguasai dewan provinsi. Kedua pihak bisa sepakat soal siapa yang mereka lawan, tetapi berbeda pendapat soal kapan harus berhenti berperang.',
        ],
      },
      {
        title: ['The road to the clinic', 'Jalan menuju klinik'],
        body: [
          'For the foreign ministry, a promise from its rival might be enough to end the dispute. The group still wants seats on the council. Residents along the road may have a third priority: getting patients through before dark. Calling the fighters proxies tells us about a relationship. It leaves out the local politics that could keep the road closed tomorrow.',
          'Bagi kementerian luar negeri, janji dari pihak lawan mungkin cukup untuk mengakhiri sengketa. Kelompok bersenjata masih mengincar kursi di dewan. Warga di sepanjang jalan mungkin punya prioritas lain, yakni mengantar pasien ke klinik sebelum gelap. Sebutan proksi memberi tahu kita tentang hubungan antarpihak. Sebutan itu belum menjelaskan persoalan politik setempat yang bisa membuat jalan tetap tertutup esok hari.',
        ],
      },
      {
        title: ['What the judges separated', 'Dua persoalan di mata hakim'],
        body: [
          'On 27 June 1986 the International Court of Justice ruled in Nicaragua’s case against the United States. It found that US support for the contras, including financing and training, breached the duty not to intervene in another state’s affairs. A separate question was whether alleged violations by the contras could be attributed to the United States. For those acts, the Court looked for effective control over the operations concerned. Support alone did not establish it.',
          'Pada 27 Juni 1986, Mahkamah Internasional memutus perkara yang diajukan Nikaragua terhadap Amerika Serikat. Menurut Mahkamah, dukungan AS kepada kelompok Contra, termasuk pendanaan dan pelatihan, melanggar kewajiban untuk tidak mencampuri urusan negara lain. Persoalan lain ialah apakah AS dapat dimintai pertanggungjawaban atas dugaan pelanggaran oleh Contra. Untuk itu, Mahkamah menilai apakah AS memegang kendali efektif atas operasi terkait. Bukti dukungan saja tidak cukup untuk membuktikan kendali tersebut.',
        ],
      },
      {
        title: ['Influence short of command', 'Berpengaruh tanpa memegang komando'],
        body: [
          'A sponsor may still have influence. The International Committee of the Red Cross points out that partners can use that influence to protect civilians. In the clinic example, ask who can authorize passage locally, who can press for it and how residents can report whether patients actually get through. A signed truce answers none of those questions by itself.',
          'Pemberi dukungan masih bisa punya pengaruh. Komite Internasional Palang Merah menjelaskan bahwa para mitra dapat menggunakan pengaruh mereka untuk melindungi warga sipil. Dalam contoh klinik tadi, cari tahu siapa yang berwenang membuka akses di lokasi, siapa yang bisa mendesaknya, dan bagaimana warga dapat melaporkan apakah pasien benar-benar bisa lewat. Naskah gencatan senjata saja belum menjawab pertanyaan itu.',
        ],
      },
    ],
    source: {
      name: 'ICJ · Nicaragua v. United States, 27 June 1986, §§ 115–116, 292',
      url: 'https://www.icj-cij.org/node/103143',
    },
    more: [
      {
        name: 'ICRC · Support relationships',
        url: 'https://www.icrc.org/en/support-relationships',
      },
    ],
    activity: {
      label: [
        'Check the Syria refugee map. What does it record about people, and what evidence would you need to attribute a specific incident?',
        'Periksa peta pengungsi asal Suriah. Apa yang dicatat tentang mereka? Bukti apa yang diperlukan untuk menentukan siapa yang bertanggung jawab atas suatu insiden?',
      ],
      href: '#read=syria-origin',
    },
    quiz: [
      {
        question: [
          'Why might the local group reject a truce its sponsor accepts?',
          'Mengapa kelompok setempat bisa menolak gencatan senjata yang disetujui penyokongnya?',
        ],
        options: [
          [
            'The interstate agreement automatically binds local groups.',
            'Kesepakatan antarnegara otomatis mengikat kelompok setempat.',
          ],
          [
            'Signing a truce cancels local grievances.',
            'Gencatan senjata menghapus keluhan warga setempat.',
          ],
          [
            'The deal may leave the council dispute unresolved.',
            'Sengketa tentang kursi di dewan mungkin belum selesai.',
          ],
        ],
        correct: 2,
        why: [
          'Pressure on a foreign rival and control of a council are different goals. A bargain can satisfy one without touching the other.',
          'Menekan lawan di luar negeri dan menguasai dewan adalah dua tujuan berbeda. Kesepakatan bisa memenuhi tujuan pertama tanpa membahas tujuan kedua.',
        ],
      },
      {
        question: [
          'Which conclusion fits the Nicaragua judgment?',
          'Kesimpulan mana yang sesuai dengan putusan perkara Nikaragua?',
        ],
        options: [
          [
            'Every act by the contras counted as a US act.',
            'Semua tindakan Contra dianggap sebagai tindakan AS.',
          ],
          [
            'The support itself breached a duty, but attribution required more evidence.',
            'Dukungan itu sendiri melanggar kewajiban, tetapi penentuan tanggung jawab atas tindakan Contra perlu bukti lain.',
          ],
          [
            'The Court found no breach by the United States.',
            'Mahkamah tak menemukan pelanggaran oleh AS.',
          ],
        ],
        correct: 1,
        why: [
          'The Court distinguished unlawful intervention from effective control over the operations in which particular violations allegedly occurred.',
          'Mahkamah membedakan campur tangan yang melanggar hukum dari kendali efektif atas operasi yang diduga melibatkan pelanggaran tertentu.',
        ],
      },
      {
        question: [
          'A donor says it secured safe passage for school buses. What best tests the outcome?',
          'Donatur mengaku berhasil mengupayakan jalur aman untuk bus sekolah. Apa cara terbaik untuk menguji hasilnya?',
        ],
        options: [
          [
            'Compare drivers’ trip logs with families’ accounts of arrivals.',
            'Cocokkan catatan perjalanan pengemudi dengan keterangan keluarga tentang kedatangan anak.',
          ],
          [
            'Count meetings between the donor and local leaders.',
            'Hitung pertemuan donatur dengan pemimpin setempat.',
          ],
          [
            'Check the value of the donor’s last transfer.',
            'Periksa nilai transfer terakhir dari donatur.',
          ],
        ],
        correct: 0,
        why: [
          'Trips and arrivals bear directly on access. Meetings and payments may show involvement without showing whether children got through.',
          'Catatan perjalanan dan kedatangan langsung berkaitan dengan akses. Pertemuan dan pembayaran menunjukkan keterlibatan, tetapi belum membuktikan anak-anak bisa lewat.',
        ],
      },
    ],
    cards: [
      {
        front: ['Proxy relationship', 'Hubungan proksi'],
        back: [
          'An outside power pursues its aims through another party’s fighting.',
          'Kekuatan luar mengejar tujuannya melalui pihak lain yang berperang.',
        ],
      },
      {
        front: ['Sponsor', 'Penyokong'],
        back: [
          'An actor that provides backing to another party.',
          'Pihak yang memberi dukungan kepada pihak lain.',
        ],
      },
      {
        front: ['Local agency', 'Kemandirian pihak setempat'],
        back: [
          'Local actors can make choices for their own reasons.',
          'Pihak setempat bisa mengambil keputusan atas pertimbangan sendiri.',
        ],
      },
      {
        front: ['Attribution of conduct', 'Atribusi tindakan'],
        back: [
          'Determining whose act something counts as in law.',
          'Menentukan siapa yang secara hukum dianggap melakukan suatu tindakan.',
        ],
      },
      {
        front: [
          'Effective control in the Nicaragua case',
          'Kendali efektif dalam perkara Nikaragua',
        ],
        back: [
          'Control over the relevant operations, beyond general support.',
          'Kendali atas operasi terkait, lebih dari sekadar dukungan umum.',
        ],
      },
    ],
  },
  {
    id: 'crisis',
    title: ['How to analyze a geopolitical crisis', 'Cara menganalisis krisis geopolitik'],
    minutes: 12,
    hook: [
      'A baker gets a message: “Half the trade is gone. Buy flour now.” The message includes a real statistic. Would you order an extra truckload?',
      'Seorang pengusaha roti menerima pesan: “Separuh perdagangan lenyap. Beli tepung sekarang.” Angka dalam pesan itu berasal dari data asli. Apakah kamu akan memesan satu truk tepung tambahan?',
    ],
    sections: [
      {
        title: ['Put the missing words back', 'Lengkapi kalimatnya'],
        body: [
          'Start a crisis brief with one sentence you can defend. On 7 March 2024 the IMF reported that the volume of trade passing through the Suez Canal in January and February was down 50% from the same months a year earlier. Circle the route and underline the comparison period. The figure says nothing directly about the world’s supply of flour.',
          'Awali laporan krisis dengan satu kalimat yang bisa kamu pertanggungjawabkan. Pada 7 Maret 2024, IMF melaporkan bahwa volume perdagangan yang melewati Terusan Suez pada Januari dan Februari turun 50% dibandingkan dengan dua bulan yang sama tahun sebelumnya. Lingkari nama jalur dan garis bawahi periode pembandingnya. Angka itu tak memberi keterangan langsung tentang pasokan tepung dunia.',
        ],
      },
      {
        title: ['Trace the decisions', 'Telusuri keputusan tiap pihak'],
        body: [
          'Attacks on ships in the Red Sea made the passage riskier. A carrier could take the longer route around southern Africa to protect its crew. The mill might then receive wheat late, even if the supplier shipped on time. For our baker, the first useful call is to the mill: which cargo is delayed, and how much wheat is already in storage?',
          'Serangan terhadap kapal di Laut Merah membuat pelayaran di sana makin berisiko. Perusahaan pelayaran bisa memilih rute yang lebih panjang mengitari selatan Afrika demi keselamatan awaknya. Akibatnya, gandum mungkin terlambat sampai di penggilingan meski pemasok mengirimnya tepat waktu. Sebaiknya pengusaha roti tadi menelepon penggilingan dulu. Kiriman mana yang terlambat dan berapa banyak gandum yang sudah ada di gudang?',
        ],
      },
      {
        title: ['Look for the cargo elsewhere', 'Cari muatan itu di jalur lain'],
        body: [
          'Fewer orders could also mean less traffic. If ships changed course instead, expect more traffic on another route. The IMF estimated that traffic around the Cape of Good Hope rose 74% over the same comparison period. That supports the diversion explanation. The two percentages have different starting volumes, so subtracting one from the other cannot tell you the net change in world trade.',
          'Lalu lintas kapal juga bisa berkurang karena pesanan menurun. Jika penyebabnya pengalihan rute, lalu lintas di jalur lain semestinya bertambah. Menurut perkiraan IMF, arus perdagangan yang melewati Tanjung Harapan naik 74% untuk periode perbandingan yang sama. Ini mendukung dugaan pengalihan rute. Volume awal di kedua jalur berbeda. Mengurangkan kedua persentase itu tak akan menghasilkan perubahan bersih perdagangan dunia.',
        ],
      },
      {
        title: ['Give advice that can change', 'Beri saran yang bisa ditinjau ulang'],
        body: [
          'Suppose the mill has enough wheat until Friday and confirms a delivery on Wednesday. A reasonable brief might say: “Keep the normal order for now. If the ship misses Wednesday’s unloading slot, check local stocks before paying for an extra load.” A missed delivery could hurt customers who rely on affordable bread. Buying early ties up money needed for wages.',
          'Misalkan persediaan gandum cukup hingga Jumat dan penggilingan memastikan ada kiriman pada Rabu. Saranmu bisa berbunyi: “Untuk sementara, pesan seperti biasa. Jika kapal melewatkan jadwal bongkar hari Rabu, periksa stok setempat sebelum membeli satu muatan tambahan.” Keterlambatan bisa merugikan pelanggan yang mengandalkan roti murah. Namun, pembelian lebih awal bisa menyita uang untuk membayar upah.',
        ],
      },
      {
        title: ['Your turn: a different strait', 'Giliranmu: selat yang berbeda'],
        body: [
          'Switch to the hypothetical oil importer at Hormuz. Test a reserve release and a bypass at seven days, then at thirty. Record the shortfall under each choice. Write four lines: the importer’s goal, the comparison that matters, your recommendation and one assumption that could overturn it. For example, would your choice still work if permission to use the bypass took a week?',
          'Sekarang bayangkan kamu menjadi penasihat importir minyak dalam simulasi Selat Hormuz. Bandingkan penggunaan cadangan dengan penyewaan jalur lain untuk penutupan tujuh hari, lalu tiga puluh hari. Catat kekurangan pasokan untuk tiap pilihan. Tulis empat baris berisi tujuan importir, perbandingan yang menentukan, saranmu, dan satu asumsi yang bisa mengubah saran itu. Misalnya, apakah pilihanmu masih tepat jika izin memakai jalur lain baru terbit seminggu kemudian?',
        ],
      },
    ],
    source: {
      name: 'IMF · Red Sea Attacks Disrupt Global Trade, 7 March 2024',
      url: 'https://www.imf.org/en/Blogs/Articles/2024/03/07/Red-Sea-Attacks-Disrupt-Global-Trade',
    },
    activity: {
      label: [
        'Run both policies for 7 and 30 days. Write your four-line brief.',
        'Uji kedua kebijakan untuk 7 dan 30 hari. Tulis laporan dalam empat baris.',
      ],
      href: '#simulation',
    },
    quiz: [
      {
        question: [
          'Which headline preserves the scope of the IMF figure?',
          'Judul mana yang sesuai dengan cakupan angka IMF?',
        ],
        options: [
          [
            'Suez trade volume halves in January–February 2024 compared with a year earlier',
            'Volume perdagangan lewat Suez pada Januari–Februari 2024 turun separuh dibandingkan setahun sebelumnya',
          ],
          [
            'Global flour supplies halve in early 2024',
            'Pasokan tepung dunia turun separuh pada awal 2024',
          ],
          [
            'Suez loses half its ships between January and February 2024',
            'Jumlah kapal di Suez turun separuh dari Januari ke Februari 2024',
          ],
        ],
        correct: 0,
        why: [
          'The comparison covers trade volume on one route across two equal periods a year apart. It counts neither ships nor flour stocks.',
          'Perbandingan ini mencakup volume perdagangan di satu jalur selama dua periode yang sama panjang dan berselang setahun. Angka itu bukan jumlah kapal atau stok tepung.',
        ],
      },
      {
        question: [
          'Why can’t the rise around the Cape simply cancel the fall at Suez?',
          'Mengapa kenaikan di Tanjung Harapan tidak bisa langsung dianggap menutup penurunan di Suez?',
        ],
        options: [
          [
            'Only canal traffic counts as trade.',
            'Hanya lalu lintas di terusan yang tergolong perdagangan.',
          ],
          [
            'The figures refer to different decades.',
            'Kedua angka itu berasal dari dekade berbeda.',
          ],
          [
            'Each percentage uses its own route’s earlier volume.',
            'Tiap persentase memakai volume awal jalur masing-masing.',
          ],
        ],
        correct: 2,
        why: [
          'A percentage of a smaller flow can represent less cargo even when the percentage is larger. Compare quantities in the same units first.',
          'Persentase yang lebih besar bisa mewakili muatan yang lebih sedikit jika arus awalnya kecil. Bandingkan dulu jumlah muatan dalam satuan yang sama.',
        ],
      },
      {
        question: [
          'A pharmacy expects a delayed shipment on Monday. Stock runs out Tuesday. Which update most strengthens the case for a backup order?',
          'Apotek menunggu kiriman yang tertunda hingga Senin. Stok habis Selasa. Kabar mana yang paling menguatkan alasan untuk memesan pasokan cadangan?',
        ],
        options: [
          [
            'A second newspaper repeats the original warning.',
            'Surat kabar lain mengulang peringatan awal.',
          ],
          [
            'The carrier confirms delivery has slipped to Thursday.',
            'Pengangkut memastikan kiriman mundur ke Kamis.',
          ],
          [
            'The port publishes its annual export total.',
            'Pelabuhan menerbitkan total ekspor tahunan.',
          ],
        ],
        correct: 1,
        why: [
          'Thursday falls after the stock runs out. The new delivery date changes the decision even if the wider crisis looks the same.',
          'Kiriman pada Kamis baru tiba setelah stok habis. Perubahan jadwal ini memengaruhi keputusan meski keadaan umum krisis tak berubah.',
        ],
      },
    ],
    cards: [
      {
        front: ['Baseline', 'Acuan awal'],
        back: [
          'The starting value or period used for comparison.',
          'Nilai atau periode awal sebagai pembanding.',
        ],
      },
      {
        front: ['Diversion', 'Pengalihan rute'],
        back: [
          'Cargo takes a different route to its destination.',
          'Muatan menempuh jalur lain menuju tujuannya.',
        ],
      },
      {
        front: ['Competing explanation', 'Penjelasan alternatif'],
        back: [
          'A different cause that could fit the same observation.',
          'Penyebab lain yang sesuai dengan hasil pengamatan yang sama.',
        ],
      },
      {
        front: ['Shortfall', 'Kekurangan pasokan'],
        back: [
          'Demand left unmet after available supplies are counted.',
          'Kebutuhan yang belum terpenuhi setelah pasokan yang ada diperhitungkan.',
        ],
      },
      {
        front: ['Decision trigger', 'Pemicu perubahan keputusan'],
        back: [
          'A specific development that would change your advice.',
          'Perkembangan tertentu yang akan mengubah saranmu.',
        ],
      },
      {
        front: ['Scenario versus forecast', 'Skenario dan prakiraan'],
        back: [
          'A scenario tests an assumption. A forecast estimates what is likely.',
          'Skenario menguji asumsi. Prakiraan menaksir apa yang mungkin terjadi.',
        ],
      },
    ],
  },
]
