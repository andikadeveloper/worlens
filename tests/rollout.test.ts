import test from 'node:test'
import assert from 'node:assert/strict'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { lessons } from '../packages/atlas/src/curriculum.ts'
import { panels } from '../packages/atlas/src/reading-panels.ts'
import {
  fresh,
  attempt,
  graduate,
  ready,
  level,
  readProgress,
  evidence,
  weekly,
  wins,
  lessonId,
  lessonSkill,
} from '../packages/domain/src/progression.ts'

test('every story has evidence, a visual model and an interpretation in both languages', () => {
  assert.equal(cards.length, 228)
  for (const c of cards) {
    const result = (['en', 'id'] as const).map((lang) => panels(c, lang))
    for (const [i, slides] of result.entries()) {
      assert.equal(slides.length, 2)
      assert.ok(slides[0].body.includes(c.insight[i].replace(/^(?:Yes|No|Ya|Tidak)\. /, '')), c.id)
      for (const panel of slides) {
        assert.ok(panel.rows.length >= 2 && panel.body && panel.heading, c.id)
        for (const row of panel.rows) {
          assert.ok(row.label.trim() && row.text.trim(), c.id)
          if (row.value !== undefined) assert.ok(Number.isFinite(row.value), c.id)
        }
      }
    }
    assert.notEqual(result[0][1].body, result[1][1].body)
  }
})
test('30 distinct scenario lessons cover the six ranks with five different assessed skills each', () => {
  assert.equal(lessons.length, 30)
  for (const lang of [0, 1]) {
    assert.equal(new Set(lessons.map((x) => x.title[lang])).size, 30)
    assert.equal(new Set(lessons.map((x) => x.test[lang])).size, 30)
    for (const lesson of lessons) {
      assert.equal(lesson.steps.length, 3)
      assert.equal(new Set(lesson.answers.map((a) => a[lang])).size, 3)
      for (const field of [
        lesson.title,
        ...lesson.steps.map((s) => s.text),
        ...lesson.steps.map((s) => s.label),
        lesson.test,
        ...lesson.answers,
        lesson.reason,
      ]) {
        assert.ok(field[lang]?.trim())
        assert.notEqual(...field)
      }
    }
  }
  let p = fresh()
  for (let tier = 0; tier < 6; tier++) {
    const day = 20 * tier + 1
    for (let n = 0; n < 5; n++) {
      const l = tier * 5 + n
      assert.equal(level(p), l + 1)
      const id = lessonId(l)
      p = attempt(p, id, true, day)
      assert.equal(attempt(p, id, true, day + 1).xp, p.xp)
      assert.equal(wins(p).length, n + 1)
      assert.ok(weekly(p, day).every((j) => j < 42))
      assert.deepEqual(readProgress(JSON.parse(JSON.stringify(p))), p)
    }
    assert.equal(ready(p, day), false)
    assert.equal(ready(p, day + 2), true)
    p = graduate(p, day + 2, true)
  }
  assert.equal(p.complete, true)
  assert.equal(lessonSkill.length, 30)
})
test('combined check results count a skill once and preserve old progress', () => {
  const p = attempt(fresh(), lessonSkill[0], true, 2)
  const next = attempt(p, lessonId(0), true, 3)
  assert.equal(level(next), 2)
  assert.equal(evidence(next, lessonSkill[0]).passed, 1)
  assert.equal(attempt(next, lessonId(5), true, 8), next)
  assert.deepEqual(readProgress(p), p)
  assert.equal(readProgress({ ...p, cases: { 84: p.cases[lessonSkill[0]] } }), null)
})

test('single observations show the measured quantity and its scope together', () => {
  for (const id of [
    'cambodia-border',
    'kenya-phones',
    'singapore-exports',
    'ukraine-war',
    'mexico-migration',
    'uganda-asylum',
    'qatar-income',
    'pakistan-border',
    'syria-origin',
    'mali-government',
    'kazakhstan-land',
    'indonesia-internet',
    'haiti-threshold',
    'malaysia-imports',
    'indonesia-power',
    'turkiye-prices',
    'new-zealand-renewables',
    'philippines-medical-credit',
    'yemen-red-sea',
  ]) {
    const c = cards.find((c) => c.id === id)!
    for (const lang of ['en', 'id'] as const) {
      const { rows, body } = panels(c, lang)[0]
      assert.equal(rows.length, 2, id)
      const value = rows[0].value
      assert.ok(
        value !== undefined &&
          body.includes(value.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')),
        id,
      )
      assert.ok(rows[1].text && rows[1].value === undefined)
    }
  }
})
