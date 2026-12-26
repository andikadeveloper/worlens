# Globe stories · Community Edition

Choose **Globe stories** / **Cerita di globe** under **Learn** / **Belajar**. The list opens in a dialog; a story replaces the ordinary reader beside the working globe. Read the opening, change the comparison on the second page and check the interpretation on the third. **Back** revisits a choice; **More stories** returns to the list. **Exit** goes home. Drag, zoom or use the arrow keys to inspect the map. Recenter or press Home on the globe to return to the current camera. Selecting a country opens the normal atlas; browser Back returns to the story.

## Routes and privacy

The only story fragments are `#story=nickel`, `#story=hormuz`, `#story=china`, `#story=income` and `#story=population`. Append `&step=1`, `&step=2` or `&step=3` if needed. Unknown, mixed, repeated or malformed fields do not open stories. Set `?lang=id` or `?lang=en` before the fragment. The language switch retains the chapter and choice.

The choice is kept in the current history entry, not sent to a service or placed in a share link. A fresh chapter link uses the initial comparison. **Share from the beginning** includes only the hosted atlas address, language and story fragment. A downloaded file shows only the fragment; append it to the address of another copy. All chapters, charts and map data work without storage or a network. Following a source link opens the publisher separately.

## What the pictures mean

Bars start at zero and scale to the largest value in each panel. Use the printed values to compare across panels. The globe uses the named atlas layer, its dated legend and modern boundaries. Bin thresholds may change between years. Markers locate countries, not mines, factories or population centres.

- **Nickel.** Compare Indonesia’s 2025 estimated nickel content mined with the rounded world total (2,600,000 / 3,900,000 tonnes). Choose the Philippines or Australia to compare 2024 with the 2025 estimate. Then switch to reserves: the two countries’ order reverses. Reserves are not annual flows, and 2025 denotes a reporting cycle. Source: USGS, [Mineral Commodity Summaries 2026, Nickel, p. 2](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf), via `nickel` and `nickel-reserves` in the [resource pack](resources.md).
- **Hormuz.** The line marks a schematic passage, not a detour. The March 2026 map reference is distinct from the January–June 2025 average. The [EIA chokepoints analysis](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints), Table 3, based on Vortexa tanker data, is the source already used by `atlas/learn.js`. Multiply 20.9 million barrels/day by seven days and by the assumed fraction not rerouted: 146.3 million barrels at 0% rerouted, 131.67 million at 10%. Neither assumption is an estimate of pipeline capacity. No forecast of lost production, prices or shortages follows.
- **China.** The globe shows GDP, not factory locations. The two additional observations are Chinese manufacturing value added in current USD: 3,153,128,508,922.75 (2016) and 4,822,731,276,479.18 (2025), from WDI source 2, `NV.IND.MANF.CD`, release 2026-12-16.[1] Value added deducts intermediate inputs and is not adjusted for inflation.[2] Divide each value by that year’s `NY.GDP.MKTP.CD` from the [WDI pack](wdi.md) to compare 27.5% with 24.7%. Growth is `100 × (end / start − 1)` on unrounded figures. A rise in current dollars does not determine physical output growth or its causes.
- **Income.** Norway and Singapore are listed under high-income economies in the World Bank’s FY2027 country groups, based on Atlas-method GNI per capita.[3] This is a dated classification, not a cutoff applied to the globe’s 2025 GDP per capita (`NY.GDP.PCAP.CD`). Compare EIA International Energy Statistics, December 2026, [crude including lease condensate](https://www.eia.gov/international/data/world), 2025 average: `oil` × 1,000 gives barrels/day. Singapore’s reported zero is not missing. Two examples cannot isolate resource effects or measure all natural wealth.
- **Population.** Compare India with China in the 2016, 2020 and 2021 midyear estimates. The order changes between 2020 and 2021 in this WDI vintage; no exact day is inferred. Divide India’s 2016 and 2025 values by each corresponding published world total (`SP.POP.TOTL`, [WDI pack](wdi.md)). The population rose while the world share edged down. Do not sum the displayed countries to reconstruct the world.

## Additional evidence and reuse

Checked 26 December 2026. **The World Bank: World Development Indicators**, national statistical offices, central banks and World Bank staff estimates.[1][2] Manufacturing metadata identifies CC BY-4.0.[2] Worlens selected two observations, calculated comparisons and reformatted them. Retain the attribution, changes, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), including dispute resolution and downstream acknowledgment. No endorsement is implied. The income group facts come from the separate FY2027 table; check its vintage before updating.[3] No publisher illustrations or text are bundled. Existing pack credits and limitations still apply.

To refresh, verify the CHN code, indicator, units, years, release and licence against the data and metadata below. Reconcile both GDP observations with that release before calculating shares. Check the two income-group entries in the named fiscal year rather than inferring them from GDP. Test all three steps for both languages with `pnpm exec playwright test tests/stories.spec.ts` after building the static atlas.

## Sources

[1] https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&per_page=100
[2] https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.CD/metadata?format=json
[3] https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups
