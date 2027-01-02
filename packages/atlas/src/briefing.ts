import { cases, regions, concepts, type BriefingCase } from './briefing-data.ts'
import { featureFor } from './editorial.ts'
import type { Pair } from './geopolitics.ts'
import { say } from './locale.ts'
import { mountNarration } from './narration.ts'

const label = (pair: Pair) => say(...pair)

// Move the starting point one case per UTC day. A hidden pick yields to the
// next visible case without changing the order for the following day.
function daily(day: string, hidden: readonly string[]) {
  const start = Math.floor(Date.parse(day) / 86_400_000) % cases.length
  return [...cases.slice(start), ...cases.slice(0, start)].find((c) => !hidden.includes(c.story))
}

export function leadBrief(day: string, hidden: readonly string[]) {
  const c = daily(day, hidden)
  if (!c) return undefined
  return {
    story: c.story,
    title: say(...c.title),
    summary: `${say(...c.period)} · ${say(...c.summary)}`,
    href: '#news',
  }
}

// The reader already assigns opaque handles to visits. Never put case or
// narration choices in history. Read the handle on interaction, after mount.
const selections = new Map<string, string>()

function remember(c: BriefingCase) {
  const entry = history.state?.streamEntry
  if (typeof entry !== 'string') return
  selections.set(entry, c.story)
  const oldest = selections.keys().next().value
  if (selections.size > 100 && oldest) selections.delete(oldest)
}

export function mountBriefing(
  panel: HTMLElement,
  hidden: readonly string[],
  day: string,
  headline?: string,
): () => void {
  const lead = daily(day, hidden)
  const root = document.createElement('div')
  root.className = 'briefing'
  panel.append(root)
  const browse = say('Browse by region', 'Pilih kawasan')
  root.innerHTML = `<div class="briefTop"><span>${say('Historical cases · Not live', 'Kisah masa lalu · Bukan berita terkini')}</span><a href="#brief">${say('Today’s reading list', 'Bacaan hari ini')} →</a></div>`
  if (!lead) {
    root.insertAdjacentHTML(
      'beforeend',
      `<p>${say('All cases are hidden. Restore hidden stories to read them here.', 'Semua kisah disembunyikan. Pulihkan cerita tersembunyi untuk membacanya di sini.')}</p><a href="#you">${say('You', 'Kamu')} →</a>`,
    )
    return () => root.remove()
  }
  root.insertAdjacentHTML(
    'beforeend',
    `<div class="briefLayout"><aside>
    <button type="button" class="briefBrowse" aria-expanded="false" aria-controls="brief-cases">${browse}</button>
    <div class="briefIndex" id="brief-cases"><h2>${browse}</h2></div>
    </aside><article></article></div>`,
  )
  const toggle = root.querySelector('button')!
  const index = root.querySelector<HTMLElement>('.briefIndex')!
  const article = root.querySelector('article')!
  const available = cases.filter((c) => !hidden.includes(c.story))
  const buttons = new Map<BriefingCase, HTMLButtonElement>()
  toggle.onclick = () =>
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
  for (const [key, name] of Object.entries(regions)) {
    const group = available.filter((c) => c.region === key)
    if (!group.length) continue
    const heading = document.createElement('h3')
    heading.textContent = label(name)
    index.append(heading)
    for (const c of group) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.case = c.story
      button.textContent = say(...c.title)
      if (c === lead) {
        const label = document.createElement('small')
        label.textContent = say('Daily pick', 'Pilihan hari ini')
        button.prepend(label)
      }
      button.onclick = () => {
        remember(c)
        toggle.setAttribute('aria-expanded', 'false')
        show(c)
        article.querySelector('h2')!.focus({ preventScroll: true })
        root.scrollIntoView({ block: 'start' })
      }
      buttons.set(c, button)
      index.append(button)
    }
  }
  let stopAudio: (() => void) | undefined
  function show(c: BriefingCase) {
    stopAudio?.()
    article.toggleAttribute('data-update-hold', c !== lead)
    for (const [item, button] of buttons) button.setAttribute('aria-pressed', String(item === c))
    const feature = featureFor(c.story)!
    const sections = [
      [say('Why it mattered', 'Mengapa ini penting'), say(...feature.payoff)],
      [say('Who had a stake?', 'Siapa yang berkepentingan?'), say(...c.stakes)],
      [say('What we can’t tell', 'Yang belum bisa dipastikan'), say(...c.limit)],
    ]
    const faq = [
      [say(...c.question), say(...c.answer)],
      [say('What else would you check?', 'Apa lagi yang perlu diperiksa?'), say(...c.check)],
    ]
    const date = `${label(regions[c.region])} · ${say(...c.period)}`
    const title = say(...c.title),
      summary = say(...c.summary)
    article.innerHTML = `<div class="briefDate">${date}</div>
      <h2 tabindex="-1">${title}</h2><p class="briefLead">${summary}</p>
      <div class="briefCredit"><a target="_blank" rel="noopener noreferrer" href="${feature.url}">${say('Source', 'Sumber')}: ${feature.source.split(' · ')[0]} ↗</a><span></span></div>
      <div data-voice></div>
      ${sections.map(([heading, body]) => `<section><h3>${heading}</h3><p>${body}</p></section>`).join('')}
      <section><h3>${say('Questions and answers', 'Tanya jawab')}</h3>
      ${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
      <footer><a href="#lesson=foundations.${c.lesson}">${say('Lesson', 'Pelajaran')}: ${label(concepts[c.lesson])} →</a>
      <a href="#read=${c.story}">${say('Related atlas story', 'Cerita atlas terkait')} →</a></footer>`
    stopAudio = mountNarration(article.querySelector('[data-voice]')!, 'brief:' + c.story, [
      title,
      date,
      summary,
      ...sections.flat(),
      ...faq.flat(),
    ])
    article.querySelector('.briefCredit span')!.textContent =
      c === lead
        ? `${say('Daily pick', 'Pilihan hari ini')} · ${day} UTC`
        : say('From the archive', 'Dari arsip')
  }
  const selected = headline ?? selections.get(history.state?.streamEntry)
  const initial = available.find((c) => c.story === selected) ?? lead
  show(initial)
  // The stream assigns a new visit its opaque handle just after mount.
  if (headline)
    window.queueMicrotask(() => {
      if (root.isConnected) remember(initial)
    })
  return () => {
    stopAudio?.()
    root.remove()
  }
}
