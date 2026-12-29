# Contributing to Worlens

Start a small branch from `main`. For a behavior change, write a failing regression test first. In the pull request, describe what changes for readers and list the checks you ran. For UI changes, include phone and desktop screenshots using bundled data. Check the same task in English and Indonesian.

If you use a coding agent, start with [AGENTS.md](AGENTS.md). If your tool doesn't load it automatically, ask it to read the file before proposing a change.

## Choose the right build

Follow [Run locally](README.md#run-locally) and the [architecture decisions](docs/architecture.md). Move previous `pages/` output outside the checkout before packaging.

- The atlas starts at [mount](packages/atlas/src/index.ts). Run `pnpm dev` and refresh `/` after edits. Keep new business rules in strict TypeScript. The template and reviewed data live in `atlas/`. `scripts/build-atlas.mjs` writes `out/explore/index.html`.
- The event demo lives in `apps/web/src/`. Use `pnpm dev:events` for this app at `/`. See the [example pack](apps/web/src/lib/demo.json), [place lookup](apps/web/src/lib/places.ts) and [pack rules](docs/event-packs.md).
- For an [annual indicator](docs/adding-a-topic.md), use `packages/domain`. For reusable [interface styles](docs/design-system.md), use `packages/ui`.
- The [self-hosted service](docs/self-hosting.md) uses `apps/server` for reads and `apps/worker` for publication. Work against a disposable database, never an existing installation. Keep [providers](docs/providers.md) out of browser code and normal builds.

After `pnpm build`, `pnpm start` previews the atlas at `/explore/` and the event export from `apps/web/out/` at `/`. It is not a production server. The [Pages package](docs/pages.md) targets `/worlens/` separately.

## Check a change

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:hosted
pnpm exec playwright install chromium
WORLENS_TEST_REGISTRY_BROWSER=1 pnpm exec tsx --test tests/registry.test.ts
pnpm test:e2e
pnpm audit --audit-level high
```

When editing guides, run `pnpm exec tsx --test tests/docs.test.ts` from the repository root. This also runs under `pnpm test` in CI. It checks inline relative links, Markdown section anchors, the catalog totals in the README and catalog guide, and story and trade examples against the bundled data. It does not fetch external websites or verify translations. Try changed links in both languages before submitting.

On Linux you may need `pnpm exec playwright install --with-deps chromium`. Leave loopback port 4173 free for the browser suite. For Pages changes, [package and verify the site](docs/pages.md#check-the-candidate-offline) before running the [offline checks](docs/offline.md#release-and-privacy-checks).

After staging, run `pnpm check:source`. It checks the **Git index**, not unstaged edits. It rejects missing or unexpected paths, links, binary files and changes to pinned demo and data digests. Review any inventory change explicitly. A passing check cannot establish redistribution rights or replace code and Git history review.

## Keep the public source clean

Explain the origin, terms, attribution and transformations of any proposed data change. Keep [third-party notices](THIRD_PARTY_NOTICES.md) current. Don’t submit third-party images, full feeds, private datasets, credentials, generated builds or personal packs. Keep local packs outside the checkout or in ignored `packs/`. Never force-add them.

The public build never reads operator configuration or external packs. Database schemas, worker code and adapters are source; real databases, feeds, photographs, private editorial archives and deployment history are not. Run `pnpm test:postgis` on a disposable Docker host after building and installing Chromium to exercise publication and recovery. The [optional preview](atlas/README.md) is separate. [Report sensitive issues privately](SECURITY.md).
