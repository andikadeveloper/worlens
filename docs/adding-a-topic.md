# Add an annual indicator

Use this path for a numeric series about mapped countries or territories. The topic picker, globe, period controls, country readings, static directory and JSON API all read the same catalog. You don't need to edit any shared UI or add a runtime request. A route, conflict event, trade flow, new group or custom calculator needs a separate design.

## Try it without publishing data

After [local setup](../README.md#run-locally), run:

```sh
pnpm exec tsx --test tests/registry.test.ts
```

[The worked example](../tests/registry.test.ts) registers `local-density` in memory only. It's a **synthetic local topic**: a small selection of the bundled World Bank `EN.POP.DNST` observations, with the original credit, a different display unit spelling and no world series. The tests check the place and topic files, coverage, ranking rules and invalid inputs. They don't change the public packs.

For the assembled reader check, [install Chromium](../CONTRIBUTING.md#check-a-change), then run:

```sh
WORLENS_TEST_REGISTRY_BROWSER=1 pnpm exec tsx --test tests/registry.test.ts
```

The browser searches for `uji lokal`, chooses the result, checks the rankings and switches languages on phone and desktop sizes. The test serves the document from memory. It doesn't need a running site.

## Register a reviewed series

1. Verify the provider, series identifier, observation dates, units, estimates and permission to redistribute. Document the release, coverage, omissions, transformations and attribution, as in [Additional indicators](indicators.md). Update [third-party notices](../THIRD_PARTY_NOTICES.md) where required. Keep raw inputs and secrets out of the checkout.
2. Add **one** `Indicator` to `additionalIndicators` in [indicators.ts](../packages/domain/src/indicators.ts). Follow `example` in the test for the full shape. For a separate local module, explicitly import its reviewed object into this list. Don't scan directories or fetch data in the reader. Register a series in only one place; don't duplicate it in a legacy pack.
3. Check the [type and registry](../packages/domain/src/registry.ts). The build validates the public inputs even when invoked directly with Node, which strips types without checking them. Structural checks cannot verify a translation, a source's accuracy or reuse rights.

Keep `id` to 64 characters, each of `url` and `terms` to 1,024 characters, and each text field (including `code`, `source`, `credit` and each label in either language) to 2,048 characters. List at most 256 years. The registry rejects longer values rather than truncating them so the same series fits the [evidence projection](../scripts/build-evidence.mjs) and the [hosted worker's topic contract](../packages/contracts/src/index.ts).

| Field                                      | What to provide                                                                                                                                                                                                                                                                                     |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `group`                              | A permanent lowercase slug beginning with a letter, using digits and single hyphens as needed. Pick an existing group from the type. Don't repurpose a saved link or an API filename such as `trade` or `index`.                                                                                    |
| `title`, `unit`, `definition`, `scope`     | English reader text. State what is measured, the scale, the denominator if relevant, scope, exclusions and qualifications.                                                                                                                                                                          |
| `idLabels`                                 | Indonesian versions of all four fields above. Repeat unchanged symbols such as `%`. Use the same translation for shared wording: the reader matches exact text, and existing control labels take precedence. Provider names, codes and credits stay canonical.                                      |
| `source`, `code`, `url`, `credit`, `terms` | Provider and dataset, exact series ID, direct HTTPS evidence, required attribution and an HTTPS terms link. Never include credentials.                                                                                                                                                              |
| `years`, `rows`, `world`                   | Increasing four-digit year strings. Key `rows` by exact atlas place **name**, then year. Include at least one local observation. Use finite numbers, keep reported zeroes and omit unavailable keys. Use the published world series by year, or `{}`. Don't substitute a sum of the visible places. |
| `additive`, `rankable`                     | Explicitly set `additive` to `false` for rates, densities and indices. Only enable shares for comparable parts of a published total. Set `rankable: false` for non-comparable observations; a single-place indicator is never ranked.                                                               |

## Check the result

Run the focused checks above, then [the contribution checks](../CONTRIBUTING.md#check-a-change). Open `/explore/?lang=id#topic=YOUR-ID` locally. Check both languages, years, country details, missing values, comparisons and sources against the reviewed rows. Check `api/v1/index.json`, `api/v1/YOUR-ID.json`, affected `api/v1/places/` files and `topic/YOUR-ID/` in the generated directory. API rows use place **codes**, not names. Static pages remain in English; map embeds are separately curated.

For a real addition, review any changed inventory expectations and every new source path in [the source check](../scripts/check-source.mjs). Don't loosen checks or repin unrelated data. Never publish the local test topic.
