import type { Progress } from '../../domain/src/progression.ts'
import type { FeedCard } from './feed-catalog.ts'
import { readingLens } from './reading-panels.ts'
import { say, type Language } from './locale.ts'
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

export function readingHint(card: FeedCard, rank: number, lang: Language) {
  const i = lang === 'id' ? 1 : 0
  if (card.id === 'hormuz-week') return passage[rank][i]
  const lens = readingLens(card)
  const measured = lens.measured[i],
    missing = lens.missing[i]
  const names = card.field?.places.map((p) => p[i])
  const frame =
    names?.length === 2
      ? names.join(i ? ' dan ' : ' and ')
      : names
        ? `${names[0]} · ${card.field!.start}–${card.year}`
        : card.year
  const focus = `${measured} · ${frame}`
  switch (rank) {
    case 0:
      return i
        ? `${focus}. Temukan satu angka dan sebutkan satuannya.`
        : `${focus}. Pick one figure and name its unit.`
    case 1:
      return i
        ? `${focus}. Bisakah kamu juga menyimpulkan “${missing}” dari data ini?`
        : `${focus}. Can you also infer “${missing}” from these data?`
    case 2:
      return i
        ? `${focus}. Bagaimana “${missing}” bisa mengubah kesimpulanmu?`
        : `${focus}. How could “${missing}” change your conclusion?`
    case 3:
      return i
        ? `${frame} · ${missing}. Siapa yang paling berisiko jika hal ini diabaikan dalam kebijakan?`
        : `${frame} · ${missing}. Who stands to lose if a policy ignores this factor?`
    case 4:
      return i
        ? `${focus}. Bayangkan angkanya tetap, tetapi “${missing}” berubah. Keputusan apa yang perlu ditinjau?`
        : `${focus}. Hold this fixed and vary “${missing}”. Which decision would you reconsider?`
    default:
      return i
        ? `${focus}. Susun dua penjelasan. Data tentang “${missing}” apa yang bisa membedakannya?`
        : `${focus}. Give two explanations. What evidence on “${missing}” could distinguish them?`
  }
}
export function storyDepth(card: FeedCard, p: Progress) {
  const i = p.depth ?? p.rank
  if (card.id === 'hormuz-week') return { title: say(...hormuz[i]), hint: say(...passage[i]) }
  return {
    title: card.id === 'indonesia-nickel' ? say(...nickel[i]) : undefined,
    hint: readingHint(card, i, say<Language>('en', 'id')),
  }
}
