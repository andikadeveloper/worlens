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
    assert.equal(level(p), tier * 5 + 5)
    assert.equal(ready(p, day), false)
    assert.equal(ready(p, day + 2), true)
    const missed = graduate(p, day + 2, false)
    assert.equal(missed.rank, tier)
    assert.equal(ready(missed, day + 2), false)
    p = graduate(missed, day + 3, true)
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
