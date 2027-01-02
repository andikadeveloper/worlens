import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { buildAtlas, buildHostedAtlas, feedFirst } from '../scripts/build-atlas.mjs'

test('private preview contains no Community cards and portable readers have no account or update channels', () => {
  const preview = buildAtlas(gzipSync('{}'))
  const classic = buildAtlas()
  const feed = feedFirst(classic)
  const hosted = buildHostedAtlas()
  for (const tag of [
    'Geopolitics Foundations',
    'data-mark-lesson',
    'worlens.courses.1',
    'indonesia-nickel',
    'hormuz-week',
    'Who pumped more crude?',
    'data-apply',
    'worlens.feed.copy.1',
  ]) {
    assert(!preview.includes(tag), `Preview unexpectedly contains ${tag}`)
    for (const output of [classic, feed, hosted]) assert(output.includes(tag), tag)
  }
  for (const tag of [
    '/api/live/v1/news',
    '/api/live/v1/',
    '/api/account/v1/',
    '/account/login',
    'data-check-account',
  ]) {
    for (const output of [classic, feed, preview]) assert(!output.includes(tag), tag)
    assert(hosted.includes(tag), tag)
  }
  assert(feed.includes('<body data-start="feed">'))
})
