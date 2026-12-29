import { say } from './locale.ts'
import { cardLinks } from './feed-library.ts'

// A weekly study rotation, not a timestamp for the evidence or a news feed.
function lesson(day: string) {
  const week = [
    {
      title: say('Oil and shipping lanes', 'Minyak dan jalur pelayaran'),
      question: say(
        'Compare oil passing through a strait with crude pumped by producers. Why would closing a route not tell us how much production stopped?',
        'Bandingkan minyak yang melewati selat dengan minyak mentah yang diproduksi. Mengapa penutupan jalur tidak menunjukkan berapa banyak produksi yang berhenti?',
      ),
      ids: ['hormuz-week', 'us-saudi-oil'],
    },
    {
      title: say('Who appears on a conflict map?', 'Siapa yang muncul di peta konflik?'),
      question: say(
        'Check who the records name. Can you infer the location of fighting from a government’s involvement?',
        'Periksa pihak yang tercatat. Bisakah kamu menentukan lokasi pertempuran dari keterlibatan sebuah pemerintah?',
      ),
      ids: ['yemen-red-sea', 'cambodia-border'],
    },
    {
      title: say('Two views of displacement', 'Dua sudut pandang pengungsian'),
      question: say(
        'Read one map by origin and another by place of asylum. Why can’t you add their counts or infer a route?',
        'Baca satu peta menurut negara asal dan satu lagi menurut negara suaka. Mengapa angkanya tidak bisa dijumlahkan atau dipakai untuk menebak rute?',
      ),
      ids: ['syria-origin', 'uganda-asylum'],
    },
    {
      title: say('The limits of trade ratios', 'Batas informasi rasio perdagangan'),
      question: say(
        'Look for the denominator in each reading. What else would you need to identify a country’s most important trading partner?',
        'Cari pembagi pada tiap rasio. Data apa lagi yang kamu perlukan untuk mengetahui mitra dagang terpenting suatu negara?',
      ),
      ids: ['singapore-exports', 'malaysia-imports'],
    },
    {
      title: say('Lithium underground and above it', 'Litium di bawah dan di atas tanah'),
      question: say(
        'Compare an annual flow with a reserve estimate. Which one helps you describe what mines supplied that year?',
        'Bandingkan produksi tahunan dengan estimasi cadangan. Angka mana yang menggambarkan pasokan dari tambang pada tahun itu?',
      ),
      ids: ['andes-lithium-stock', 'argentina-lithium'],
    },
    {
      title: say('The cost of a kilowatt-hour in emissions', 'Emisi di balik satu kilowatt-jam'),
      question: say(
        'Compare two power systems, then try the same reasoning for one light switch. Where does a national average stop helping?',
        'Bandingkan dua sistem listrik, lalu coba terapkan penalaran yang sama pada satu sakelar. Kapan rata-rata nasional tidak lagi membantu?',
      ),
      ids: ['france-poland-power', 'indonesia-power'],
    },
    {
      title: say('Borders and food supplies', 'Perbatasan dan pasokan pangan'),
      question: say(
        'Compare harvest per hectare with the share of land used for agriculture. What is missing if you want to measure dependence on imported grain?',
        'Bandingkan hasil panen per hektare dengan porsi lahan pertanian. Data apa yang masih diperlukan untuk mengukur ketergantungan pada impor biji-bijian?',
      ),
      ids: ['egypt-ukraine-grain', 'kazakhstan-land'],
    },
  ]
  return week[new Date(day).getUTCDay()]
}

export function dailyStudy(day: string, hidden: readonly string[], esc: (s: string) => string) {
  const { title, question, ids } = lesson(day)
  // The pair is one lesson. Do not substitute unrelated readings when one is hidden.
  const pair = ids.some((id) => hidden.includes(id))
    ? ''
    : `<section data-lesson>
    <h2>${esc(title)}</h2><p>${esc(question)}</p>
    <details open><summary>${say('Compare the evidence', 'Bandingkan bukti')}</summary><div class="feedList">${cardLinks(ids, esc)}</div></details></section>`
  return `<div class="feedList"><a href="#browse">${say('Try another topic or region', 'Coba topik atau kawasan lain')} →</a></div>
  ${pair}<div class="feedList"><a href="#play">${say('Daily challenge and games', 'Tantangan harian dan permainan')} →</a><a href="#learn">${say('Continue with learning paths', 'Lanjutkan ke jalur belajar')} →</a></div>
  <p>${say('Want a reminder tomorrow at 09:00 local time? Import the file into your calendar for one reminder. It contains no reading choices. Worlens schedules nothing.', 'Ingin diingatkan besok pukul 09.00 waktu setempat? Impor berkas ke kalender untuk satu pengingat. Berkas tidak memuat pilihan bacaanmu. Worlens tidak membuat jadwal.')}</p>
  <button data-calendar>${say('Download reminder (.ics)', 'Unduh pengingat (.ics)')}</button>`
}

export function downloadReminder() {
  const now = new Date()
  // Use local calendar fields, not elapsed hours or tomorrow's UTC date.
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12)
  const pad = (n: number) => String(n).padStart(2, '0')
  const date = `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const title = say('Explore Worlens', 'Jelajahi Worlens')
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Worlens//Daily study//EN',
    'BEGIN:VEVENT',
    `UID:worlens-study-${date}@worlens.invalid`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${date}T090000`,
    `DTEND:${date}T091000`,
    `SUMMARY:${title}`,
    'CLASS:PRIVATE',
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'TRIGGER:PT0S',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
  const file = new Blob([calendar], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(file),
    anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `worlens-${date}.ics`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
