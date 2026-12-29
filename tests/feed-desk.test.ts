import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { closeSync, existsSync, fstatSync, mkdtempSync, openSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { desk } from '../scripts/feed-desk.ts'
import { parsePublication } from '../packages/contracts/src/publication.ts'
import { readUpdate, readUpdateResponse, brief } from '../packages/domain/src/updates.ts'

const now = Date.now()
const at = (hours: number) => new Date(now + hours * 3600000).toISOString()
const story = {
  event: 'sample-1',
  country: 'IDN',
  source: 'Example Desk',
  credit: 'Example author',
  headline: 'Synthetic bulletin for testing',
  url: 'https://example.org/news/test',
  terms: 'https://example.org/terms',
  publishedAt: at(-3),
  expiresAt: at(4),
  kind: 'report',
  priority: 1,
}
const edition = (items: unknown[], checkedAt = at(-1)) => ({
  version: 1,
  channel: 'brief',
  checkedAt,
  items,
})
const batch = (items: unknown[], previous: unknown = null) =>
  Buffer.from(JSON.stringify({ previous, current: edition(items) }))
const digest = (input: Buffer) => createHash('sha256').update(input).digest('hex')
const command = ['--permission', '--allow-fs-read=*', 'scripts/feed-desk.ts']
const cli = (input: Buffer, ...args: string[]) =>
  spawnSync(process.execPath, [...command, ...args], { input, encoding: 'utf8' })

test('only an independently pinned local review packet gets a pending queue, not a publication', () => {
  const input = batch([story])
  const result = cli(input, 'queue', '--verified', digest(input))
  assert.equal(result.status, 0, result.stderr)
  const pending: unknown = JSON.parse(result.stdout)
  assert.ok(pending && typeof pending === 'object' && 'queue' in pending)
  assert.deepEqual(pending.queue, [{ event: story.event, status: 'new' }])
  assert.doesNotMatch(result.stdout, /items|headline|publisher|example.org|Synthetic/)
  for (const args of [['queue'], ['queue', '--verified', digest(batch([]))]]) {
    const denied = cli(input, ...args)
    assert.equal(denied.status, 2)
    assert.equal(denied.stdout, '')
    assert.equal(denied.stderr, 'Feed desk refused. See docs/feed-desk.md.\n')
  }
})
const queue = (input: Buffer, clock = now) => {
  const result = desk(input, ['queue', '--verified', digest(input)], clock)
  assert.ok('queue' in result)
  return result
}
const second = {
  ...story,
  event: 'sample-2',
  url: 'https://example.org/b',
  headline: 'Another sample',
}

test('complete snapshots distinguish corrections, rechecks, withdrawal and exclusive expiry', () => {
  const previous = edition([story, second], at(-2))
  const input = batch([story, { ...second, credit: 'Corrected author' }], previous)
  const first = queue(input)
  assert.deepEqual(first.queue, [
    { event: story.event, status: 'unchanged' },
    { event: second.event, status: 'changed' },
  ])
  assert.deepEqual(queue(input), first)
  assert.deepEqual(queue(batch([story], previous)).queue, [
    { event: story.event, status: 'unchanged' },
    { event: second.event, status: 'withdrawn' },
  ])
  const late = queue(batch([story], previous), Date.parse(story.expiresAt))
  assert.deepEqual(late.queue, [
    { event: story.event, status: 'expired' },
    { event: second.event, status: 'expired' },
  ])
  assert.notEqual(late.sha256, queue(batch([story], previous)).sha256)
  for (const field of [{ publishedAt: at(-2) }, { expiresAt: at(5) }, { event: 'other' }])
    assert.throws(() => queue(batch([{ ...story, ...field }], previous)))
  assert.throws(() => queue(batch([story], edition([story], at(0)))))
})
test('validate every row, including expired and previous ones, before classifying it', () => {
  for (const field of [
    { country: 'WLD' },
    { country: 'ZZZ' },
    { country: 'idn' },
    { source: ' ' },
    { credit: '\u200b' },
    { headline: '<b>sample</b>' },
    { body: 'article' },
    { priority: 4 },
    { event: 'Bad ID' },
    { publishedAt: at(0) },
    { expiresAt: at(-1) },
    { expiresAt: at(166) },
    { publishedAt: '2026-02-30T00:00:00.000Z' },
    { source: 'GOV.UK' },
    { source: 'The Conversation' },
    { url: 'https://www.gov.uk/government/news/synthetic' },
    { url: 'https://theconversation.com/news' },
    { url: 'https://example.org/a/../b' },
    { url: 'https://example.org/a?tracking=1' },
    { url: 'https://example.org/a#part' },
    { url: 'https://example.org/%2Ftest' },
    { url: 'https://user@example.org/path' },
    { url: 'https://example.org:443/path' },
    { url: 'https://example.org/' },
    { url: 'https://127.0.0.1/test' },
    { terms: 'http://example.org/terms' },
  ]) {
    const bad = { ...second, expiresAt: at(0), ...field }
    assert.throws(() => queue(batch([story, bad])), JSON.stringify(field))
  }
  for (const field of [
    { url: story.url },
    { event: story.event },
    { headline: 'SYNTHETIC  bulletin for testing' },
  ]) {
    const duplicate = { ...second, ...field }
    assert.throws(() => queue(batch([story, duplicate])))
    assert.throws(() => queue(batch([story], edition([story, duplicate]))))
  }
  assert.throws(() => queue(batch([story], edition([{ ...story, credit: '' }]))))
})

test('reject ambiguous JSON, missing baseline, raw adapter results and oversized input', () => {
  const raw = batch([story]).toString()
  for (const bytes of [
    Buffer.from(raw.replace('"previous":null,', '')),
    Buffer.from(raw.replace('"source":', '"sour\\u0063e":"different","source":')),
    Buffer.from(raw.replace('"priority":1', '"priority":1.00000000000000001')),
    Buffer.from(raw.replace('{', '{"extra":1,')),
    Buffer.from(JSON.stringify({ records: [], cacheControl: 'no-store' })),
    Buffer.concat([Buffer.of(0xff), batch([story])]),
    Buffer.from(' '.repeat(1024 * 1024) + raw),
  ])
    assert.throws(() => queue(bytes))
})
const decision = (input: Buffer) => [
  'proposal',
  '--verified',
  digest(input),
  '--reviewed',
  queue(input).sha256,
  'test-desk',
  at(0),
]

test('a desk without read access to the place registry refuses without exposing paths', () => {
  const input = batch([story])
  const result = spawnSync(
    process.execPath,
    [
      '--permission',
      ...['node_modules', 'packages', 'scripts', 'package.json'].map((p) => '--allow-fs-read=' + p),
      'scripts/feed-desk.ts',
      'lesson',
      '--verified',
      digest(input),
      story.event,
    ],
    { input, encoding: 'utf8' },
  )
  assert.equal(result.status, 2)
  assert.equal(result.stdout, '')
  assert.equal(result.stderr, 'Feed desk refused. See docs/feed-desk.md.\n')
})

test('a pinned new report produces a private bilingual exercise, not a reader edition', () => {
  const input = batch([story])
  const args = ['lesson', '--verified', digest(input), story.event]
  const result = cli(input, ...args)
  assert.equal(result.status, 0, result.stderr)
  const lesson = desk(input, args, now)
  assert.ok('exercise' in lesson)
  assert.deepEqual(JSON.parse(result.stdout), lesson)
  assert.equal(lesson.status, 'pending')
  assert.equal(lesson.queueDigest, queue(input).sha256)
  assert.deepEqual(lesson.citation, story)
  assert.equal(lesson.profile, '#country=IDN&profile=1')
  assert.match(lesson.exercise.en.question, /IDN/)
  assert.match(lesson.exercise.id.question, /IDN/)
  assert.match(lesson.exercise.en.answer, /Report/)
  assert.match(lesson.exercise.id.answer, /Laporan/)
  assert.ok(lesson.exercise.id.answer.includes(story.publishedAt.slice(0, 10)))
  assert.throws(() => readUpdate('brief', lesson, new Set(['IDN']), now))
  assert.throws(() => desk(input, decision(input).with(4, lesson.sha256), now), /Invalid review/)
})

test('lesson drafts require a live substantive change and keep the original citation', () => {
  const previous = edition([story], at(-2))
  function draft(row: unknown, clock = now) {
    const bytes = batch(row ? [row] : [], previous)
    return desk(bytes, ['lesson', '--verified', digest(bytes), story.event], clock)
  }
  for (const edit of [
    {},
    { credit: 'Other author' },
    { priority: 2 },
    { expiresAt: at(1) },
    { headline: 'SYNTHETIC  bulletin for testing' },
  ]) {
    assert.throws(() => draft({ ...story, ...edit }), /No story change/)
  }
  assert.throws(() => draft(null), /Unavailable report/)
  assert.throws(
    () => draft({ ...story, country: 'KEN' }, Date.parse(story.expiresAt)),
    /Unavailable report/,
  )
  for (const [kind, label] of [
    ['alert', 'Peringatan'],
    ['analysis', 'Analisis'],
  ]) {
    const edited = { ...story, kind, country: 'KEN' }
    const lesson = draft(edited)
    assert.ok('exercise' in lesson)
    assert.deepEqual(lesson.citation, edited)
    assert.equal(lesson.profile, '#country=KEN&profile=1')
    assert.ok(lesson.exercise.id.answer.startsWith(label))
  }
  const bytes = batch([story])
  const args = ['lesson', '--verified', digest(bytes), story.event]
  for (const bad of [
    args.slice(0, 3),
    args.concat('publish'),
    args.with(2, digest(batch([]))),
    args.with(3, second.event),
  ])
    assert.throws(() => desk(bytes, bad, now))
})

for (const mode of ['queue', 'proposal', 'lesson']) {
  test(`${mode} refuses failed stdout`, { skip: !existsSync('/dev/full') }, (t) => {
    const input = batch([story])
    const args = mode === 'proposal' ? decision(input) : [mode, '--verified', digest(input)]
    if (mode === 'lesson') args.push(story.event)
    const ok = cli(input, ...args)
    assert.equal(ok.status, 0, ok.stderr)
    assert.equal(ok.stdout, JSON.stringify(desk(input, args, now)) + '\n')

    const full = openSync('/dev/full', 'r+')
    t.after(() => closeSync(full))
    const failed = spawnSync(process.execPath, [...command, ...args], {
      input,
      encoding: 'utf8',
      stdio: ['pipe', full, 'pipe'],
    })
    assert.equal(failed.status, 2)
    assert.equal(failed.stderr, 'Feed desk refused. See docs/feed-desk.md.\n')
  })
}

const stories = (length: number) =>
  Array.from({ length }, (_, i) => ({
    ...story,
    event: `sample-${i}`,
    headline: `${story.headline} ${i}`,
    url: `${story.url}/${i}`,
  }))

test('a large reviewed proposal reaches a pipe intact', () => {
  const items = stories(1024)
  const input = batch(items)
  const result = cli(input, ...decision(input))
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, JSON.stringify(edition(items)) + '\n')
})

test('refuse a short queue file write', { skip: process.platform !== 'linux' }, (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'feed-desk-'))
  const fd = openSync(join(dir, 'queue'), 'wx')
  t.after(() => {
    closeSync(fd)
    rmSync(dir, { recursive: true })
  })
  const input = batch(stories(32))
  const args = [process.execPath, ...command, 'queue', '--verified', digest(input)]
  const result = spawnSync('sh', ['-c', 'ulimit -f 1 && exec "$@"', 'sh', ...args], {
    input,
    encoding: 'utf8',
    stdio: ['pipe', fd, 'pipe'],
  })
  const size = fstatSync(fd).size
  assert.ok(size > 0 && size < JSON.stringify(queue(input)).length)
  assert.equal(result.status, 2)
  assert.equal(result.stderr, 'Feed desk refused. See docs/feed-desk.md.\n')
})

for (const field of ['url', 'terms']) {
  for (const length of [253, 254, 259]) {
    const prefix = `${'a'.repeat(63)}.`.repeat(3)
    const host = prefix + 'b'.repeat(length - prefix.length - '.org'.length) + '.org'
    const report = { ...story, [field]: `https://${host}/news` }
    const input = batch([report])
    const verified = digest(input)
    // Pin the expected queue independently so refusal in queue() cannot mask proposal behavior.
    const pending = { status: 'pending', verified, queue: [{ event: story.event, status: 'new' }] }
    const reviewed = digest(Buffer.from(JSON.stringify(pending)))

    test(`queue checks the full ${length}-byte DNS hostname for ${field}`, () => {
      assert.equal(host.length, length)
      if (length === 253) assert.deepEqual(queue(input), { ...pending, sha256: reviewed })
      else assert.throws(() => queue(input), /Invalid source/)
    })

    test(`reviewed proposal checks the full ${length}-byte DNS hostname for ${field}`, () => {
      const args = ['proposal', '--verified', verified, '--reviewed', reviewed, 'test-desk', at(0)]
      if (length === 253) assert.deepEqual(desk(input, args, now), edition([report]))
      else assert.throws(() => desk(input, args, now), /Invalid source/)
    })
  }
}

test('a separate decision on the exact queue yields only live rows in the reader file format', () => {
  const corrected = { ...story, headline: 'Corrected synthetic headline' }
  const expired = { ...second, expiresAt: at(-0.25) }
  const input = batch([expired, corrected], edition([story, expired], at(-2)))
  const args = decision(input)
  const output = cli(input, ...args)
  assert.equal(output.status, 0, output.stderr)
  const places = new Set(['IDN'])
  const parsed = parsePublication(Buffer.from(output.stdout))
  assert.deepEqual(parsed, edition([corrected]))
  const file = readUpdate('brief', parsed, places, now)
  const reader = readUpdateResponse('brief', file, places, now)
  assert.equal(reader.channel, 'brief')
  assert.deepEqual(brief(reader.items), [corrected])
  const withdrawal = batch([], edition([story], at(-2)))
  assert.deepEqual(desk(withdrawal, decision(withdrawal), now), edition([]))
})

for (const omitted of [false, true]) {
  test(`review must match the queue before and after a ${omitted ? 'previous' : 'current'} report expires`, () => {
    const time = (hhmm: string) => `2026-12-27T${hhmm}:00.000Z`
    const live = { ...story, publishedAt: time('11:00'), expiresAt: time('16:00') }
    const early = { ...second, publishedAt: time('11:00'), expiresAt: time('13:00') }
    const previous = omitted ? edition([early], time('12:00')) : null
    const current = edition(omitted ? [live] : [live, early], time('12:00'))
    const input = Buffer.from(JSON.stringify({ previous, current }))
    const clock = Date.parse(time('14:00'))
    const before = queue(input, Date.parse(time('12:30')))
    const after = queue(input, clock)
    assert.equal(before.queue[1].status, omitted ? 'withdrawn' : 'new')
    assert.equal(after.queue[1].status, 'expired')
    const propose = (pin: string, at: string) =>
      desk(
        input,
        ['proposal', '--verified', digest(input), '--reviewed', pin, 'test-desk', at],
        clock,
      )
    assert.throws(() => propose(before.sha256, time('12:30')), /Invalid review/)
    assert.throws(() => propose(after.sha256, time('12:30')), /Invalid review/)
    assert.deepEqual(propose(after.sha256, time('13:00')), edition([live], time('12:00')))
  })
}

test('review cannot travel across a correction, expiry, invented review date or silent empty run', () => {
  const original = batch([story, { ...second, expiresAt: at(1) }])
  const args = decision(original)
  const revised = batch([{ ...story, priority: 2 }])
  for (const bad of [
    args.slice(0, 3),
    args.concat('publish'),
    args.with(4, '0'.repeat(64)),
    args.with(5, ' '),
    args.with(6, at(-2)),
    args.with(6, at(1)),
    args.with(6, '2026-02-31'),
  ])
    assert.throws(() => desk(original, bad, now))
  assert.throws(() => desk(revised, args.with(2, digest(revised)), now))
  assert.throws(() => desk(original, args, Date.parse(at(1))))
  const stale = batch([{ ...story, expiresAt: at(0) }])
  assert.throws(() => desk(stale, decision(stale), now))
  const empty = batch([])
  assert.throws(() => desk(empty, decision(empty), now))
})
