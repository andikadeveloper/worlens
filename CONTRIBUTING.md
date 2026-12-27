# Contributing to Worlens

Start a small branch from `main`. For a behavior change, write a failing regression test first. In the pull request, describe what changes for readers and list the checks you ran. For UI changes, include phone and desktop screenshots using bundled data. Check the same task in English and Indonesian.

If you use a coding agent, start with [AGENTS.md](AGENTS.md). If your tool doesn't load it automatically, ask it to read the file before proposing a change.

## Choose the right build

Follow [Run locally](README.md#run-locally). Move any previous `pages/` output outside the checkout **before building**. Next.js treats it as a second router.

- The topic reader lives in `atlas/`. `scripts/build-atlas.mjs` assembles `out/explore/index.html`. Its ordered browser scripts share one scope, so lint checks them individually and together. Rebuild to see changes at `/explore/`.
- The event demo lives in `src/`. Use `pnpm dev` for this app at `/`. See the [example pack](src/lib/demo.json), [place lookup](src/lib/places.ts) and [pack rules](docs/event-packs.md).

The static export in `out/` expects an origin root. `pnpm start` is a loopback preview, not a production server. The [Pages package](docs/pages.md) targets `/worlens/` separately.

## Check a change

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm audit --audit-level high
```

On Linux you may need `pnpm exec playwright install --with-deps chromium`. Leave loopback port 4173 free for the browser suite. For Pages changes, [package and verify the site](docs/pages.md#check-the-candidate-offline) before running the [offline checks](docs/offline.md#release-and-privacy-checks).

After staging, run `pnpm check:source`. It checks the **Git index**, not unstaged edits. It rejects missing or unexpected paths, links, binary files and changes to pinned demo and data digests. Review any inventory change explicitly. A passing check cannot establish redistribution rights or replace code and Git history review.

## Keep the public source clean

Explain the origin, terms, attribution and transformations of any proposed data change. Keep [third-party notices](THIRD_PARTY_NOTICES.md) current. Don’t submit third-party images, full feeds, private datasets, credentials, generated builds or personal packs. Keep local packs outside the checkout or in ignored `packs/`. Never force-add them.

The public build never reads operator configuration or external packs. This repository excludes the hosted service’s ingestion jobs, database, news feeds, photos, historical collection and full indicator snapshot. The [optional preview](atlas/README.md) is separate. [Report sensitive issues privately](SECURITY.md).
