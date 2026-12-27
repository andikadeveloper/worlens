import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'

const now = Date.parse('2026-03-05T00:00:00.000Z')
const time = (hours: number) => new Date(now + hours * 3600000).toISOString()
const citation = {
  source: 'Example Desk',
  url: 'https://example.org/a',
  credit: 'Test author',
  terms: 'https://example.org/terms',
  country: 'IDN',
  expiresAt: time(18),
}
const story = {
  ...citation,
  headline: 'Example bulletin',
  publishedAt: time(-2),
  kind: 'report' as const,
  event: 'one',
  priority: 1,
}
const pack = (items: unknown[]) => ({ version: 1, channel: 'brief', checkedAt: time(-1), items })
const places = new Set(['IDN', 'PHL', 'GBR'])
const leader = {
  ...citation,
  verifiedAt: time(-5),
  name: 'Example Person',
  role: 'Head of government',
  person: 'example-1',
  verified: true,
}
const photo = {
  ...citation,
  verifiedAt: time(-5),
  person: 'example-1',
  caption: 'Example portrait',
  sha256: 'f'.repeat(64),
  approved: true,
}
const assessment = {
  ...citation,
  assessedAt: time(-7),
  crisis: 'Illustrative assessment',
  severity: null,
}
test('office, media and humanitarian checks expire independently; an unscored crisis stays unscored', async () => {
  const { readUpdate } = await updates()
  const read = (channel: string, items: unknown[]) =>
    readUpdate(channel, { ...pack(items), channel }, places, now).items
  assert.deepEqual(
    read('leadership', [leader, { ...leader, verified: false }, { ...leader, expiresAt: time(0) }]),
    [leader],
  )
  assert.deepEqual(
    read('media', [photo, { ...photo, approved: false }, { ...photo, expiresAt: time(0) }]),
    [photo],
  )
  assert.deepEqual(read('media', [{ ...photo, person: null }]), [{ ...photo, person: null }])
  assert.deepEqual(read('conditions', [assessment]), [assessment])
  assert.throws(() => read('leadership', [{ ...leader, verifiedAt: time(1) }]), /Invalid update/)
  assert.throws(() => read('media', [{ ...photo, sha256: '../image' }]), /Invalid update/)
  assert.throws(() => read('conditions', [{ ...assessment, severity: 0 }]), /Invalid update/)
  assert.throws(
    () => read('conditions', [{ ...assessment, severity: 'low', assessedAt: time(-6000) }]),
    /Invalid update/,
  )
  assert.throws(() => read('unlisted', []), /Invalid update/)
})
async function updates() {
  const path = '../packages/domain/src/updates.ts'
  assert.ok(existsSync(path.slice(3)), 'missing hosted update validator')
  return import(path) as Promise<typeof import('../packages/domain/src/updates.ts')>
}

test('World Brief ranks unique developments and places without silently discarding the other reports', async () => {
  const { readUpdate, brief } = await updates()
  const other = {
    ...story,
    url: 'https://example.org/b',
    headline: 'Second item',
    priority: 3,
    event: 'two',
  }
  const ph = {
    ...story,
    country: 'PHL',
    url: 'https://example.org/c',
    headline: 'Third',
    event: 'three',
  }
  const expired = { ...ph, country: 'GBR', expiresAt: time(0) }
  const result = readUpdate('brief', pack([story, other, ph, expired]), places, now)
  assert.equal(result.channel, 'brief')
  if (result.channel !== 'brief') throw Error('wrong channel')
  assert.equal(result.items.length, 3)
  assert.deepEqual(brief(result.items), [other, ph])
  assert.deepEqual(brief([other, { ...ph, event: 'two' }]), [other])
  assert.deepEqual(brief([other, { ...ph, headline: '  second ITEM' }]), [other])
  assert.deepEqual(brief([other, { ...ph, url: other.url + '#a' }]), [other])
  assert.equal(readUpdate('brief', pack([story]), places, now + 19 * 3600000).items.length, 0)
  for (const field of [
    { url: 'javascript:alert(1)' },
    { terms: 'https://user@example.org' },
    { priority: 4 },
    { country: 'ZZZ' },
    { body: 'not public' },
    { headline: ' ' },
    { publishedAt: time(0) },
    { publishedAt: time(-200) },
    { expiresAt: time(200) },
    { kind: 'advert' },
  ]) {
    assert.throws(
      () => readUpdate('brief', pack([{ ...story, ...field }]), places, now),
      /Invalid update/,
    )
  }
})
test('World Brief compares canonical destinations only for top picks and keeps distinct queries', async () => {
  const { readUpdate, brief } = await updates()
  const lead = { ...story, priority: 3, url: 'https://EXAMPLE.org:443/bulletin#lead' }
  const duplicate = {
    ...story,
    country: 'PHL',
    headline: 'Second report',
    event: 'two',
    url: 'https://example.org/bulletin',
  }
  const dotted = {
    ...story,
    country: 'GBR',
    headline: 'Third report',
    event: 'three',
    url: 'https://example.org/archive/../bulletin#detail',
  }
  const morning = { ...duplicate, url: 'https://example.org/bulletin?edition=am' }
  const evening = { ...dotted, url: 'https://example.org/bulletin?edition=pm' }
  const reports = [duplicate, dotted, lead, morning, evening]
  const result = readUpdate('brief', pack(structuredClone(reports)), places, now)
  if (result.channel !== 'brief') throw Error('wrong channel')
  assert.deepEqual(brief(result.items), [lead, morning, evening])
  assert.deepEqual(result.items, reports)
})
test('Rate changes require consecutive dates and the same instrument; preserve negative levels and tiny macro values', async () => {
  const { readUpdate, lastMove } = await updates()
  const rates = {
    ...citation,
    instrument: 'Example deposit rate',
    history: [
      ['2026-03-02', -2500],
      ['2026-03-03', 0],
      ['2026-03-04', 0],
    ],
  }
  const read = (channel: string, row: unknown) =>
    readUpdate(channel, { ...pack([row]), channel }, places, now)
  const data = read('rates', rates)
  if (data.channel !== 'rates') throw Error('missing rates')
  assert.deepEqual(lastMove(data.items[0]), { date: '2026-03-03', basisPoints: 25 })
  assert.equal(
    lastMove({
      ...data.items[0],
      history: [
        ['2026-03-02', -2500],
        ['2026-03-04', 0],
      ],
    }),
    null,
  )
  for (const row of [
    [['2026-02-31', 0]],
    [['2026-03-05', 0]],
    [['2026-03-01', 1.5]],
    [...rates.history, ...rates.history],
    [],
  ])
    assert.throws(() => read('rates', { ...rates, history: row }), /Invalid update/)
  const macro = {
    ...citation,
    sourceAt: time(-12),
    year: 2025,
    value: -0.000002,
    status: null,
    indicator: 'NY.GDP.MKTP.KD.ZG',
  }
  assert.deepEqual(read('indicators', macro).items, [macro])
  for (const field of [
    { year: 2027 },
    { indicator: 'FAKE' },
    { value: '1' },
    { indicator: 'SP.DYN.LE00.IN' },
  ])
    assert.throws(() => read('indicators', { ...macro, ...field }), /Invalid update/)
})
