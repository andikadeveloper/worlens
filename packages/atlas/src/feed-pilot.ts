import { rankFeed } from '../../domain/src/feed-rank.ts'
import { originals as cards } from './feed-catalog.ts'
import { byCard, utcDay } from './feed-deck.ts'
import { emptyProfile, type Profile } from './feed-profile.ts'
import { scene } from './feed-scenes.ts'
import { cardTitle } from './feed-slide.ts'
import { say } from './locale.ts'

// A fresh pair at the same rank, without history, pass state or new signals.
function compare(profile: Profile) {
  const day = utcDay()
  const baseline = rankFeed(cards, { ...emptyProfile(), hidden: profile.hidden }, [], day)
  const personal = rankFeed(cards, profile, [], day)
  const i = personal.slice(0, 3).findIndex(({ id }, index) => id !== baseline[index]?.id)
  if (i < 0) return
  const first = byCard.get(personal[i].id),
    second = byCard.get(baseline[i].id)
  if (!first || !second) return
  const items = [first, second].map((card) => {
    const frame = scene(card, undefined)
    return {
      text: frame.secret
        ? frame.prompt
        : `${frame.label} · ${card.field ? cardTitle(card) : frame.prompt}`,
      personal: card === first,
    }
  })
  if (items[0].text === items[1].text) return 'same-question'
  if (Math.random() < 0.5) items.reverse()
  return items
}

export function mountPilot(area: HTMLElement, profile: Profile) {
  const start = document.createElement('button'),
    panel = document.createElement('section')
  const title = say('Compare suggestions', 'Bandingkan saran')
  start.dataset.comparePicks = ''
  start.textContent = title
  start.setAttribute('aria-expanded', 'false')
  panel.dataset.pilot = ''
  area.append(start, panel)
  function show(text: string) {
    const message = document.createElement('h2')
    message.textContent = text
    message.tabIndex = -1
    panel.replaceChildren(message)
    message.focus()
    return message
  }
  start.onclick = () => {
    const open = !panel.childElementCount
    start.setAttribute('aria-expanded', String(open))
    start.textContent = open ? say('Close and clear', 'Tutup dan hapus') : title
    if (!open) {
      panel.replaceChildren()
      start.focus()
      return
    }
    const pair = compare(profile)
    if (pair === 'same-question') {
      show(
        say(
          'The stories differ, but their questions look the same. No comparison is available.',
          'Ceritanya berbeda, tetapi pertanyaannya sama. Perbandingan tidak tersedia.',
        ),
      )
      return
    }
    if (!pair) {
      show(
        say(
          'No different picks in the top three. Try editing your interests.',
          'Tidak ada perbedaan di tiga pilihan teratas. Coba ubah minatmu.',
        ),
      )
      return
    }
    show(say('Which would you read next?', 'Mana yang ingin kamu baca berikutnya?'))
    const note = document.createElement('p'),
      list = document.createElement('div')
    note.textContent = say(
      'Optional. Personal and global picks appear in random order. Your answer stays here and won’t change your feed.',
      'Opsional. Saran pribadi dan global diurutkan secara acak. Jawaban hanya di layar ini dan tidak mengubah beranda.',
    )
    list.className = 'feedList'
    panel.append(note, list)
    function option(text: string, result: string) {
      const button = document.createElement('button')
      button.textContent = text
      button.onclick = () => {
        show(result).dataset.verdict = ''
        note.textContent = say(
          'Your result. Nothing was saved or sent.',
          'Hasilmu. Tidak ada yang disimpan atau dikirim.',
        )
        panel.append(note)
      }
      list.append(button)
    }
    for (const item of pair)
      option(
        item.text,
        item.personal
          ? say('Your preferences', 'Preferensimu')
          : say('Global mix', 'Seluruh dunia'),
      )
    const tie = say('No preference', 'Tidak ada pilihan')
    option(tie, tie)
    panel.scrollIntoView({ block: 'start' })
  }
}
