import { chapterDiagram } from './visual-scenes.ts'
import { caseVariant, lessonId, needsReview, type Progress } from '../../domain/src/progression.ts'
import { lessons } from './curriculum.ts'
import { ranks } from './geopolitics.ts'
import { say as t } from './locale.ts'

export function curriculumList(p: Progress, suggestion?: number) {
  return `<div class="feedList"><a href="#progress">${t('Your progress', 'Kemajuanmu')} · ${t(...ranks[p.rank])} →</a>
 <p>${t('Read across, then swipe up for a case. Later ranks are open for practice.', 'Geser ke samping untuk membaca, lalu ke atas untuk latihan. Peringkat berikutnya bisa dicoba tanpa skor.')}</p>
 ${ranks
   .map(
     (rank, r) =>
       `<h2>${t(...rank)}</h2>${lessons
         .slice(5 * r, 5 * r + 5)
         .map((l, j) => {
           const n = r * 5 + j,
             row = p.cases[lessonId(n)]
           const state = needsReview(row) ? 'review' : row?.pass ? 'passed' : 'new'
           const status =
             state === 'passed'
               ? t('Passed', 'Lulus')
               : row
                 ? t('Review', 'Ulangi')
                 : r > p.rank
                   ? t('Practice', 'Latihan')
                   : ''
           return `<a data-chapter="${n + 1}" data-result="${state}" href="#feed"><span>${n + 1}. ${t(...l.title)}<small>${[n === suggestion ? t('Up next', 'Berikutnya') : '', status].filter(Boolean).join(' · ')}</small></span> →</a>`
         })
         .join('')}`,
   )
   .join('')}</div>`
}
export function slideNav(slide: number, count = 3) {
  const button = (back: boolean) =>
    `<button data-${back ? 'prev' : 'next'}-slide aria-label="${back ? t('Previous slide', 'Slide sebelumnya') : t('Next slide', 'Slide berikutnya')}" ${slide === (back ? 0 : count - 1) ? 'disabled' : ''}><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${back ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'}"/></svg></button>`
  return `<div class="slideNav">${button(true)}<div class="slideTrack" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i class="${i <= slide ? 'read' : ''}"></i>`).join('')}</div><span data-slide-count>${slide + 1} / ${count}</span>${button(false)}</div>`
}
export function chapterView(n: number, p: Progress, day: number, random = Math.random) {
  // Shuffle once per visit. Redraw, Back and translation reuse this order.
  const order = [0, 1, 2]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return {
    n,
    slide: 0,
    selected: [] as number[],
    judged: undefined as boolean | undefined,
    credited: false,
    order,
    variant: caseVariant(p, lessonId(n), day),
  }
}
export function drawLevel(
  view: ReturnType<typeof chapterView>,
  check: boolean,
  preview: boolean,
  eligible: boolean,
  score: (pass: boolean) => boolean,
  redraw: () => void,
  advance: () => void,
) {
  const { n, slide, selected, judged } = view,
    lesson = lessons[n],
    problem = view.variant ? lesson.followUp : lesson,
    resolved = judged !== undefined
  const page = document.createElement('article')
  const name = (check ? 'check-' : 'level-') + (n + 1)
  page.className = 'feedScene visualStory'
  if (preview) {
    page.dataset.preview = name
    page.inert = true
    page.setAttribute('aria-hidden', 'true')
  } else {
    page.dataset.card = 'visual-' + name
    page.dataset.lessonStory = name
  }
  const art = !check
    ? chapterDiagram(
        n + 1,
        slide,
        lesson.steps.map((s) => t(...s.label)),
      )
    : `<ol class="learningPath">${lesson.steps.map((s, i) => `<li ${i === slide && !check ? 'aria-current="step"' : ''}><b>0${i + 1}</b>${t(...s.label)}</li>`).join('')}</ol>`
  const choices = `<div class="storyChoice claimList">${view.order.map((i) => `<button data-evidence-piece="${i}" aria-pressed="${selected.includes(i)}" ${resolved ? 'disabled' : ''}>${resolved ? (i === 2 ? '× ' : '✓ ') : ''}${t(...problem.answers[i])}</button>`).join('')}</div>`
  const feedback = `<p data-judgment role="status" tabindex="-1"><b>${judged ? t('Both supported.', 'Keduanya didukung bukti.') : t('Check the claim marked ×.', 'Periksa pernyataan bertanda ×.')}</b> ${t(...problem.reason)} <small>${view.credited ? (judged ? t('Recorded', 'Tercatat') : t('Try again tomorrow', 'Coba lagi besok')) : t('Practice only', 'Latihan tanpa skor')}</small></p>`
  page.innerHTML = `<div class="feedVisual lessonArt">${art}</div><div class="lessonText">
 <div class="lessonOverline"><span>Level ${n + 1} · ${t(...ranks[Math.floor(n / 5)])}</span><span>${check && !eligible && !view.credited ? t('Practice only', 'Latihan tanpa skor') : t('Scenario', 'Skenario')}</span></div>
 <h1 tabindex="-1">${check ? t('Which two claims hold up?', 'Dua pernyataan mana yang didukung bukti?') : t(...lesson.title)}</h1>
 <p>${t(...(check ? problem.test : lesson.steps[slide].text))}</p>
 ${check ? choices + (resolved ? feedback : `<button class="solid" data-judge ${selected.length === 2 ? '' : 'disabled'}>${t('Check answer', 'Periksa jawaban')}</button>`) : slideNav(slide)}
 ${n === 15 ? `<div class="lessonSources"><a class="feedSource" target="_blank" rel="noopener noreferrer" href="https://asean.org/wp-content/uploads/2024/07/27th-reprint_The-ASEAN-Charter-14042020-final.pdf#page=26">${t('ASEAN Charter · Article 20', 'Piagam ASEAN · Pasal 20')}</a></div>` : ''}
 <div class="storyFoot"><a href="#curriculum">${t('All levels', 'Semua level')}</a><a href="#progress">${t('Progress', 'Kemajuan')}</a><button data-advance-story>${check && !resolved ? t('Skip', 'Lewati') : t('Next story', 'Cerita berikutnya')} ↓</button></div></div>`
  if (preview) return page
  page.onclick = (e) => {
    const b = e.target instanceof window.Element ? e.target.closest('button') : null
    if (!b || b.disabled) return
    const d = b.dataset
    if ('advanceStory' in d) return advance()
    if ('evidencePiece' in d) {
      const i = Number(d.evidencePiece),
        j = selected.indexOf(i)
      if (j >= 0) selected.splice(j, 1)
      else {
        if (selected.length === 2) selected.shift()
        selected.push(i)
      }
      for (const btn of page.querySelectorAll<HTMLButtonElement>('[data-evidence-piece]'))
        btn.setAttribute(
          'aria-pressed',
          String(selected.includes(Number(btn.dataset.evidencePiece))),
        )
      page.querySelector<HTMLButtonElement>('[data-judge]')!.disabled = selected.length !== 2
      return
    }
    if ('judge' in d) {
      if (view.judged !== undefined || selected.length !== 2) return
      view.judged = !selected.includes(2)
      view.credited = score(view.judged)
    } else view.slide += 'nextSlide' in d ? 1 : -1
    redraw()
    document
      .querySelector<HTMLElement>(check ? '[data-judgment]' : '[data-lesson-story] h1')
      ?.focus()
  }
  return page
}
