import assert from 'node:assert/strict'
import test from 'node:test'
import { courses, foundations, findLesson } from '../packages/atlas/src/courses.ts'

test('opening readings distinguish a document clock, a specific shipping campaign and conference practice', () => {
  const body = (key: string) =>
    findLesson(key)!
      .lesson.sections.map((s) => s.body.join(' '))
      .join(' ')
  assert.match(body('ww2.surrender'), /23:01 CET.*23\.01 CET/)
  assert.match(body('middle-east.detour'), /Red Sea.*Laut Merah/)
  assert.doesNotMatch(body('middle-east.detour'), /commercial shipping began|kapal niaga bermula/)
  assert.doesNotMatch(body('nuclear-politics.review'), /Adoption required|Pengesahan membutuhkan/)
})

for (const course of courses.filter((c) => c !== foundations)) {
  test(`${course.id}: three readings lead to nine original, bilingual applied lessons`, () => {
    assert.equal(course.lessons.length, 12)
    const unique = new Set<string>()
    const questions = new Set<string>()
    const positions = new Set<number>()
    for (const [index, lesson] of course.lessons.entries()) {
      assert.match(lesson.id, /^[a-z][a-z-]*$/)
      assert.ok(!unique.has(lesson.id))
      unique.add(lesson.id)
      assert.equal(findLesson(`${course.id}.${lesson.id}`)?.index, index)
      if (index < 3) continue
      const original = course.lessons[index % 3]
      assert.deepEqual(lesson.source, original.source)
      assert.deepEqual(lesson.more, original.more)
      assert.equal(lesson.activity.href, `#lesson=${course.id}.${original.id}`)
      assert.equal(lesson.quiz.length, 3)
      assert.equal(lesson.cards.length, 3)
      assert.equal(lesson.sections.length, 2)
      for (const lang of [0, 1]) {
        const body = [lesson.hook, ...lesson.sections.map((s) => s.body)]
          .map((s) => s[lang])
          .join(' ')
        assert.ok(body.split(/\s+/).length >= (lang ? 45 : 70), lesson.id)
      }
      for (const field of [
        lesson.title,
        lesson.hook,
        ...lesson.sections.flatMap((s) => [s.title, s.body]),
        lesson.activity.label,
        ...lesson.quiz.flatMap((q) => [q.question, ...q.options, q.why]),
        ...lesson.cards.flatMap((c) => [c.front, c.back]),
      ]) {
        assert.ok(field.every((value) => value.trim() && !/[<>]/.test(value)))
        assert.notEqual(field[0], field[1])
      }
      for (const [i, q] of lesson.quiz.entries()) {
        assert.equal(q.options.length, 2)
        assert.ok(q.correct === 0 || q.correct === 1)
        positions.add(q.correct)
        for (const lang of [0, 1]) {
          assert.notEqual(q.options[0][lang], q.options[1][lang])
          assert.ok(!questions.has(q.question[lang]), q.question[lang])
          questions.add(q.question[lang])
          assert.ok(lesson.cards[i].back[lang].includes(q.options[q.correct][lang]))
        }
      }
    }
    assert.equal(positions.size, 2)
  })
}
