import { createHash } from 'node:crypto'
import { fstatSync, writeFileSync } from 'node:fs'
import { z } from 'zod'
import { parsePublication } from '../packages/contracts/src/publication.ts'

const token = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/)
const tags = z
  .array(token)
  .max(32)
  .refine((values) => new Set(values).size === values.length)
const card = z.strictObject({
  id: token,
  topics: tags.refine((values) => values.length > 0),
  countries: tags,
  regions: tags,
  format: token,
  level: token,
})
const item = z.strictObject({
  id: token,
  position: z.int().positive(),
  outcome: z.enum(['learned', 'helpful', 'neutral', 'dismissed']),
})
const day = z.int().nonnegative()
const slate = z.strictObject({
  subject: z.string().regex(/^[a-f0-9]{32}$/),
  consent: z.literal(true),
  day,
  items: z.array(item).min(2).max(20),
})
const dataset = z.strictObject({
  source: z.enum(['synthetic', 'consented']),
  anonymized: z.literal(true),
  researchConsent: z.literal(true),
  historyEnd: day,
  trainEnd: day,
  catalog: z.array(card).min(2).max(2000),
  related: z.array(z.tuple([token, token])).max(256),
  slates: z.array(slate).min(150).max(10000),
})

function check(condition: unknown): asserts condition {
  if (!condition) throw new Error('Invalid or insufficient study')
}

type Study = z.infer<typeof dataset>
type Slate = z.infer<typeof slate>
type Item = z.infer<typeof item>
const gain = { learned: 1, helpful: 0.75, neutral: 0.25, dismissed: 0 }
const positive = (item: Item) => gain[item.outcome] > 0.5
const asciiOrder = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

function treatment(subject: string) {
  return (
    createHash('sha256')
      .update('offline-feed-v1:' + subject)
      .digest()[0] < 128
  )
}

function windows(data: Study) {
  check(data.historyEnd < data.trainEnd)
  const ids = new Set(data.catalog.map((c) => c.id))
  check(ids.size === data.catalog.length)
  const topics = new Set(data.catalog.flatMap((c) => c.topics))
  for (const [a, b] of data.related) check(a !== b && topics.has(a) && topics.has(b))
  const history: Slate[] = [],
    train: Slate[] = [],
    holdout: Slate[] = []
  for (const row of data.slates) {
    row.items.sort((a, b) => a.position - b.position)
    check(row.items.every((v, i) => ids.has(v.id) && v.position === i + 1))
    check(new Set(row.items.map((v) => v.id)).size === row.items.length)
    if (row.day <= data.historyEnd) history.push(row)
    else if (row.day <= data.trainEnd) train.push(row)
    else holdout.push(row)
  }
  for (const rows of [history, train, holdout]) {
    check(rows.length >= 50 && new Set(rows.map((r) => r.subject)).size === rows.length)
    rows.sort((a, b) => asciiOrder(a.subject, b.subject))
  }
  const treated = holdout.filter((row) => treatment(row.subject)).length
  check(Math.min(treated, holdout.length - treated) >= 20)
  return { history, train, holdout }
}

// Unit-length sparse embeddings. Related topics get half the direct topic weight.
function embeddings(data: Study) {
  const vectors = new Map<string, Map<string, number>>()
  for (const c of data.catalog) {
    const v = new Map([
      [`format:${c.format}`, 1],
      [`level:${c.level}`, 1],
    ])
    for (const id of c.countries) v.set(`country:${id}`, 1)
    for (const id of c.regions) v.set(`region:${id}`, 1)
    for (const [a, b] of data.related) {
      if (c.topics.includes(a)) v.set(`topic:${b}`, 1)
      if (c.topics.includes(b)) v.set(`topic:${a}`, 1)
    }
    for (const id of c.topics) v.set(`topic:${id}`, 2)
    const norm = Math.hypot(...v.values())
    for (const [k, value] of v) v.set(k, value / norm)
    vectors.set(c.id, v)
  }
  return (a: string, b: string) => {
    const left = vectors.get(a),
      right = vectors.get(b)
    check(left && right)
    let dot = 0
    for (const [k, value] of left) dot += value * (right.get(k) ?? 0)
    return dot
  }
}

// One history slate per subject: pair counts measure distinct supporters.
function features(data: Study, history: Slate[]) {
  const similarity = embeddings(data)
  const likes = new Map<string, string[]>()
  const counts = new Map<string, number>()
  const pairs = new Map<string, Map<string, number>>()
  for (const row of history) {
    const liked = row.items.filter(positive).map((v) => v.id)
    likes.set(row.subject, liked)
    for (const a of liked) {
      counts.set(a, (counts.get(a) ?? 0) + 1)
      const neighbors = pairs.get(a) ?? new Map<string, number>()
      for (const b of liked) if (a !== b) neighbors.set(b, (neighbors.get(b) ?? 0) + 1)
      pairs.set(a, neighbors)
    }
  }
  const graph = new Map<string, Map<string, number>>()
  for (const [id, pair] of pairs) {
    const neighbors = [...pair]
      .filter(([, n]) => n >= 5)
      .map(([other, n]) => {
        const score = n / Math.sqrt((counts.get(id) ?? 0) * (counts.get(other) ?? 0))
        return [other, score] as const
      })
      .sort(([a, x], [b, y]) => y - x || asciiOrder(a, b))
      .slice(0, 10)
    if (neighbors.length) graph.set(id, new Map(neighbors))
  }
  check(graph.size > 0)
  return ({ subject, items }: Slate): Candidates => {
    const seeds = likes.get(subject) ?? []
    return items.map((item) => ({
      item,
      semantic: Math.max(0, ...seeds.map((id) => similarity(id, item.id))),
      collaborative: Math.max(0, ...seeds.map((id) => graph.get(id)?.get(item.id) ?? 0)),
    }))
  }
}

type Candidates = { item: Item; semantic: number; collaborative: number }[]
function fit(rows: Candidates[]) {
  let bias = 0,
    semantic = 0,
    collaborative = 0
  const score = (c: Candidates[number]) =>
    bias + semantic * c.semantic + collaborative * c.collaborative
  // Full-batch logistic loss with soft satisfaction labels and equal slate weight.
  for (let epoch = 0; epoch < 80; epoch++) {
    let b = 0,
      s = 0,
      c = 0
    for (const row of rows)
      for (const x of row) {
        const error = (gain[x.item.outcome] - 1 / (1 + Math.exp(-score(x)))) / row.length
        b += error
        s += error * x.semantic
        c += error * x.collaborative
      }
    bias += b / rows.length
    semantic += s / rows.length
    collaborative += c / rows.length
  }
  return score
}

const mean = (values: number[]) => values.reduce((sum, n) => sum + n, 0) / values.length
function metrics(items: Item[]) {
  return {
    satisfaction: mean(items.map((v) => gain[v.outcome])),
    learned: mean(items.map((v) => Number(v.outcome === 'learned'))),
    dismissed: mean(items.map((v) => Number(v.outcome === 'dismissed'))),
  }
}

function distributionShift(train: Slate[], holdout: Slate[], keys: (item: Item) => string[]) {
  const labels = new Set<string>()
  function frequencies(rows: Slate[]) {
    const counts = new Map<string, number>()
    let total = 0
    for (const row of rows)
      for (const item of row.items)
        for (const key of keys(item)) {
          labels.add(key)
          counts.set(key, (counts.get(key) ?? 0) + 1)
          total++
        }
    return { counts, total }
  }
  const before = frequencies(train),
    after = frequencies(holdout)
  // Use one denominator: even twice the product of the maximum tag counts is a safe integer.
  let distance = 0
  for (const key of labels) {
    const left = (before.counts.get(key) ?? 0) * after.total
    const right = (after.counts.get(key) ?? 0) * before.total
    distance += Math.abs(left - right)
  }
  return distance / (2 * before.total * after.total)
}

export function evaluate(input: unknown) {
  const parsed = dataset.safeParse(input)
  check(parsed.success)
  const data = parsed.data
  const { history, train, holdout } = windows(data)
  const candidates = features(data, history)
  const training = train.map(candidates),
    validation = holdout.map(candidates)
  for (const rows of [training, validation]) {
    const mixed = rows.filter(
      (row) => row.some((x) => positive(x.item)) && row.some((x) => !positive(x.item)),
    )
    check(
      mixed.length >= 20 &&
        mixed.filter((row) => row.some((x) => x.collaborative !== row[0].collaborative)).length >=
          20,
    )
  }
  const score = fit(training)
  const replay = holdout.map((row, i) => {
    const pool = validation[i]
    const winner = pool.reduce((a, b) => (score(b) > score(a) ? b : a))
    return {
      treated: treatment(row.subject),
      base: row.items[0],
      winner: winner.item,
      hit: pool.some((x) => x.collaborative > 0 && positive(x.item)),
    }
  })
  const baseline = metrics(replay.map((x) => x.base)),
    learned = metrics(replay.map((x) => x.winner))
  const control = replay.filter((x) => !x.treated).map((x) => gain[x.base.outcome])
  const variant = replay.filter((x) => x.treated).map((x) => gain[x.winner.outcome])
  const delta = mean(variant) - mean(control)
  const lower95 = delta - Math.sqrt((Math.log(20) * (1 / control.length + 1 / variant.length)) / 2)
  const topics = new Map(data.catalog.map((c) => [c.id, c.topics]))
  const drift = {
    topic: distributionShift(train, holdout, (item) => topics.get(item.id) ?? []),
    outcome: distributionShift(train, holdout, (item) => [item.outcome]),
  }
  const blockers: string[] = []
  // Quarter-point gains are exact; average the paired differences, not two rounded means.
  const improvement = mean(replay.map((x) => gain[x.winner.outcome] - gain[x.base.outcome]))
  if (improvement < 0.02) blockers.push('satisfaction')
  if (learned.dismissed > baseline.dismissed) blockers.push('dismissed')
  if (learned.learned < baseline.learned) blockers.push('learned')
  if (lower95 <= 0) blockers.push('uncertain')
  if (Math.abs(control.length - variant.length) > 3 * Math.sqrt(holdout.length))
    blockers.push('imbalance')
  if (Math.max(drift.topic, drift.outcome) > 0.2) blockers.push('drift')
  return {
    source: data.source,
    history: history.length,
    training: train.length,
    holdout: holdout.length,
    baseline,
    learned,
    collaborativeHitRate: mean(replay.map((x) => Number(x.hit))),
    controlled: { control: control.length, treatment: variant.length, delta, lower95 },
    drift,
    blockers,
    decision: blockers.length ? 'keep-baseline' : 'offline-review-only',
    deploy: false,
  }
}

async function readInput(): Promise<unknown> {
  check(process.argv.length === 3 && process.argv[2] === '--stdin' && !process.stdin.isTTY)
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of process.stdin) {
    bytes += chunk.length
    check(bytes <= 8 * 1024 * 1024)
    chunks.push(chunk)
  }
  // Reject duplicate keys and noncanonical number tokens before schema validation.
  return parsePublication(Buffer.concat(chunks))
}

if (import.meta.main) {
  function refuse() {
    console.error('Offline evaluation refused; keep baseline. See docs/feed-experiment.md.')
    process.exitCode = 2
  }
  try {
    const report = evaluate(await readInput())
    if (report.decision === 'keep-baseline') process.exitCode = 1
    const json = JSON.stringify(report) + '\n'
    // Retry short file writes, but let Node drain pipes asynchronously.
    if (fstatSync(1).isFile()) writeFileSync(1, json)
    else process.stdout.once('error', refuse).write(json)
  } catch {
    refuse()
  }
}
