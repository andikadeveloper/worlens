import { say as t } from './locale.ts'
import type { CourseLesson } from './course-types.ts'

export type ReviewDate = { day: number; step: number }
export const intervals = [1, 3, 7, 14, 30]
export function schedule(card: ReviewDate, today: number, recalled: boolean): ReviewDate {
  return {
    day: today + (recalled ? intervals[card.step] : 1),
    step: recalled ? Math.min(card.step + 1, intervals.length - 1) : 0,
  }
}

export function dailyQuiz(lessons: Map<string, CourseLesson>, day: number) {
  // Interleave questions across lessons so each full set covers several topics.
  const pool = [...lessons]
    .flatMap(([key, lesson]) => lesson.quiz.map((question, index) => ({ key, question, index })))
    .sort((a, b) => a.index - b.index)
  if (!pool.length) return []
  const start = (day * (pool.length > 3 ? 3 : 1)) % pool.length
  return pool.slice(0, 3).map((_, i) => pool[(start + i) % pool.length])
}

export type Completion = { best: number; cards: ReviewDate[] }
export const today = () => Math.floor(Date.now() / 86400000)

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', name?: string) {
  const node = document.createElement(tag)
  if (name) node.setAttribute(`data-${name}`, '')
  node.textContent = text
  return node
}
function link(key: string, text: string) {
  const node = element('a', text + ' →')
  node.href = `#lesson=${key}`
  return node
}
function reading(lesson: CourseLesson) {
  const details = element('details')
  details.append(
    element('summary', t('Read the context', 'Baca konteks soal')),
    element('h3', t(...lesson.title)),
    element('p', t(...lesson.hook)),
  )
  for (const section of lesson.sections) {
    details.append(element('h4', t(...section.title)), element('p', t(...section.body)))
  }
  const sources = [lesson.source, ...(lesson.more ?? [])].map((source) => source.name)
  details.append(element('small', `${t('Sources', 'Sumber')}: ${sources.join('; ')}`))
  return details
}
function focus(node: HTMLElement) {
  node.tabIndex = -1
  node.focus()
}

export function createCourseReview(
  lessons: Map<string, CourseLesson>,
  results: () => Record<string, Completion>,
  changed: () => void,
) {
  const rows = [...lessons]
  let revealed: ReviewDate | undefined
  let round = { day: today(), index: 0, answers: [] as number[] }
  const views = new Set<() => void>()
  const refresh = () => views.forEach((render) => render())
  function reset() {
    revealed = undefined
    round = { day: today(), index: 0, answers: [] }
    refresh()
  }
  function cards() {
    return Object.entries(results())
      .flatMap(([key, result]) => result.cards.map((date, index) => ({ key, index, date })))
      .sort((a, b) => a.date.day - b.date.day)
  }
  function due(day = today()) {
    let count = 0
    for (const { cards } of Object.values(results())) {
      for (const date of cards) if (date.day <= day) count++
    }
    return count
  }

  function guidance(box: HTMLElement) {
    const completed = rows.filter(([key]) => results()[key])
    const weak = completed.filter(([key, lesson]) => results()[key].best < lesson.quiz.length)
    const ratio = ([key, lesson]: [string, CourseLesson]) =>
      results()[key].best / lesson.quiz.length
    weak.sort((a, b) => ratio(a) - ratio(b))
    const mastered = completed.length - weak.length
    box.replaceChildren(
      element('h2', t('Lesson mastery', 'Penguasaan pelajaran')),
      element(
        'p',
        t(
          `${completed.length} / ${rows.length} completed · ${mastered} with full marks`,
          `${completed.length} / ${rows.length} selesai · ${mastered} dengan nilai sempurna`,
        ),
      ),
    )
    const next = weak[0] ?? rows.find(([key]) => !results()[key])
    if (!next) return
    const [key, lesson] = next
    const prefix = weak.length
      ? t('Review your lowest score', 'Ulangi pelajaran dengan skor terendah')
      : t('Try this lesson', 'Coba pelajaran ini')
    const score = weak.length ? ` · ${results()[key].best}/${lesson.quiz.length}` : ''
    box.append(link(key, `${prefix}: ${t(...lesson.title)}${score}`))
  }

  function mount(panel: HTMLElement) {
    const root = element('div')
    root.className = 'courseReview'
    const guide = element('section', '', 'course-guidance')
    const deck = element('section', '', 'course-cards')
    const quiz = element('section', '', 'course-daily')
    root.append(guide, deck, quiz)
    panel.append(root)
    let day = today()
    let timer: number
    function button(name: string, label: string, action: () => void) {
      const node = element('button', label, name)
      node.type = 'button'
      node.onclick = () => {
        if (!root.contains(node) || !views.has(render)) return
        if (day !== today()) {
          render()
          focus(root)
          return
        }
        action()
      }
      return node
    }
    function drawDeck(move = false) {
      const count = due(day)
      const first = cards()[0]
      const title = element(
        'h2',
        t(`Flashcards · ${count} due`, `Kartu belajar · ${count} perlu diulas`),
      )
      deck.replaceChildren(title)
      if (!count) {
        const gap = first ? first.date.day - day : 0
        deck.append(
          element(
            'p',
            !first
              ? t(
                  'Finish a lesson quiz to unlock its cards.',
                  'Selesaikan kuis pelajaran untuk membuka kartunya.',
                )
              : gap === 1
                ? t(
                    'All caught up. Review again tomorrow (UTC).',
                    'Selesai. Ulas lagi besok (UTC).',
                  )
                : t(
                    `Next review in ${gap} days (UTC).`,
                    `Ulasan berikutnya dalam ${gap} hari (UTC).`,
                  ),
          ),
        )
        if (move) focus(title)
        return
      }
      const { key, index, date } = first
      const lesson = lessons.get(key)!
      const card = lesson.cards[index]
      const front = element('h3', t(...card.front), 'card-front')
      deck.append(element('small', t(...lesson.title)), front)
      if (revealed !== date) {
        deck.append(
          button('flip-card', t('Show answer', 'Lihat jawaban'), () => {
            revealed = date
            drawDeck(true)
          }),
        )
        if (move) focus(front)
        return
      }
      function rate(recalled: boolean) {
        if (date !== revealed || results()[key]?.cards[index] !== date) return
        results()[key].cards[index] = schedule(date, day, recalled)
        revealed = undefined
        changed()
        drawDeck(true)
      }
      const back = element('p', t(...card.back), 'card-back')
      const gap = intervals[date.step]
      deck.append(
        back,
        button('card-again', t('Missed it · tomorrow', 'Lupa · besok'), () => rate(false)),
        button(
          'card-known',
          gap === 1
            ? t('Got it · tomorrow', 'Ingat · besok')
            : t(`Got it · ${gap} days`, `Ingat · ${gap} hari`),
          () => rate(true),
        ),
      )
      if (move) focus(back)
    }
    function drawQuiz(move = false) {
      const questions = dailyQuiz(lessons, day)
      const { index, answers } = round
      const item = questions[index]
      quiz.replaceChildren()
      // Identify the rendered question, even if the clock changes before navigation.
      quiz.dataset.courseDaily = item ? `${day}:${item.key}:${item.index}` : ''
      if (!item) return
      const { question: q, key } = item
      const lesson = lessons.get(key)!
      const selected = answers[index]
      const position = element(
        'small',
        t(
          `Question ${index + 1} of ${questions.length} · Changes at 00:00 UTC`,
          `Soal ${index + 1} dari ${questions.length} · Berganti pukul 00.00 UTC`,
        ),
      )
      quiz.append(element('h2', t('Daily quiz', 'Kuis harian')), position)
      if (selected === undefined) quiz.append(reading(lesson))
      quiz.append(element('h3', t(...q.question), 'daily-question'))
      q.options.forEach((option, i) => {
        const choice = button('daily-option', t(...option), () => {
          if (answers.length !== index) return
          answers.push(i)
          drawQuiz(true)
        })
        if (selected !== undefined) {
          choice.disabled = true
          if (i === selected)
            choice.textContent = `${t('Your choice', 'Pilihanmu')}: ${choice.textContent}`
          if (i === q.correct) choice.className = 'right'
        }
        quiz.append(choice)
      })
      if (selected === undefined) {
        if (move) focus(position)
        return
      }
      const feedback = element('div', '', 'daily-explanation')
      const correct = t(...q.options[q.correct])
      feedback.append(
        element(
          'strong',
          selected === q.correct
            ? t('Correct', 'Benar')
            : t(`Correct answer: ${correct}`, `Jawaban benar: ${correct}`),
        ),
        element('p', t(...q.why)),
      )
      quiz.append(feedback, link(key, t(...lesson.title)))
      if (answers.length === questions.length) {
        const score = answers.filter((answer, i) => answer === questions[i].question.correct).length
        quiz.append(
          element(
            'strong',
            `${t('Daily score', 'Skor harian')}: ${score} / ${questions.length}`,
            'daily-score',
          ),
          button('daily-retry', t('Try again', 'Coba lagi'), () => {
            round.index = 0
            round.answers = []
            drawQuiz(true)
          }),
        )
      } else
        quiz.append(
          button('daily-next', t('Next question', 'Soal berikutnya'), () => {
            round.index++
            drawQuiz(true)
          }),
        )
      if (move) focus(feedback)
    }
    function render() {
      day = today()
      if (round.day !== day) {
        round = { day, index: 0, answers: [] }
        revealed = undefined
      }
      guidance(guide)
      drawDeck()
      drawQuiz()
      window.clearTimeout(timer)
      timer = window.setTimeout(render, (day + 1) * 86400000 - Date.now() + 1)
    }
    const resume = () => {
      if (day !== today()) render()
    }
    views.add(render)
    render()
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pageshow', resume)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pageshow', resume)
      views.delete(render)
      root.remove()
    }
  }
  return {
    mount,
    reset,
    refresh,
    due: () => due(),
    busy: () => round.day === today() && (!!revealed || round.answers.length > 0),
  }
}
