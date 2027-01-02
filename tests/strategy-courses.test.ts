import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { findLesson } from '../packages/atlas/src/courses.ts'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

const syllabus = [
  'oil',
  'chips',
  'nuclear-politics',
  'supply-chains',
  'water-food',
  'minerals',
  'indonesia',
  'indonesia-powers',
  'nickel',
  'maritime-indonesia',
  'asean',
]
const foundations = [
  'geopolitics',
  'borders',
  'straits',
  'leverage',
  'power',
  'order',
  'security',
  'alliances',
  'deterrence',
  'sanctions',
  'proxies',
  'crisis',
]
const destinations = new Set([
  ...cards.map(({ id }) => `#read=${id}`),
  ...foundations.map((id) => `#lesson=foundations.${id}`),
])

function bilingual(pair: Pair, key: string) {
  assert.equal(pair.length, 2, key)
  for (const text of pair) assert.ok(text.trim().length && text === text.trim(), key)
  assert.notEqual(pair[0], pair[1], key)
}

test('the shared chip factory risk is a delay at the sole machine maker', () => {
  const quiz = findLesson('chips.tools')?.lesson.quiz[0]
  assert.ok(quiz)
  assert.match(quiz.question[0], /same supplier.*could delay both factories/)
  assert.match(quiz.question[1], /pemasok yang sama.*bisa menghambat kedua pabrik/)
  assert.deepEqual(quiz.options[quiz.correct], [
    'A delay at the only machine maker',
    'Keterlambatan di satu-satunya produsen mesin',
  ])
})

test('the Hormuz activity varies closure length, not daily flow or lost production', () => {
  const activity = findLesson('oil.bypass')?.lesson.activity
  assert.ok(activity)
  assert.equal(activity.href, '#read=hormuz-week')
  const [en, id] = activity.label
  assert.match(en, /1 day.*7 days.*daily oil flow stays fixed/)
  assert.match(id, /1 hari.*7 hari.*volume minyak per hari yang dianggap tetap/)
  assert.match(en, /divert or delay, not lost production/)
  assert.match(id, /dialihkan atau ditunda, bukan produksi yang hilang/)
  const story = cards.find((card) => `#read=${card.id}` === activity.href)
  assert.ok(story)
  assert.match(story.insight[0], /January–June 2025 average of 20\.9 million barrels a day/)
  assert.match(story.insight[1], /rata-rata 20,9 juta barel per hari pada Januari–Juni 2025/)
})

test('strategy syllabus has three short, sourced bilingual lessons and distinct practice per course', async () => {
  assert.ok(
    existsSync(new URL('../packages/atlas/src/strategy-courses.ts', import.meta.url)),
    'missing strategy syllabus',
  )
  const { strategyCourses } = await import('../packages/atlas/src/strategy-courses.ts')
  assert.deepEqual(
    strategyCourses.map((c) => c.id),
    syllabus,
  )
  const seen = new Set<string>()
  for (const course of strategyCourses) {
    bilingual(course.title, course.id)
    bilingual(course.summary, course.id)
    assert.equal(course.lessons.length, 3, course.id)
    assert.equal(new Set(course.lessons.map((l) => l.id)).size, 3, course.id)
    const positions = new Set<number>()
    for (const lesson of course.lessons) {
      const key = `${course.id}.${lesson.id}`
      assert.match(lesson.id, /^[a-z][a-z0-9-]*$/)
      assert.ok([3, 4].includes(lesson.minutes), key)
      assert.equal(lesson.sections.length, 2, key)
      const words = [lesson.hook[0], ...lesson.sections.map((s) => s.body[0])]
        .join(' ')
        .split(/\s+/).length
      assert.ok(words >= 80 && words <= 110, `${key}: ${words} words`)
      for (const reference of [lesson.source, ...(lesson.more ?? [])]) {
        assert.ok(reference.name.trim(), key)
        assert.equal(new URL(reference.url).protocol, 'https:', key)
      }
      assert.ok(destinations.has(lesson.activity.href), `${key}: ${lesson.activity.href}`)
      assert.equal(lesson.quiz.length, 1, key)
      const [quiz] = lesson.quiz
      assert.ok([2, 3].includes(quiz.options.length), key)
      assert.ok(Number.isInteger(quiz.correct) && quiz.options[quiz.correct], key)
      positions.add(quiz.correct)
      assert.ok([1, 2].includes(lesson.cards.length), key)
      for (const pair of [
        lesson.title,
        lesson.hook,
        ...lesson.sections.flatMap((s) => [s.title, s.body]),
        lesson.activity.label,
        quiz.question,
        ...quiz.options,
        quiz.why,
        ...lesson.cards.flatMap((c) => [c.front, c.back]),
      ])
        bilingual(pair, key)
      for (const lang of [0, 1]) {
        assert.equal(new Set(quiz.options.map((o) => o[lang])).size, quiz.options.length, key)
        for (const pair of [
          lesson.hook,
          ...lesson.sections.map((s) => s.body),
          quiz.question,
          quiz.why,
          ...lesson.cards.map((c) => c.front),
        ]) {
          assert.ok(!seen.has(pair[lang]), `repeated in ${key}: ${pair[lang]}`)
          seen.add(pair[lang])
        }
      }
    }
    assert.ok(positions.size > 1, course.id)
  }
})
