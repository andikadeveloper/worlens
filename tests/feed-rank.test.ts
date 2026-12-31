import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cards as catalog } from '../packages/atlas/src/feed-catalog.ts'
import { createDeck, utcDay } from '../packages/atlas/src/feed-deck.ts'
import {
  rankFeed,
  type Candidate,
  type Preferences,
  type Signal,
} from '../packages/domain/src/feed-rank.ts'

const day = '2026-02-28'
const prefs: Preferences = {
  topics: [],
  countries: [],
  regions: [],
  formats: [],
  level: '',
  following: [],
  saved: [],
  hidden: [],
}
function card(id: string, topic: string, details: Partial<Candidate> = {}): Candidate {
  return {
    id,
    topics: [topic],
    countries: [],
    regions: [],
    format: 'map',
    level: 'intermediate',
    ...details,
  }
}

const ports = card('ports', 'trade', { countries: ['IDN'], regions: ['asia'] })
const crops = card('crops', 'food', { countries: ['BRA'], regions: ['south-america'] })
const gas = card('gas', 'energy', { countries: ['NOR'], regions: ['europe'] })

test('Following admits only explicit country or topic matches, once, unless hidden', () => {
  const cards = [gas, ports, crops, ports, card('wheat', 'food')]
  const choices = {
    ...prefs,
    topics: ['energy'],
    regions: ['europe'],
    saved: ['gas'],
    hidden: ['crops'],
  }
  assert.deepEqual(rankFeed(cards, choices, [], day, true), [])
  const following = ['IDN', 'food', 'europe']
  const signals: Signal[] = [{ id: 'gas', action: 'more' }]
  const rows = rankFeed(cards, { ...choices, following }, signals, day, true)
  assert.deepEqual(rows.map((row) => row.id).sort(), ['ports', 'wheat'])
  assert.ok(rows.every((row) => row.reason === 'following'))
  assert.deepEqual(
    rankFeed(cards, choices, [], day)
      .map((row) => row.id)
      .sort(),
    ['gas', 'ports', 'wheat'],
  )
})

test('survey leads with topic and place matches before format, depth or discovery', () => {
  const cards = [
    card('glaciers', 'ice', { format: 'story', level: 'beginner' }),
    card('rice', 'agriculture'),
    gas,
    crops,
    ports,
  ]
  const choices = {
    ...prefs,
    topics: ['trade'],
    countries: ['BRA'],
    regions: ['europe'],
    formats: ['story'],
    level: 'beginner',
  }
  const rows = rankFeed(cards, choices, [], day)
  assert.deepEqual(
    rows
      .slice(0, 3)
      .map((row) => row.id)
      .sort(),
    ['crops', 'gas', 'ports'],
  )
  assert.deepEqual(Object.fromEntries(rows.map((row) => [row.id, row.reason])), {
    ports: 'interest',
    crops: 'place',
    gas: 'place',
    glaciers: 'format',
    rice: 'discovery',
  })
  assert.equal(rankFeed(cards, { ...prefs, level: 'beginner' }, [], day)[0].id, 'glaciers')
  assert.deepEqual(rankFeed(cards, { ...prefs, following: ['NOR'] }, [], day)[0], {
    id: 'gas',
    reason: 'following',
  })
})

test('wheel paging is ready at startup and reset, then waits 550 elapsed ms per step', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-03-01T00:00:00Z') })
  const deck = createDeck()
  assert.equal(deck.wheelReady(0), true)
  deck.markWheel(0)
  t.mock.timers.setTime(Date.parse('2026-02-28T23:00:00Z'))
  assert.equal(utcDay(), '2026-02-28')
  assert.equal(deck.wheelReady(549), false)
  assert.equal(deck.wheelReady(550), true)
  deck.markWheel(550)
  assert.equal(deck.wheelReady(550), false)
  deck.reset()
  assert.equal(deck.wheelReady(550), true)
})

test('daily ties rotate across a month boundary, independent of input order', () => {
  const cards = Object.freeze([gas, crops, ports])
  const dates = [day, '2026-03-01', '2026-03-02']
  const leaders = dates.map((date) => {
    const rows = rankFeed(cards, prefs, [], date)
    assert.deepEqual(rows, rankFeed([...cards].reverse(), prefs, [], date))
    assert.ok(rows.every((row) => row.reason === 'discovery'))
    return rows[0].id
  })
  assert.deepEqual(leaders.sort(), ['crops', 'gas', 'ports'])
})

test('positive feedback surfaces unseen neighbours without replaying the source', () => {
  const cards = [
    gas,
    ports,
    card('canal', 'trade'),
    card('islands', 'geography', { countries: ['IDN'] }),
    card('rain', 'climate', { regions: ['asia'] }),
  ]
  for (const action of ['open', 'useful', 'more', 'complete', 'save'] as const) {
    const rows = rankFeed(cards, prefs, [{ id: 'ports', action }], day)
    assert.deepEqual(
      rows
        .slice(0, 3)
        .map((row) => row.id)
        .sort(),
      ['canal', 'islands', 'rain'],
      action,
    )
    assert.ok(rows.slice(0, 3).every((row) => row.reason === 'related'))
    assert.equal(rows.at(-1)?.id, 'ports')
    if (action === 'save' || action === 'complete') assert.equal(rows.at(-1)?.reason, 'review')
  }
  const saved = rankFeed(cards, { ...prefs, saved: ['ports'] }, [], day)
  assert.equal(saved[0].reason, 'related')
  assert.equal(saved.find((row) => row.id === 'ports')?.reason, 'review')
  const hidden = { ...prefs, hidden: ['ports'], saved: ['ports'] }
  assert.deepEqual(
    rankFeed(
      cards,
      hidden,
      [
        { id: 'ports', action: 'save' },
        { id: 'retired', action: 'useful' },
      ],
      day,
    ),
    rankFeed(
      cards.filter((item) => item.id !== ports.id),
      prefs,
      [],
      day,
    ),
  )
})

test('skip cools a subject and less can override a declared interest without hiding it', () => {
  const cards = [gas, ports, card('canal', 'trade')]
  const choices = { ...prefs, topics: ['trade'] }
  const skipped: Signal[] = [
    { id: 'ports', action: 'open' },
    { id: 'ports', action: 'skip' },
  ]
  assert.deepEqual(
    rankFeed(cards, prefs, skipped, day).map((row) => row.id),
    ['gas', 'canal', 'ports'],
  )
  assert.equal(rankFeed(cards, choices, skipped, day)[0].id, 'canal')
  const less: Signal[] = [{ id: 'ports', action: 'less' }]
  assert.equal(rankFeed(cards, choices, less, day)[0].id, 'gas')
})

test('hard and known change the depth of related suggestions in opposite directions', () => {
  const cards = [
    gas,
    ports,
    card('canal', 'trade'),
    card('route', 'trade', { level: 'beginner' }),
    card('tariff', 'trade', { level: 'advanced' }),
  ]
  const choices = { ...prefs, level: 'intermediate' }
  for (const [action, expected] of [
    ['hard', 'route'],
    ['known', 'tariff'],
  ] as const) {
    const rows = rankFeed(cards, choices, [{ id: 'ports', action }], day)
    assert.deepEqual(rows[0], { id: expected, reason: 'related' })
    assert.equal(rows.at(-1)?.id, 'ports')
    assert.ok(
      rows.findIndex((row) => row.id === 'gas') < rows.findIndex((row) => row.id === 'canal'),
    )
  }
})

test('recent activity outweighs older feedback of either sign', () => {
  const cards = [gas, ports, card('canal', 'trade'), card('grid', 'energy')]
  for (const action of ['more', 'less'] as const) {
    const signals = [
      { id: 'ports', action },
      { id: 'gas', action },
    ]
    const before = rankFeed(cards, prefs, signals, day)
    const after = rankFeed(cards, prefs, [...signals].reverse(), day)
    assert.equal(before[0].id, action === 'more' ? 'grid' : 'canal')
    assert.equal(after[0].id, action === 'more' ? 'canal' : 'grid')
  }
  const save: Signal = { id: 'ports', action: 'save' }
  const history: Signal[] = Array.from({ length: 40 }, () => ({ id: 'gas', action: 'skip' }))
  assert.deepEqual(
    rankFeed(cards, prefs, [save, ...history], day),
    rankFeed(cards, prefs, history, day),
  )
  assert.equal(
    rankFeed(cards, { ...prefs, saved: ['ports'] }, [save, ...history], day).find(
      (row) => row.id === 'ports',
    )?.reason,
    'review',
  )
})

test('offline replay: direct top two, three topics by four, full coverage and precise Following', (t) => {
  // Synthetic, intentionally clustered: each subject has multiple near-duplicates.
  const cards = ['north', 'south', 'east', 'west'].flatMap((area) => [
    card(`cargo-${area}`, 'trade', { countries: ['IDN'] }),
    card(`power-${area}`, 'energy', { regions: ['europe'] }),
    card(`crop-${area}`, 'food', { countries: ['BRA'] }),
  ])
  const choices = { ...prefs, topics: ['trade'], regions: ['europe'], following: [] }
  const expected = cards.map((c) => c.id).sort()
  const follows = cards
    .filter((c) => c.id.startsWith('crop-'))
    .map((c) => c.id)
    .sort()
  const leaders = new Set<string>()
  // Judge both runs against the same target subjects, not the ranker's reason labels.
  const matches = (rows: { id: string }[]) =>
    rows.slice(0, 2).filter(({ id }) => id.startsWith('cargo-') || id.startsWith('power-')).length
  let skipped = 0
  let surveyed = 0
  let positions = 0
  for (let d = 1; d <= 28; d++) {
    const date = `2026-02-${String(d).padStart(2, '0')}`
    const rows = rankFeed(cards, choices, [], date)
    skipped += matches(rankFeed(cards, prefs, [], date))
    surveyed += matches(rows)
    positions += rows.slice(0, 2).length
    leaders.add(rows[0].id)
    const subjects = rows.slice(0, 4).map((row) => row.id.split('-')[0])
    assert.deepEqual(subjects.slice(0, 2), ['cargo', 'power'], date)
    assert.equal(new Set(subjects).size, 3, date)
    assert.deepEqual(rows.map((row) => row.id).sort(), expected, date)
    const only = rankFeed(cards, { ...choices, following: ['BRA'] }, [], date, true)
    assert.deepEqual(only.map((row) => row.id).sort(), follows, date)
  }
  assert.equal(leaders.size, 4)
  assert.ok(surveyed > skipped)
  t.diagnostic(
    `Top-two matches: skipped survey ${skipped}/${positions}, answered ${surveyed}/${positions}`,
  )
})

test('a saved preference still works as the one-off save event fades', () => {
  const cards = [gas, ports, card('canal', 'trade'), card('quiz', 'food', { format: 'quiz' })]
  const choices = { ...prefs, formats: ['quiz'], saved: ['ports'] }
  const signals: Signal[] = [{ id: 'ports', action: 'save' }]
  for (let i = 0; i < 35; i++) {
    assert.deepEqual(rankFeed(cards, choices, signals, day)[0], { id: 'canal', reason: 'related' })
    signals.push({ id: 'gas', action: 'open' })
  }
})
test('a regional follow is namespaced and cannot be inferred from the survey', () => {
  assert.deepEqual(
    rankFeed([ports, gas, crops], { ...prefs, following: ['region-europe'] }, [], day, true),
    [{ id: 'gas', reason: 'following' }],
  )
})
test('re-ranking the next unseen card carries the last two topics across swipe boundaries', () => {
  const items = [ports, card('ships', 'trade'), gas]
  const today = { ...prefs, topics: ['trade'] }
  const picks = rankFeed(items, today, [], day, false, ['ports'])
  assert.deepEqual(
    picks.map((r) => r.id),
    ['gas', 'ships'],
  )
  assert.equal(
    rankFeed(items, today, [{ action: 'more', id: 'ports' }], day, false, ['ports'])[0].id,
    'ships',
  )
})

test('a fresh pass keeps both topic penalties and defers the last ID even when it wins on score', () => {
  const ships = card('ships', 'trade')
  const grid = card('grid', 'energy')
  const items = [ports, ships, gas, grid, crops]
  const p = {
    ...prefs,
    following: ['IDN'],
    topics: ['trade'],
    countries: ['IDN'],
    regions: ['europe'],
    formats: ['map'],
  }
  const recent = ['gas', 'ports']
  const rows = rankFeed(items, p, [], day, false, [], recent)
  assert.equal(rows[0].id, 'crops')
  assert.deepEqual(rows.map((r) => r.id).sort(), ['crops', 'gas', 'grid', 'ports', 'ships'])
  assert.equal(rankFeed(items, p, [], day, false, ['crops'], ['ports', 'crops'])[0].id, 'ports')
})

test('Following breaks ties by varying the last field exercise’s indicator or format', () => {
  const last = 'field-population-eth-jpn-2025'
  const repeat = 'field-population-mex-egy-2025'
  const density = 'field-population-density-phl-vnm-2024'
  const history = 'field-population-ukr-2025'
  for (const [alternative, date] of [
    [density, '2026-03-01'],
    [history, day],
  ]) {
    const p = { ...limited(last, repeat, alternative), following: ['population'] }
    assert.deepEqual(rankFeed(catalog, p, [], date, true, [last]), [
      { id: alternative, reason: 'following' },
      { id: repeat, reason: 'following' },
    ])
    const mexico = { ...p, countries: ['MEX'] }
    assert.equal(rankFeed(catalog, mexico, [], date, true, [last])[0].id, repeat)
  }
})

function limited(...ids: string[]): Preferences {
  const hidden = catalog.map((c) => c.id).filter((id) => !ids.includes(id))
  assert.equal(catalog.length - hidden.length, ids.length)
  return { ...prefs, hidden }
}

for (const hash of ['#feed', '#following']) {
  test(`${hash} continuously re-ranks full passes and keeps bounded, reversible history`, () => {
    const deck = createDeck(undefined, catalog)
    deck.reset(false)
    const p = { ...prefs, following: ['trade'], countries: ['IDN'], topics: ['energy'] }
    const following = hash === '#following'
    const pool = catalog.filter((c) => !following || c.topics.includes('trade')).map((c) => c.id)
    assert.ok(pool.length > 1)
    const visited: { id: string; reason: string }[] = []
    for (let pass = 0; pass < 4 || visited.length < 160; pass++) {
      const seen: string[] = []
      for (let i = 0; i < pool.length; i++) {
        const recent = visited.slice(-2).map((c) => c.id)
        const expected = rankFeed(catalog, p, [], utcDay(), following, seen, recent)[0]
        if (visited.length) deck.move(hash, p, 1)
        const next = deck.current(hash, p)
        assert.deepEqual(next, expected, `pass ${pass}, slot ${i}`)
        assert.notEqual(next.id, recent.at(-1))
        visited.push(next)
        seen.push(next.id)
      }
      assert.deepEqual(seen.sort(), [...pool].sort())
    }
    assert.equal(deck.position(hash), 79)
    const retained = visited.slice(-80)
    for (const row of retained.toReversed()) {
      assert.deepEqual(deck.current(hash, p), row)
      deck.move(hash, p, -1)
    }
    assert.equal(deck.position(hash), 0)
    for (const row of retained) {
      assert.deepEqual(deck.current(hash, p), row)
      deck.move(hash, p, 1)
    }
    assert.ok(deck.current(hash, p))
    assert.deepEqual(deck.history(), [])
  })
}

test('a sole eligible story stays put, even after alternating for several passes', () => {
  const [a, b] = ['indonesia-nickel', 'hormuz-week']
  for (const hash of ['#feed', '#following']) {
    const deck = createDeck()
    const p = { ...limited(a, b), following: ['IDN', 'OMN'] }
    const first = deck.current(hash, p)
    assert.ok(first)
    for (let i = 0; i < 10; i++) {
      deck.move(hash, p, 1)
      assert.equal(deck.current(hash, p)?.id === first.id, i % 2 !== 0)
    }
    const hidden = first.id === a ? b : a
    p.hidden.push(hidden)
    deck.remove(hidden)
    for (let i = 0; i < 5; i++) {
      assert.equal(deck.current(hash, p)?.id, first.id)
      assert.equal(deck.position(hash), 0)
      deck.move(hash, p, 1)
    }
    assert.equal(deck.current(hash, p)?.id, first.id)
    assert.equal(deck.position(hash), 0)
  }
})

const nickel = 'indonesia-nickel'
const copper = 'congo-peru-copper'
const phones = 'kenya-phones'
function minerals() {
  return {
    ...limited(nickel, copper, phones),
    topics: ['resources'],
    countries: ['IDN'],
    formats: ['compare'],
  }
}

test('unhiding a second story lets the next step reach the preview without a refresh', () => {
  const hash = '#feed'
  const deck = createDeck()
  const p = limited('hormuz-week')
  const first = deck.current(hash, p)
  assert.equal(first?.id, 'hormuz-week')
  const visit = deck.visit(hash)
  assert.ok(visit)
  assert.equal(deck.prepare(hash, p, 1), undefined)
  p.hidden = p.hidden.filter((id) => id !== phones)
  const preview = deck.peek(hash, p, 1)
  assert.equal(preview?.id, phones)
  const pending = deck.prepare(hash, p, 1)
  assert.equal(pending?.id, phones)
  assert.equal(deck.visit(hash), visit)
  assert.equal(deck.move(hash, p, 1), true)
  assert.deepEqual(deck.current(hash, p), preview)
  assert.equal(deck.position(hash), 1)
  assert.equal(pending.commit(), false)
  assert.equal(deck.prepare(hash, p, -1)?.commit(), true)
  assert.equal(deck.visit(hash), visit)
  assert.deepEqual(deck.current(hash, p), first)
})

test('peek simulates the outgoing skip without recording it or committing a recommendation', () => {
  const p = minerals()
  const deck = createDeck()
  const hash = '#feed'
  const first = { id: nickel, reason: 'interest' }
  assert.deepEqual(deck.current(hash, p), first)
  const initial = deck.order(p)
  assert.equal(initial[1].id, copper)
  for (let i = 0; i < 100; i++) {
    assert.deepEqual(deck.peek(hash, p, 1), { id: phones, reason: 'discovery' })
    assert.deepEqual(deck.peek(hash, p, -1), first)
  }
  assert.deepEqual(deck.current(hash, p), first)
  assert.equal(deck.position(hash), 0)
  assert.deepEqual(deck.order(p), initial)
  assert.deepEqual(deck.history(), [])
  deck.record(nickel, 'more')
  assert.equal(deck.peek(hash, p, 1)?.id, copper)
  deck.move(hash, p, 1)
  assert.equal(deck.current(hash, p)?.id, copper)
  deck.reset()
  assert.deepEqual(deck.current(hash, p), first)
  const preview = deck.peek(hash, p, 1)
  deck.move(hash, p, 1)
  assert.deepEqual(deck.current(hash, p), preview)
  assert.deepEqual(deck.order(p), rankFeed(catalog, p, [{ id: nickel, action: 'skip' }], utcDay()))
})

test('a prepared step pins the pick without overwriting later activity or spending a stale skip', () => {
  const deck = createDeck()
  const p = minerals()
  const hash = '#feed'
  assert.equal(deck.current(hash, p)?.id, nickel)
  const next = deck.prepare(hash, p, 1)
  assert.equal(next?.id, phones)
  assert.equal(deck.current(hash, p)?.id, nickel)
  deck.record(nickel, 'more')
  assert.equal(deck.peek(hash, p, 1)?.id, copper)
  const order = deck.order(p)
  assert.equal(next.commit(), true)
  assert.equal(next.commit(), false)
  assert.equal(deck.current(hash, p)?.id, phones)
  assert.deepEqual(deck.order(p), order)
  const back = deck.prepare(hash, p, -1)
  assert.equal(back?.id, nickel)
  p.hidden.push(nickel)
  assert.equal(back.commit(), false)
  assert.equal(deck.current(hash, p)?.id, phones)
  const forward = deck.prepare(hash, p, 1)
  assert.equal(forward?.id, copper)
  deck.restart(hash)
  assert.equal(forward.commit(), false)
  assert.equal(deck.position(hash), 0)
})

test('a stale Following preview cannot commit a newly ineligible story or a substitute', () => {
  const deck = createDeck()
  const p = { ...minerals(), following: ['resources', 'KEN'] }
  const hash = '#following'
  assert.equal(deck.current(hash, p)?.id, nickel)
  const next = deck.prepare(hash, p, 1)
  assert.equal(next?.id, phones)
  p.following = ['resources']
  const initial = deck.order(p)
  assert.equal(next.commit(), false)
  assert.equal(deck.current(hash, p)?.id, nickel)
  assert.equal(deck.position(hash), 0)
  assert.deepEqual(deck.order(p), initial)
  assert.equal(deck.prepare(hash, p, 1)?.id, copper)
})

function holdMinerals(hash: string, following = ['resources', 'KEN']) {
  const deck = createDeck()
  const p = { ...minerals(), following }
  assert.equal(deck.current(hash, p)?.id, nickel)
  const token = deck.visit(hash)
  assert.ok(token)
  const step = deck.prepare(hash, p, 1)
  assert.equal(step?.id, phones)
  const expectCancellation = () => {
    const visit = deck.visit(hash)
    const position = deck.position(hash)
    // Use a fixed pool so hiding the destination can't mask a leaked skip.
    const probe = minerals()
    const order = deck.order(probe)
    assert.notDeepEqual(order, rankFeed(catalog, probe, [{ id: nickel, action: 'skip' }], utcDay()))
    assert.equal(step.commit(), false)
    assert.equal(deck.visit(hash), visit)
    assert.equal(deck.position(hash), position)
    assert.deepEqual(deck.order(probe), order)
  }
  return { deck, p, step, token, expectCancellation }
}

test('a rejected step stays canceled after its destination becomes eligible again', () => {
  const hash = '#feed'
  const { deck, p, token, expectCancellation } = holdMinerals(hash, [])
  p.hidden.push(phones)
  expectCancellation()
  p.hidden.pop()
  expectCancellation()
  assert.equal(deck.visit(hash), token)
  assert.equal(deck.position(hash), 0)
  assert.deepEqual(deck.history(), [])
  assert.deepEqual(deck.order(p), rankFeed(catalog, p, [], utcDay()))

  const fresh = deck.prepare(hash, p, 1)
  assert.equal(fresh?.id, phones)
  assert.equal(fresh.commit(), true)
  assert.equal(fresh.commit(), false)
  assert.equal(deck.current(hash, p)?.id, phones)
  assert.notEqual(deck.visit(hash), token)
  assert.equal(deck.position(hash), 1)
  assert.deepEqual(deck.order(p), rankFeed(catalog, p, [{ id: nickel, action: 'skip' }], utcDay()))
  assert.equal(deck.move(hash, p, -1), true)
  assert.equal(deck.visit(hash), token)
})

for (const edit of ['in place', 'by replacement']) {
  for (const change of ['adding KEN', 'removing KEN']) {
    test(`#feed keeps the held story but updates its reason after ${change} ${edit}`, () => {
      const hash = '#feed'
      const gain = change === 'adding KEN'
      const { deck, p, step } = holdMinerals(hash, gain ? [] : undefined)
      assert.equal(deck.peek(hash, p, 1)?.reason, gain ? 'discovery' : 'following')
      const next = edit === 'in place' ? p : { ...p }
      next.following = gain ? ['KEN'] : ['resources']
      deck.refreshFollows(next)
      if (!gain) assert.equal(deck.peek(hash, next, 1)?.id, copper)
      assert.equal(step.commit(), true)
      assert.deepEqual(deck.current(hash, next), {
        id: phones,
        reason: gain ? 'following' : 'discovery',
      })
    })
  }
}

for (const gain of [false, true]) {
  const change = gain ? 'gain' : 'loss'
  const before = { id: nickel, reason: gain ? 'place' : 'following' }
  const after = { id: nickel, reason: gain ? 'following' : 'place' }
  const hash = '#feed'
  for (const method of ['current', 'resume', 'in-place edit']) {
    test(`retained follow ${change} through ${method} survives a held step`, () => {
      const deck = createDeck()
      deck.reset(false)
      const p = { ...limited(nickel, phones), countries: ['IDN'], following: gain ? [] : ['IDN'] }
      const first = deck.current(hash, p)
      assert.deepEqual(first, before)
      const token = deck.visit(hash)
      assert.ok(token)
      const step = deck.prepare(hash, p, 1)
      assert.equal(step?.id, phones)
      const following = gain ? ['IDN'] : []
      const next = method === 'in-place edit' ? p : { ...p, following }
      if (next === p) p.following.splice(0, p.following.length, ...following)
      if (method === 'current') assert.deepEqual(deck.current(hash, next), after)
      if (method === 'resume') assert.equal(deck.resume(hash, next, token), true)
      if (method !== 'in-place edit') assert.deepEqual(first, after)
      assert.equal(step.commit(), true)
      assert.deepEqual(deck.peek(hash, next, -1), after)
      assert.deepEqual(first, after)
      assert.equal(deck.move(hash, next, -1), true)
      assert.equal(deck.visit(hash), token)
      assert.deepEqual(deck.current(hash, next), after)
    })
  }

  test(`peek isolates follow ${change} until commit updates all retained visits`, () => {
    const deck = createDeck()
    const p = { ...limited(nickel, phones), countries: ['IDN'], following: gain ? [] : ['IDN'] }
    const visits = Array.from({ length: 4 }, (_, i) => {
      if (i) assert.equal(deck.move(hash, p, 1), true)
      return deck.current(hash, p)
    })
    const other = { id: phones, reason: 'discovery' }
    assert.deepEqual(visits, [before, other, before, other])
    deck.record(phones, 'complete')
    const next = { ...p, following: gain ? ['IDN'] : [] }
    const token = deck.visit(hash)
    const order = deck.order(next)
    assert.equal(order.find((row) => row.id === phones)?.reason, 'review')
    const preview = deck.peek(hash, next, -1)
    assert.deepEqual(preview, after)
    assert.deepEqual(visits, [before, other, before, other])
    const step = deck.prepare(hash, next, -1)
    assert.equal(step?.id, nickel)
    assert.deepEqual(visits, [before, other, before, other])
    assert.deepEqual(deck.peek(hash, p, -1), before)
    assert.equal(deck.visit(hash), token)
    assert.equal(deck.position(hash), 3)
    assert.equal(step.commit(), true)
    assert.deepEqual(visits, [after, other, after, other])
    assert.deepEqual(deck.current(hash, next), preview)
    assert.deepEqual(deck.peek(hash, next, 1), other)
    assert.deepEqual(deck.order(next), order)
    assert.deepEqual(deck.history(), [phones])
  })
}

test('removing an evicted visit invalidates a hold even after eligibility is restored', () => {
  const hash = '#feed'
  const deck = createDeck(undefined, catalog)
  const p = limited(...catalog.slice(0, 81).map((card) => card.id))
  const first = deck.current(hash, p)
  assert.ok(first)
  // One open and 79 skips fill the signal buffer. A leaked skip would evict the open.
  deck.record(first.id, 'open')
  const seen = new Set([first.id])
  for (let i = 0; i < 80; i++) {
    assert.equal(deck.move(hash, p, 1), true)
    const card = deck.current(hash, p)
    assert.ok(card)
    seen.add(card.id)
  }
  assert.equal(seen.size, 81)
  assert.equal(deck.position(hash), 79)
  const token = deck.visit(hash)
  const step = deck.prepare(hash, p, 1)
  assert.ok(step)
  p.hidden.push(first.id)
  deck.remove(first.id)
  p.hidden.pop()
  assert.equal(deck.visit(hash), token)
  assert.equal(deck.position(hash), 79)
  assert.equal(step.commit(), false)
  assert.equal(deck.visit(hash), token)
  assert.deepEqual(deck.history(), [first.id])
  // Only the removed story is outstanding in the reconciled pass.
  const fresh = deck.prepare(hash, p, 1)
  assert.equal(fresh?.id, first.id)
  assert.equal(fresh.commit(), true)
  assert.deepEqual(deck.history(), [])
})

test('Following cancels the same held step when refreshFollows edits the profile in place', () => {
  const { deck, p, token, expectCancellation } = holdMinerals('#following')
  p.following = ['resources']
  deck.refreshFollows(p)
  assert.equal(deck.visit('#following'), token)
  expectCancellation()
})

for (const hash of ['#feed', '#following']) {
  for (const method of ['current', 'resume', 'refreshFollows']) {
    test(`${hash} cancels a held step after ${method} reconciles a replacement profile`, () => {
      const { deck, p, token, expectCancellation } = holdMinerals(hash)
      const next =
        hash === '#following'
          ? { ...p, following: ['resources'] }
          : { ...p, hidden: [...p.hidden, phones] }
      if (method === 'current') assert.equal(deck.current(hash, next)?.id, nickel)
      else if (method === 'resume') assert.equal(deck.resume(hash, next, token), true)
      else deck.refreshFollows(next)
      assert.equal(deck.visit(hash), token)
      assert.equal(deck.position(hash), 0)
      assert.equal(deck.peek(hash, p, 1)?.id, phones)
      expectCancellation()
      assert.equal(deck.current(hash, next)?.id, nickel)
      assert.equal(deck.prepare(hash, next, 1)?.id, copper)
    })
  }

  test(`${hash} checks in-place edits to a replacement even if pool size and target survive`, () => {
    const { deck, p, expectCancellation } = holdMinerals(hash)
    const next = { ...p }
    assert.equal(deck.current(hash, next)?.id, nickel)
    next.hidden = limited(nickel, phones, 'kenya-power').hidden
    const pool = deck.order(next, hash === '#following')
    assert.deepEqual(pool.map((c) => c.id).sort(), [nickel, phones, 'kenya-power'])
    expectCancellation()
  })

  test(`${hash} cannot spend a held skip after reset or replacement at the same card`, () => {
    for (const reset of [true, false]) {
      const { deck, p, token, expectCancellation } = holdMinerals(hash)
      if (reset) deck.reset()
      else deck.restart(hash)
      assert.equal(deck.current(hash, p)?.id, nickel)
      assert.notEqual(deck.visit(hash), token)
      expectCancellation()
    }
  })

  test(`${hash} keeps an eligible hold through UTC rollover, equivalent reconciliation and an unrelated peek`, (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-02-28T23:59:59Z') })
    const deck = createDeck()
    const p = {
      ...limited(nickel, phones, 'kenya-power'),
      following: ['resources', 'KEN'],
      countries: ['IDN'],
    }
    assert.equal(deck.current(hash, p)?.id, nickel)
    const token = deck.visit(hash)
    const step = deck.prepare(hash, p, 1)
    assert.equal(step?.id, phones)
    t.mock.timers.tick(1000)
    const next = { ...p, following: ['KEN', 'IDN'] }
    assert.equal(deck.current(hash, next)?.id, nickel)
    deck.refreshFollows(next)
    assert.equal(deck.peek(hash, next, 1)?.id, 'kenya-power')
    const order = deck.order(next)
    assert.equal(deck.peek(hash, { ...next, hidden: [...p.hidden, phones] }, 1)?.id, 'kenya-power')
    assert.equal(deck.visit(hash), token)
    assert.equal(deck.position(hash), 0)
    assert.deepEqual(deck.order(next), order)
    assert.equal(step.commit(), true)
    assert.equal(deck.current(hash, next)?.id, phones)
    assert.equal(deck.position(hash), 1)
    const changed = { ...next, following: ['KEN'] }
    const back = deck.peek(hash, changed, -1)
    assert.deepEqual(
      back,
      hash === '#feed' ? { id: nickel, reason: 'place' } : { id: phones, reason: 'following' },
    )
    assert.equal(deck.move(hash, changed, -1), hash === '#feed')
    assert.deepEqual(deck.current(hash, changed), back)
  })
}

test('Following keeps the current visit when edits collapse two stops with the same ID', () => {
  const deck = createDeck()
  const hash = '#following'
  const coal = 'indonesia-coal-exports'
  const p = { ...limited(coal, nickel, 'hormuz-week'), following: ['IDN'], countries: ['AUS'] }
  assert.equal(deck.current(hash, p)?.id, coal)
  const first = deck.visit(hash)
  assert.ok(first)
  assert.equal(deck.prepare(hash, p, 1)?.commit(), true)
  assert.equal(deck.current(hash, p)?.id, nickel)
  assert.equal(deck.prepare(hash, p, 1)?.commit(), true)
  assert.equal(deck.current(hash, p)?.id, coal)
  const current = deck.visit(hash)
  assert.ok(current && current !== first)
  const stale = deck.prepare(hash, p, -1)
  assert.equal(stale?.id, nickel)
  p.following = ['trade']
  deck.refreshFollows(p, true)
  assert.equal(deck.prepare(hash, p, 1)?.id, 'hormuz-week')
  assert.equal(deck.prepare(hash, p, -1), undefined)
  assert.equal(deck.position(hash), 2)
  deck.refreshFollows(p)
  assert.equal(deck.position(hash), 0)
  assert.equal(deck.visit(hash), current)
  assert.equal(deck.resume(hash, p, first), false)
  assert.equal(stale.commit(), false)
  assert.equal(deck.prepare(hash, p, 1)?.commit(), true)
  assert.equal(deck.current(hash, p)?.id, 'hormuz-week')
  assert.equal(deck.prepare(hash, p, -1)?.commit(), true)
  assert.equal(deck.visit(hash), current)
})

test('Following forgets invalid visits immediately, including unfollow then hide before render', () => {
  const deck = createDeck()
  const p = { ...minerals(), following: ['resources', 'KEN'] }
  const hash = '#following'
  const home = deck.current('#feed', p)
  assert.equal(home?.reason, 'following')
  for (let i = 0; i < 12; i++) {
    assert.equal(deck.current(hash, p)?.reason, 'following')
    deck.move(hash, p, 1)
  }
  assert.ok(deck.current(hash, p))
  assert.equal(deck.position(hash), 12)
  p.following = ['KEN']
  deck.refreshFollows(p)
  assert.equal(deck.position(hash), 0)
  assert.notEqual(home?.reason, 'following')
  for (const direction of [-1, 1, 1]) {
    assert.deepEqual(deck.peek(hash, p, direction), { id: phones, reason: 'following' })
    deck.move(hash, p, direction)
    assert.equal(deck.current(hash, p)?.id, phones)
    assert.equal(deck.position(hash), 0)
  }
  p.following.push('resources')
  deck.refreshFollows(p)
  deck.move(hash, p, 1)
  const last = deck.current(hash, p)
  assert.ok(last && last.id !== phones)
  p.following = []
  deck.refreshFollows(p)
  p.hidden.push(last.id)
  deck.remove(last.id)
  assert.equal(deck.position(hash), 0)
  assert.equal(deck.peek(hash, p, -1), undefined)
  assert.equal(deck.current(hash, p), undefined)
  p.following = ['resources']
  const remaining = last.id === nickel ? copper : nickel
  assert.equal(deck.current(hash, p)?.id, remaining)
  assert.equal(deck.position(hash), 0)
  p.hidden.push(remaining)
  assert.equal(deck.current(hash, p), undefined)
  assert.equal(deck.position(hash), 0)
})

test('return tokens distinguish visits across passes, pruning, eviction and reset', () => {
  const deck = createDeck()
  const p = { ...minerals(), following: ['resources', 'KEN'] }
  const hash = '#following'
  deck.reset(false)
  const visits = Array.from({ length: 7 }, (_, i) => {
    if (i) deck.move(hash, p, 1)
    const card = deck.current(hash, p)
    const token = deck.visit(hash)
    assert.ok(card && token)
    return { id: card.id, token }
  })
  assert.equal(new Set(visits.map((v) => v.token)).size, visits.length)
  const repeated = visits.findLast((v) => v.id === visits[0].id)
  assert.ok(repeated && repeated !== visits[0])
  assert.equal(deck.resume(hash, p, visits[0].token), true)
  assert.equal(deck.position(hash), 0)
  assert.equal(deck.resume(hash, p, repeated.token), true)
  assert.equal(deck.position(hash), visits.indexOf(repeated))
  const prior = deck.position(hash)
  p.following = ['resources']
  const removed = visits.find((v) => v.id === phones)
  assert.ok(removed)
  assert.equal(deck.resume(hash, p, removed.token), false)
  assert.equal(deck.visit(hash), repeated.token)
  assert.ok(deck.position(hash) < prior)
  assert.equal(deck.resume(hash, p, visits[0].token), true)
  for (let i = 0; i < 80; i++) {
    deck.move(hash, p, 1)
    assert.ok(deck.current(hash, p))
  }
  assert.equal(deck.resume(hash, p, visits[0].token), false)
  assert.equal(deck.position(hash), 79)
  const last = deck.visit(hash)
  assert.ok(last)
  deck.reset()
  assert.ok(deck.current(hash, p))
  assert.equal(deck.resume(hash, p, last), false)
  assert.equal(deck.position(hash), 0)
})

test('new passes keep learning from skips, but rewinding and replaying never add skips', () => {
  const deck = createDeck()
  const p = minerals()
  const signals: Signal[] = []
  const visited: { id: string; reason: string }[] = []
  const hash = '#feed'
  for (let i = 0; i < 12; i++) {
    const next = deck.current(hash, p)
    assert.ok(next)
    visited.push(next)
    const preview = deck.peek(hash, p, 1)
    assert.deepEqual(deck.order(p), rankFeed(catalog, p, signals, utcDay()))
    signals.push({ id: next.id, action: 'skip' })
    deck.move(hash, p, 1)
    assert.deepEqual(deck.current(hash, p), preview)
    assert.deepEqual(deck.order(p), rankFeed(catalog, p, signals, utcDay()), `after swipe ${i + 1}`)
  }
  const last = deck.current(hash, p)
  const order = deck.order(p)
  for (const [direction, rows] of [
    [-1, visited.toReversed()],
    [1, [...visited.slice(1), last]],
  ] as const) {
    for (const row of rows) {
      assert.deepEqual(deck.peek(hash, p, direction), row)
      deck.move(hash, p, direction)
      assert.deepEqual(deck.current(hash, p), row)
    }
  }
  assert.deepEqual(deck.order(p), order)
})

test('hide removes every visit from both feeds and selects the next survivor when stops merge', () => {
  const deck = createDeck()
  deck.reset(false)
  const p = { ...minerals(), following: ['resources', 'KEN'] }
  const hashes = ['#feed', '#following']
  for (const hash of hashes) {
    p.countries = ['IDN']
    // Nickel, copper, phones. Favor copper at the seam to create copper / phones / copper.
    for (const id of [nickel, copper, phones]) {
      assert.equal(deck.current(hash, p)?.id, id)
      if (id === phones) p.countries = ['COD']
      deck.move(hash, p, 1)
    }
    assert.equal(deck.current(hash, p)?.id, copper)
    for (let i = 0; i < 9; i++) {
      deck.move(hash, p, 1)
      assert.ok(deck.current(hash, p))
    }
    while (deck.position(hash) > 2) assert.equal(deck.move(hash, p, -1), true)
    assert.equal(deck.current(hash, p)?.id, phones)
  }
  p.hidden.push(phones)
  deck.remove(phones)
  for (const hash of hashes) {
    assert.equal(deck.current(hash, p)?.id, copper)
    assert.equal(deck.position(hash), 1)
    for (const step of [-1, ...Array<number>(16).fill(1), ...Array<number>(17).fill(-1)]) {
      const current = deck.current(hash, p)
      const atStart = step < 0 && deck.position(hash) === 0
      const expected = atStart ? nickel : current?.id === copper ? nickel : copper
      assert.equal(deck.peek(hash, p, step)?.id, expected)
      deck.move(hash, p, step)
      assert.equal(deck.current(hash, p)?.id, expected)
    }
    assert.equal(deck.position(hash), 0)
  }
})

test('preview never spends the signal budget; resets clear visits, answers and inferred history', () => {
  const deck = createDeck()
  const hash = '#feed'
  const p = minerals()
  const first = catalog.find((c) => c.id === nickel)
  assert.ok(first)
  deck.reveal(first)
  deck.record(copper, 'open')
  deck.reveal(first)
  assert.deepEqual(deck.history(), [copper, nickel])
  for (let i = 0; i < 78; i++) deck.record(copper, 'useful')
  const pair = { ...limited(phones, 'hormuz-week'), countries: ['KEN'] }
  assert.equal(deck.peek(hash, pair, 1)?.id, phones)
  assert.equal(deck.current(hash, pair)?.id, phones)
  const preview = deck.peek(hash, pair, 1)
  assert.deepEqual(deck.history(), [copper, nickel])
  deck.move(hash, pair, 1)
  assert.deepEqual(deck.current(hash, pair), preview)
  assert.deepEqual(deck.history(), [copper])
  assert.equal(deck.shown(nickel), true)
  deck.changeMode()
  assert.equal(deck.adaptive(), false)
  assert.equal(deck.position(hash), 0)
  assert.deepEqual(deck.history(), [])
  assert.equal(deck.shown(nickel), false)
  deck.record(nickel, 'less')
  assert.equal(deck.current(hash, p)?.id, nickel)
  assert.equal(deck.peek(hash, p, 1)?.id, copper)
  deck.move(hash, p, 1)
  assert.equal(deck.current(hash, p)?.id, copper)
  deck.reveal(first)
  assert.deepEqual(deck.history(), [])
  assert.deepEqual(deck.order(p), rankFeed(catalog, p, [], utcDay()))
  deck.reset()
  assert.equal(deck.adaptive(), false)
  assert.equal(deck.shown(nickel), false)
  assert.deepEqual(deck.peek('#read=' + nickel, p, -1), { id: nickel, reason: 'link' })
  deck.reset(true)
  deck.record(phones, 'open')
  deck.restart(hash)
  assert.deepEqual(deck.history(), [phones])
  deck.reset()
  assert.deepEqual(deck.history(), [])
})

test('a shared story only starts Home when the preview settles and never repeats the link', () => {
  const deck = createDeck()
  const p = limited(nickel, phones)
  const preview = deck.continueFrom(nickel, p)
  assert.equal(preview?.id, phones)
  assert.equal(deck.visit('#feed'), undefined)
  assert.equal(preview.commit(), true)
  assert.equal(deck.current('#feed', p)?.id, phones)
  const visit = deck.visit('#feed')
  assert.equal(deck.continueFrom(nickel, p)?.commit(), true)
  assert.equal(deck.visit('#feed'), visit)
  const advance = deck.continueFrom(phones, p)
  assert.equal(advance?.id, nickel)
  assert.equal(advance.commit(), true)
  assert.equal(deck.current('#feed', p)?.id, nickel)
  assert.ok(visit)
  assert.ok(deck.resume('#feed', p, visit))
  assert.equal(deck.current('#feed', p)?.id, phones)
  deck.reset()
  assert.equal(deck.continueFrom(nickel, limited(nickel)), undefined)
})
