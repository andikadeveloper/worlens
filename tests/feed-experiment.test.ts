import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { closeSync, existsSync, openSync } from 'node:fs'
import { test } from 'node:test'
import { evaluate } from '../scripts/feed-experiment.ts'

function cli(input: string, ...args: string[]) {
  return spawnSync(process.execPath, ['scripts/feed-experiment.ts', ...args], {
    input,
    encoding: 'utf8',
  })
}

test('CLI requires explicit offline input; rejects malformed or sparse data without echoing it', () => {
  for (const result of [cli('private'), cli('{}', '--stdin'), cli('{private', '--stdin')]) {
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
    assert.equal(
      result.stderr,
      'Offline evaluation refused; keep baseline. See docs/feed-experiment.md.\n',
    )
  }
})

// Deliberately separable synthetic labels, not observed reader behavior.
function synthetic() {
  const catalog = ['river', 'rice', 'space', 'cities', 'water'].map((id) => ({
    id,
    topics: [id],
    countries: [],
    regions: [],
    format: 'map',
    level: 'intro',
  }))
  function slate(index: number, day: number, first: string, second: string, both = false) {
    return {
      subject: index.toString(16).padStart(32, '0'),
      day,
      consent: true,
      items: [
        { id: second, position: 2, outcome: 'learned' },
        { id: first, position: 1, outcome: both ? 'helpful' : 'dismissed' },
      ],
    }
  }
  const participants = Array.from({ length: 120 }, (_, i) => i)
  const slates = participants.flatMap((i) => [
    slate(i, 1, 'space', i % 2 ? 'river' : 'rice'),
    slate(i, 2, 'space', i % 2 ? 'cities' : 'water'),
    slate(i, 3, 'space', i % 2 ? 'cities' : 'water'),
  ])
  for (let i = 120; i < 130; i++) slates.push(slate(i, 1, 'river', 'cities', true))
  return {
    source: 'synthetic',
    anonymized: true,
    researchConsent: true,
    historyEnd: 1,
    trainEnd: 2,
    catalog,
    related: [['rice', 'water']],
    slates,
  }
}

for (const status of [0, 1]) {
  test(`failed stdout overrides exit ${status}`, { skip: !existsSync('/dev/full') }, (t) => {
    const data = synthetic()
    if (status === 1) {
      for (const row of data.slates) if (row.day === 3) row.items[0].outcome = 'helpful'
    }
    const input = JSON.stringify(data)
    const ok = cli(input, '--stdin')
    assert.equal(ok.status, status, ok.stderr)
    assert.equal(ok.stdout, JSON.stringify(evaluate(data)) + '\n')

    const full = openSync('/dev/full', 'r+')
    t.after(() => closeSync(full))
    const failed = spawnSync(process.execPath, ['scripts/feed-experiment.ts', '--stdin'], {
      input,
      encoding: 'utf8',
      stdio: ['pipe', full, 'pipe'],
    })
    assert.equal(failed.status, 2)
    assert.equal(
      failed.stderr,
      'Offline evaluation refused; keep baseline. See docs/feed-experiment.md.\n',
    )
  })
}

test('synthetic replay beats logged positions using both related tags and supported co-likes', () => {
  const data = synthetic()
  const result = cli(JSON.stringify(data), '--stdin')
  assert.equal(result.status, 0)
  assert.match(result.stdout, /synthetic/)
  const report = evaluate(data)
  assert.equal(result.stdout.trim(), JSON.stringify(report))
  assert.equal(report.controlled.treatment, 52)
  assert.equal(report.baseline.satisfaction, 0)
  assert.equal(report.learned.satisfaction, 1)
  assert.equal(report.learned.dismissed, 0)
  assert.equal(report.collaborativeHitRate, 0.5)
  assert.equal(report.controlled.control + report.controlled.treatment, 120)
  assert.equal(report.controlled.delta, 1)
  assert.equal(report.decision, 'offline-review-only')
  assert.equal(report.deploy, false)
  assert.doesNotMatch(result.stdout, /river|cities|000000000000000000000000|weights/)
})

test('rejects the whole batch for a single privacy, identity, catalog or slate violation', () => {
  const data = synthetic()
  for (const change of [
    { researchConsent: false },
    { anonymized: false },
    { source: 'unknown' },
    { historyEnd: 2 },
    { catalog: [...data.catalog, data.catalog[0]] },
    { related: [['river', 'unknown']] },
    { slates: [...data.slates, data.slates[0]] },
  ])
    assert.throws(() => evaluate({ ...data, ...change }), /Invalid or insufficient/)
  const [first, ...rest] = data.slates
  for (const change of [
    { consent: false },
    { consent: undefined },
    { email: 'private' },
    { subject: 'reader@example.com' },
    { day: -1 },
    { day: 1.5 },
    ...[
      { id: 'missing' },
      { id: 'space' },
      { position: 1 },
      { position: 3 },
      { outcome: 'clicked' },
    ].map((value) => ({ items: [{ ...first.items[0], ...value }, first.items[1]] })),
  ])
    assert.throws(
      () => evaluate({ ...data, slates: [{ ...first, ...change }, ...rest] }),
      /Invalid or insufficient/,
    )
  data.slates[data.slates.length - 1].consent = false
  const rejected = cli(JSON.stringify(data), '--stdin')
  assert.equal(rejected.status, 2)
  assert.equal(rejected.stdout, '')
})

test('requires independent subjects, supported co-likes, usable features and contrasting outcomes', () => {
  const data = synthetic()
  assert.throws(() => evaluate({ ...data, slates: data.slates.slice(0, 364) })) // four co-likes
  assert.doesNotThrow(() => evaluate({ ...data, slates: data.slates.slice(0, 365) }))
  assert.throws(() =>
    evaluate({ ...data, slates: data.slates.filter((s, i) => s.day !== 3 || i < 147) }),
  )
  for (const day of [2, 3]) {
    const flat = synthetic(),
      cold = synthetic()
    for (const row of flat.slates)
      if (row.day === day) for (const item of row.items) item.outcome = 'neutral'
    for (const row of cold.slates) if (row.day === day) row.subject = 'f' + row.subject.slice(1)
    assert.throws(() => evaluate(flat), /Invalid or insufficient/)
    assert.throws(() => evaluate(cold), /Invalid or insufficient/)
  }
})

test('replay is order-independent; related topics add signal, not labels or positions', () => {
  const data = synthetic()
  const reference = evaluate(data)
  for (const row of data.slates.reverse()) row.items.reverse()
  assert.deepEqual(evaluate(data), reference)
  assert.equal(evaluate({ ...data, related: [] }).learned.satisfaction, 0.5)
  for (const row of data.slates)
    if (row.day === 3) for (const item of row.items) item.position = 3 - item.position
  const tie = evaluate(data)
  assert.equal(tie.baseline.satisfaction, 1)
  assert.equal(tie.learned.satisfaction, 1)
  assert.equal(tie.decision, 'keep-baseline')
})

test('the ten-neighbor cutoff breaks equal scores by ASCII ID, not locale', () => {
  const data = synthetic()
  // All eleven neighbors of river have identical support. Only cities sorts after J.
  for (const id of 'ABCDEFGHIJ') {
    data.catalog.push({ ...data.catalog[0], id, topics: [id] })
    for (const row of data.slates)
      if (row.day === 1 && row.items[0].id === 'cities')
        row.items.push({ id, position: row.items.length + 1, outcome: 'helpful' })
  }
  for (const row of data.slates)
    if (row.day > 1 && row.items[0].id === 'cities' && parseInt(row.subject, 16) < 60)
      row.items[0].id = 'A'
  assert.equal(evaluate(data).collaborativeHitRate, 0.25)
})

test('fit learns from training outcomes only; holdout reversal cannot repair its own ranking', () => {
  for (const day of [2, 3]) {
    const data = synthetic()
    for (const row of data.slates)
      if (row.day === day) {
        for (const item of row.items) item.outcome = item.position === 1 ? 'learned' : 'dismissed'
      }
    const report = evaluate(data)
    assert.equal(report.learned.satisfaction, 0)
    assert.equal(report.baseline.satisfaction, day === 2 ? 0 : 1)
    assert.equal(report.decision, 'keep-baseline')
    assert.equal(report.deploy, false)
  }
})

test('positive replay is insufficient under topic or outcome drift; CLI signals rollback', () => {
  for (const kind of ['topic', 'outcome'] as const) {
    const data = synthetic()
    for (const row of data.slates)
      if (row.day === 3) {
        if (kind === 'topic') row.items[1].id = 'river'
        else row.items[0].outcome = 'helpful'
      }
    const report = evaluate(data)
    assert.ok(report.learned.satisfaction > report.baseline.satisfaction)
    assert.equal(report.decision, 'keep-baseline')
    assert.equal(report.drift[kind], 0.5)
    assert.ok(report.blockers.includes('drift'))
    const result = cli(JSON.stringify(data), '--stdin')
    assert.equal(result.status, 1)
    assert.equal(result.stdout.trim(), JSON.stringify(report))
  }
})

test('outcome drift blocks only above 0.20, even when the shift spans several labels', () => {
  const data = synthetic()
  const holdout = data.slates.filter((row) => row.day === 3)
  for (const [i, row] of holdout.slice(0, 48).entries())
    row.items[0].outcome = i < 46 ? 'helpful' : 'neutral'
  const report = evaluate(data)
  assert.equal(report.drift.outcome, 0.2)
  assert.equal(report.decision, 'offline-review-only')
  holdout[48].items[0].outcome = 'neutral'
  assert.ok(evaluate(data).blockers.includes('drift'))
})

test('paired satisfaction accepts exactly 0.42 minus 0.40, but not a smaller gain', () => {
  const data = synthetic()
  data.slates = data.slates.filter((row) => row.day !== 3 || parseInt(row.subject, 16) < 100)
  const holdout = data.slates.filter((row) => row.day === 3)
  for (const [i, row] of holdout.entries()) {
    row.items[0].outcome = i < 42 ? 'learned' : 'dismissed'
    row.items[1].outcome = i >= 60 ? 'learned' : 'dismissed'
  }
  const report = evaluate(data)
  assert.equal(report.learned.satisfaction, 0.42)
  assert.equal(report.baseline.satisfaction, 0.4)
  assert.ok(!report.blockers.includes('satisfaction'))
  holdout[0].items[0].outcome = 'helpful'
  assert.ok(evaluate(data).blockers.includes('satisfaction'))
})

test('small gains fail the controlled uncertainty screen, even without distribution drift', () => {
  const data = synthetic()
  for (const row of data.slates)
    if (row.day === 3 && parseInt(row.subject, 16) >= 8) {
      for (const item of row.items) item.position = 3 - item.position
    }
  const report = evaluate(data)
  assert.ok(report.controlled.delta > 0)
  assert.equal(report.decision, 'keep-baseline')
  assert.ok(report.controlled.lower95 < 0)
  assert.ok(report.blockers.includes('uncertain'))
})

test('improving satisfaction cannot excuse more dismissals or fewer learning outcomes', () => {
  for (const guard of ['dismissed', 'learned']) {
    const data = synthetic()
    for (const row of data.slates)
      if (row.day > 1) {
        const reversed = parseInt(row.subject, 16) < 24
        row.items[0].outcome = reversed && guard === 'dismissed' ? 'dismissed' : 'helpful'
        row.items[1].outcome = reversed && guard === 'learned' ? 'learned' : 'neutral'
      }
    const report = evaluate(data)
    assert.ok(report.learned.satisfaction > report.baseline.satisfaction)
    assert.equal(report.decision, 'keep-baseline')
    assert.ok(report.blockers.includes(guard))
  }
})

for (const [field, integer, raw] of [
  ['day', '1', '1.00000000000000001'],
  ['position', '2', '2.0000000000000001'],
  ['historyEnd', '1', '1.0'],
  ['trainEnd', '2', '2e0'],
]) {
  test(`CLI rejects noncanonical ${field} before rounding can hide it`, () => {
    const input = JSON.stringify(synthetic()).replace(`"${field}":${integer}`, `"${field}":${raw}`)
    const result = cli(input, '--stdin')
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
    assert.equal(
      result.stderr,
      'Offline evaluation refused; keep baseline. See docs/feed-experiment.md.\n',
    )
  })
}

test('a later duplicate key cannot conceal explicit refusal from the offline CLI', () => {
  const ambiguous = JSON.stringify(synthetic()).replace(
    '"consent":true',
    '"consent":false,"consent":true',
  )
  const result = cli(ambiguous, '--stdin')
  assert.equal(result.status, 2)
  assert.equal(result.stdout, '')
})
