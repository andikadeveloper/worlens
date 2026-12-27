import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { buildSync } from 'esbuild'
import type { createGlobe } from '../packages/atlas/src/globe.ts'
import type { createNavigation } from '../packages/atlas/src/navigation.ts'
import type { createDetail } from '../packages/atlas/src/detail.ts'
import type { Place } from '../packages/atlas/src/reader-types.ts'

// Keep the motion callbacks compatible across reader builds.
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
type Expect<T extends true> = T
export type MotionContracts = [
  Expect<Equal<Parameters<ReturnType<typeof createGlobe>['moveGlobe']>, [number, number, number]>>,
  Expect<
    Equal<
      Parameters<ReturnType<typeof createNavigation>['openSection']>,
      ['learn' | 'play' | 'library']
    >
  >,
  Expect<Equal<Parameters<ReturnType<typeof createDetail>['singleMetric']>, [Place, number]>>,
]

for (const community of [true, false]) {
  test(`typed reader: ${community ? 'portable includes all three factories' : 'preview retains only the globe'}`, () => {
    const base = 'packages/atlas/src/'
    const bundle = buildSync({
      entryPoints: [base + 'index.ts'],
      platform: 'browser',
      define: { 'import.meta.community': String(community) },
      dropLabels: community ? ['SELF_HOSTED'] : ['SELF_HOSTED', 'COMMUNITY'],
      bundle: true,
      globalName: 'readerModule',
      metafile: true,
      write: false,
    })
    const [{ inputs }] = Object.values(bundle.metafile.outputs)
    for (const name of ['globe', 'navigation', 'detail']) {
      const path = base + name
      assert.ok(existsSync(path + '.ts'), `missing typed ${name} factory`)
      assert.equal(existsSync(path + '.js'), false, `stale ${name} factory`)
      assert.equal(
        (inputs[path + '.ts']?.bytesInOutput ?? 0) > 0,
        community || name === 'globe',
        name,
      )
    }
  })
}
