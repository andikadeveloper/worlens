import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dailyQuiz, schedule } from '../packages/atlas/src/course-review.ts'
import type { Course, CourseLesson } from '../packages/atlas/src/course-types.ts'
import { createCourseProgress } from '../packages/atlas/src/course-progress.ts'

const title = ['Routes', 'Jalur'] as const
const lesson: CourseLesson = {
  id: 'canal',
  title,
  minutes: 3,
  hook: title,
  sections: [],
  source: { name: 'Example', url: 'https://example.org' },
  activity: { label: title, href: '#home' },
  quiz: [0, 1].map((correct) => ({
    question: title,
    options: [title, title],
    correct,
    why: title,
  })),
  cards: [
    { front: title, back: title },
    { front: title, back: title },
  ],
}
const courses: Course[] = ['trade', 'energy'].map((id) => ({
  id,
  title,
  summary: title,
  lessons: [lesson],
}))
const key = 'trade.canal'
const other = 'energy.canal'

test('lesson activity is per reader; a zero still completes and unlocks cards once', () => {
  const p = createCourseProgress(courses)
  assert.equal(p.busy(), false)
  assert.equal(p.due(), 0)
  assert.equal(p.score(key), undefined)
  p.visit(key)
  assert.equal(p.busy(), true)
  p.toggleBookmark(key)
  p.visit(other)
  assert.equal(p.last(), other)
  assert.equal(p.bookmarked(key), true)
  assert.equal(p.bookmarked(other), false)
  p.toggleBookmark(key)
  assert.equal(p.bookmarked(key), false)
  p.finish(key, 0)
  assert.equal(p.score(key), 0)
  assert.equal(p.due(), 2)
  p.finish(key, 2)
  p.finish(key, 1)
  assert.equal(p.score(key), 2)
  assert.equal(p.due(), 2)
  assert.equal(p.score(other), undefined)
  assert.equal(createCourseProgress(courses).score(key), undefined)
})

test('invalid keys and impossible scores do not create progress or touch the reload guard', () => {
  const p = createCourseProgress(courses)
  for (const bad of ['__proto__', 'constructor', 'trade', 'energy.other', '', 'trade.canal#']) {
    p.visit(bad)
    p.toggleBookmark(bad)
    p.finish(bad, 1)
    assert.equal(p.bookmarked(bad), false)
    assert.equal(p.score(bad), undefined)
  }
  for (const bad of [-1, 0.1, 3, Infinity, NaN]) p.finish(key, bad)
  assert.equal(p.last(), undefined)
  assert.equal(p.score(key), undefined)
  assert.equal(p.due(), 0)
  assert.equal(p.busy(), false)
})

test('flashcards space successful recalls, cap the interval and reset after a miss', () => {
  let card = { day: 100, step: 0 }
  for (const gap of [1, 3, 7, 14, 30, 30]) {
    const today = card.day + 1
    card = schedule(card, today, true)
    assert.equal(card.day, today + gap)
  }
  const missed = schedule(card, card.day, false)
  assert.deepEqual(missed, { day: card.day + 1, step: 0 })
  assert.equal(schedule(missed, missed.day, true).day, missed.day + 1)
})

test('daily questions rotate across lessons before reusing a question, even with a small catalog', () => {
  const lessons = new Map(Array.from('abcdef', (id) => [id, lesson]))
  const first = dailyQuiz(lessons, 100)
  assert.equal(first.length, 3)
  assert.equal(new Set(first.map((q) => q.key)).size, 3)
  assert.deepEqual(dailyQuiz(lessons, 100), first)
  const cycle = [100, 101, 102, 103].flatMap((day) => dailyQuiz(lessons, day))
  assert.equal(new Set(cycle.map(({ key, question }) => key + question.correct)).size, 12)
  assert.equal(dailyQuiz(new Map([[key, lesson]]), 101).length, 2)
  assert.deepEqual(dailyQuiz(new Map(), 101), [])
})

const storageKey = 'worlens.courses.1'
function saved() {
  const day = Math.floor(Date.now() / 86400000)
  return {
    enabled: true,
    generation: crypto.randomUUID(),
    last: key,
    bookmarks: [other],
    completed: {
      [key]: {
        best: 0,
        cards: [
          { day, step: 0 },
          { day: day + 1, step: 1 },
        ],
      },
    },
  }
}

function browser(t: import('node:test').TestContext, initial: string) {
  let raw: string | null = initial
  const writes: string[] = []
  const localStorage = {
    getItem(name: string) {
      assert.equal(name, storageKey)
      return raw
    },
    setItem(name: string, value: string) {
      assert.equal(name, storageKey)
      raw = value
      writes.push(raw)
    },
    removeItem(name: string) {
      assert.equal(name, storageKey)
      raw = null
    },
  }
  const locks = {
    async request(name: string, work: () => void) {
      assert.equal(name, storageKey)
      await Promise.resolve()
      work()
    },
  }
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: Object.assign(new EventTarget(), { localStorage, navigator: { locks }, crypto }),
  })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'window')
  })
  return {
    writes,
    replace(value: string | null) {
      raw = value
    },
  }
}

test('restore a valid opt-in, preserve due dates on a retry and save the best score under the same grant', async (t) => {
  const data = saved()
  const { writes } = browser(t, JSON.stringify(data))
  const p = createCourseProgress(courses)
  assert.equal(p.last(), key)
  assert.equal(p.score(key), 0)
  assert.equal(p.bookmarked(other), true)
  assert.equal(p.due(), 1)
  assert.equal(p.busy(), false)
  p.finish(key, 1)
  assert.equal(p.busy(), true)
  await new Promise((resolve) => setImmediate(resolve))
  data.completed[key].best = 1
  assert.deepEqual(
    writes.map((raw) => JSON.parse(raw)),
    [data],
  )
  assert.equal(p.busy(), false)
})

test('a saved copy can reopen the full catalog with all scores, bookmarks and spaced cards', async (t) => {
  const { courses: catalog } = await import('../packages/atlas/src/courses.ts')
  const completed = Object.fromEntries(
    catalog.flatMap((c) =>
      c.lessons.map((l) => [
        `${c.id}.${l.id}`,
        { best: l.quiz.length, cards: l.cards.map(() => ({ day: 999999, step: 4 })) },
      ]),
    ),
  )
  const bookmarks = Object.keys(completed)
  const last = bookmarks.at(-1)!
  const raw = JSON.stringify({ ...saved(), last, bookmarks, completed })
  const { writes } = browser(t, raw)
  const p = createCourseProgress(catalog)
  assert.equal(p.last(), last)
  for (const name of bookmarks) {
    assert.equal(p.bookmarked(name), true)
    assert.equal(p.score(name), completed[name].best)
  }
  p.toggleBookmark(last)
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(writes.length, 1)
  assert.deepEqual(JSON.parse(writes[0]).completed, completed)
})

test('malformed copies never grant permission or partially hydrate a reader', async (t) => {
  const data = saved()
  const broken = [
    { enabled: false },
    { generation: 'not-a-grant' },
    { last: '__proto__' },
    { bookmarks: [other, other] },
    { bookmarks: ['bad'] },
    { completed: { gone: data.completed[key] } },
    ...[
      { best: -1 },
      { best: 3 },
      { cards: [] },
      {
        cards: [
          { step: 5, day: 0 },
          { step: 2, day: 3 },
        ],
      },
      {
        cards: [
          { step: 0, day: -1 },
          { step: 2, day: 3 },
        ],
      },
    ].map((fields) => ({ completed: { [key]: { ...data.completed[key], ...fields } } })),
  ]
  for (const raw of [
    '{',
    'null',
    ' '.repeat(130000) + JSON.stringify(data),
    ...broken.map((fragment) => JSON.stringify({ ...data, ...fragment })),
  ]) {
    const { writes } = browser(t, raw)
    const p = createCourseProgress(courses)
    assert.equal(p.last(), undefined)
    assert.equal(p.bookmarked(other), false)
    assert.equal(p.due(), 0)
    p.visit(other)
    assert.equal(p.busy(), true)
    await new Promise((resolve) => setImmediate(resolve))
    assert.deepEqual(writes, [])
  }
})

const original = saved()
const valid = JSON.stringify(original)
const fresh = JSON.stringify({ ...original, generation: crypto.randomUUID() })
for (const [change, initial, live, remove] of [
  ['unchanged grant with an automatic save pending', valid, valid, true],
  ['same-grant edit', valid, JSON.stringify({ ...original, bookmarks: [] }), true],
  ['identical progress under a fresh grant', valid, fresh, false],
  ['unchanged malformed copy', '{', '{', true],
  ['changed malformed copy', '{', 'null', false],
  ['fresh grant replacing a malformed copy', '{', fresh, false],
] as const) {
  test(`queued reset only removes the confirmed course copy: ${change}`, async (t) => {
    const { writes, replace } = browser(t, initial)
    const p = createCourseProgress(courses)
    const reset = { onclick() {}, disabled: false }
    const note = { textContent: '' }
    const controls = {
      '[data-reset-courses]': reset,
      '[data-save-courses]': { setAttribute() {} },
      '[data-course-storage]': note,
    }
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: {
        documentElement: { lang: 'en' },
        createElement: () => ({ querySelector: (name: keyof typeof controls) => controls[name] }),
      },
    })
    t.after(() => {
      Reflect.deleteProperty(globalThis, 'document')
    })
    window.confirm = () => true
    p.mountSettings({ append() {} } as HTMLElement)
    p.visit(other) // Queue an automatic save before withdrawal if the copy is valid.
    reset.onclick()
    assert.equal(p.last(), undefined)
    assert.equal(reset.disabled, true)
    assert.equal(p.busy(), true)
    replace(live)
    await new Promise((resolve) => setImmediate(resolve))
    assert.equal(reset.disabled, false)
    assert.equal(p.busy(), false)
    assert.ok(window.localStorage.getItem(storageKey) === (remove ? null : live))
    assert.match(note.textContent, remove ? /This tab only/ : /Another tab changed/)
    p.visit(key)
    await new Promise((resolve) => setImmediate(resolve))
    assert.deepEqual(writes, [])
  })
}

for (const change of ['withdrawal', 'fresh grant', 'same-grant edit']) {
  test(`queued changes stop after a missed storage event: ${change}`, async (t) => {
    const data = saved()
    const { writes, replace } = browser(t, JSON.stringify(data))
    const p = createCourseProgress(courses)
    assert.equal(p.last(), key)
    p.visit(other)
    p.finish(key, 2)
    replace(
      change === 'withdrawal'
        ? null
        : JSON.stringify(change === 'fresh grant' ? saved() : { ...data, bookmarks: [] }),
    )
    await new Promise((resolve) => setImmediate(resolve))
    assert.deepEqual(writes, [])
    assert.equal(p.score(key), 2)
    assert.equal(p.busy(), true)
    replace(JSON.stringify(data))
    p.toggleBookmark(other)
    await new Promise((resolve) => setImmediate(resolve))
    assert.deepEqual(writes, [])
  })
}
