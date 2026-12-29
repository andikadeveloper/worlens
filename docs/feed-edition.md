# Prepare a historical feed edition offline

Run the [editorial tool](../scripts/feed-edition.ts) at the repository root with the locked dependencies installed. It reads the [Community registry](../atlas/demo.mjs) and [existing cards](../packages/atlas/src/feed-catalog.ts). It writes JSON to stdout only. There is no provider request, database, account, model, tracking or automatic publication. A run on a new day is **not** new evidence.

## Find a change

```sh
node scripts/feed-edition.ts scan 2025
node scripts/feed-edition.ts draft gdp-growth IDN 2021
draft=$(node scripts/feed-edition.ts draft population IDN 2025)
printf '%s\n' "$draft"
test "$draft" = "$(node scripts/feed-edition.ts draft population IDN 2025)"
```

`scan YEAR` checks both series for IDN, PHL, JPN, ARG, SYR, IND, DEU and NGA. `draft TOPIC ISO3 YEAR` prepares one pending English/Indonesian question with the exact readings, series, map destination, source, terms, credits and review digest. Only these mapped places have explicit names and region tags in this tool. No aliases, user-supplied values, URLs or prose are accepted.

Both observations must be finite and consecutive in the same row of the [reviewed WDI snapshot](wdi.md) (2016–2025; released 16 December 2026, retrieved 26 December). A missing observation is not zero. Each question uses `history`, not `compare` (which requires a second country), a forecast or an alert. The thresholds are editorial filters, not statistical significance tests:

- `population` (`SP.POP.TOTL`): a change of at least 500,000 residents in the midyear estimates. Indonesia went from 283,487,931 in 2024 to 285,721,236 in 2025. Show millions to one decimal in each locale.
- `gdp-growth` (`NY.GDP.MKTP.KD.ZG`): a change in the annual **rate** of at least one percentage point. Indonesia's rate moved from −2.1% in 2020 to 3.7% in 2021 at display precision. Hold nonzero rates that would round to zero. A lower growth rate need not mean output fell.

## Review one exact draft

Check both translations, direction, numbers, units, years, qualifications, location, tags and map links against the source rows. Verify reuse rights and retain the Bank and provider credits, [CC BY 4.0 and dataset terms](wdi.md#redistribution-terms) and [notices](../THIRD_PARTY_NOTICES.md). Worlens selects, compares, rounds and translates the readings.

Before building the registry, the script checks the WDI file against the digest pinned by [source checks](../scripts/check-source.mjs) and compares the imported data with the JSON parsed from those same verified bytes. A stale or changed import stops the run. These checks cannot establish rights or check an external link. After any vintage, terms or template change, review the inputs again, regenerate and obtain a fresh decision. Never change a pin just to get a pass.

Only after review, supply the **reviewed** `sha256` separately, a reviewer handle (2–40 ASCII letters, digits, hyphens or underscores, starting with a letter or digit) and the actual UTC review day from retrieval through today. Do not pipe an automatically extracted digest into approval. This example rehearses the gate with a **synthetic test decision**, not editorial authorization:

```sh
printf '%s\n' "$draft" | node scripts/feed-edition.ts patch --approve d828242a333e166d9f210802206232a87b7a8b5c640dd31c2813bc10e3e35c52 test-desk 2026-12-27
```

`patch` accepts one UTF-8 JSON draft on stdin (16 KiB maximum). It rejects duplicate keys and noncanonical numbers, rebuilds the selection from the installed registry and compares the entire draft and decision digest. Edits, even with a recomputed digest, cannot introduce new text or links. The digest identifies a draft; it does not authenticate the reviewer. Keep the decision and original evidence outside the checkout. If review is withheld, stop. To correct copy, change and test the template separately, then redraft.

The result is a **proposed source change**, not a file write: `addition` is one `FeedCard` JSON object for the `originals` array (the exported `cards` also includes generated field exercises) and `earlier` supplies the matching entry for the `earlier` map in the [catalog tests](../tests/feed-catalog.test.ts). Do not include the review record in the reader. A maintainer must separately review the source diff, inventory limits, credits and both language journeys using the [catalog guide](feed-catalog.md) and [contribution checks](../CONTRIBUTING.md). Publication requires separate approval.

## Repeat safely

All commands check existing card IDs, destinations and exact titles or answers in either language. Before integration, pass staged IDs with trailing `--queued ID ...` (up to 256) on every subsequent command, including `patch`. The tool is stateless: without that list or a catalog change, the same request replays the same result. It cannot detect paraphrases, coordinate concurrent editors or decide whether another story on the same subject is worthwhile.

```sh
node scripts/feed-edition.ts scan 2025 --queued population-idn-2025
node scripts/feed-edition.ts draft population IDN 2025 --queued population-idn-2025 || test $? -eq 1
node scripts/feed-edition.ts draft gdp-growth ARG 2025 || test $? -eq 1
node scripts/feed-edition.ts draft gdp-growth IDN 2025 || test $? -eq 1
node scripts/feed-edition.ts draft gdp-growth SYR 2025 || test $? -eq 1
node scripts/feed-edition.ts draft population IDN 2026 || test $? -eq 2
printf '%s\n' "$draft" | node scripts/feed-edition.ts patch || test $? -eq 2
pnpm exec tsx --test tests/feed-edition.test.ts tests/feed-catalog.test.ts
```

A successful scan reports each outcome. A single held draft exits 1 (`duplicate`, `minor` or `insufficient`); invalid command input or refused review exits 2 without a patch. Argentina's 2025 growth route is already covered. Indonesia's 2025 growth-rate change is below threshold, Syria lacks the required pair and 2026 is outside this vintage. No scheduler, live news, replacement of existing stories or withdrawal workflow is included.
