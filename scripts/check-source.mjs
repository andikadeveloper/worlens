// Guardrail for accidental additions to the source repository. Not a rights determination.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
const allowed = new Set(
  `.github/dependabot.yml
.github/workflows/verify.yml
.gitignore
.prettierignore
.prettierrc.json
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
  if (
    name === 'atlas/crude.json' &&
    createHash('sha256').update(bytes).digest('hex') !==
      '85e8cac07e449efc9cd3756eba80121686fd8a87a032e6fbd73146a9e5691b44'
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
