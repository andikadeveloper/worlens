import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { findLesson } from '../packages/atlas/src/courses.ts'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

function bilingual(pair: Pair) {
  assert.equal(pair.length, 2)
  for (const text of pair) assert.ok(text.trim() && text.trim() === text)
  assert.notEqual(pair[0], pair[1], pair[0])
}

test('Hormuz distinguishes the March 2026 EIA bypass estimate from first-half 2025 traffic', () => {
  const lesson = findLesson('middle-east.bypass')?.lesson
  assert.ok(lesson)
  assert.equal(
    lesson.source.url,
    'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
  )
  const [traffic, bypass] = lesson.sections
  assert.match(traffic.body[0], /averaged 20\.9 million barrels a day in the first half of 2025/)
  assert.match(traffic.body[1], /semester pertama 2025, rata-rata 20,9 juta barel minyak per hari/)
  assert.match(bypass.body[0], /March 3, 2026.*about 4\.7 million barrels a day/)
  assert.match(bypass.body[1], /3 Maret 2026.*sekitar 4,7 juta barel per hari/)
  const [quiz] = lesson.quiz
  assert.deepEqual(quiz.options[quiz.correct], [
    'Potential capacity and historical flows describe different things.',
    'Potensi kapasitas berbeda dari arus yang pernah tercatat.',
  ])
})

test('world powers and regions offer three distinct bilingual lessons each', async () => {
  assert.ok(
    existsSync(new URL('../packages/atlas/src/region-courses.ts', import.meta.url)),
    'missing regional courses',
  )
  const { regionCourses } = await import('../packages/atlas/src/region-courses.ts')
  assert.deepEqual(
    regionCourses.map((c) => c.id),
    [
      'usa',
      'china',
      'russia',
      'india',
      'eu',
      'middle-east',
      'southeast-asia',
      'indo-pacific',
      'africa',
      'latin-america',
    ],
  )
  const stories = new Set(cards.map((card) => '#read=' + card.id))
  const foundations = new Set(
    'geopolitics borders straits leverage power order security alliances deterrence sanctions proxies crisis'
      .split(' ')
      .map((id) => '#lesson=foundations.' + id),
  )
  const seen = new Set<string>()
  for (const course of regionCourses) {
    bilingual(course.title)
    bilingual(course.summary)
    assert.equal(course.lessons.length, 3)
    const answers = new Set<number>()
    const ids = new Set<string>()
    for (const lesson of course.lessons) {
      assert.match(lesson.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      assert.ok(!ids.has(lesson.id))
      ids.add(lesson.id)
      assert.ok([3, 4].includes(lesson.minutes))
      assert.equal(lesson.sections.length, 2)
      const body = [lesson.hook, ...lesson.sections.map((section) => section.body)]
      const words = body
        .map((pair) => pair[0])
        .join(' ')
        .split(/\s+/).length
      assert.ok(words >= 80 && words <= 120, `${course.id}.${lesson.id}: ${words} words`)
      for (const section of lesson.sections) bilingual(section.title)
      for (const source of [lesson.source, ...(lesson.more ?? [])]) {
        assert.ok(source.name.trim())
        assert.equal(new URL(source.url).protocol, 'https:')
      }
      const { href, label } = lesson.activity
      assert.ok(stories.has(href) || foundations.has(href), href)
      assert.equal(lesson.quiz.length, 1)
      const [q] = lesson.quiz
      assert.ok([2, 3].includes(q.options.length))
      assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length)
      answers.add(q.correct)
      for (const option of q.options) bilingual(option)
      for (const index of [0, 1])
        assert.equal(new Set(q.options.map((o) => o[index])).size, q.options.length)
      assert.ok([1, 2].includes(lesson.cards.length))
      for (const pair of [
        lesson.title,
        ...body,
        label,
        q.question,
        q.why,
        ...lesson.cards.flatMap((c) => [c.front, c.back]),
      ]) {
        bilingual(pair)
        for (const text of pair) {
          assert.ok(!seen.has(text), `repeated copy: ${text}`)
          seen.add(text)
        }
      }
    }
    assert.ok(answers.size > 1, course.id)
  }
})
