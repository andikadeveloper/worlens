import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test, type TestContext } from 'node:test'
import * as d3 from 'd3-geo'

function install(t: TestContext, key: 'window' | 'navigator', value: object) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, key)
  Object.defineProperty(globalThis, key, { configurable: true, value })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, key, previous)
    else Reflect.deleteProperty(globalThis, key)
  })
}

const key = 'worlens.study.1'
const legacy = { enabled: true, interest: 'oil', steps: { population: 0, gdp: 0, oil: 3 } }
const current = {
  ...legacy,
  generation: '12345678-1234-4234-8234-123456789abc',
  play: { day: 1, streak: 1, xp: 15, stamps: [] },
}

async function activities(t: TestContext, initial: unknown) {
  for (const name of ['study', 'play']) {
    assert.ok(existsSync(`packages/atlas/src/${name}.ts`), `missing typed ${name} factory`)
    assert.ok(!existsSync(`packages/atlas/src/${name}.js`), `duplicate ${name} factory`)
  }
  const { createStudy } = await import('../packages/atlas/src/study.ts')
  const { createPlay } = await import('../packages/atlas/src/play.ts')
  const storage = new Map([[key, JSON.stringify(initial)]])
  const locks: string[] = []
  install(
    t,
    'window',
    Object.assign(new EventTarget(), {
      localStorage: {
        getItem: (name: string) => storage.get(name) ?? null,
        setItem: (name: string, value: string) => storage.set(name, value),
      },
    }),
  )
  install(t, 'navigator', {
    locks: {
      async request(name: string, fn: () => void) {
        locks.push(name)
        await Promise.resolve()
        fn()
      },
    },
  })
  function unused(): never {
    assert.fail('Unexpected UI access')
  }
  const data = { d3, sample: true, profiles: {}, catalog: {} }
  const coreApi = {
    places: [],
    byID: new Map<string, never>(),
    $: () => null,
    esc: String,
    amount: String,
  }
  const readerApi = {
    pretty: unused,
    modal: { open: false, close: unused, getBoundingClientRect: unused },
    content: { querySelectorAll: unused },
  }
  const exploreApi = {
    num: unused,
    has: unused,
    nf: unused,
    join: unused,
    link: unused,
    eyebrow: unused,
  }
  const discoverApi = { landing: false, answers: 0, rightAnswers: 0, visit: unused }
  const globeApi = { lon: 0, lat: 0, zoom: 1, invalidate: unused }
  const deps = { coreApi, readerApi, exploreApi, discoverApi }
  const late = { atlasApi: { dialog: unused, placePath: unused }, navigationApi: {}, playApi: {} }
  const studyApi = createStudy(data, { ...deps, globeApi }, late)
  const playApi = createPlay(data, { ...deps, studyApi }, late)
  studyApi.readStudy()
  return { studyApi, playApi, storage, locks }
}

test('legacy completion restores the badge but cannot authorize expanded writes', async (t) => {
  const { studyApi, storage, locks } = await activities(t, legacy)
  assert.equal(studyApi.studyState.finished, true)
  studyApi.studyState.interest = 'gdp'
  await studyApi.saveProgress()
  assert.deepEqual(locks, [])
  assert.equal(storage.get(key), JSON.stringify(legacy))
})

test('a changed copy under the same grant stops automatic saves inside the study lock', async (t) => {
  const { studyApi, storage, locks } = await activities(t, current)
  assert.equal(studyApi.studyState.play.xp, 15)
  const other = JSON.stringify({ ...current, interest: 'population' })
  studyApi.studyState.guessed = true
  const queued = studyApi.saveProgress()
  storage.set(key, other)
  await queued
  await studyApi.saveProgress()
  assert.deepEqual(locks, [key])
  assert.equal(storage.get(key), other)
})

test('invalid saved game values do not restore a badge or authorize writes', async (t) => {
  const invalid = { ...current, play: { ...current.play, xp: '15' } }
  const { studyApi, storage, locks } = await activities(t, invalid)
  assert.equal(studyApi.studyState.finished, false)
  assert.equal(studyApi.studyState.interest, null)
  await studyApi.saveProgress()
  assert.deepEqual(locks, [])
  assert.equal(storage.get(key), JSON.stringify(invalid))
})

test('friend challenges carry only the deck, never a scored day or saved progress', async (t) => {
  const { playApi } = await activities(t, current)
  const code = '#challenge=1.mix.2.000017'
  assert.deepEqual(playApi.readChallenge(code), { mode: 'mix', level: 2, seed: 17 })
  for (const bad of [
    code + '&day=17',
    code + '0',
    '#challenge=1.mix.4.000017',
    '#challenge=1.other.1.000017',
  ])
    assert.equal(playApi.readChallenge(bad), null)
})
