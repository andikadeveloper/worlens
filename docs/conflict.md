# Wars, armed conflicts and battle-related deaths, 2021–2025

Use the map to identify governments that UCDP treats as primary parties in a conflict, **not where people were killed**. One conflict can link to several governments.[2] These annual records do not show live conditions.

## Read the annual counts

A **state-based armed conflict** is a dispute over government, territory or both. It involves armed force between parties, at least one of them a state government, and at least 25 battle-related deaths in a calendar year.[2][3]

A **war** is a state-based armed conflict with at least 1,000 battle-related deaths that year (`intensity_level = 2`, not cumulative intensity). Wars already count toward the broader total. Do not add them again.[2]

**Estimated battle-related deaths** include combatants and civilians killed directly in combat in those state-based conflicts, including wars. They exclude indirect deaths from causes such as disease or starvation, deliberate one-sided attacks on civilians and fighting solely between non-state parties. These estimates are neither confirmed totals nor a measure of all human losses.[3]

Worlens calculated the figures below from the two conflict-year files. Linked places count distinct government-side names, not countries where fighting occurred.[5][6]

| Year | State-based conflicts | Linked places | Wars | Places linked to wars | Estimated deaths, all state-based conflicts | Sum of low–sum of high estimates |
| ---- | --------------------: | ------------: | ---: | --------------------: | ------------------------------------------: | -------------------------------: |
| 2021 |                    54 |            34 |    5 |                     5 |                                     199,816 |                  194,530–225,723 |
| 2022 |                    56 |            39 |    8 |                     9 |                                     284,981 |                  255,298–378,706 |
| 2023 |                    59 |            34 |    9 |                    10 |                                     138,917 |                  132,011–224,509 |
| 2024 |                    59 |            36 |   11 |                    11 |                                     155,038 |                  131,580–195,831 |
| 2025 |                    65 |            37 |   13 |                    14 |                                     153,643 |                  141,388–237,196 |

The 2026 publication reports 65 state-based conflicts and about 153,600 state-based fatalities in 2025. Its broader organized-violence total includes other forms of violence.[8]

## Trace a conflict to the annual records

`atlas/conflict.json` contains `wars` and `state-conflicts`. The UCDP/PRIO Armed Conflict Dataset (ACD) v26.1 covers 1946–2025. The selected years contain 293 unique `(year, conflict_id)` records, 46 at war intensity. Each record counts once worldwide that year. The same conflict may recur in later years. Entries in `events` represent conflict-years, not individual incidents.[2][5]

### Match primary governments

Each entry in `rows` counts a place’s linked conflict records for that year. For example, 2025 conflict 16099 counts once worldwide but links the United Kingdom, United States of America and Yemen.[2][5]

Split only the ACD `location` field. Match canonical Natural Earth names using explicit aliases and check them against the primary government parties on both sides. Exclude secondary supporters. Omit missing links rather than assigning zero or inferring safety.

### Interpret labels and start dates

`issue` translates `incompatibility` and retains `territory_name` where supplied. The fields `a` and `b` reproduce the ACD party labels without taking a position on sovereignty.

`start` uses `start_date`, the first recorded battle death. It does not use `start_date2` or indicate when uninterrupted fighting began. Use `start_prec` to choose the date precision:[2][5]

- 1: exact date.
- 2: month.
- 3–5: year. Precision 3 can mean a 30-day span rather than a calendar month.
- 6: year, explicitly labelled as an estimate.

## Check the world death estimates

`atlas/battle-deaths.json` supplies the `battle-deaths` reference. Use the **conflict-level** file from the UCDP Battle-Related Deaths Dataset v26.1, which spans 1989–2025. The download page’s dyad description still says 1989–2023. Both the v26.1 codebook and the conflict CSV extend through 2025.[1][3][6]

All 293 selected conflict-years match the ACD one-to-one. Sum `bd_best`, `bd_low` and `bd_high` separately into `world`, `worldLow` and `worldHigh`. The annual ranges in the source note show sums of UCDP estimates, not confidence intervals.[3][5][6]

Leave `rows` empty. The file cannot allocate deaths to linked countries because even `battle_location` does not give the distribution of deaths.

## Attribution and reuse

Uppsala Conflict Data Program (UCDP), Department of Peace and Conflict Research, Uppsala University; for the armed conflict series, also Peace Research Institute Oslo (PRIO). UCDP licenses its datasets under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) and requests the publications below. The licence permits redistribution and adaptation, including commercial reuse. Retain appropriate credit, source and licence links, indicate changes, do not imply endorsement and impose no additional restrictions on these data.[1][4][7]

Worlens adapted **UCDP/PRIO Armed Conflict Dataset v26.1** and **UCDP Battle-Related Deaths Dataset v26.1** by selecting years and fields, translating issue codes, shortening dates, matching place names, grouping conflict records and summing estimates. The data credit is separate from the software licence. UCDP is part of and funded by DEMSCORE, national research infrastructure grant 2021-00162 from the Swedish Research Council.[1]

### Requested citations

- **Both datasets:** Shawn Davies, Therése Pettersson and Magnus Öberg (2026). “Organized violence 1989–2025, and violent political protests.” _Journal of Peace Research_ 63(4), 705–723. [doi:10.1093/jopres/xjag046](https://doi.org/10.1093/jopres/xjag046).[1][8]
- **Armed Conflict Dataset:** Nils Petter Gleditsch, Peter Wallensteen, Mikael Eriksson, Margareta Sollenberg and Håvard Strand (2002). “Armed Conflict 1946–2001: A New Dataset.” _Journal of Peace Research_ 39(5), 615–637. [doi:10.1177/0022343302039005007](https://doi.org/10.1177/0022343302039005007).[1][2][7]
- **Codebooks:** Pettersson, T. (2026). _UCDP/PRIO Armed Conflict Dataset Codebook v26.1_ and _UCDP Battle-related Deaths Dataset Codebook v26.1_.[2][3]

## Rebuild and verify both catalogs

Run from the project root with Python 3.9+ and its standard library. Use the project’s installed `@cublya/world-atlas` 3.0.0 or pass `--atlas PATH` with the path to its `countries-50m.json` file. No API credentials are required.

The first command downloads only the two pinned CSV ZIPs and rebuilds both JSON catalogs. The second compares bytes without writing. The test reads the bundled outputs offline.

```sh
python3 scripts/refresh-conflict.py
python3 scripts/refresh-conflict.py --check
python3 tests/test_conflict.py
```

For an offline rebuild, supply both official archives, e.g. `--acd ucdp-prio-acd-261-csv.zip --brd ucdp-brd-conf-261-csv.zip`. Use `--out DIR` for a separate output directory. Merge both top-level catalog objects into the reader and retain `source`, `url`, `credit`, `note` and `terms`.

Before writing data, the script checks archive SHA-256 pins, versions, conflict identities, annual coverage, government names, estimate ordering and intensity thresholds. For another edition, review terms, citations, codebooks, aliases, coverage and revised historical figures before changing the pins, years or regression values.

## Sources

- [1] https://ucdp.uu.se/downloads — UCDP Download Center
- [2] https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261.pdf — UCDP/PRIO Armed Conflict Dataset Codebook v26.1
- [3] https://ucdp.uu.se/downloads/brd/ucdp-brd-codebook-261.pdf — UCDP Battle-Related Deaths Codebook v26.1
- [4] https://creativecommons.org/licenses/by/4.0 — Creative Commons Attribution 4.0 International
- [5] https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip — UCDP/PRIO Armed Conflict Dataset v26.1 (CSV ZIP)
- [6] https://ucdp.uu.se/downloads/brd/ucdp-brd-conf-261-csv.zip — UCDP Battle-Related Deaths Dataset v26.1 (conflict-level CSV ZIP)
- [7] https://prio.org/data/4 — PRIO · UCDP/PRIO Armed Conflict Dataset
- [8] https://api.crossref.org/works/10.1093/jopres/xjag046 — Crossref · Davies, Pettersson and Öberg (2026)
