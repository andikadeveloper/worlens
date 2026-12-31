import { constraints } from '../packages/domain/src/rank-challenge.ts'
import { createDeck } from '../packages/atlas/src/feed-deck.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'
import { featureFor } from '../packages/atlas/src/editorial.ts'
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
    p = graduate(p, day + 2, true, { rank: tier, day: day + 2, ...constraints(tier, day + 2) })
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

import { nextLesson } from '../packages/domain/src/progression.ts'
import { chapterView } from '../packages/atlas/src/level-story.ts'
import { readingHint } from '../packages/atlas/src/learning-copy.ts'

test('skip defers only the skipped level, even for a placement gap', () => {
  const p = fresh()
  for (let n = 0; n < 30; n += 5) {
    p.rank = n / 5
    p.gaps = [lessonSkill[n]]
    const skipped = new Set<number>()
    for (let i = 0; i < 5; i++) {
      assert.equal(nextLesson(p, 12, skipped), n + i)
      skipped.add(n + i)
    }
    assert.equal(nextLesson(p, 12, skipped), undefined)
    assert.equal(nextLesson(p, 13), n)
  }
})
test('each level has a distinct bilingual follow-up and feedback for both cases', () => {
  for (const lang of [0, 1]) {
    const prompts = new Set<string>()
    for (const lesson of lessons) {
      for (const item of [lesson, lesson.followUp]) {
        assert.ok(item, lesson.title[0])
        assert.equal(new Set(item.answers.map((a) => a[lang])).size, 3)
        for (const pair of [item.test, ...item.answers, item.reason]) {
          assert.ok(pair[lang].trim())
          assert.notEqual(...pair)
        }
        prompts.add(item.test[lang])
      }
      assert.ok(
        lesson.followUp.answers.every((a) => !lesson.answers.some((b) => b[lang] === a[lang])),
      )
    }
    assert.equal(prompts.size, 60)
  }
})
test('security, history, geography and the capstone require their credited skills', () => {
  for (const [n, en, id] of [
    [8, /blockade|border|conflict/, /blokade|perbatasan|konflik/],
    [18, /record|archive|previous|prior/, /catatan|arsip|sebelum/],
    [19, /upstream|tributary|downstream/, /hulu|anak sungai|hilir/],
    [30, /treaty|agreement|accord/, /perjanjian|kesepakatan/],
  ] as const) {
    for (const c of [lessons[n - 1], lessons[n - 1].followUp]) {
      assert.match(c.test[0].toLowerCase(), en)
      assert.match(c.test[1].toLowerCase(), id)
    }
  }
})
test('a correction after a miss is not evidence of two spaced successes', () => {
  const id = lessonId(0)
  const win = attempt(fresh(), id, true, 10)
  const miss = attempt(win, id, false, 12)
  const correction = attempt(miss, id, true, 14)
  assert.equal(correction.cases[id].retained, false)
  assert.equal(attempt(correction, id, true, 16).cases[id].retained, true)
})
test('chapter visits shuffle all three positions and only rotate the case after a recorded day', () => {
  const p = fresh()
  const id = lessonId(0)
  const orders = [0, 0.4, 0.9].map((v) => chapterView(0, p, 10, () => v).order)
  for (const order of orders) assert.deepEqual([...order].sort(), [0, 1, 2])
  assert.equal(new Set(orders.map((o) => o.indexOf(2))).size, 3)
  const win = attempt(p, id, true, 10)
  assert.equal(chapterView(0, win, 10).variant, 0)
  assert.equal(chapterView(0, win, 12).variant, 1)
  const later = attempt(win, id, true, 12)
  assert.deepEqual(readProgress(later), later)
  assert.equal(chapterView(0, later, 12).variant, 1)
  assert.equal(chapterView(0, later, 14).variant, 0)
  assert.equal(
    readProgress({ ...later, cases: { [id]: { ...later.cases[id], variant: 7 } } }),
    null,
  )
})
test('reading guidance uses the story evidence at all six ranks in both languages', () => {
  for (const lang of ['en', 'id'] as const) {
    for (const c of cards) {
      const hints = Array.from({ length: 6 }, (_, i) => readingHint(c, i, lang))
      assert.equal(new Set(hints).size, 6, c.id)
      if (c.id === 'hormuz-week') continue
      const [first, last] = panels(c, lang)
      for (const hint of hints) {
        assert.ok(
          [first.heading, last.heading].some((s) => hint.toLowerCase().includes(s.toLowerCase())),
          c.id,
        )
        assert.doesNotMatch(hint, /undefined|both sides|kedua pihak/i)
      }
    }
  }
})
test('legacy saved wins survive migration without treating a missed retry as a success', () => {
  const id = lessonId(0)
  const saved = {
    ...fresh(),
    cases: { [id]: { day: 10, last: 12, solved: 10, first: true, pass: true, retained: false } },
  }
  const p = readProgress(saved)!
  assert.equal(level(p), 2)
  assert.equal(attempt(p, id, true, 14).cases[id].retained, false)
  const once = readProgress({ ...saved, cases: { [id]: { ...saved.cases[id], last: 10 } } })!
  assert.equal(attempt(once, id, true, 14).cases[id].retained, true)
})

test('Home rotates all sixty features, never inserts a field exercise, and still opens legacy links', () => {
  const deck = createDeck()
  const p = emptyProfile()
  const ids = []
  for (let n = 0; n < 60; n++) {
    const row = deck.current('#feed', p)!
    assert.ok(!row.id.startsWith('field-'), row.id)
    ids.push(row.id)
    assert.ok(deck.move('#feed', p, 1))
  }
  assert.equal(ids[0], 'hormuz-week')
  assert.deepEqual(
    ids.toSorted(),
    cards
      .filter((c) => !c.field)
      .map((c) => c.id)
      .sort(),
  )
  for (const id of ids) assert.ok(featureFor(id), id)
  assert.equal(new Set(ids).size, 60)
  const exercises = cards.filter((c) => c.field)
  assert.equal(exercises.length, 168)
  for (const c of exercises)
    for (const prefix of ['#read=', '#practice=']) {
      assert.equal(deck.current(prefix + c.id, p)?.id, c.id)
    }
  assert.equal(deck.order(p).length, 60)
  p.following = ['population']
  assert.ok(deck.order(p, true).every((r) => !r.id.startsWith('field-')))
  p.hidden = ids
  assert.equal(deck.current('#feed', p), undefined)
})

test('each feature has a bilingual narrative, dated context and a publisher link', () => {
  const features = cards.filter((c) => featureFor(c.id))
  assert.equal(features.length, 60)
  for (const lang of [0, 1])
    for (const part of ['headline', 'intro', 'body', 'payoff'] as const)
      assert.equal(new Set(features.map((c) => featureFor(c.id)![part][lang])).size, 60, part)
  for (const c of features) {
    assert.ok(!c.field)
    const f = featureFor(c.id)!
    assert.equal(new URL(f.url).protocol, 'https:')
    assert.ok(f.source.length)
    for (const pair of [f.headline, f.intro, f.body, f.ending, f.payoff, f.measure, f.heading]) {
      assert.notEqual(...pair, c.id)
      assert.ok(pair.every((t) => t.trim()))
    }
    for (const lang of [0, 1]) {
      assert.equal(
        new Set([f.intro[lang], f.body[lang], f.payoff[lang], c.insight[lang]]).size,
        4,
        c.id,
      )
      assert.ok(f.context[lang].length)
    }
    if (f.graphic !== 'yanbu') {
      assert.ok(f.graphic.length >= 2, c.id)
      for (const [labels, values, n] of f.graphic) {
        assert.ok(labels.every(Boolean) && values.every(Boolean))
        if (n !== undefined) assert.ok(Number.isFinite(n))
      }
    }
  }
})

test('each Home story gives its own reading task at every rank in both languages', () => {
  const stories = cards.filter((c) => !c.field)
  for (const lang of ['en', 'id'] as const) {
    for (let rank = 0; rank < 6; rank++) {
      const hints = stories.map((c) => readingHint(c, rank, lang))
      assert.equal(new Set(hints).size, 60, lang + ' rank ' + rank)
      for (const hint of hints) assert.ok(hint.trim().length > 15 && hint.length < 165, hint)
    }
    for (const [id, words] of [
      ['us-saudi-oil', /Yanbu|Suez|Red Sea|Laut Merah|pipeline|pipa|port|pelabuhan/i],
      ['yemen-red-sea', /ship|kapal|week|minggu|pekan|Friday|Jumat|sail|layar|rute|route/i],
      [
        'myanmar-conflicts',
        /displac|pengungsi|mengungsi|home|rumah|shelter|penampungan|pulang|return/i,
      ],
    ] as const) {
      const c = stories.find((row) => row.id === id)!
      for (let rank = 0; rank < 6; rank++)
        assert.match(readingHint(c, rank, lang), words, id + ' rank ' + rank)
    }
  }
})
test('headlines respect the measure and openings match the visible map', () => {
  const text = (id: string) => featureFor(id)!
  for (const i of [0, 1]) {
    assert.doesNotMatch(text('philippines-nickel').intro[i], /both maps|kedua peta/i)
    assert.match(text('kenya-power').prompts[1][i], /cable|kabel/i)
    const survey = text('central-asia-internet').graphic
    assert.ok(survey !== 'yanbu')
    assert.match(survey[0][1][i], /three months|tiga bulan/i)
    assert.doesNotMatch(text('mexico-migration').intro[i], /minus sign|tanda minus/i)
    assert.doesNotMatch(text('myanmar-conflicts').intro[i], /left to right|kiri ke kanan/i)
    assert.match(text('us-saudi-oil').headline[i], /share|porsi|pangsa/i)
    assert.match(text('philippines-medical-credit').intro[i], /adult|dewasa/i)
    assert.match(text('india-brazil-imports').payoff[i], /India.*Bra[sz]il/)
    assert.match(text('bangladesh-pakistan-asylum').headline[i], /split|half|bagi|separuh/i)
  }
})
