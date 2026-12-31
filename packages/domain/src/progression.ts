import { constraints, type Submission } from './rank-challenge.ts'
// UTC days are supplied by the caller. XP rewards participation, while only
// distinct applied cases and a delayed transfer exercise advance the rank.
export const skills = [
  'geography',
  'economy',
  'energy',
  'diplomacy',
  'security',
  'history',
  'evidence',
] as const
// Existing cases occupy 0–41. A second block keeps the same rank and
// skill coordinates for the thirty curriculum tasks. Never renumber saves.
export const lessonSkill = [
  0, 4, 5, 3, 6, 1, 2, 4, 0, 3, 5, 1, 3, 6, 4, 3, 4, 5, 0, 2, 0, 1, 3, 6, 2, 6, 4, 2, 3, 5,
] as const
export function lessonId(index: number) {
  return 42 + 7 * Math.floor(index / 5) + lessonSkill[index]
}
// Story practice has its own stable IDs and never supplies a rank win.
export const firstStoryCase = 1000
function validCase(id: number) {
  return (
    int(id, firstStoryCase + 59) &&
    (id < 42 || id >= firstStoryCase || lessonSkill.some((_, n) => lessonId(n) === id))
  )
}
type Result = {
  first: boolean
  pass: boolean
  solved: number | null
  day: number
  last: number
  retained: boolean
  lastPass?: boolean
  variant?: 0 | 1
  // First encounter with the other lesson form. Retain only the latest
  // repeat, so repeated practice cannot inflate the first-attempt sample.
  alternate?: { day: number; pass: boolean }
  repeated?: boolean
}
export interface Progress {
  active: boolean
  paused: boolean
  series?: { day: number; bridge: boolean | null; dock: boolean | null }
  gaps: number[]
  placement: number | null
  rank: number
  complete: boolean
  xp: number
  cases: Record<number, Result>
  stories: Record<string, 1 | 2>
  trial: number | null
  simulation: boolean
  week: number | null
  depth: number | null
}
export function fresh(): Progress {
  return {
    active: false,
    paused: false,
    gaps: [],
    placement: null,
    rank: 0,
    complete: false,
    xp: 0,
    cases: {},
    stories: {},
    trial: null,
    simulation: false,
    week: null,
    depth: null,
  }
}
const int = (n: unknown, max = 1000000): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
export function readProgress(value: unknown): Progress | null {
  if (
    !object(value) ||
    Object.keys(value).length !== Object.keys(fresh()).length + Number('series' in value) ||
    ('series' in value &&
      (!object(value.series) ||
        !int(value.series.day) ||
        (value.series.bridge !== null && typeof value.series.bridge !== 'boolean') ||
        (value.series.dock !== null && typeof value.series.dock !== 'boolean'))) ||
    !Array.isArray(value.gaps) ||
    value.gaps.length > 5 ||
    !value.gaps.every((n) => int(n, 6)) ||
    !int(value.rank, 5) ||
    !int(value.xp) ||
    typeof value.active !== 'boolean' ||
    typeof value.paused !== 'boolean' ||
    (value.active && value.paused) ||
    typeof value.complete !== 'boolean' ||
    typeof value.simulation !== 'boolean' ||
    (value.placement !== null && !int(value.placement, 5)) ||
    (value.trial !== null && !int(value.trial)) ||
    (value.week !== null && !int(value.week)) ||
    (value.depth !== null && !int(value.depth, 5)) ||
    !object(value.cases) ||
    !object(value.stories)
  )
    return null
  const cases: Progress['cases'] = {},
    stories: Progress['stories'] = {}
  for (const [key, row] of Object.entries(value.cases)) {
    if (
      !validCase(+key) ||
      String(+key) !== key ||
      !object(row) ||
      !int(row.day) ||
      !int(row.last) ||
      row.last < row.day ||
      (row.solved !== null &&
        (!int(row.solved) || row.solved < row.day || row.solved > row.last)) ||
      row.pass !== (row.solved !== null) ||
      typeof row.first !== 'boolean' ||
      typeof row.pass !== 'boolean' ||
      typeof row.retained !== 'boolean' ||
      ('lastPass' in row && typeof row.lastPass !== 'boolean') ||
      ('alternate' in row &&
        (+key < 42 ||
          +key >= firstStoryCase ||
          !object(row.alternate) ||
          !int(row.alternate.day) ||
          row.alternate.day <= row.day ||
          row.alternate.day > row.last ||
          typeof row.alternate.pass !== 'boolean')) ||
      ('repeated' in row &&
        (row.repeated !== true || row.last === row.day || typeof row.lastPass !== 'boolean')) ||
      ('variant' in row &&
        (+key < 42 || +key >= firstStoryCase || (row.variant !== 0 && row.variant !== 1)))
    )
      return null
    cases[+key] = {
      day: row.day,
      last: row.last,
      solved: row.solved,
      first: row.first,
      pass: row.pass,
      retained: row.retained,
      ...(row.repeated === true ? { repeated: true } : {}),
      ...(object(row.alternate)
        ? { alternate: { day: row.alternate.day as number, pass: row.alternate.pass as boolean } }
        : {}),
      ...(typeof row.lastPass === 'boolean' ? { lastPass: row.lastPass } : {}),
      ...(row.variant === 0 || row.variant === 1 ? { variant: row.variant } : {}),
    }
  }
  for (const [id, n] of Object.entries(value.stories)) {
    if (!/^[a-z0-9][a-z0-9-]{0,95}$/.test(id) || (n !== 1 && n !== 2)) return null
    stories[id] = n
  }
  return {
    ...(object(value.series)
      ? {
          series: {
            day: value.series.day as number,
            bridge: value.series.bridge as boolean | null,
            dock: value.series.dock as boolean | null,
          },
        }
      : {}),
    gaps: value.gaps,
    active: value.active,
    paused: value.paused,
    rank: value.rank,
    xp: value.xp,
    complete: value.complete,
    simulation: value.simulation,
    placement: value.placement,
    week: value.week,
    trial: value.trial,
    depth: value.depth,
    cases,
    stories,
  }
}
export function place(p: Progress, score: number, answers: boolean[] = []): Progress {
  if (p.placement !== null || !int(score, 5) || Object.keys(p.cases).length) return p
  const gaps = [0, 2, 1, 3, 6].filter((_, i) => answers[i] === false)
  return { ...p, gaps, active: !p.paused, placement: score, rank: Math.floor(score / 2) }
}
export function recordStory(p: Progress, id: string, evidence: boolean): Progress {
  const before = p.stories[id],
    value = evidence ? 2 : 1
  if (before >= value) return p
  return {
    ...p,
    xp: p.xp + (before ? 0 : 5) + (evidence ? 10 : 0),
    stories: { ...p.stories, [id]: value },
  }
}
// Legacy saves used the original case. Practice on the same UTC day
// keeps that day's form, even after a failed attempt.
export function caseVariant(p: Progress, id: number, day: number): 0 | 1 {
  const prior = p.cases[id]
  if (!prior) return 0
  if (prior.last >= day) return prior.variant ?? 0
  return prior.variant === 1 ? 0 : 1
}
export function attempt(p: Progress, id: number, pass: boolean, day: number): Progress {
  const story = id >= firstStoryCase
  if (!validCase(id) || (!story && Math.floor((id % 42) / 7) > p.rank)) return p
  const prior = p.cases[id]
  if (prior && prior.last >= day) return p
  const row: Result = prior
    ? {
        ...prior,
        last: day,
        solved: prior.solved ?? (pass ? day : null),
        pass: prior.pass || pass,
        retained:
          day - prior.last >= 2
            ? (prior.lastPass ?? (prior.retained || prior.solved === prior.last)) && pass
            : prior.retained && pass,
      }
    : { day, last: day, solved: pass ? day : null, first: pass, pass, retained: false }
  row.lastPass = pass
  const lesson = id >= 42 && !story
  if (lesson) row.variant = caseVariant(p, id, day)
  if (prior) {
    // Before the second form shipped, all attempts used the original.
    if (lesson && (prior.last === prior.day || prior.variant === undefined))
      row.alternate = { day, pass }
    else row.repeated = true
  }
  return {
    ...p,
    gaps: pass && !story ? p.gaps.filter((g) => g !== id % 7) : p.gaps,
    active: !p.paused,
    xp: p.xp + (prior ? 0 : (story ? p.rank > 0 : id % 42 >= 7) ? 25 : 15),
    cases: { ...p.cases, [id]: row },
  }
}
function skillRows(p: Progress, tier: number, skill: number) {
  const key = tier * 7 + skill
  return [p.cases[key], p.cases[42 + key]].filter(Boolean)
}
export function wins(p: Progress) {
  return skills.flatMap((_, i) =>
    skillRows(p, p.rank, i)
      .filter((row) => row.pass)
      .sort((a, b) => a.solved! - b.solved!)
      .slice(0, 1),
  )
}
export function level(p: Progress) {
  return 5 * p.rank + 1 + Math.min(4, wins(p).length)
}
export function needsReview(row: Result | undefined) {
  return row?.lastPass === false || (!!row && !row.pass)
}
export function rankLessons(p: Progress) {
  return Array.from({ length: 5 }, (_, i) => 5 * p.rank + i)
}
export function reviewLesson(p: Progress): number | undefined {
  return rankLessons(p)
    .filter((n) => {
      const row = p.cases[lessonId(n)]
      return row?.pass && needsReview(row)
    })
    .sort((a, b) => p.cases[lessonId(a)].last - p.cases[lessonId(b)].last)
    .at(0)
}
export function currentWins(p: Progress) {
  return skills
    .flatMap((_, i) => {
      const solved = skillRows(p, p.rank, i)
        .filter((row) => row.pass && !needsReview(row))
        .map((row) => row.solved!)
      return solved.length ? [Math.min(...solved)] : []
    })
    .sort((a, b) => a - b)
}
export function unlockDay(p: Progress) {
  // Historical wins retain the level. A failed follow-up needs a new
  // success before the next promotion. Quick checks alone cannot qualify.
  if (reviewLesson(p) !== undefined) return null
  const lessons = rankLessons(p)
    .map((n) => p.cases[lessonId(n)])
    .filter((row) => row?.pass)
  if (!lessons.length) return null
  const rows = currentWins(p)
  return rows.length >= 5
    ? Math.max(rows[4] + 2, Math.min(...lessons.map((row) => row.solved!)) + 2, (p.trial ?? -1) + 1)
    : null
}
export function ready(p: Progress, day: number) {
  const due = unlockDay(p)
  return !p.complete && due !== null && day >= due
}
export function graduate(
  p: Progress,
  day: number,
  pass: boolean,
  submission?: Submission,
): Progress {
  if (!ready(p, day)) return p
  if (!pass) return { ...p, trial: day }
  if (!submission || submission.day !== day || submission.rank !== p.rank) return p
  const goal = constraints(p.rank, day)
  if (submission.quantity !== goal.quantity || submission.decision !== goal.decision)
    return { ...p, trial: day }
  return { ...p, trial: day, rank: Math.min(p.rank + 1, 5), xp: p.xp + 100, complete: p.rank === 5 }
}
export function report(p: Progress, day: number) {
  const rows = Object.values(p.cases)
    .flatMap((r) => [{ day: r.day, pass: r.first }, ...(r.alternate ? [r.alternate] : [])])
    .filter((r) => r.day > day - 30 && r.day <= day)
  return { count: rows.length, first: rows.filter((r) => r.pass).length }
}
export function repeats(p: Progress, day: number) {
  const rows = Object.values(p.cases).filter(
    (r) => r.repeated && r.last > day - 30 && r.last <= day,
  )
  return { count: rows.length, first: rows.filter((r) => r.lastPass).length }
}
export function evidence(p: Progress, skill: number) {
  const rows = Array.from({ length: 6 }, (_, tier) => skillRows(p, tier, skill)).filter(
    (group) => group.length,
  )
  return {
    review: rows.some((group) => group.some(needsReview)),
    tested: rows.length,
    passed: rows.filter((group) => group.some((r) => r.pass)).length,
    retained: rows.filter((group) => group.some((r) => r.retained)).length,
  }
}
export function nextLesson(
  p: Progress,
  day: number,
  skipped?: ReadonlySet<number>,
  scope: 'home' | 'promotion' = 'home',
) {
  const levels = rankLessons(p)
  const eligible = levels.filter(
    (n) => !skipped?.has(n) && (!p.cases[lessonId(n)] || p.cases[lessonId(n)].last < day),
  )
  const due = (n: number) =>
    !skipped?.has(n) && needsReview(p.cases[lessonId(n)]) && p.cases[lessonId(n)].last < day
  const missed =
    eligible.find(due) ??
    (scope === 'home' ? lessonSkill.findIndex((_, n) => n < 5 * p.rank && due(n)) : -1)
  if (missed >= 0) return missed
  const unsolved = eligible.filter(
    (n) => !skillRows(p, p.rank, lessonSkill[n]).some((row) => row.pass),
  )
  return (
    unsolved.find((n) => p.gaps.includes(lessonSkill[n])) ??
    unsolved[0] ??
    eligible.find((n) => !p.cases[lessonId(n)]?.pass)
  )
}
export function weekly(p: Progress, day: number, focus?: number) {
  const available = Array.from({ length: 7 * (p.rank + 1) }, (_, i) => i).filter(
    (i) => !p.cases[i] || p.cases[i].last < day,
  )
  const order = (i: number) => {
    const row = p.cases[i]
    if (i % 7 === focus && Math.floor(i / 7) === p.rank) return -2
    if (!row && p.gaps.includes(i % 7) && Math.floor(i / 7) === p.rank) return -1
    if (!row) return Math.floor(i / 7) === p.rank ? 1 : 4
    if (needsReview(row)) return 0
    return day - row.last >= 2 && !row.retained ? 2 : 3
  }
  return available
    .sort(
      (a, b) =>
        order(a) - order(b) ||
        (p.cases[a]?.last ?? 0) - (p.cases[b]?.last ?? 0) ||
        ((a + day) % 7) - ((b + day) % 7),
    )
    .slice(0, 3)
}
interface Story {
  id: string
  level: string
  topics: readonly string[]
}
export function subject(card: Story) {
  if (card.id === 'hormuz-week') return 2
  const key = card.topics[0]
  if (card.topics.includes('diplomacy')) return 3
  if (card.topics.includes('conflict') || card.topics.includes('security')) return 4
  if (card.topics.includes('history') || card.topics.includes('politics')) return 5
  if (key === 'geography' || key === 'population') return 0
  if (key === 'trade' || key === 'economy') return 1
  if (key === 'resources' || key === 'energy') return 2
  return 6
}
// Use the existing ranker's order within each group. No hidden, already
// visited or non-followed item can be reintroduced by the learning mix.
export function feedChoice<T extends { id: string }>(
  ranked: readonly T[],
  cards: readonly Story[],
  p: Progress,
  index: number,
): T {
  if (!p.active || !ranked.length) return ranked[0]
  const tier = Math.floor((p.depth ?? p.rank) / 2)
  const slot = index % 10
  const byId = new Map(cards.map((c) => [c.id, c]))
  const gaps = skills.map((_, i) => {
    const g = evidence(p, i)
    return g.passed - g.tested - Number(p.gaps.includes(i)) - Number(g.review)
  })
  const weakest = Math.min(...gaps)
  const want = ['beginner', 'intermediate', 'advanced'][
    Math.min(2, tier + Number(slot === 2 || slot === 7))
  ]
  return (
    ranked.find((row) => {
      const c = byId.get(row.id)
      if (!c) return false
      if (slot === 4 || index % 20 === 19) {
        const g = gaps[subject(c)]
        return g === weakest
      }
      if (slot === 6) return !!p.stories[c.id]
      if (slot === 9) return !p.stories[c.id]
      return c.level === want
    }) ?? ranked[0]
  )
}
