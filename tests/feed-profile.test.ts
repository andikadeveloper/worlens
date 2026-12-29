import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as profiles from '../packages/atlas/src/feed-profile.ts'

test('full lists refuse additions but still allow removals and replacements', () => {
  const values = Array.from({ length: 256 }, (_, i) => `item-${i}`)
  const profile = { ...profiles.emptyProfile(), hidden: values }
  profiles.toggle(values, 'another')
  assert.equal(values.includes('another'), false)
  profiles.toggle(values, 'item-0')
  assert.equal(values.length, 255)
  profiles.toggle(values, 'another')
  assert.equal(values.at(-1), 'another')
  assert.deepEqual(profiles.readProfile(profile), profile)
  assert.equal(profiles.readProfile({ ...profile, hidden: [...values, 'extra'] }), null)
})

test('reject malformed preference copies and do not accept extra history or identifiers', () => {
  assert.ok('readProfile' in profiles, 'profile validator missing')
  const profile = profiles.emptyProfile()
  profile.topics.push('resources')
  profile.countries.push('IDN')
  profile.following.push('IDN', 'region-southeast-asia', 's'.repeat(96))
  profile.saved.push('x'.repeat(96))
  assert.deepEqual(profiles.readProfile(JSON.parse(JSON.stringify(profile))), profile)
  for (const invalid of [
    null,
    [],
    {},
    { ...profile, level: 'moderator' },
    { ...profile, following: ['<script>'] },
    { ...profile, following: ['MixedCase'] },
    { ...profile, saved: ['s'.repeat(97)] },
    { ...profile, countries: ['IDN', 'IDN'] },
    { ...profile, countries: ['foo'] },
    { ...profile, formats: [true] },
    { ...profile, history: [] },
    { ...profile, topics: ['x'.repeat(1000)] },
  ])
    assert.equal(profiles.readProfile(invalid), null)
})
