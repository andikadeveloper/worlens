import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

const syllabus = [
  ['security', 'Why countries feel threatened', 7, '2018'],
  ['alliances', 'Why countries form alliances', 7, '2001'],
  ['deterrence', 'Why enemies sometimes avoid war', 8, '1962'],
  ['sanctions', 'Economic warfare', 8, '2022'],
  ['proxies', 'Fighting through others', 8, '1986'],
  ['crisis', 'How to analyze a geopolitical crisis', 12, '2024'],
] as const

async function lessons() {
  assert.ok(
    existsSync(new URL('../packages/atlas/src/foundations-b.ts', import.meta.url)),
    'Missing Foundations lessons 7–12',
  )
  return (await import('../packages/atlas/src/foundations-b.ts')).secondHalf
}

function bilingual(pair: Pair) {
  assert.equal(pair.length, 2)
  for (const text of pair) assert.ok(text.trim())
  assert.notEqual(pair[0], pair[1], pair[0])
}

test('Foundations 7–12 have the agreed sequence, reading time, dated cases and reachable activities', async () => {
  const rows = await lessons()
  assert.deepEqual(
    rows.map((l) => [l.id, l.title[0], l.minutes]),
    syllabus.map(([id, title, minutes]) => [id, title, minutes]),
  )
  const stories = new Set(cards.map((c) => `#read=${c.id}`))
  for (const [i, l] of rows.entries()) {
    for (const pair of [l.title, l.hook, l.activity.label]) bilingual(pair)
    assert.ok(l.sections.length >= 3 && l.sections.length <= 5, l.id)
    for (const s of l.sections) {
      bilingual(s.title)
      bilingual(s.body)
    }
    for (const lang of [0, 1] as const) {
      const body = l.sections.map((s) => s.body[lang]).join(' ')
      assert.ok(body.includes(syllabus[i][3]), l.id)
      assert.ok(body.split(/\s+/).length >= (lang === 0 ? 230 : 170), l.id)
      assert.equal(new Set(l.sections.map((s) => s.title[lang])).size, l.sections.length)
    }
    for (const source of [l.source, ...(l.more ?? [])]) {
      assert.ok(source.name.trim())
      assert.equal(new URL(source.url).protocol, 'https:')
    }
    if (l.id === 'crisis') assert.equal(l.activity.href, '#simulation')
    else assert.ok(stories.has(l.activity.href), l.activity.href)
  }
})

test('Each lesson offers three bilingual decisions with explanations and distinct review cards', async () => {
  const rows = await lessons()
  for (const lang of [0, 1] as const) {
    const prompts = new Set<string>()
    const answers = new Set<string>()
    for (const l of rows) {
      assert.equal(l.quiz.length, 3)
      assert.ok(new Set(l.quiz.map((q) => q.correct)).size > 1, l.id)
      for (const q of l.quiz) {
        bilingual(q.question)
        bilingual(q.why)
        assert.equal(q.options.length, 3)
        for (const option of q.options) bilingual(option)
        assert.equal(new Set(q.options.map((o) => o[lang])).size, 3)
        assert.ok(Number.isInteger(q.correct) && q.options[q.correct], q.question[lang])
        assert.ok(q.why[lang].length > 40 && !q.options.some((o) => o[lang] === q.why[lang]))
        assert.ok(!prompts.has(q.question[lang]))
        prompts.add(q.question[lang])
      }
      assert.ok(l.cards.length >= 5)
      for (const { front, back } of l.cards) {
        bilingual(front)
        bilingual(back)
        assert.ok(!prompts.has(front[lang]), front[lang])
        prompts.add(front[lang])
        assert.ok(!answers.has(back[lang]), back[lang])
        answers.add(back[lang])
      }
    }
  }
})
