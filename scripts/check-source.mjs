// Guardrail for accidental additions to the source repository. Not a rights determination.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
const allowed = new Set(
  `.github/dependabot.yml
.github/workflows/verify.yml
.github/workflows/pages.yml
atlas/fieldbook.js
atlas/connections.js
atlas/trade.js
atlas/flows.json
atlas/indicators.json
atlas/places.json
atlas/language.js
atlas/language.css
docs/README.md
docs/event-packs.md
docs/nickel.svg
tests/hubs.spec.ts
docs/flows.md
docs/indicators.md
docs/places.md
scripts/indicators.py
scripts/flows.py
scripts/places.py
atlas/chains.css
atlas/chains.js
atlas/study.css
atlas/study.js
atlas/time.css
atlas/time.js
atlas/eras.js
atlas/eras.css
atlas/eras.json
docs/eras.md
scripts/eras.py
tests/eras.spec.ts
tests/test_eras.py
atlas/stories.js
atlas/stories.css
docs/stories.md
tests/stories.spec.ts
atlas/play.js
atlas/play.css
tests/play.spec.ts
atlas/network.js
atlas/network.css
tests/network.spec.ts
atlas/classroom.js
atlas/classroom.css
docs/classroom.md
tests/classroom.spec.ts
docs/chains.md
docs/offline.md
docs/study.md
docs/time.md
scripts/offline.mjs
tests/chains.spec.ts
tests/locale.spec.ts
tests/offline.spec.ts
tests/study.spec.ts
tests/time.spec.ts
tests/first.spec.ts
tests/connected.spec.ts
tests/connections.spec.ts
tests/language.spec.ts
tests/test_indicators.py
tests/test_flows.py
tests/test_places.py
atlas/journeys.css
atlas/journeys.js
docs/journeys.md
tests/journeys.spec.ts
atlas/battle-deaths.json
atlas/conflict.json
atlas/discover.css
atlas/discover.js
atlas/navigation.js
atlas/navigation.css
atlas/workspace.css
tests/atlas-layout.spec.ts
tests/living.spec.ts
tests/living-globe.spec.ts
tests/living-hubs.spec.ts
tests/living-reader.spec.ts
tests/navigation.spec.ts
atlas/detail.css
atlas/detail.js
tests/detail.spec.ts
tests/play-page.spec.ts
atlas/learn.js
atlas/resources.json
atlas/wdi.json
docs/conflict.md
docs/pages.md
docs/resources.md
docs/wdi.md
scripts/check-pages.mjs
scripts/package-pages.mjs
scripts/publish-index.mjs
scripts/reading.mjs
tests/home.spec.ts
scripts/refresh-conflict.py
scripts/refresh-wdi.py
scripts/resources.py
tests/directory.test.ts
tests/discover.spec.ts
tests/pages.test.ts
tests/resources.test.ts
tests/test_conflict.py
tests/test_wdi.py
.gitignore
.prettierignore
.prettierrc.json
AGENTS.md
CONTRIBUTING.md
LICENSE
NOTICE
README.md
SECURITY.md
THIRD_PARTY_NOTICES.md
eslint.config.mjs
next.config.mjs
package.json
playwright.config.ts
pnpm-lock.yaml
pnpm-workspace.yaml
scripts/check-source.mjs
scripts/serve.mjs
src/app/layout.tsx
src/app/page.tsx
src/components/SearchGlass.tsx
src/components/useModal.ts
src/features/AtlasShell.tsx
src/features/finder/Finder.tsx
src/features/finder/find.js
src/features/finder/finder.css
src/features/globe/GlobeLayer.tsx
src/features/globe/anchors.js
src/features/globe/geometry.ts
src/features/globe/labels.ts
src/lib/demo.json
src/lib/pack.ts
src/lib/places.ts
src/styles/atlas.css
tests/app.spec.ts
tests/atlas.test.ts
tests/distribution.test.ts
tests/pack.test.ts
tests/source.test.ts
atlas/README.md
atlas/access.html
atlas/atlas.css
atlas/atlas.js
atlas/calculator.js
atlas/compare.js
atlas/core.js
atlas/crude.json
atlas/demo.mjs
atlas/explain.css
atlas/explain.js
atlas/explore.js
atlas/facts.js
atlas/globe.js
atlas/imprint.svg
atlas/meaning.js
atlas/page.html
atlas/reader.js
atlas/reporting.js
atlas/summary.js
scripts/build-atlas.mjs
scripts/lint-atlas.mjs
scripts/preview.mjs
tests/preview.test.ts
tests/topics.spec.ts
tests/topics.test.ts
tsconfig.json`.split('\n'),
)
export function checkEntry(name, mode, bytes) {
  if (!allowed.has(name)) throw Error(`unexpected path: ${name}`)
  if (mode !== '100644') throw Error(`unexpected mode: ${name}`)
  if (bytes.includes(0)) throw Error(`binary content: ${name}`)
  new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const packs = {
    'atlas/eras.json': '3212bc284e85812bb46b4371a07073526eb3bc97e527ce721ee2958e6dccb142',
    'atlas/flows.json': '1339a421d4c94cdc5140317aecee88b47b391284be5ae85af73d2b582ccbdffd',
    'atlas/indicators.json': 'fa8932f3bbb12448514173981ceed95180dfff86f352f0fdc401871b7489875f',
    'atlas/places.json': '92e3ef98b5fd3d5b5f058bbf4f35e9b796add50191398052e023a18bc5fab8f0',
    'atlas/resources.json': '3045641c281ce1b4424c3e23ce5837f1a44415323d8dd6bb711942de323f4d19',
    'atlas/wdi.json': 'fc71574dde20043aead1c7780c37dfd8f0496589ea78c126d8ec04feb024a915',
    'atlas/conflict.json': 'b7aa875c56978357ee33d65ec71895f2b1ea31426cee0374dd90c106ea1c5f6d',
    'atlas/battle-deaths.json': '62011d1f2f4c3ff0b720d669002e1005d19e670f60a7b0c9482d3e4f694f7dd3',
  }
  if (
    Object.hasOwn(packs, name) &&
    createHash('sha256').update(bytes).digest('hex') !== packs[name]
  )
    throw Error('public pack digest changed; verify scope and rights first')
  if (
    name === 'atlas/crude.json' &&
    createHash('sha256').update(bytes).digest('hex') !==
      'c5f181cc060c9238de83b05d2ba959d564412a3f3692962a8398704c9b5af820'
  )
    throw Error('Oil demo digest changed; verify provenance before staging')
  if (
    name === 'src/lib/demo.json' &&
    createHash('sha256').update(bytes).digest('hex') !==
      'ff3eb1040afd16ade8a9fe67913ffda9c332386c0e256860f8da8431fa506e38'
  )
    throw Error('demo digest changed; review sources before staging')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const git = (...args) =>
    execFileSync('git', args, { cwd: new URL('../', import.meta.url), maxBuffer: 2 * 1024 * 1024 })
  const staged = git('ls-files', '--stage', '-z').toString('utf8').split('\0')
  const seen = new Set()
  for (const row of staged) {
    if (!row) continue
    const match = /^(\d+) ([0-9a-f]{40,64}) 0\t([^\t\r\n]+)$/.exec(row)
    if (!match) throw Error('Unexpected or unmerged Git entry')
    const [, mode, oid, name] = match
    checkEntry(name, mode, git('cat-file', 'blob', oid))
    seen.add(name)
  }
  for (const name of allowed) if (!seen.has(name)) throw Error(`missing: ${name}`)
  console.log(`Checked ${seen.size} staged source files and the pinned demo`)
}
