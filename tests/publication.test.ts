import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { updateApi } from '../apps/server/src/updates.ts'

test('the updates API rejects duplicate fields without treating quoted colons as keys', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'publication-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const file = join(root, 'rates.json')
  const path = '/api/live/v1/updates/rates'
  const checkedAt = '2025-03-01T10:00:00.000Z'
  const read = updateApi(new Set(['IDN']), { WL_ENABLE_UPDATES: '1' }, root, root, () =>
    Date.parse(checkedAt),
  )
  const row = {
    country: 'IDN',
    source: 'Example: "history": [0]',
    credit: 'Example desk',
    url: 'https://example.org/rates',
    terms: 'https://example.org/terms',
    expiresAt: '2025-03-02T00:00:00.000Z',
    instrument: 'Rate: \\',
    history: [['2025-03-01', 0]],
  }
  const edition = {
    version: 1,
    channel: 'rates',
    checkedAt,
    items: [row, { ...row, instrument: 'B' }],
  }
  const json = JSON.stringify(edition)
  await writeFile(file, json)
  assert.deepEqual(await read(path), { status: 200, body: edition })

  const invalidUtf8 = Buffer.from(json)
  invalidUtf8[invalidUtf8.indexOf('Example')] = 0xff
  for (const invalid of [
    json.replace('"history":', '"history":[],"history":'),
    json.replace('"country":', '"c\\u006funtry":"XXX","country":'),
    json.replace('"version":', '"version":1,"version":'),
    json.replace(',0]', ',1e-500]'),
    json.slice(0, -1),
    invalidUtf8,
  ]) {
    await writeFile(file, invalid)
    assert.deepEqual(await read(path), { status: 503, body: { error: 'unavailable' } })
  }
})
