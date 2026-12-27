import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { buildSync } from 'esbuild'
import type { createAtlas } from '../packages/atlas/src/atlas.ts'

type Input = Parameters<typeof createAtlas>[0]
type Shell = ReturnType<typeof createAtlas>
type Dependencies = Parameters<typeof createAtlas>[1]
type State = ReturnType<Shell['state']>
type Parsed = NonNullable<ReturnType<Shell['parse']>>

// A loose JS boundary or accidental widening must not accept these inputs.
type Reject<T extends false> = T
export type AtlasBoundaryChecks = [
  Reject<true extends Extract<Input, { sample: true }>['reportingEnabled'] ? true : false>,
  Reject<number extends Parameters<Shell['parse']>[0] ? true : false>,
  Reject<string extends State['questionDay'] ? true : false>,
  Reject<number extends Parsed['y'] ? true : false>,
  Reject<string extends Dependencies['coreApi']['mode'] ? true : false>,
  Reject<string extends Dependencies['readerApi']['filter'] ? true : false>,
  Reject<string extends Parameters<Dependencies['globeApi']['moveGlobe']>[0] ? true : false>,
]

test('all three reader modes bundle the typed atlas shell without a legacy implementation', () => {
  const base = 'packages/atlas/src/atlas'
  assert.ok(existsSync(base + '.ts'), 'missing typed atlas shell')
  assert.ok(!existsSync(base + '.js'))
  for (const [community, hosted] of [
    [true, false],
    [true, true],
    [false, false],
  ]) {
    const bundle = buildSync({
      entryPoints: ['packages/atlas/src/index.ts'],
      platform: 'browser',
      define: { 'import.meta.community': String(community) },
      dropLabels: [...(community ? [] : ['COMMUNITY']), ...(hosted ? [] : ['SELF_HOSTED'])],
      bundle: true,
      write: false,
      metafile: true,
    })
    const inputs = Object.keys(Object.values(bundle.metafile.outputs)[0].inputs)
    assert.ok(inputs.includes(base + '.ts'))
    assert.equal(
      inputs.some((path) => /\/navigation\.[jt]s$/.test(path)),
      community,
    )
    assert.equal(inputs.includes('packages/atlas/src/updates.ts'), hosted)
    assert.equal(inputs.includes('packages/atlas/src/markets.ts'), hosted)
  }
})

test('legacy selection getters admit only supported map and list values', async () => {
  const { hasListOptions, hasMapOptions } = await import('../packages/atlas/src/atlas.ts')
  for (const mode of ['output', 'share']) {
    for (const flowDir of ['buyers', 'suppliers']) assert.ok(hasMapOptions({ mode, flowDir }))
  }
  for (const filter of ['positive', 'zero', 'all', 'missing']) assert.ok(hasListOptions({ filter }))
  assert.equal(hasListOptions({ filter: 'negative' }), false)
  assert.equal(hasMapOptions({ mode: 'output', flowDir: 'exports' }), false)
  assert.equal(hasMapOptions({ mode: '', flowDir: 'buyers' }), false)
})
