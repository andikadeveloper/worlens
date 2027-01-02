# Discovery cards · Community Edition

The [catalog](../packages/atlas/src/feed-catalog.ts) has 228 bilingual questions covering 105 countries. They include 60 stories and 168 historical exercises in English and Indonesian. Visual stories, Following and the daily reading list draw on the 60 stories. **Learn → Practice → Practice with atlas data** lists all 168 exercises, including the 42 timelines. Search results group exercises separately. Old reading links, practice links and bookmarks still resolve against the full catalog.

## Visual stories

All 60 [stories](../packages/atlas/src/editorial.ts) use the same IDs and underlying atlas observations. Each starts with a question or scene, pairs an observation with an explanation and ends with a specific consequence or decision. The final slide links to the reporting behind the story. Use **Evidence and sources** for the original figures, qualifications and Globe link. Both slides and citations are bundled. Visiting an external publisher requires a connection.

Readers who turn on learning get a different question at each of the six ranks for each story. Early questions ask readers to identify places, people or quantities. Later ones ask them to reason about decisions and identify evidence that could change a conclusion. Reading these prompts does not score an answer.

Open a story link and choose **Try a related case** after revealing the evidence. Each of the 60 stories has a [bilingual practice case](../packages/atlas/src/story-cases.ts) about its specific decision. These hypothetical cases earn participation XP and count in the practice report. They give no promotion credit. Keep the practice IDs stable when editing or reordering the catalog. Shared links contain no answers.

Buka tautan cerita lalu pilih **Coba kasus terkait** setelah melihat bukti. Tiap cerita punya latihan hipotetis tentang keputusan dalam cerita itu. Hasilnya masuk laporan dan memberi XP. Untuk naik peringkat, selesaikan tes pelajaran dan tantangan peringkat.

On `#read=indonesia-nickel` and `#read=hormuz-week`, change the cut or duration on the map. The next slide uses the same selection. The final Hormuz example assumes a tanker is late by the selected number of days. It illustrates how inventory affects a refinery, without predicting a real shipment.

For example, open `#read=us-saudi-oil`. The crude production comparison uses 2025 annual averages. The Yanbu sketch depicts the route in the second quarter of 2024. Its 18% refers to Saudi seaborne crude exports in that period. The sketch is illustrative and drawn out of scale. Worked examples use hypothetical figures or situations, including refinery stocks, factory invoices and trade balances. The dates and units on the comparison slide refer to the original atlas observations. The final slide labels its own time period or example.

## Check a card

- **Indonesia’s nickel:** `indonesia-nickel` opens `#topic=nickel&year=2025&country=IDN`. Compare estimated nickel content with the published, rounded world figure, not the sum of listed countries. The [nickel story](stories.md#nickel) separates mine output from reserves.
- **Strait of Hormuz:** `hormuz-week` opens `#topic=routes&year=2026&country=OMN`. The map dates the passage reference, not the oil flow. Oman has only one listed passage. The [Hormuz story](stories.md#hormuz) uses EIA Table 3 (Vortexa tanker data): the January–June 2025 daily average multiplied by seven gives the volume exposed in a hypothetical week without passage. No rerouting is assumed in that calculation. It is not a forecast of lost production.
- **Comparisons:** `countries` follows the route order: first `country`, then `vs` when present. Both must have readings in the selected year. For a change over time, the link opens the later observation; step back to the earlier year on the same layer. The five [globe stories](stories.md) are separate, optional links. Their first chapter may start in another year.

## Field exercises

The [field set](../packages/atlas/src/feed-fieldwork.ts) uses 21 existing indicators. Each has five country comparisons for the final observation year, two timelines and a higher-or-lower question. Each timeline and direction question uses the first and last years of that bundled series. The years differ by series. No interpolation or causal explanation is implied.

Try `#read=field-population-eth-jpn-2025`. Check the year, make a choice and use the evidence link to compare the two population estimates on the globe. For `#read=field-power-intensity-fin-2025`, switch years and check the unit: the measure is per kilowatt-hour, not a national total. The catalog tests check the source, link, years and rounded readings against the atlas, in display order. When adding an exercise, reject rounded ties and keep the original place order and qualifications.

## Trace three stories

Open each `#read=` code in the feed, then choose **Evidence and sources → Open in Globe**. The links use the bundled December 2026 extracts, not live conditions.

- `#read=yemen-red-sea` → **State-based armed conflicts**, Yemen, 2025. In [UCDP/PRIO v26.1](conflict.md#match-primary-governments), filter the conflict records for Yemen. Of four distinct records, 16099 links the UK, US and Yemeni governments over the Red Sea, Bab al Mandab and Gulf of Aden. Record 16470 links Israel and Yemen under “Government”. Count records, not map markers. A link identifies a primary party, not a battle location.
- `#read=chad-ethiopia-asylum` → **Refugees by place of asylum**, Chad and Ethiopia, 2023. Step back to 2022. [UNHCR via World Bank WDI](indicators.md#refugees-by-asylum-location-or-origin), `SM.POP.RHCR.EA`, counts 592,764 people in Chad and 879,598 in Ethiopia in 2022, then 1,100,921 and 979,846 respectively in 2023. The order reverses. The counts include people in refugee-like situations and cannot establish how many arrived or where they came from.
- `#read=venezuela-liquids` → **Petroleum and other liquids production**, Venezuela, 2025. Check 2020 and 2016 on the same layer. Divide the [EIA International Energy Statistics](resources.md#compare-eia-international-estimates) annual averages in thousands of barrels per day by 1,000 before rounding to two decimals. The three readings in chronological order are 2.33, 0.55 and 1.01 million barrels per day. The last estimate is less than half the first. These are not crude-only figures and do not explain the change.

## Edit and verify

1. Keep stable IDs. Write a question and a direct answer in both languages, English first. Include the period, unit and limits of the evidence. Keep the order of the readings the same in both languages. Reserve `scenario` for explicit assumptions, not predictions. Tags describe the subject of the question; they do not imply a political position or establish where fighting occurred.
2. Use the [Community build inputs](../atlas/demo.mjs), not a live replacement or a private edition. Take the label and HTTPS URL from the chosen topic. A catalog URL can lead to series metadata rather than a specific observation. Retain the reader’s source notes and the underlying provider credits; the card label alone is not the licence.
3. Add a failing check to the [catalog tests](../tests/feed-catalog.test.ts) before adding a new evidence rule. Record an earlier comparison year or a chronological list of earlier years in `earlier` and check new scales or exceptions in `figures`. Run `pnpm exec tsx --test tests/feed-catalog.test.ts`. The tests use the real route parser, match local observations by map identity, and compare the printed digits, signs, separators and order in both languages. The Hormuz baseline is a story input, not a numeric map row.
4. Review the interpretation, translation, units and caveats by hand. Open both language versions of each changed link and check the topic, year, countries and optional story. Automated checks do not verify publisher availability, causal claims or publication rights.

## Attribution and transformations

Worlens selected, rounded and translated readings, converted some units (for example, thousands of tonnes to millions of tonnes), compared dates and places, and wrote the questions and interpretations. No new dataset is bundled. Preserve [third-party notices](../THIRD_PARTY_NOTICES.md) and the original terms, provider acknowledgments and change notices:

- [USGS minerals and EIA energy series](resources.md) and [story evidence](stories.md).
- [World Bank World Development Indicators](wdi.md) and [additional indicators](indicators.md), including FAO, UNHCR via WDI, Global Findex, Ember and US Office of Management and Budget. Refugee counts are grouped by origin or asylum, never added across the two perspectives.
- [UCDP/PRIO armed conflict records](conflict.md). A government’s participation is not a location report. Wars are a subset of state-based armed conflicts. Never add the two counts.
