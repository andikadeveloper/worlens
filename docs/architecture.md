# Architecture decisions

## One repository, distinct trust boundaries

The primary product is an account-free learning platform with an interactive globe. Opening a downloaded file must not start a server, fetch a feed or depend on a browser extension. The optional service can fail without breaking that file. Keep a modular application, not a fleet of services.

- **Courses:** [one typed catalog](../packages/atlas/src/courses.ts) feeds the [reader](../packages/atlas/src/academy.ts) and script-free course outlines. Use stable IDs: classroom links own versioned lesson codes such as `#lesson=v1.nickel-2025-IDN`; `#lesson=foundations.straits` identifies one course lesson. Never put answers, search text or progress in a shared URL.
- **Portable reader:** the atlas consumes a compressed, dated snapshot. Code and data travel together. The public builder takes only reviewed inputs. Preserve the trusted snapshot entry point separately; never select it from a URL, ambient environment variable or directory scan.
- **Static site:** the Pages packager rebuilds the reader and directory to verify its inputs. It does not recursively publish a workspace. `/api/v1/` contains static files, not a live API. Keep the script hashes, offline budget, pinned source inventory and revision-specific credits.
- **Event demo:** the Next.js export illustrates local file import. It has a separate router and is not the globe's application shell. Its framework must not become a dependency of the reader.
- **Optional service:** run a read API and a separate writer. Validate provider input before publishing. Retain the last good publication when a refresh fails, distinguish stale from missing data and never treat a newer fetch time as a new observation. Use a disposable database for rehearsals; don't connect a development checkout to a deployed writer.

## Where a change belongs

| Area                 | Entry point                                                                                             | Boundary                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Topics and labels    | [Registry](../packages/domain/src/registry.ts)                                                          | Validate reviewed data before rendering. Keep the unit, vintage, scope and source together.                                       |
| Reader               | [Mount](../packages/atlas/src/index.ts)                                                                 | One state graph per reader. Feature factories take explicit dependencies; late references are for callbacks after initialization. |
| Shared controls      | [Design system](design-system.md)                                                                       | Tokens, controls and navigation are shared between the public and self-hosted readers.                                            |
| Directory and embeds | [Publisher](../scripts/publish-index.mjs)                                                               | Use the same catalog as the map. No database or provider fetches.                                                                 |
| API                  | [Request contracts](../packages/contracts/src/index.ts), [reader](../apps/server/src/read.ts)           | Bound queries, use a read-only transaction and return the publication generation.                                                 |
| Worker               | [Snapshot validation](../apps/worker/src/snapshot.ts), [publication](../packages/database/src/index.ts) | Validate the build, then activate a generation atomically. Keep a rollback target.                                                |
| External sources     | [Providers](providers.md)                                                                               | Fixed destinations and bounded responses. Never select providers from a reader URL.                                               |

`pnpm lint` checks [module boundaries](../scripts/boundaries.mjs) and lints the three generated readers. `COMMUNITY` and `SELF_HOSTED` labels are build controls in [the bundler](../scripts/build-atlas.mjs), not runtime permissions. The preview excludes the first block; both the preview and portable builds exclude the second. Use the supported builders, not a direct import of the entry point. Pages publishes only the verified portable build and its own offline shell.

Strict TypeScript covers the reader factories, contracts, services and registry. Start at [mount](../packages/atlas/src/index.ts) to see which dependencies a factory receives. Share data shapes through type-only imports such as [reader types](../packages/atlas/src/reader-types.ts). Keep callbacks for edition-specific features optional when the builder omits their implementation. A successful bundle does not check types: run `pnpm typecheck` separately, then exercise the built reader.

The initial single-host implementation uses versioned SQL and `pg` instead of adding an ORM and queue. A scheduled worker and a database row lock suffice for a single edition publisher. There is no distributed work queue, delivery guarantee or automatic failover. Revisit that choice before adding independently retried jobs across hosts.

## From a question to a map

1. **Build the collection.** The [catalog](../packages/atlas/src/feed-catalog.ts) combines reviewed stories with [field exercises](../packages/atlas/src/feed-fieldwork.ts). The [builder](../scripts/build-atlas.mjs) produces both the globe-first `out/explore/index.html` and the dashboard-first `out/feed/index.html`. Pages and the standalone ZIP open the learning dashboard (`#start`). `#feed` still opens visual stories and `#home` still opens the globe.
2. **Choose a story.** The [deck](../packages/atlas/src/feed-deck.ts) asks the [ranker](../packages/domain/src/feed-rank.ts) for eligible cards. For You and Following have separate positions. Following requires an explicit match. The [profile](../packages/atlas/src/feed-profile.ts) holds preferences, follows, saves and hidden IDs. Saving a browser copy is an explicit action. Session activity and guesses are not part of that copy.
3. **Render the answer.** The [slide](../packages/atlas/src/feed-slide.ts) asks the [scene](feed-scenes.md) for localized text, camera focus and readings. Keep focus separate from the correct answer: a wrong guess can center one country while the gap names another. The [map](../packages/atlas/src/feed-map.ts) uses simplified outlines during motion and redraws at full detail when it settles. A drag or key press can interrupt travel. No observation is interpolated.
4. **Update the installed reader.** The [Pages packager](../scripts/package-pages.mjs) adds the [offline shell](../scripts/offline.mjs). After all assets pass integrity checks, the new worker takes control and removes obsolete caches for its own scope. The [update client](../packages/atlas/src/offline-client.ts) waits for each visible tab to be idle before reloading it. The current history entry keeps the map position and language. A one-use session storage entry carries the tab’s feed preferences, saves and reading position across the reload and is removed on startup. Activity history, guesses and drafts stay out of this entry. The standalone HTML has no update worker. See [offline checks](offline.md#release-and-privacy-checks).

## Migration rules

Prefer one tested vertical change to two permanent implementations. Move code without changing its inputs, then compare the same routes, UI, generated records and failure cases. Only share packages for behavior with real consumers. Keep browser state per reader, inject browser capabilities at the edge, and keep calculations and data checks usable without a DOM. Don't use module cycles to coordinate navigation.

A change to the reader has four delivery checks: local HTTP, the extracted single file with networking disabled, the packaged site under its real subpath, and a service worker upgrade from the previous release. Capture the same UTC date, viewport, motion preference and locale on each side. Include 320 × 568, 390 × 844 and 1440 × 920. Compare actual routes and values, not just successful responses.

## Open source is not a data licence

Publish original implementation and documented operator inputs, not deployment history. Review each dataset, asset, transformation and attribution for its intended use. Keep restricted media, archived feeds, editorial collections, credentials, operator state and data-bearing legacy migrations outside Git. A schema describes how to load authorized material; it grants no rights over that material. Source review, public hosting, container redistribution and production cutover are separate decisions.

## Reader state

Each mounted reader owns a Redux Toolkit store for navigation, the last Globe route, story selections, evidence, interests and the library. The saved profile still contains exactly eight fields. History keeps its original handles, while DOM focus, camera drawing and in-flight gestures stay local. Each event demo mounts its own Redux provider. The standalone builder inlines the pinned library with the other browser dependencies. RTK Query and its temporary headline cache are confined to the self-hosted reader.
