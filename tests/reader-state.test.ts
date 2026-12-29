import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createReaderStore,
  navigation,
  globe,
  stories,
  library,
  preferences,
} from '../packages/atlas/src/reader-state.ts'
test('reader state is independent per mount, serializable and resettable', () => {
  const first = createReaderStore(),
    other = createReaderStore()
  first.dispatch(navigation.actions.toggle())
  first.dispatch(globe.actions.park('#topic=oil&year=2025'))
  first.dispatch(stories.actions.select({ id: 'hormuz-week', index: 1 }))
  first.dispatch(library.actions.saved(['hormuz-week']))
  first.dispatch(preferences.actions.language('id'))
  const s = first.getState()
  assert.equal(s.navigation.collapsed, true)
  assert.equal(s.globe.lastMap, '#topic=oil&year=2025')
  assert.equal(s.stories.selections['hormuz-week'], 1)
  assert.deepEqual(s.library.saved, ['hormuz-week'])
  assert.equal(s.preferences.language, 'id')
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s)
  assert.deepEqual(other.getState().library.saved, [])
  assert.equal(other.getState().navigation.collapsed, false)
  first.dispatch(stories.actions.clear())
  assert.deepEqual(first.getState().stories.selections, {})
})
