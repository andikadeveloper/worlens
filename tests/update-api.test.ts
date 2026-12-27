import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const base = '/api/live/v1/updates/'
const now = Date.parse('2026-03-05T00:00:00.000Z')
const time = (hours: number) => new Date(now + hours * 3600000).toISOString()
const citation = {
  country: 'IDN',
  source: 'Example',
  credit: 'Test byline',
  terms: 'https://example.org/license',
  url: 'https://example.org/story',
  expiresAt: time(3),
}
const item = {
  ...citation,
  publishedAt: time(-3),
  headline: 'Example bulletin',
  priority: 1,
  event: 'one',
  kind: 'report',
}
async function setup() {
  const file = '../apps/server/src/updates.ts'
  assert.ok(existsSync(file.slice(3)), 'missing hosted updates route')
  const { updateApi } = (await import(file)) as typeof import('../apps/server/src/updates.ts')
  const root = await mkdtemp(join(tmpdir(), 'worlens-edition-'))
  const write = (channel: string, items: unknown[]) =>
    writeFile(
      join(root, channel + '.json'),
      JSON.stringify({ version: 1, channel, checkedAt: time(-1), items }),
    )
  const places = new Set(['IDN', 'PHL', 'JPN'])
  const read = updateApi(places, { WL_ENABLE_UPDATES: '1' }, root, root, () => now)
  const disabled = updateApi(places, {}, root, root, () => now)
  return { root, write, read, disabled }
}
test('hosted updates read only opted-in, bounded, attributed channels with no fallback to private paths', async (t) => {
  const { root, write, read, disabled } = await setup()
  t.after(() => rm(root, { recursive: true, force: true }))
  await write('brief', [item, { ...item, expiresAt: time(0) }])
  const url = base + 'brief'
  assert.equal((await disabled(url)).status, 404)
  assert.deepEqual(await read(url), {
    status: 200,
    body: { version: 1, channel: 'brief', checkedAt: time(-1), items: [item] },
  })
  for (const path of [
    'brief?',
    'brief?q=1',
    '../brief',
    '%2e%2e/brief',
    'indicators',
    'media/deadbeef',
    'brief.json',
    'leadership',
  ])
    assert.equal((await read(base + path)).status, 404, path)
  await write('brief', [{ ...item, operatorNotes: 'must not leave' }])
  assert.deepEqual(await read(url), { status: 503, body: { error: 'unavailable' } })
  await writeFile(
    join(root, 'brief.json'),
    ' '.repeat(1024 * 1024) +
      JSON.stringify({ version: 1, channel: 'brief', checkedAt: time(-1), items: [] }),
  )
  assert.equal((await read(url)).status, 503)
  await write('brief', [item])
  await rm(join(root, 'brief.json'))
  await symlink('other.json', join(root, 'brief.json'))
  await writeFile(
    join(root, 'other.json'),
    JSON.stringify({ version: 1, channel: 'brief', checkedAt: time(-1), items: [item] }),
  )
  assert.equal((await read(url)).status, 503)
})
test('a shared JPEG stays available only for its own current grant', async (t) => {
  const { root, write, read } = await setup()
  t.after(() => rm(root, { recursive: true, force: true }))
  const bytes = Buffer.from([255, 216, 255, 224, 1, 2, 255, 217])
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  await writeFile(join(root, sha256 + '.jpg'), bytes)
  const person = { ...citation, person: 'one', verifiedAt: time(-3) }
  const role = {
    ...person,
    name: 'Example Person',
    role: 'Example Office',
    verified: true,
    expiresAt: time(2),
  }
  const portrait = { ...person, approved: true, caption: 'Example portrait', sha256 }
  const otherRole = { ...role, country: 'JPN' }
  await write('leadership', [role, otherRole])
  await write('media', [portrait, { ...portrait, country: 'JPN' }])
  const manifest = (await read(base + 'media')).body as { items: { grant: string }[] }
  const [idn, jpn] = manifest.items.map((row) => base + 'media/' + row.grant)
  assert.equal((await read(idn)).status, 200)
  assert.equal((await read(jpn)).status, 200)
  await write('leadership', [otherRole])
  assert.equal((await read(idn)).status, 404)
  assert.equal((await read(jpn)).status, 200)
})
test('withdrawal and portrait eligibility are rechecked on the actual image request', async (t) => {
  const { root, write, read } = await setup()
  t.after(() => rm(root, { recursive: true, force: true }))
  const bytes = Buffer.from([255, 216, 255, 224, 1, 2, 255, 217]) // synthetic framing, not a decodable photo
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  const portrait = {
    ...citation,
    verifiedAt: time(-3),
    person: 'one',
    caption: 'Test portrait',
    approved: true,
    sha256,
  }
  const role = {
    ...citation,
    verifiedAt: time(-3),
    person: 'one',
    name: 'Example Person',
    role: 'Example title',
    verified: true,
    expiresAt: time(2),
  }
  const path = join(root, sha256 + '.jpg')
  await writeFile(path, bytes)
  await write('media', [portrait])
  await write('leadership', [role])
  const manifest = (await read(base + 'media')).body as { items: { grant: string }[] }
  const { grant } = manifest.items[0]
  assert.match(grant, /^[0-9a-f]{64}$/)
  const url = base + 'media/' + grant
  for (const invalid of [
    base + 'media/' + sha256,
    url + '?country=IDN',
    url + '/',
    base + 'brief/' + grant,
  ])
    assert.equal((await read(invalid)).status, 404)
  for (const change of [
    { verified: false },
    { expiresAt: time(0) },
    { person: 'two' },
    { country: 'PHL' },
  ]) {
    await write('leadership', [{ ...role, ...change }])
    assert.equal((await read(url)).status, 404)
  }
  await write('leadership', [role])
  assert.deepEqual((await read(base + 'media')).body, {
    version: 1,
    channel: 'media',
    checkedAt: time(-1),
    items: [{ ...portrait, expiresAt: role.expiresAt, grant }],
  })
  // The role can change between loading the manifest and requesting the JPEG.
  for (const [expiresAt, expected] of [
    [time(1), time(1)],
    [time(4), portrait.expiresAt],
  ]) {
    await write('leadership', [{ ...role, expiresAt }])
    assert.deepEqual(await read(url), {
      status: 200,
      body: { jpeg: bytes.toString('base64'), expiresAt: expected },
    })
  }
  // A new approval for the same file cannot revive an earlier card, even
  // when the role cap hides the change to the original approval deadline.
  await write('leadership', [role, { ...role, person: 'two' }])
  for (const change of [
    { credit: 'Other author' },
    { source: 'Other desk' },
    { url: 'https://example.org/new' },
    { terms: 'https://example.org/other' },
    { caption: 'New caption' },
    { person: 'two' },
    { person: null },
    { verifiedAt: time(-2) },
    { expiresAt: time(4) },
    { sha256: 'a'.repeat(64) },
  ]) {
    await write('media', [{ ...portrait, ...change }])
    const replacement = (await read(base + 'media')).body as typeof manifest
    assert.notEqual(replacement.items[0].grant, grant, JSON.stringify(change))
    assert.equal((await read(url)).status, 404, JSON.stringify(change))
  }
  await write('media', [{ ...portrait, grant }])
  assert.equal((await read(url)).status, 503)
  await write('media', [Object.fromEntries(Object.entries(portrait).reverse())])
  assert.equal((await read(url)).status, 200)
  await writeFile(path, Buffer.concat([bytes, bytes]))
  assert.equal((await read(url)).status, 503)
  await writeFile(path, bytes)
  await write('media', [])
  assert.equal((await read(url)).status, 404)
})
test('direct publication rejects noncanonical JSON numbers before conversion can round them', async (t) => {
  const { root, write, read } = await setup()
  t.after(() => rm(root, { recursive: true, force: true }))
  await write('brief', [item])
  assert.equal((await read(base + 'brief')).status, 200)
  const data = JSON.stringify({
    version: 1,
    channel: 'brief',
    checkedAt: time(-1),
    items: [item],
  }).replace('"priority":1', '"priority":1.00000000000000001')
  await writeFile(join(root, 'brief.json'), data)
  assert.equal((await read(base + 'brief')).status, 503)
})
