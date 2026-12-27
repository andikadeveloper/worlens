# Self-hosted evidence API · v1

This optional reader serves a **historical Community Edition**. It uses the same reviewed [demo](../atlas/demo.mjs) as the globe. It is not a feed, a copy of an operator database, or a claim that other servers use these response shapes. No provider requests, accounts or database are needed to build or read this bundle.

## Build and serve

`pnpm build` runs [the offline projection](../scripts/build-evidence.mjs) and writes `out/evidence/v1.json` by atomic rename. Run `pnpm test:hosted` to check it against the public data. The [server](../apps/server/src/evidence.ts) loads this read-only file once, before listening. The Docker context admits the generated file but no input packs. There is no request-time file access here. Do not copy the bundle into Pages or expose it as a static asset.

Use a trusted build tree. The loader rejects symlinks in the two output directories and final file, non-regular files and files over 4 MiB. It is not a signature verifier or an importer for arbitrary JSON. Rebuild and restart with the matching edition; a database refresh or rollback does not change this data.

Try these on a [local installation](self-hosting.md):

```sh
curl -fsS 'http://127.0.0.1:3080/api/v1/history?country=IDN'
curl -fsS 'http://127.0.0.1:3080/api/v1/trade?country=IDN&product=ferronickel&year=2024'
```

Requests are limited to 2,048 characters. Expect 400 for bad filters, 404 for unknown detail IDs or unsupported years and 405 for unsupported methods.

## Requests

Use GET or HEAD. Start at `/api/v1/evidence`. Successful responses include `version: 1` and `historical: true`. Lists are complete, not paginated. These extensionless routes leave `/api/v1/*.json` and `/api/v1/places/*.json` untouched. Except for the `countries`, `topics` and `sources` collections, the same suffixes work under `/api/live/v1/`. The existing live collections, observations and freshness remain database operations. No database generation or check timestamp applies to this file.

| Under `/api/v1/`                                  | What is supplied                                                                                                                                                                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `evidence`                                        | Topic metadata, product and track IDs, numeric coverage.                                                                                                                                                                                                         |
| `countries`                                       | `items`: atlas IDs, names and URL slugs. Use the returned values rather than guessing a slug.                                                                                                                                                                    |
| `profile?country=IDN` or `countries/indonesia`    | `profile`: outline description and Natural Earth attribution. `archive`: public geographic and historical fields, sources, milestones and reported office starts. `available`: whether this edition has linked records, not an assessment of present conditions. |
| `history?country=IDN` or `countries/IDN/history`  | `milestones` with original year labels, text, supplied translations and source URLs; archive `sources`.                                                                                                                                                          |
| `countries/IDN/indicators`                        | `items` with each supplied numeric series, unit, source and dated `values`. Both profile operations and this operation accept `attribution=full`; attribution is always included.                                                                                |
| `topics` or `sources`                             | `items`: topic metadata including definitions and supplied credit, terms and qualifications. Optional `id=oil`.                                                                                                                                                  |
| `topics/oil`                                      | `rows` by atlas ID and year, separate `world` values and supplied bounds, notes and optional historical `track`. Also try `topics/earthquakes`, `topics/routes`, `topics/wars`, `topics/state-conflicts` and `topics/battle-deaths`.                             |
| `tracks/population`                               | Separate `track` with series code, ordered years and matching arrays per place. See [units, dates and sources](eras.md).                                                                                                                                         |
| `trade?country=IDN&product=ferronickel&year=2024` | `products`: provisional current USD FOB estimates. All three filters are optional. A country filters the directed edges, not the all-partner denominators.                                                                                                       |
| `routes?country=IDN`                              | Optional country. `passages` and linked coastal `rows`, with the source period. Lines are schematic, not observed traffic or navigation instructions.                                                                                                            |
| `conflicts?country=GBR&year=2025`                 | Optional country and year select `events` by conflict-year and primary government side. `years` describes the source edition. Only unscoped-by-country responses include the complete worldwide `deaths` series with bounds.                                     |

`countries/{id}/trade`, `countries/{id}/routes` and `countries/{id}/conflicts` are equivalent to setting `country` once. Country selectors take a three-letter uppercase atlas ID or the listed lowercase slug. Use literal ASCII selectors, no escapes, duplicate keys, blank values or additional parameters. Empty lists, absent keys and historical `null` cells mean unavailable, never zero. An actual numeric `0` is supplied data. Read citations as text and retain [credits and reuse terms](../THIRD_PARTY_NOTICES.md).

`sourceGuide` is relative to the source repository. For example, `docs/eras.md` refers to [the historical series guide](eras.md), not a route on the API server.

## Coverage in this edition

- [Profiles](places.md): 239 mapped identities, 244 archive source entries and 315 milestones. Region and terrain cover all 239. Resources cover 231, industries 227, capital 223, government and relations 219 each, `why` 41 and developments one. Only Indonesia supplies localized archive fields. The 266 office entries across 184 places are **reported start dates, not a current officeholder list**. Missing entries do not establish vacancies.
- 50 numeric topics: 49,734 local readings across 223 places, including 3,932 recorded zeroes, and 277 independently supplied world readings. The five long-term tracks contain 12,797 non-null cells; periods overlap the catalog, so do not add them to the catalog count. Two text topics supply 18 selected earthquake notes for 11 places and three passages linked to four places. No numeric earthquake incidence or cargo series is implied.
- [Trade](flows.md): 18 products, 31 distinct HS subheadings, 20,211 exporter–importer edges, 219 buyers and 190 sellers in 2024. Each edge is `[exporter, importer, USD]`. Use `imports[importer]` or `exports[exporter]` for the same product, including unmapped partners. Value shares do not measure physical dependence or shipping paths.
- [Conflict](conflict.md): 293 state-based conflict-years during 2021–2025 across 44 linked places, **including** 46 war-intensity records. Governments are not fighting locations. No national casualty allocation, live incident feed or safety assessment is supplied.

This edition supplies no private collections, photographs, live news, verified current leadership, current crisis scores or operator-only details. No missing material is synthesized. See [self-hosting](self-hosting.md) for the separate database API and its operational limits.
