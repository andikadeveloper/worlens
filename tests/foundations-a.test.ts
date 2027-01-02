import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { originals } from '../packages/atlas/src/feed-catalog.ts'
import type { Pair } from '../packages/atlas/src/geopolitics.ts'

async function lessons() {
  const file = new URL('../packages/atlas/src/foundations-a.ts', import.meta.url)
  assert.ok(existsSync(file), 'Missing the first six Foundations lessons')
  return (await import('../packages/atlas/src/foundations-a.ts')).firstHalf
}

test('Foundations opens with six ordered lessons and working companion stories', async () => {
  const list = await lessons()
  assert.deepEqual(
    list.map(({ id, title, minutes, activity }) => [id, title[0], minutes, activity.href]),
    [
      ['geopolitics', 'What is geopolitics?', 5, '#read=singapore-exports'],
      ['borders', 'Who draws a border?', 6, '#read=cambodia-border'],
      ['straits', 'Why narrow straits matter', 8, '#read=hormuz-week'],
      ['leverage', 'Who has leverage?', 7, '#read=indonesia-nickel'],
      ['power', 'The different forms of power', 7, '#read=indonesia-coal-exports'],
      ['order', 'Who sets the rules?', 7, '#read=ukraine-war'],
    ],
  )
  const links = new Set(originals.map(({ id }) => `#read=${id}`))
  for (const { activity } of list) assert.ok(links.has(activity.href), activity.href)
})

function bilingual(pair: Pair) {
  assert.equal(pair.length, 2)
  for (const label of pair) assert.ok(label.trim(), JSON.stringify(pair))
  assert.notEqual(pair[0], pair[1], pair[0])
}

test('Each lesson teaches a dated case in both languages and links to its evidence', async () => {
  for (const lesson of await lessons()) {
    const { id, title, hook, sections, source, more, activity } = lesson
    for (const pair of [title, hook, activity.label]) bilingual(pair)
    assert.ok(sections.length >= 3 && sections.length <= 5, id)
    for (const section of sections) {
      bilingual(section.title)
      bilingual(section.body)
    }
    for (const lang of [0, 1]) {
      const text = [hook[lang], ...sections.map((s) => s.body[lang])].join(' ')
      const count = text.trim().split(/\s+/).length
      assert.ok(count >= (lang === 0 ? 230 : 165), `${id}: ${count} words`)
      if (lang === 0) assert.ok(count <= 350, `${id}: ${count} words`)
      assert.match(text, /\b(?:19|20)\d{2}\b/, id)
      assert.equal(new Set(sections.map((s) => s.title[lang])).size, sections.length, id)
    }
    for (const { name, url } of [source, ...(more ?? [])]) {
      assert.ok(name.trim(), id)
      assert.equal(new URL(url).protocol, 'https:', id)
    }
  }
})

test('Both languages offer distinct practice, answer feedback and flashcards', async () => {
  const list = await lessons()
  for (const { id, quiz, cards } of list) {
    assert.equal(quiz.length, 3, id)
    assert.ok(new Set(quiz.map((q) => q.correct)).size > 1, id)
    for (const { question, options, correct, why } of quiz) {
      bilingual(question)
      bilingual(why)
      assert.equal(options.length, 3, id)
      assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length, id)
      for (const option of options) bilingual(option)
      for (const lang of [0, 1]) {
        assert.equal(new Set(options.map((o) => o[lang])).size, 3, id)
        assert.notEqual(why[lang], options[correct][lang], id)
      }
    }
    assert.ok(cards.length >= 5, id)
    for (const { front, back } of cards) {
      bilingual(front)
      bilingual(back)
    }
  }
  for (const lang of [0, 1]) {
    const prompts = list.flatMap((l) => [
      ...l.quiz.map((q) => q.question[lang]),
      ...l.cards.map((c) => c.front[lang]),
    ])
    assert.equal(new Set(prompts).size, prompts.length)
  }
})
