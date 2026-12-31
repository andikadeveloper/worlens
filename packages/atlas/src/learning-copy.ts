import type { Progress } from '../../domain/src/progression.ts'
import type { FeedCard } from './feed-catalog.ts'
import { featureFor } from './editorial.ts'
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
  ['When would Japan need a replacement tanker?', 'Kapan Jepang perlu tanker pengganti?'],
  ['How long would a refinery’s oil last?', 'Berapa lama stok minyak kilang bisa bertahan?'],
  [
    'When could closing Hormuz backfire?',
    'Kapan penutupan Hormuz bisa merugikan pihak yang menutupnya?',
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
    'Can a smelter in Indonesia secure a buyer’s supply?',
    'Bisakah pabrik peleburan di Indonesia menjamin pasokan pembeli?',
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
  const lens = readingLens(card)
  const measured = lens.measured[i],
    missing = lens.missing[i]
  const question = featureFor(card.id)?.prompts[rank]
  if (question) return measured + ' · ' + question[i]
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
export function storyDepth(card: FeedCard, p: Progress, delayDays?: number) {
  const i = p.depth ?? p.rank
  const titles =
    card.id === 'hormuz-week' ? hormuz : card.id === 'indonesia-nickel' ? nickel : undefined
  return {
    title:
      card.id === 'hormuz-week' && i === 2 && delayDays && delayDays !== 7
        ? say(
            'What would a shorter closure mean for oil supply?',
            'Apa dampak penutupan singkat bagi pasokan minyak?',
          )
        : titles
          ? say(...titles[i])
          : undefined,
    hint: readingHint(card, i, say<Language>('en', 'id')),
  }
}
