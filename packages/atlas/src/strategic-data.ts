import type { GeoProjection } from 'd3-geo'
import type { Passage } from './explore-types.ts'
import type { Pair } from './geopolitics.ts'

export const layers = {
  straits: { label: ['Chokepoints', 'Titik sempit'], color: '#ffcf74' },
  trade: { label: ['Trade corridors', 'Koridor dagang'], color: '#64ffec' },
  pipes: { label: ['Energy pipelines', 'Pipa energi'], color: '#ffc19a' },
  flash: { label: ['Flashpoints', 'Titik konflik'], color: '#ff9db7' },
  resources: { label: ['Minerals & energy', 'Mineral dan energi'], color: '#c6ec8f' },
  alliances: { label: ['Alliances', 'Aliansi'], color: '#cbb5ff' },
} as const
export const lessons = {
  straits: ['Straits', 'Selat'],
  security: ['Security', 'Keamanan'],
  leverage: ['Leverage', 'Daya tawar'],
  borders: ['Borders', 'Perbatasan'],
  crisis: ['Crisis', 'Krisis'],
  deterrence: ['Deterrence', 'Penangkalan'],
  alliances: ['Alliances', 'Aliansi'],
} as const
export type Layer = keyof typeof layers
export interface LayerView {
  enabled: Layer[]
  selected: string
}
export interface WorldOverlay {
  draw(
    ctx: CanvasRenderingContext2D,
    projection: GeoProjection,
    width: number,
    center: [number, number],
  ): void
  hit(x: number, y: number): (() => void) | null
}
export interface Dossier {
  id: string
  layer: Layer
  title: Pair
  point: [number, number]
  zoom: number
  path?: [number, number][]
  period: string
  body: Pair
  question: Pair
  source: { name: string; url: string }
  detail: Pair
  href: string
  lesson: keyof typeof lessons
}
const eia = {
  name: 'U.S. EIA · 2026',
  url: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
}

const historySource = (url: string) => ({ name: 'Office of the Historian · US', url })

export function dossiers(routes: readonly Passage[]): Dossier[] {
  function strait(id: string, title: Pair, body: Pair, question: Pair): Dossier {
    const route = routes.find((item) => item.id === id)
    if (!route) throw Error(`Missing atlas passage: ${id}`)
    return {
      id,
      layer: 'straits',
      title,
      point: [route.lng, route.lat],
      zoom: 1,
      period: '2025',
      body,
      question,
      source: eia,
      detail: ['Shipping route', 'Jalur pelayaran'],
      href: `#topic=routes&route=${id}`,
      lesson: 'straits',
    }
  }
  return [
    strait(
      'hormuz',
      ['Strait of Hormuz', 'Selat Hormuz'],
      [
        'Between Iran and Oman, tankers leave the Persian Gulf through a narrow passage. Saudi and Emirati pipelines offer a way around it, but only for part of the oil.',
        'Di antara Iran dan Oman, kapal tanker keluar dari Teluk Persia melalui selat sempit. Pipa Saudi dan Uni Emirat Arab hanya bisa mengalihkan sebagian minyak.',
      ],
      ['Which cargoes still need a ship?', 'Muatan apa yang masih perlu diangkut dengan kapal?'],
    ),
    strait(
      'malacca',
      ['Strait of Malacca', 'Selat Malaka'],
      [
        'Malacca links the Indian and Pacific oceans. Ships carrying oil from the Middle East to East Asia can also use the Sunda or Lombok straits.',
        'Selat Malaka menghubungkan Samudra Hindia dan Pasifik. Kapal yang membawa minyak dari Timur Tengah ke Asia Timur juga bisa melewati Selat Sunda atau Lombok.',
      ],
      [
        'What does a longer voyage cost the buyer?',
        'Biaya apa yang ditanggung pembeli jika pelayaran lebih lama?',
      ],
    ),
    // Schematic waypoints, in longitude/latitude. No maritime tracks or pipeline surveys.
    {
      id: 'suez',
      layer: 'trade',
      title: ['Red Sea–Suez', 'Laut Merah–Suez'],
      point: [32.35, 30.5],
      zoom: 1,
      path: [
        [56.45, 26.55],
        [57.2, 25],
        [60.3, 23.2],
        [60.3, 20],
        [51, 13],
        [43.4, 12.6],
        [38, 20],
        [34, 27.7],
        [32.55, 29.9],
        [32.3, 31.25],
        [25, 34],
        [15, 35.6],
        [11, 37.7],
        [6, 38],
        [-1, 36.3],
        [-5.5, 36],
        [-10, 36],
        [-10, 45],
      ],
      period: '2023–2024',
      source: eia,
      body: [
        'Oil bound for Europe from the Persian Gulf could pass through Hormuz, Bab el-Mandeb and Suez in a single trip. Attacks in the Red Sea led some ships to sail around Africa instead.',
        'Dalam satu perjalanan ke Eropa, kapal tanker dari Teluk Persia bisa melewati Hormuz, Bab el-Mandeb, dan Suez. Serangan di Laut Merah membuat sebagian kapal beralih memutari Afrika.',
      ],
      question: [
        'Would adding up traffic at all three passages count some oil twice?',
        'Jika arus di ketiga jalur dijumlahkan, adakah minyak yang terhitung ganda?',
      ],
      detail: ['Hormuz route', 'Jalur Hormuz'],
      href: '#topic=routes&route=hormuz',
      lesson: 'security',
    },
    {
      id: 'cape',
      layer: 'trade',
      title: ['Cape of Good Hope', 'Tanjung Harapan'],
      point: [18.5, -34.5],
      zoom: 1,
      path: [
        [56.45, 26.55],
        [57.2, 25],
        [60.3, 23.2],
        [60.3, 20],
        [56, 5],
        [52, -10],
        [52, -26],
        [35, -35],
        [22, -37],
        [15, -35],
        [7, -20],
        [-4, -3],
        [-19, 9],
        [-19, 18],
        [-15, 33],
        [-10, 45],
      ],
      period: '2024',
      source: {
        name: 'IMF · 2024',
        url: 'https://www.imf.org/en/blogs/articles/2024/03/07/red-sea-attacks-disrupt-global-trade',
      },
      body: [
        'In early 2024, ships avoiding the Red Sea took the longer route around southern Africa. A delay hits a factory with little stock sooner than one with a full warehouse.',
        'Pada awal 2024, kapal yang menghindari Laut Merah menempuh rute lebih panjang mengitari selatan Afrika. Pabrik dengan stok tipis merasakan dampak keterlambatan lebih dulu.',
      ],
      question: [
        'What can a buyer change before the next delivery?',
        'Apa yang bisa diubah pembeli sebelum kiriman berikutnya tiba?',
      ],
      detail: ['South Africa', 'Afrika Selatan'],
      href: '#topic=population&country=ZAF&profile=1',
      lesson: 'leverage',
    },
    {
      id: 'btc',
      layer: 'pipes',
      title: ['Baku–Tbilisi–Ceyhan', 'Baku–Tbilisi–Ceyhan'],
      point: [43.5, 41],
      zoom: 4.5,
      path: [
        [49.85, 40.4],
        [46.4, 40.7],
        [44.8, 41.7],
        [42.9, 41.5],
        [41.3, 39.9],
        [39.5, 39.7],
        [36, 36.9],
      ],
      period: '2026',
      source: eia,
      body: [
        'Oil from Azerbaijan can reach the Turkish port of Ceyhan by pipeline via Georgia. That gives exporters a way to avoid sending tankers through the Turkish Straits.',
        'Minyak dari Azerbaijan bisa mencapai pelabuhan Ceyhan di Turki melalui pipa yang melintasi Georgia. Jalur ini memberi eksportir alternatif selain mengirim kapal tanker lewat Selat Turki.',
      ],
      question: [
        'Which transit countries does that alternative rely on?',
        'Negara transit mana yang menentukan kelancaran jalur ini?',
      ],
      detail: ['Azerbaijan · oil', 'Azerbaijan · minyak'],
      href: '#topic=oil&country=AZE&year=2025',
      lesson: 'borders',
    },
    {
      id: 'sumed',
      layer: 'pipes',
      title: ['SUMED · Egypt', 'SUMED · Mesir'],
      point: [31.3, 30.4],
      zoom: 6,
      path: [
        [32.35, 29.6],
        [29.6, 31.1],
      ],
      period: '2026',
      source: eia,
      body: [
        'Egypt’s SUMED pipeline carries crude oil north from Ain Sukhna on the Red Sea to Sidi Kerir on the Mediterranean. It bypasses the canal, not the entire Red Sea.',
        'Pipa SUMED di Mesir mengalirkan minyak mentah ke utara dari Ain Sukhna di Laut Merah ke Sidi Kerir di Laut Tengah. Pipa ini memintas terusan, bukan seluruh Laut Merah.',
      ],
      question: [
        'Can a tanker from the Gulf reach the pipeline without entering the Red Sea?',
        'Bisakah kapal tanker dari Teluk Persia mencapai pangkal pipa tanpa memasuki Laut Merah?',
      ],
      detail: ['Egypt · oil', 'Mesir · minyak'],
      href: '#topic=oil&country=EGY&year=2025',
      lesson: 'leverage',
    },
    {
      id: 'berlin',
      layer: 'flash',
      title: ['Berlin blockade', 'Blokade Berlin'],
      point: [13.4, 52.5],
      zoom: 3,
      period: '1948–1949',
      source: historySource('https://history.state.gov/milestones/1945-1952/berlin-airlift'),
      body: [
        'Soviet forces cut rail, road and water access to the western sectors of Berlin. The United States and Britain flew in food and fuel until the blockade ended in 1949.',
        'Pasukan Soviet memutus akses kereta api, jalan raya, dan jalur air ke sektor barat Berlin. Amerika Serikat dan Inggris mengirim makanan dan bahan bakar lewat udara hingga blokade berakhir pada 1949.',
      ],
      question: [
        'How did air access change the choices on the ground?',
        'Bagaimana jalur udara mengubah pilihan yang tersedia di darat?',
      ],
      detail: ['Germany', 'Jerman'],
      href: '#topic=population&country=DEU&profile=1',
      lesson: 'crisis',
    },
    {
      id: 'cuba',
      layer: 'flash',
      title: ['Cuban missile crisis', 'Krisis rudal Kuba'],
      point: [-80, 22],
      zoom: 2,
      period: '1962',
      source: historySource('https://history.state.gov/milestones/1961-1968/cuban-missile-crisis'),
      body: [
        'Soviet leaders intended missiles in Cuba to deter an invasion. In October, the United States responded with a naval quarantine. Each side faced the risk of escalation.',
        'Pemimpin Soviet bermaksud mencegah invasi dengan menempatkan rudal di Kuba. Pada Oktober, Amerika Serikat menanggapinya dengan karantina laut. Kedua pihak menghadapi risiko eskalasi.',
      ],
      question: [
        'How could a defensive move look like a threat?',
        'Bagaimana langkah pertahanan bisa terlihat seperti ancaman?',
      ],
      detail: ['Cuba', 'Kuba'],
      href: '#topic=population&country=CUB&profile=1',
      lesson: 'deterrence',
    },
    {
      id: 'nickel',
      layer: 'resources',
      title: ['Indonesian nickel', 'Nikel Indonesia'],
      point: [118, -2],
      zoom: 1.75,
      period: '2025',
      source: {
        name: 'USGS · 2026 (PDF)',
        url: 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf',
      },
      body: [
        'USGS estimates that Indonesia mined more than half of the world’s nickel in 2025. Mine output tells us where extraction happens, not who buys the metal.',
        'Menurut estimasi USGS, Indonesia menambang lebih dari separuh nikel dunia pada 2025. Produksi tambang menunjukkan tempat penambangan, bukan siapa pembeli logam itu.',
      ],
      question: [
        'What else would you need to measure a buyer’s dependence?',
        'Data apa lagi yang dibutuhkan untuk mengukur ketergantungan pembeli?',
      ],
      detail: ['Nickel output', 'Produksi nikel'],
      href: '#topic=nickel&country=IDN&year=2025',
      lesson: 'leverage',
    },
    {
      id: 'saudi',
      layer: 'resources',
      title: ['Saudi oil', 'Minyak Arab Saudi'],
      point: [44, 24],
      zoom: 2,
      period: '2024',
      source: eia,
      body: [
        'Saudi Arabia increased exports through its East–West pipeline and Red Sea terminals in 2024. The oil map shows production, not the volume sent through any one port.',
        'Pada 2024 Arab Saudi meningkatkan ekspor melalui pipa Timur–Barat dan terminal Laut Merah. Peta minyak menunjukkan produksi, bukan volume yang dikirim lewat satu pelabuhan.',
      ],
      question: [
        'Could a route lose traffic even if production stayed level?',
        'Bisakah lalu lintas di suatu jalur turun meski produksi tetap?',
      ],
      detail: ['Crude output', 'Produksi minyak mentah'],
      href: '#topic=oil&country=SAU&year=2024',
      lesson: 'leverage',
    },
    {
      id: 'nato',
      layer: 'alliances',
      title: ['NATO · Washington', 'NATO · Washington'],
      point: [-77, 38.9],
      zoom: 1.2,
      period: '1949',
      source: {
        name: 'NATO · 1949',
        url: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/1949/04/04/the-north-atlantic-treaty',
      },
      body: [
        'Article 5 of the North Atlantic Treaty treats a covered armed attack on one ally as an attack on all. Each ally decides what action it considers necessary to help.',
        'Menurut Pasal 5 Perjanjian Atlantik Utara, serangan bersenjata terhadap satu sekutu yang tercakup dalam perjanjian dianggap sebagai serangan terhadap semua. Setiap sekutu menentukan bentuk bantuan yang dianggap perlu.',
      ],
      question: [
        'Does a shared commitment imply an identical response?',
        'Apakah komitmen bersama berarti tanggapan yang sama?',
      ],
      detail: ['United States', 'Amerika Serikat'],
      href: '#topic=population&country=USA&profile=1',
      lesson: 'alliances',
    },
    {
      id: 'anzus',
      layer: 'alliances',
      title: ['ANZUS · Pacific', 'ANZUS · Pasifik'],
      point: [163, -35],
      zoom: 1.8,
      period: '1951–1986',
      source: historySource('https://history.state.gov/milestones/1945-1952/anzus'),
      body: [
        'Australia, New Zealand and the United States signed a Pacific security treaty in 1951. In 1986 the US suspended its treaty obligations toward New Zealand.',
        'Australia, Selandia Baru, dan Amerika Serikat menandatangani perjanjian keamanan Pasifik pada 1951. Pada 1986, Amerika Serikat menangguhkan kewajiban perjanjiannya terhadap Selandia Baru.',
      ],
      question: [
        'What might a map of the original signatories miss?',
        'Apa yang tidak tampak di peta negara penanda tangan awal?',
      ],
      detail: ['New Zealand', 'Selandia Baru'],
      href: '#topic=population&country=NZL&profile=1',
      lesson: 'alliances',
    },
  ]
}
