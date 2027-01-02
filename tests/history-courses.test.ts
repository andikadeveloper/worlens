import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { findLesson } from '../packages/atlas/src/courses.ts'
import { originals } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

function bilingual(pair: Pair) {
  assert.equal(pair.length, 2)
  for (const text of pair) assert.ok(text.trim())
  assert.notEqual(pair[0], pair[1], pair[0])
}

test('the budget vote asks for the minimum two-thirds majority of the twelve voting members', () => {
  const quiz = findLesson('relations.assembly')?.lesson.quiz[0]
  assert.ok(quiz)
  assert.match(
    quiz.question[0],
    /Twelve members vote yes or no.*three more are absent.*minimum number of yes votes/,
  )
  assert.match(
    quiz.question[1],
    /Dua belas anggota memilih setuju atau menolak.*Tiga lainnya tidak hadir.*jumlah minimum suara setuju/,
  )
  assert.deepEqual(quiz.options[quiz.correct], ['Eight votes', 'Delapan suara'])
  assert.match(quiz.why[0], /Two thirds of twelve is eight/)
  assert.match(quiz.why[1], /Dua pertiga dari dua belas adalah delapan/)
})

test('the earlier Hormuz bypass estimate belongs to the June 2025 EIA article', () => {
  const lesson = findLesson('advanced.bypass')?.lesson
  assert.ok(lesson)
  assert.equal(lesson.source.url, 'https://www.eia.gov/todayinenergy/detail.php?id=65504')
  const [en, id] = lesson.sections[1].body
  assert.match(en, /June 16, 2025.*about 2\.6 million barrels a day/)
  assert.match(id, /16 Juni 2025.*sekitar 2,6 juta barel per hari/)
})

test('history sequence offers complete bilingual lessons, practice and working study targets', async () => {
  assert.ok(existsSync('packages/atlas/src/history-courses.ts'), 'missing history courses')
  const { historyCourses } = await import('../packages/atlas/src/history-courses.ts')
  assert.deepEqual(
    historyCourses.map((course) => course.id),
    [
      'advanced',
      'relations',
      'political-economy',
      'empires',
      'ww1',
      'ww2',
      'cold-war',
      'decolonization',
    ],
  )
  const targets = new Set([
    ...originals.map((story) => `#read=${story.id}`),
    ...[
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
    ].map((id) => `#lesson=foundations.${id}`),
  ])
  const prompts = new Set<string>()
  for (const course of historyCourses) {
    bilingual(course.title)
    bilingual(course.summary)
    assert.equal(course.lessons.length, 3, course.id)
    assert.equal(new Set(course.lessons.map((lesson) => lesson.id)).size, 3)
    const positions = new Set<number>()
    for (const lesson of course.lessons) {
      assert.match(lesson.id, /^[a-z][a-z0-9-]*$/)
      assert.ok([3, 4].includes(lesson.minutes))
      bilingual(lesson.title)
      bilingual(lesson.hook)
      assert.equal(lesson.sections.length, 2)
      for (const section of lesson.sections) {
        bilingual(section.title)
        bilingual(section.body)
      }
      for (const source of [lesson.source, ...(lesson.more ?? [])]) {
        assert.ok(source.name.trim())
        assert.equal(new URL(source.url).protocol, 'https:')
      }
      assert.ok(targets.has(lesson.activity.href), lesson.activity.href)
      bilingual(lesson.activity.label)
      assert.equal(lesson.quiz.length, 1)
      const [quiz] = lesson.quiz
      bilingual(quiz.question)
      bilingual(quiz.why)
      assert.ok([2, 3].includes(quiz.options.length))
      quiz.options.forEach(bilingual)
      for (const locale of [0, 1]) {
        assert.equal(
          new Set(quiz.options.map((option) => option[locale])).size,
          quiz.options.length,
        )
        assert.ok(!prompts.has(quiz.question[locale]), quiz.question[locale])
        prompts.add(quiz.question[locale])
      }
      assert.ok(
        Number.isInteger(quiz.correct) && quiz.correct >= 0 && quiz.correct < quiz.options.length,
      )
      positions.add(quiz.correct)
      assert.ok([1, 2].includes(lesson.cards.length))
      for (const card of lesson.cards) {
        bilingual(card.front)
        bilingual(card.back)
      }
    }
    assert.ok(positions.size > 1, course.id)
  }
})
