# Wars, armed conflicts and battle-related deaths, 2021–2025

**These are annual records, not a live map.** One conflict can link to several governments. The map shows the governments that UCDP treats as primary parties, not where people were killed.[2]

## What the numbers mean

- **State-based armed conflicts** are disputes over government, territory or both, involving armed force between parties including at least one state government and at least 25 battle-related deaths in a calendar year.[2][3]
- **Wars** are the subset with at least 1,000 battle-related deaths that year (`intensity_level = 2`, not cumulative intensity). Do not add wars to the broader count.[2]
- **Estimated battle-related deaths** cover combatants and civilians killed directly in combat in those state-based conflicts, including wars. They exclude indirect deaths such as those from disease or starvation, deliberate one-sided attacks on civilians and fighting solely between non-state parties. They are neither confirmed totals nor a measure of all human losses.[3]

Worlens calculated the following annual figures from the two conflict-year files. Linked places are distinct government-side names, not a count of countries experiencing fighting.[5][6]

| Year | State-based conflicts | Linked places | Wars | Places linked to wars | Estimated deaths, all state-based conflicts | Sum of low–sum of high estimates |
| ---- | --------------------: | ------------: | ---: | --------------------: | ------------------------------------------: | -------------------------------: |
| 2021 |                    54 |            34 |    5 |                     5 |                                     199,816 |                  194,530–225,723 |
| 2022 |                    56 |            39 |    8 |                     9 |                                     284,981 |                  255,298–378,706 |
| 2023 |                    59 |            34 |    9 |                    10 |                                     138,917 |                  132,011–224,509 |
| 2024 |                    59 |            36 |   11 |                    11 |                                     155,038 |                  131,580–195,831 |
| 2025 |                    65 |            37 |   13 |                    14 |                                     153,643 |                  141,388–237,196 |

The 2025 publication reports 65 state-based conflicts and about 153,600 state-based fatalities. Its broader organized-violence total covers additional forms of violence.[8]

## Coverage and transformations

**Conflict counts.** `atlas/conflict.json` contains `wars` and `state-conflicts`. The UCDP/PRIO Armed Conflict Dataset v26.1 covers 1946–2025. The selected years contain 293 unique `(year, conflict_id)` records, 46 at war intensity. Each counts once worldwide that year. The same conflict may recur; `events` are annual records, not individual incidents.[2][5]

**Country links.** Each entry in `rows` counts that place’s linked conflict records in that year. Split only the ACD `location` field; match canonical Natural Earth names with explicit aliases and check against primary government parties on both sides. Do not include secondary supporters. For example, 2025 conflict 16099 counts once and links the United Kingdom, United States of America and Yemen. Missing links are omitted, not converted to zero or interpreted as safety.[2][5]

**Labels and dates.** `issue` translates `incompatibility` and retains `territory_name` where supplied. `a` and `b` reproduce the ACD party labels; they are not statements about sovereignty. `start` uses `start_date`, the first recorded battle death, not `start_date2` or the start of uninterrupted fighting. By `start_prec`, use the exact date for 1, month for 2, year for 3–5 and a labelled estimated year for 6. Precision 3 can mean a 30-day span rather than a calendar month.[2][5]

**World impact.** `atlas/battle-deaths.json` supplies the related `battle-deaths` reference. The UCDP Battle-Related Deaths Dataset v26.1 **conflict-level** file spans 1989–2025. The download page’s dyad description still says 1989–2023; the v26.1 codebook and the actual conflict CSV both extend through 2025.[1][3][6]

All 293 selected conflict-years match the ACD one-to-one. Sum `bd_best`, `bd_low` and `bd_high` separately into `world`, `worldLow` and `worldHigh`. The endpoints describe sums of UCDP estimates, not a confidence interval. No allocation to linked countries is possible from this file: even `battle_location` does not give the distribution of deaths. Hence `rows` is empty. The readable source note includes the annual ranges.[3][5][6]

## Attribution and reuse

Uppsala Conflict Data Program (UCDP), Department of Peace and Conflict Research, Uppsala University; for the armed conflict series, also Peace Research Institute Oslo (PRIO). UCDP licenses its datasets under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) and requests the publications below. The licence permits redistribution and adaptation, including commercial reuse. Retain appropriate credit, source and licence links, indicate changes, do not imply endorsement and impose no additional restrictions on these data.[1][4][7]

Worlens adapted **UCDP/PRIO Armed Conflict Dataset v26.1** and **UCDP Battle-Related Deaths Dataset v26.1** by selecting years and fields, translating issue codes, shortening dates, matching place names, grouping conflict records and summing estimates. The data credit is separate from the software licence. UCDP is part of and funded by DEMSCORE, national research infrastructure grant 2021-00162 from the Swedish Research Council.[1]

- **Both datasets:** Shawn Davies, Therése Pettersson and Magnus Öberg (2026). “Organized violence 1989–2025, and violent political protests.” _Journal of Peace Research_ 63(4), 705–723. [doi:10.1093/jopres/xjag046](https://doi.org/10.1093/jopres/xjag046).[1][8]
- **Armed Conflict Dataset:** Nils Petter Gleditsch, Peter Wallensteen, Mikael Eriksson, Margareta Sollenberg and Håvard Strand (2002). “Armed Conflict 1946–2001: A New Dataset.” _Journal of Peace Research_ 39(5), 615–637. [doi:10.1177/0022343302039005007](https://doi.org/10.1177/0022343302039005007).[1][2][7]
- **Codebooks:** Pettersson, T. (2026). _UCDP/PRIO Armed Conflict Dataset Codebook v26.1_ and _UCDP Battle-related Deaths Dataset Codebook v26.1_.[2][3]

## Rebuild and verify

From the project root, use Python 3.9+ (standard library) and the project’s installed `@cublya/world-atlas` 3.0.0. Alternatively pass `--atlas PATH` to its `countries-50m.json` file. No API credentials are used.

```sh
python3 scripts/refresh-conflict.py
python3 scripts/refresh-conflict.py --check
python3 tests/test_conflict.py
```

The first command downloads only the two pinned CSV ZIPs and rebuilds both JSON catalogs. The second compares bytes without writing. For an offline rebuild, supply both official archives, e.g. `--acd ucdp-prio-acd-261-csv.zip --brd ucdp-brd-conf-261-csv.zip`. Use `--out DIR` for a separate output directory. Merge both top-level catalog objects into the reader; retain `source`, `url`, `credit`, `note` and `terms`.

The script pins archive SHA-256 values, checks versions, conflict identities, annual coverage, government names, estimate ordering and intensity thresholds before emitting data. For another edition, review terms, citations, codebooks, aliases, coverage and revised historical figures before changing the pins, years or regression values. The test reads the bundled outputs offline.

## Sources

[1] https://ucdp.uu.se/downloads — UCDP Download Center
[2] https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261.pdf — UCDP/PRIO Armed Conflict Dataset Codebook v26.1
[3] https://ucdp.uu.se/downloads/brd/ucdp-brd-codebook-261.pdf — UCDP Battle-Related Deaths Codebook v26.1
[4] https://creativecommons.org/licenses/by/4.0 — Creative Commons Attribution 4.0 International
[5] https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip — UCDP/PRIO Armed Conflict Dataset v26.1 (CSV ZIP)
[6] https://ucdp.uu.se/downloads/brd/ucdp-brd-conf-261-csv.zip — UCDP Battle-Related Deaths Dataset v26.1 (conflict-level CSV ZIP)
[7] https://prio.org/data/4 — PRIO · UCDP/PRIO Armed Conflict Dataset
[8] https://api.crossref.org/works/10.1093/jopres/xjag046 — Crossref · Davies, Pettersson and Öberg (2026)
