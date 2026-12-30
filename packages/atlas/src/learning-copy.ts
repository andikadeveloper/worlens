import { subject, type Progress } from '../../domain/src/progression.ts'
import type { FeedCard } from './feed-catalog.ts'
import { say } from './locale.ts'
import type { Pair } from './geopolitics.ts'

const hormuz: Pair[] = [
  [
    'What makes this narrow stretch of water so important?',
    'Mengapa selat sempit ini begitu penting?',
  ],
  ['Which shipments would need another route?', 'Pengiriman mana yang perlu jalur lain?'],
  [
    'What would a week without Hormuz mean for oil supply?',
    'Apa dampak penutupan Hormuz sepekan bagi pasokan minyak?',
  ],
  [
    'What leverage does control of Hormuz give an exporter?',
    'Daya tawar apa yang diperoleh eksportir dari kendali atas Hormuz?',
  ],
  [
    'Could alternative routes absorb the disruption?',
    'Mampukah rute alternatif menampung arus yang terganggu?',
  ],
  [
    'When could closing Hormuz backfire?',
    'Kapan penutupan Hormuz bisa merugikan pihak yang menutupnya?',
  ],
]
const passage: Pair[] = [
  [
    'Find Oman. A large volume of oil passes through a small space here.',
    'Temukan Oman. Banyak minyak melewati jalur sempit ini.',
  ],
  [
    'Follow the tankers. A delay at sea can affect buyers far inland.',
    'Ikuti jalur kapal tanker. Keterlambatan di laut bisa berdampak jauh ke daratan.',
  ],
  [
    'Change the duration. Separate shipments at risk from production lost.',
    'Ubah durasinya. Bedakan pengiriman yang berisiko dan produksi yang hilang.',
  ],
  [
    'An exporter could disrupt rivals while delaying its own sales. Compare who has alternatives.',
    'Eksportir bisa menghambat pesaing sekaligus menunda penjualannya sendiri. Bandingkan pilihan keduanya.',
  ],
  [
    'Compare exposed traffic with spare pipeline capacity. Existing commitments reduce the room to reroute.',
    'Bandingkan arus terdampak dengan kapasitas pipa yang tersisa setelah memenuhi kontrak.',
  ],
  [
    'Weigh lost revenue against bargaining power. Which buyers can switch first? The flow figure alone cannot settle that.',
    'Bandingkan pendapatan yang hilang dengan daya tawar. Siapa yang bisa beralih lebih dulu? Data arus saja belum cukup.',
  ],
]
const nickel: Pair[] = [
  ['Where does the world get its nickel?', 'Dari mana pasokan nikel dunia?'],
  [
    'Why would a slowdown in Indonesia matter elsewhere?',
    'Mengapa perlambatan di Indonesia berdampak ke luar negeri?',
  ],
  [
    'How far could a cut in Indonesian mining ripple?',
    'Sejauh apa dampak pemangkasan produksi nikel Indonesia?',
  ],
  [
    'Could a nickel cut give Indonesia bargaining power?',
    'Bisakah pemangkasan nikel memperkuat daya tawar Indonesia?',
  ],
  [
    'How much spare output would other mines need?',
    'Berapa produksi tambahan yang dibutuhkan dari tambang lain?',
  ],
  [
    'When might buyers escape a nickel supply squeeze?',
    'Kapan pembeli bisa mengatasi kekurangan pasokan nikel?',
  ],
]
const lenses: Pair[] = [
  [
    'Locate the places first. Which borders or distances matter here?',
    'Temukan wilayahnya. Perbatasan atau jarak mana yang berpengaruh?',
  ],
  [
    'Look for the relationship. Who relies more on whom?',
    'Telusuri hubungan kedua pihak. Siapa lebih bergantung pada siapa?',
  ],
  [
    'Trace one cause and one consequence. What else could explain the gap?',
    'Telusuri satu sebab dan akibatnya. Apa penjelasan lain untuk selisih ini?',
  ],
  [
    'Consider both sides. What could each gain by cooperating?',
    'Pertimbangkan kedua pihak. Apa manfaat kerja sama bagi masing-masing?',
  ],
  [
    'Find the limiting factor. What would change if a key assumption failed?',
    'Temukan faktor pembatas. Apa yang berubah jika asumsi utama keliru?',
  ],
  [
    'Build a rival explanation. What new evidence would change your judgment?',
    'Susun penjelasan tandingan. Bukti baru apa yang akan mengubah penilaianmu?',
  ],
]
const guide: Pair[] = [
  ['Trace a route across the map.', 'Telusuri rute di peta.'],
  [
    'Check which part of the economy the figure covers.',
    'Periksa bagian ekonomi yang dicakup angka ini.',
  ],
  ['Distinguish production from reserves.', 'Bedakan produksi dan cadangan.'],
  ['Separate a promise from an obligation.', 'Bedakan janji dan kewajiban.'],
  [
    'Consider who might be missing from the records.',
    'Pertimbangkan siapa yang mungkin luput dari catatan.',
  ],
  ['Check which events occurred first.', 'Periksa peristiwa mana yang terjadi lebih dulu.'],
  ['Check dates, units and the original source.', 'Periksa tanggal, satuan, dan sumber asli.'],
]
export function storyDepth(card: FeedCard, p: Progress) {
  const i = p.depth ?? p.rank
  if (card.id === 'hormuz-week') return { title: say(...hormuz[i]), hint: say(...passage[i]) }
  return {
    title: card.id === 'indonesia-nickel' ? say(...nickel[i]) : undefined,
    hint: say(...guide[subject(card)]) + ' ' + say(...lenses[i]),
  }
}
