// Decorative relief illustrations, not representations of real borders or shipping lanes.
const colors = [
  ['#134265', '#ffd9a1', '#fff6cf', '#516b81', '#224966', '#0a2b41'],
  ['#152851', '#eb9774', '#ffe4ac', '#835469', '#452e4a', '#201f38'],
  ['#074661', '#81d6c9', '#fff1b7', '#378c91', '#1a5864', '#0c3447'],
  ['#47559b', '#f3acb2', '#ffe5d9', '#836a9a', '#423864', '#22233c'],
]
export function courseCover(id: string, index: number) {
  const [sky, haze, sun, far, mid, near] = colors[index % colors.length]
  const x = 572 + (index % 3) * 78
  const sail = `<g transform="translate(558 241)">
    <path d="M0 0h143l-16 15H15Z" fill="#132534"/><path d="M9 10h123l-5 5H15Z" fill="#bf5740"/>
    <path d="M18-21h17V0H18ZM16-24h22v5H16Z" fill="#ffebc9"/><path d="M25-37v14M19-31h12M21-15h11" stroke="${near}" stroke-width="2"/>
    ${Array.from({ length: 6 }, (_, i) => `<path fill="${['#aa4933', '#f1a154', '#356478'][i % 3]}" stroke="#172d39" d="M${39 + i * 14} 0v-${i % 2 ? 10 : 15}h13V0Z"/>`).join('')}
    <path d="M6 7l-108 6 72 1-114 7 162-5m111-2 42 5-31-1" fill="${sun}" opacity=".8"/>
  </g>`
  const skyline = `<g fill="${near}" transform="translate(490 0)">${Array.from(
    { length: 21 },
    (_, i) => {
      const h = 12 + ((i * 73 + index * 17) % 91)
      return `<rect x="${i * 15}" y="${206 - h}" width="17" height="${h}"/>`
    },
  ).join('')}<path d="M120 204l9-158 10 158Z"/></g>`
  const wind = `<g fill="${near}">${[0, 1, 2].map((i) => `<g transform="translate(${523 + 125 * i} ${125 + i * 21}) scale(${1 - i * 0.15})"><path d="M-2 96L0-4l3 100Z"/>${[0, 120, 240].map((a) => `<path d="M0 0L45 31 8 12Z" transform="rotate(${a + i * 16})"/>`).join('')}</g>`).join('')}</g>`
  const motif = index === 0 || index % 3 === 0 ? sail : index % 3 === 1 ? skyline : wind
  return `<svg class="courseCover" aria-hidden="true" focusable="false" viewBox="0 0 960 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky-${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".52" stop-color="${haze}"/><stop offset="1" stop-color="${sun}"/></linearGradient>
    <linearGradient id="sea-${id}" x2="0" y2="1"><stop stop-color="${haze}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${near}"/></linearGradient>
  </defs>
  <rect width="960" height="320" fill="url(#sky-${id})"/>
  <circle cx="${x}" cy="137" r="58" fill="${sun}"/>
  <path d="M290 89l139-3 17 2 42 1-88 2zm229-42 202-2 19-4 90 5-127 3zm176 49 75-6 170 6-84 3z" fill="${sun}" opacity=".5"/>
  <path d="M0 0l100 60 49-20 114 46 45-8 88 47 53-6 49 32 48-5 64 19 39-12 30 3 81-43 23 5 85-55 92 32V215H0Z" fill="${far}" opacity=".75"/>
  <path d="M0 10l219 72 47 40 122 24 68 33 154 21 92-10 91-50 47-8 65-48 55-2v142H0Z" fill="${mid}"/>
  <path d="M0 198H960V400H0Z" fill="url(#sea-${id})"/>
  <g fill="${sun}" opacity=".68">${Array.from({ length: 35 }, (_, i) => `<rect x="${x - 70 + ((i * 37) % 85)}" y="${199 + i * 4}" width="${12 + ((i * 29) % 80)}" height="${1 + (i % 2)}"/>`).join('')}</g>
  <path d="M0 70l138 19 48 43 90 22 32 32 93 9 44 14 106 5-66 6-103 10L0 270ZM960 136l-77 14-50 42-49 14-74 7 30 5 220 13Z" fill="${near}"/>
  ${motif}
  <path d="M0 147l98 19 100 59 92 17 10 13 171 36-25 16 93 40 155 53H0ZM960 215l-52 27-44 3-76 38 22 4-124 53-99 60h373Z" fill="#05192a"/>
  <path d="M393 97q9-2 14 4 5-9 13-9m-55 24q6-2 11 3 4-7 11-7m43-36q7-1 11 4 5-8 11-7" fill="none" stroke="${near}" stroke-width="2.4"/>
  </svg>`
}
