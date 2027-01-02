// Guardrail for accidental additions to the source repository. Not a rights determination.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
const allowed = new Set(
  `.github/dependabot.yml
packages/atlas/src/redux-vendor.ts
packages/atlas/src/reader-state.ts
packages/domain/src/progression.ts
packages/domain/src/rank-challenge.ts
packages/atlas/src/story-cases.ts
packages/atlas/src/geopolitics.ts
packages/atlas/src/learning.ts
packages/atlas/src/learning-copy.ts
packages/atlas/src/visual-series.ts
packages/atlas/src/visual-scenes.ts
tests/visual-series.spec.ts
packages/atlas/src/reading-panels.ts
packages/atlas/src/curriculum.ts
packages/atlas/src/level-story.ts
tests/rollout.test.ts
tests/rollout.spec.ts
tests/progression.test.ts
tests/progression.spec.ts
packages/atlas/src/offline-client.ts
packages/atlas/src/news.ts
packages/domain/src/news.ts
packages/providers/src/gdelt.ts
tests/providers/gdelt.test.ts
tests/reader-state.test.ts
.github/workflows/verify.yml
.github/workflows/pages.yml
apps/server/src/account-db.ts
apps/server/src/account-schema.ts
apps/server/src/accounts.ts
atlas/stream.css
atlas/academy.css
atlas/review.css
atlas/briefing.css
packages/atlas/src/strategic.ts
packages/atlas/src/strategic-data.ts
packages/atlas/src/foundations-a.ts
packages/atlas/src/foundations-b.ts
packages/atlas/src/history-courses.ts
packages/atlas/src/region-courses.ts
packages/atlas/src/strategy-courses.ts
tests/history-courses.test.ts
tests/region-courses.test.ts
tests/strategy-courses.test.ts
packages/atlas/src/briefing.ts
packages/atlas/src/briefing-data.ts
packages/atlas/src/narration.ts
packages/atlas/src/course-progress.ts
packages/atlas/src/course-review.ts
tests/strategic.spec.ts
tests/briefing.spec.ts
tests/foundations-a.test.ts
tests/foundations-b.test.ts
tests/course-progress.test.ts
tests/course-review.spec.ts
tests/recommendations.spec.ts
packages/atlas/src/academy.ts
packages/atlas/src/course-cover.ts
packages/atlas/src/course-types.ts
packages/atlas/src/courses.ts
tests/academy.spec.ts
tests/home-dashboard.spec.ts
tests/learn-shelf.spec.ts
tests/course-directory.test.ts
docs/accounts.md
docs/feed-catalog.md
docs/feed-desk.md
docs/feed-pilot.md
docs/feed-experiment.md
docs/feed-scenes.md
docs/feed-edition.md
docs/feed-ranking.md
docs/feed-today.md
packages/atlas/src/editorial.ts
packages/atlas/src/feed-catalog.ts
packages/atlas/src/feed-fieldwork.ts
packages/atlas/src/feed-deck.ts
packages/atlas/src/feed-library.ts
packages/atlas/src/feed-profile.ts
packages/atlas/src/feed-map.ts
packages/atlas/src/feed-motion.ts
packages/atlas/src/feed-pilot.ts
packages/atlas/src/feed-scenes.ts
packages/atlas/src/feed-slide.ts
packages/atlas/src/feed-sync.ts
packages/atlas/src/feed-today.ts
packages/atlas/src/feed-daily.ts
packages/atlas/src/stream.ts
packages/domain/src/feed-rank.ts
scripts/feed-experiment.ts
scripts/feed-desk.ts
scripts/feed-edition.ts
tests/accounts.test.ts
tests/feed-brief.spec.ts
tests/feed-daily.spec.ts
tests/feed-catalog.test.ts
tests/feed-desk.test.ts
tests/feed-pilot.spec.ts
tests/feed-controls.spec.ts
tests/feed-entry.spec.ts
tests/feed-flow.spec.ts
tests/feed-scenes.test.ts
tests/feed-edition.test.ts
tests/feed-experiment.test.ts
tests/feed-profile.test.ts
tests/feed-rank.test.ts
tests/feed-scroll.spec.ts
tests/feed-sync.spec.ts
tests/feed-today.test.ts
tests/stream.spec.ts
tests/feed-modes.test.ts
apps/server/package.json
apps/server/src/updates.ts
apps/worker/src/indicators.ts
atlas/updates.css
docs/indicator-refresh.md
docs/markets.md
docs/updates.md
infrastructure/updates.compose.yaml
packages/atlas/src/daily-discovery.ts
packages/atlas/src/markets.ts
packages/atlas/src/update-cards.ts
packages/atlas/src/updates.ts
packages/contracts/src/publication.ts
packages/domain/src/updates.ts
tests/hosted/updates.mjs
tests/indicators.test.ts
tests/markets.spec.ts
tests/providers/indicators.test.ts
tests/publication.test.ts
tests/update-api.test.ts
tests/updates.spec.ts
tests/updates.test.ts
packages/atlas/src/edition.ts
packages/atlas/src/feeds.ts
tests/self-hosted.spec.ts
apps/server/src/main.ts
apps/server/src/feeds.ts
apps/server/src/evidence.ts
apps/worker/src/feeds.ts
packages/database/migrations/002-feeds.sql
infrastructure/feeds.compose.yaml
packages/atlas/src/globe-engine.ts
tests/globe-engine.test.ts
tests/hosted/evidence.test.ts
tests/hosted/feeds.test.ts
scripts/build-evidence.mjs
docs/feed-operations.md
docs/evidence-api.md
docs/editions.md
docs/operations.md
scripts/backup.ts
tests/backup.test.ts
apps/server/src/policy.ts
apps/server/src/read.ts
apps/worker/package.json
apps/worker/src/main.ts
apps/worker/src/snapshot.ts
packages/contracts/package.json
packages/contracts/src/index.ts
packages/database/package.json
packages/database/src/index.ts
packages/database/migrations/001-publications.sql
packages/database/migrations/apply.sql
infrastructure/Dockerfile
infrastructure/Dockerfile.dockerignore
tests/hosted/integration.mjs
tests/hosted/publication.ts
tests/hosted/request.test.ts
tests/hosted/snapshot.test.ts
compose.yaml
docs/self-hosting.md
packages/providers/package.json
packages/providers/src/snapshot.ts
packages/providers/src/http.ts
packages/providers/src/usgs.ts
packages/providers/src/reporting.ts
packages/providers/src/index.ts
packages/providers/src/world-bank.ts
packages/providers/src/validation.ts
docs/providers.md
tests/providers/providers.test.ts
packages/domain/package.json
packages/domain/src/index.ts
packages/domain/src/registry.ts
packages/domain/src/indicators.ts
docs/adding-a-topic.md
tests/registry.test.ts
packages/ui/package.json
packages/ui/controls.css
packages/ui/navigation.css
packages/ui/select.css
packages/ui/tokens.css
docs/design-system.md
tests/design.spec.ts
packages/atlas/src/fieldbook.ts
packages/atlas/src/connections.ts
packages/atlas/src/trade.ts
atlas/flows.json
atlas/indicators.json
atlas/places.json
packages/atlas/src/language.ts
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
packages/atlas/src/chains.ts
atlas/study.css
packages/atlas/src/study.ts
atlas/time.css
packages/atlas/src/time.ts
packages/atlas/src/eras.ts
atlas/eras.css
atlas/eras.json
docs/eras.md
scripts/eras.py
tests/eras.spec.ts
tests/test_eras.py
packages/atlas/src/stories.ts
atlas/stories.css
docs/stories.md
tests/stories.spec.ts
packages/atlas/src/play.ts
atlas/play.css
tests/play.spec.ts
packages/atlas/src/network.ts
atlas/network.css
tests/network.spec.ts
packages/atlas/src/classroom.ts
atlas/classroom.css
docs/classroom.md
tests/classroom.spec.ts
docs/chains.md
docs/offline.md
docs/roadmap.md
scripts/release.mjs
tests/release.test.ts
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
packages/atlas/src/journeys.ts
docs/journeys.md
tests/journeys.spec.ts
atlas/battle-deaths.json
atlas/conflict.json
atlas/discover.css
packages/atlas/src/discover.ts
packages/atlas/src/watch-comparison.ts
tests/watch-comparison.test.ts
packages/atlas/src/navigation.ts
atlas/navigation.css
atlas/workspace.css
tests/atlas-layout.spec.ts
tests/living.spec.ts
tests/living-globe.spec.ts
tests/living-hubs.spec.ts
tests/living-reader.spec.ts
tests/navigation.spec.ts
tests/open-section.ts
atlas/detail.css
packages/atlas/src/detail.ts
tests/detail.spec.ts
tests/play-page.spec.ts
packages/atlas/src/learn.ts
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
CHANGELOG.md
CONTRIBUTING.md
DESIGN.md
LICENSE
NOTICE
README.md
SECURITY.md
THIRD_PARTY_NOTICES.md
eslint.config.mjs
apps/web/next.config.mjs
apps/web/package.json
apps/web/tsconfig.json
packages/atlas/package.json
docs/architecture.md
tests/workspace.test.ts
package.json
playwright.config.ts
pnpm-lock.yaml
pnpm-workspace.yaml
scripts/check-source.mjs
scripts/serve.mjs
scripts/dev.mjs
scripts/boundaries.mjs
apps/web/src/app/layout.tsx
apps/web/src/app/page.tsx
apps/web/src/components/SearchGlass.tsx
apps/web/src/components/useModal.ts
apps/web/src/features/AtlasShell.tsx
apps/web/src/features/finder/Finder.tsx
apps/web/src/features/finder/find.js
apps/web/src/features/finder/finder.css
apps/web/src/features/globe/GlobeLayer.tsx
apps/web/src/features/globe/anchors.js
apps/web/src/features/globe/geometry.ts
apps/web/src/features/globe/labels.ts
apps/web/src/lib/demo.json
apps/web/src/lib/pack.ts
apps/web/src/lib/places.ts
apps/web/src/styles/atlas.css
tests/app.spec.ts
tests/atlas.test.ts
tests/distribution.test.ts
tests/docs.test.ts
tests/pack.test.ts
tests/source.test.ts
atlas/README.md
atlas/access.html
atlas/atlas.css
packages/atlas/src/atlas.ts
packages/atlas/src/atlas-types.ts
packages/atlas/src/explore-types.ts
tests/typed-activities.test.ts
tests/typed-atlas.test.ts
tests/typed-commercial.test.ts
tests/typed-discover.test.ts
tests/typed-explore.test.ts
tests/typed-motion.test.ts
tests/typed-reader.test.ts
tests/typed-teaching.test.ts
packages/atlas/src/calculator.ts
packages/atlas/src/compare.ts
packages/atlas/src/core.ts
atlas/crude.json
atlas/demo.mjs
atlas/explain.css
packages/atlas/src/explain.ts
packages/atlas/src/explore.ts
packages/atlas/src/facts.ts
packages/atlas/src/globe.ts
atlas/imprint.svg
packages/atlas/src/meaning.ts
atlas/page.html
packages/atlas/src/reader.ts
packages/atlas/src/reader-types.ts
tests/reader-types.test.ts
packages/atlas/src/reporting.ts
packages/atlas/src/summary.ts
scripts/build-atlas.mjs
scripts/lint-atlas.mjs
scripts/preview.mjs
tests/preview.test.ts
tests/topics.spec.ts
tests/topics.test.ts
tsconfig.json
packages/atlas/src/index.ts
packages/atlas/src/locale.ts
packages/atlas/src/routes.ts
tests/modules.test.ts`.split('\n'),
)
export const sourceFiles = Object.freeze([...allowed])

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
    name === 'apps/web/src/lib/demo.json' &&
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
