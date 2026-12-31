import { relatedCase } from '../packages/atlas/src/story-cases.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  attempt,
  recordStory,
  level,
  place,
  ready,
  graduate,
  report,
  readProgress,
  weekly,
  feedChoice,
} from '../packages/domain/src/progression.ts'
import { cases, placement } from '../packages/atlas/src/geopolitics.ts'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
test('XP is idempotent and cannot buy a rank or a placement retry', () => {
  let p = fresh()
  for (const c of cards) p = recordStory(recordStory(p, c.id, true), c.id, true)
  assert.equal(p.xp, cards.length * 15)
  assert.equal(level(p), 1)
  assert.equal(ready(p, 10), false)
  assert.equal(graduate(p, 10, true).rank, 0)
  const start = place(p, 5)
  assert.equal(start.rank, 2)
  assert.deepEqual(place(start, 0), start)
  assert.equal(place(fresh(), 0).rank, 0)
})
test('one case counts once, incorrect answers guide review, evidence and retention gate every promotion', () => {
  let p = fresh()
  p = attempt(p, 0, false, 0)
  assert.equal(level(p), 1)
  assert.equal(attempt(p, 0, true, 0).cases[0].pass, false)
  p = attempt(p, 0, true, 1)
  assert.equal(level(p), 2)
  assert.equal(report(p, 1).first, 0)
  assert.equal(report(p, 1).count, 1)
  assert.equal(ready(p, 10), false)
  for (let tier = 0; tier < 6; tier++) {
    const day = 10 * tier + 1
    for (let i = 0; i < 7; i++) p = attempt(p, tier * 7 + i, true, day)
    p = attempt(p, progression.lessonId(5 * tier), true, day)
    assert.equal(level(p), tier * 5 + 5)
    assert.equal(ready(p, day), false)
    assert.equal(ready(p, day + 2), true)
    const missed = graduate(p, day + 2, false)
    assert.equal(missed.rank, tier)
    assert.equal(ready(missed, day + 2), false)
    p = graduate(missed, day + 3, true, {
      rank: tier,
      day: day + 3,
      ...geo.application(tier, day + 3),
    })
    assert.equal(p.rank, Math.min(tier + 1, 5))
  }
  assert.equal(level(p), 30)
  assert.equal(p.complete, true)
  assert.equal(ready(p, 100), false)
  assert.equal(report(p, 100).count, 0)
  assert.deepEqual(readProgress(JSON.parse(JSON.stringify(p))), p)
  assert.equal(readProgress({ ...p, rank: 100 }), null)
  assert.equal(readProgress({ ...p, cases: { '0': { pass: 'yes' } } }), null)
})
test('placement, all seven skills and six tiers have bilingual, grounded cases', () => {
  assert.equal(placement.length, 5)
  assert.equal(cases.length, 42)
  for (const item of [...placement, ...cases]) {
    assert.ok(cards.some((c) => c.id === item.story))
    for (const pair of [item.context, item.answer, item.distractor, item.reason]) {
      assert.equal(pair.length, 2)
      assert.ok(pair.every(Boolean))
      assert.notEqual(pair[0], pair[1])
    }
  }
  const picks = weekly(fresh(), 1)
  assert.equal(new Set(picks).size, 3)
  assert.ok(picks.every((n) => n >= 0 && n < 7))
})
test('mix changes with level, respects ranked eligibility and accepts a single remaining story', () => {
  const choices = cards.map((c) => ({ id: c.id, reason: 'interest' }))
  assert.equal(feedChoice(choices, cards, fresh(), 0).id, cards[0].id)
  const p = place(fresh(), 5)
  const advanced = { ...p, rank: 5 }
  const selected = feedChoice(choices, cards, advanced, 0)
  assert.equal(cards.find((c) => c.id === selected.id)?.level, 'advanced')
  assert.equal(feedChoice(choices.slice(-1), cards, p, 0), choices.at(-1))
})
test('a diversion cannot replace more oil than the daily gap and policy can change the shortfall', async () => {
  const { exposure, trialTasks } = await import('../packages/atlas/src/geopolitics.ts')
  assert.deepEqual(exposure(30, 4, 1, 20), {
    affected: 120,
    diverted: 30,
    released: 20,
    shortfall: 70,
  })
  assert.equal(exposure(7, 2, 4, 80).shortfall, 0)
  assert.equal(trialTasks(2, 101).length, 3)
  assert.notDeepEqual(trialTasks(2, 101), trialTasks(2, 102))
})
test('a later correction starts the delay on success, and the 20-slot mix follows all five targets', () => {
  let p = fresh()
  for (let i = 0; i < 5; i++) p = attempt(p, i, i < 4, 0)
  p = attempt(p, progression.lessonId(0), true, 0)
  p = attempt(p, 4, true, 3)
  assert.equal(ready(p, 3), false)
  assert.equal(ready(p, 5), true)
  const sample = [
    { id: 'new', topics: ['diplomacy'], level: 'advanced' },
    { id: 'review', topics: ['energy'], level: 'advanced' },
    { id: 'gap', topics: ['economy'], level: 'advanced' },
    { id: 'stretch', topics: ['energy'], level: 'intermediate' },
    { id: 'current', topics: ['energy'], level: 'beginner' },
  ]
  p = recordStory(p, 'review', true)
  p.gaps = [1]
  const chosen = Array.from({ length: 20 }, (_, i) => feedChoice(sample, sample, p, i).id)
  assert.deepEqual(
    sample.map((s) => chosen.filter((id) => id === s.id).length),
    [1, 2, 3, 4, 10],
  )
})
test('missed placement skills guide the first practice without issuing case credit', () => {
  const p = place(fresh(), 4, [true, true, true, false, true])
  assert.equal(weekly(p, 0)[0] % 7, 3)
  assert.equal(report(p, 0).count, 0)
  assert.equal(level(p), 11)
  assert.deepEqual(readProgress(p), p)
})
import { createReaderStore, learning } from '../packages/atlas/src/reader-state.ts'
import { createDeck } from '../packages/atlas/src/feed-deck.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'
test('adaptive stories keep moving across a two-story cycle after changing level', () => {
  const store = createReaderStore(),
    deck = createDeck(store),
    p = emptyProfile()
  p.hidden = cards
    .map((c) => c.id)
    .filter((id) => !['indonesia-nickel', 'hormuz-week'].includes(id))
  function depth(depth: number) {
    store.dispatch(learning.actions.replace({ ...fresh(), active: true, depth }))
  }
  depth(2)
  assert.equal(deck.current('#feed', p)?.id, 'hormuz-week')
  assert.ok(deck.move('#feed', p, 1))
  assert.equal(deck.current('#feed', p)?.id, 'indonesia-nickel')
  depth(0)
  assert.ok(deck.move('#feed', p, 1))
  assert.equal(deck.current('#feed', p)?.id, 'hormuz-week')
})
test('visual check records survive legacy saves and reject malformed scores', () => {
  const old = fresh()
  assert.deepEqual(readProgress(old), old)
  const pilot = { ...old, series: { day: 20800, bridge: false, dock: null } }
  assert.deepEqual(readProgress(pilot), pilot)
  assert.equal(readProgress({ ...old, series: { day: 2, bridge: 'yes', dock: true } }), null)
})
import { trialTasks } from '../packages/atlas/src/geopolitics.ts'
test('rank challenges alternate distinct cases, with no smaller or larger answer shortcut', () => {
  for (const lang of [0, 1]) {
    const seen = new Set<string>()
    for (let rank = 0; rank < 6; rank++) {
      const comparisons = new Set<number>()
      for (let day = 0; day < 15; day++) {
        const trial = trialTasks(rank, day)
        assert.equal(trial.length, 3)
        for (const q of trial) {
          assert.ok(cards.some((c) => c.id === q.story))
          for (const pair of [q.context, q.answer, q.distractor, q.reason]) {
            assert.ok(pair[lang].trim())
            assert.notEqual(...pair)
          }
          assert.notEqual(q.answer[lang], q.distractor[lang])
          assert.ok(
            !trialTasks(rank, day + 1).some((other) => other.context[lang] === q.context[lang]),
          )
          if (day < 2) seen.add(q.context[lang])
          const a = parseInt(q.answer[lang]),
            b = parseInt(q.distractor[lang])
          if (Number.isFinite(a - b)) comparisons.add(Math.sign(a - b))
        }
      }
      assert.deepEqual([...comparisons].sort(), [-1, 1])
    }
    assert.equal(seen.size, 36)
  }
})

import * as progression from '../packages/domain/src/progression.ts'
import * as geo from '../packages/atlas/src/geopolitics.ts'
import { originals } from '../packages/atlas/src/feed-catalog.ts'
test('a quick-check streak alone cannot unlock a rank, and a later miss queues the lesson without erasing a level', () => {
  for (let rank = 0; rank < 6; rank++) {
    let p = { ...fresh(), rank }
    for (let i = 0; i < 7; i++) p = attempt(p, rank * 7 + i, true, 1)
    assert.equal(ready(p, 3), false)
    const id = progression.lessonId(rank * 5)
    p = attempt(p, id, true, 3)
    assert.equal(ready(p, 3), false)
    assert.equal(ready(p, 5), true)
    const before = level(p)
    p = attempt(p, id, false, 5)
    assert.equal(level(p), before)
    assert.equal(ready(p, 5), false)
    assert.equal(progression.nextLesson(p, 6), rank * 5)
    assert.notEqual(progression.nextLesson(p, 6, new Set([rank * 5])), rank * 5)
    assert.equal(progression.evidence(p, id % 7).review, true)
    p = attempt(p, id, true, 6)
    assert.equal(progression.evidence(p, id % 7).review, false)
    assert.equal(ready(p, 8), true)
    assert.deepEqual(readProgress(JSON.parse(JSON.stringify(p))), p)
  }
})
test('a rank needs a fresh calculation and the binding constraint, even after a repeated form', () => {
  for (let rank = 0; rank < 6; rank++) {
    let p = { ...fresh(), rank }
    for (let i = 0; i < 5; i++) p = attempt(p, progression.lessonId(rank * 5 + i), true, 1)
    assert.equal(graduate(p, 3, true), p)
    const seen = new Set<string>()
    const winners = new Set<number>()
    for (let day = 3; day < 368; day++) {
      const problem = geo.application(rank, day)
      assert.ok(!seen.has(problem.context[0]))
      seen.add(problem.context[0])
      winners.add(problem.decision)
      for (const pair of [problem.context, problem.reason, problem.unit, ...problem.options]) {
        assert.notEqual(pair[0], pair[1])
        assert.ok(pair.every((t) => t.trim() && !t.includes('undefined')))
      }
      const answer = { rank, day, quantity: problem.quantity, decision: problem.decision }
      const pass = graduate(p, day, true, answer)
      assert.equal(pass.xp, p.xp + 100)
      assert.equal(pass.complete, rank === 5)
      assert.equal(graduate(p, day + 1, true, answer), p)
      for (const wrong of [
        { quantity: problem.quantity + 1 },
        { decision: 1 - problem.decision },
      ]) {
        const failed = graduate(p, day, true, { ...answer, ...wrong })
        assert.equal(failed.rank, rank)
        assert.equal(failed.xp, p.xp)
        assert.equal(ready(failed, day), false)
      }
    }
    assert.equal(winners.size, 2)
  }
})
test('all 60 Home links select a bilingual decision case anchored to that story', () => {
  const all = originals.map((card) => relatedCase(card.id)!)
  assert.equal(all.length, 60)
  assert.equal(new Set(all.map((q) => q.id)).size, 60)
  let p = fresh()
  for (const item of all) p = attempt(p, item.id, true, 1)
  assert.equal(level(p), 1)
  assert.equal(progression.report(p, 1).count, 60)
  assert.deepEqual(readProgress(p), p)
  for (const [i, item] of all.entries()) {
    assert.equal(item.story, originals[i].id)
    for (const pair of [item.answer, item.distractor, item.context, item.reason]) {
      assert.notEqual(pair[0], pair[1])
      assert.ok(pair.every((text) => text.trim()))
    }
  }
  for (const l of [0, 1]) assert.equal(new Set(all.map((q) => q.context[l])).size, 60)
  assert.match(relatedCase('hormuz-week')!.context[0], /refinery|strait|tanker/i)
  assert.equal(relatedCase('unknown'), undefined)
})
test('first encounters and retries are distinct, and older unclassified attempts stay out of retry totals', () => {
  const id = progression.lessonId(0)
  let p = attempt(fresh(), id, true, 1)
  p = attempt(p, id, false, 3)
  p = attempt(p, id, true, 4)
  const restored = readProgress(JSON.parse(JSON.stringify(p)))!
  assert.deepEqual(progression.report(restored, 4), { first: 1, count: 2 })
  assert.deepEqual(progression.repeats(restored, 4), { first: 1, count: 1 })
  assert.deepEqual(progression.repeats(restored, 34), { first: 0, count: 0 })
  const legacy = {
    ...fresh(),
    cases: { 0: { first: true, pass: true, day: 1, last: 5, solved: 1, retained: false } },
  }
  assert.equal(progression.repeats(readProgress(legacy)!, 6).count, 0)
})

test('when several checks need review, suggest a scored correction before a same-day retry', () => {
  let p = fresh()
  for (const n of [0, 1]) {
    const id = progression.lessonId(n)
    p = attempt(p, id, true, 1)
    p = attempt(p, id, false, n === 0 ? 4 : 3)
  }
  assert.equal(progression.reviewLesson(p), 1)
  assert.equal(progression.nextLesson(p, 4), 1)
  const promoted = { ...p, rank: 1 }
  assert.equal(progression.nextLesson(promoted, 4), 1)
  assert.equal(progression.nextLesson(promoted, 4, new Set([1])), 5)
})

test('the first new variant after a legacy single-form lesson is a first attempt', () => {
  const id = progression.lessonId(0)
  const p = readProgress({
    ...fresh(),
    cases: { [id]: { day: 10, last: 12, solved: 10, pass: true, first: true, retained: true } },
  })!
  const next = attempt(p, id, false, 14)
  assert.deepEqual(progression.report(next, 14), { first: 1, count: 2 })
  assert.equal(progression.repeats(next, 14).count, 0)
  assert.equal(progression.repeats(attempt(next, id, true, 16), 16).count, 1)
})
