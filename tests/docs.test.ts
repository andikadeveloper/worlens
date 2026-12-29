import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import test from 'node:test'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { sourceFiles } from '../scripts/check-source.mjs'
import { demo } from '../atlas/demo.mjs'
import { createChains } from '../packages/atlas/src/chains.ts'
import { parseTrade } from '../packages/atlas/src/trade.ts'

test('documentation checks use the public source inventory even outside Git', () => {
  assert.ok(sourceFiles.includes('docs/README.md'))
  assert.ok(sourceFiles.includes('CHANGELOG.md'))
  assert.ok(sourceFiles.includes('tests/docs.test.ts'))
})

const docs = new Map(
  sourceFiles
    .filter((name) => name.endsWith('.md'))
    .map((name) => [name, readFileSync(name, 'utf8').replace(/^```[^\n]*\n[\s\S]*?^``` *$/gm, '')]),
)

// Check the inline links, HTML targets and ATX headings used in this repository.
// Only the public inventory supplies filenames to read. Never fetch linked URLs.
function sections(text: string) {
  const ids = new Set<string>()
  for (const [, title] of text.matchAll(/^#{1,6} +(.+)$/gm)) {
    const base = title
      .trim()
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}_ -]/gu, '')
      .replaceAll(' ', '-')
    let id = base
    for (let n = 1; ids.has(id); n++) id = `${base}-${n}`
    ids.add(id)
  }
  for (const [, id] of text.matchAll(/<a\s+(?:name|id)="([^"]+)"/gi)) ids.add(id)
  return ids
}

const targets = new Map(Array.from(docs, ([name, text]) => [name, sections(text)]))
function brokenLinks(file: string, text: string): string[] {
  const errors: string[] = []
  for (const [, md, html] of text.matchAll(
    /\]\(([^\s)]+)|<(?:img|a)\b[^>]*?\s(?:src|href)="([^"]+)"/gi,
  )) {
    const url = md ?? html
    if (/#(?:read|trade)=$/.test(url)) {
      errors.push(url)
      continue
    }
    if (/^(?:https?:|mailto:|\/\/)/i.test(url)) continue
    const [path, ...hash] = url.split('#')
    const fragment = hash.join('#')
    const relative = decodeURIComponent(path)
    const name = relative ? posix.join(posix.dirname(file), relative) : file
    if (
      posix.isAbsolute(relative) ||
      !sourceFiles.includes(name) ||
      (fragment && targets.has(name) && !targets.get(name)?.has(decodeURIComponent(fragment)))
    )
      errors.push(url)
  }
  return errors
}

test('guide links resolve to source files and sections, not local build output', () => {
  const sample = `
    [globe](feed-scenes.md#reading-the-globe) [old](feed-scenes.md#retired)
    [missing](../pages/index.html) [home](../README.md#try-a-journey)
    [nested](../docs/README.md#use-the-globe) [root](/README.md)
    <img src="missing.svg"> [empty](https://andikadeveloper.github.io/worlens/#read=)
  `
  assert.deepEqual(brokenLinks('docs/README.md', sample), [
    'feed-scenes.md#retired',
    '../pages/index.html',
    '/README.md',
    'missing.svg',
    'https://andikadeveloper.github.io/worlens/#read=',
  ])
  for (const [file, text] of docs) assert.deepEqual(brokenLinks(file, text), [], file)
})

test('published feed totals match the cards and distinct countries', () => {
  const countries = new Set(cards.flatMap((c) => c.countries))
  for (const name of ['README.md', 'docs/feed-catalog.md']) {
    const match = docs.get(name)?.match(/(\d+) bilingual questions covering (\d+) countries/)
    assert.deepEqual(match?.slice(1).map(Number), [cards.length, countries.size], name)
  }
})

test('story links and offline codes identify a catalog card', () => {
  const ids = new Set(cards.map((c) => c.id))
  for (const [name, text] of docs) {
    for (const [, id] of text.matchAll(/#read=([^`\s)"<>]+)/g))
      assert.ok(ids.has(id), `${name}: ${id}`)
  }
})

test('trade examples restore a real pair and alternative', () => {
  const [, , profiles, , , , products] = demo()
  const places: Record<string, { code: string }> = profiles
  const byID = new Set(Object.values(places).map((p) => p.code))
  const chains = createChains({ coreApi: { byID } })
  for (const [name, text] of docs) {
    for (const [, code] of text.matchAll(/#(trade=[^`\s)"<>]+)/g))
      assert.ok(parseTrade(new URLSearchParams(code), products, chains), `${name}: ${code}`)
  }
})
