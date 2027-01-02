import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { originals } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

function bilingual(pair: Pair) {
  assert.equal(pair.length, 2)
  for (const text of pair) assert.ok(text.trim())
  assert.notEqual(pair[0], pair[1], pair[0])
}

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
