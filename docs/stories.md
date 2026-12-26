# Globe stories · Community Edition

Open **Learn → Globe stories** or **Belajar → Cerita di globe**. Pick a story from the list. Its three chapters replace the usual reader beside the globe.

1. Read the opening question and check the map year.
2. Choose **Next** and change the comparison. Look for what changes in the chart.
3. Choose **Next** again to read the interpretation. **Back** revisits your choice, **More stories** returns to the list and **Exit** goes home.

Drag, zoom or use the arrow keys to inspect the map. Recenter or press Home with the globe focused to restore the chapter’s view. Select a country to explore it in the atlas. Browser Back returns to the story.

## What the pictures mean

Bars start at zero and scale to the largest value in each panel. Use the printed values across panels. The globe uses the named layer, its dated legend and modern boundaries. Color thresholds can differ by year. Markers locate countries, not mines, factories or population centers.

### [Nickel](https://andikadeveloper.github.io/worlens/#story=nickel)

Indonesia’s estimated 2025 mine production was 2,600,000 tonnes of nickel content against a rounded world total of 3,900,000. Choose the Philippines or Australia to compare 2024 with the 2025 estimate. The Philippines leads Australia on estimated mine output, but Australia leads on reserves. Reserves are a stock, not an annual flow. The 2025 label marks a reporting cycle. See [USGS Mineral Commodity Summaries 2026, Nickel, p. 2](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf) and the [resource pack](resources.md) (`nickel`, `nickel-reserves`).

### [Hormuz](https://andikadeveloper.github.io/worlens/#story=hormuz)

The line marks a schematic passage, not a detour. The March 2026 map reference differs from the January–June 2025 average. [EIA chokepoints analysis](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints), Table 3, uses Vortexa tanker data. Multiply 20.9 million barrels/day by seven days and the fraction not rerouted: 146.3 million barrels at 0% rerouted, 131.67 million at 10%. Neither assumption estimates pipeline capacity. The calculation doesn’t forecast lost production, prices or shortages.

### [China](https://andikadeveloper.github.io/worlens/#story=china)

The globe shows GDP, not factories. The [manufacturing series](https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&per_page=100) reports Chinese value added in current USD: 3,153,128,508,922.75 in 2016 and 4,822,731,276,479.18 in 2025 (WDI source 2, `NV.IND.MANF.CD`, release 2026-12-16). [Value added](https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.CD/metadata?format=json) deducts intermediate inputs. These figures aren’t inflation-adjusted.

Divide each by that year’s `NY.GDP.MKTP.CD` from the [WDI pack](wdi.md). The share fell from 27.5% to 24.7% even as the dollar value rose. Growth uses `100 × (end / start − 1)` before rounding. This doesn’t establish physical output growth or its causes.

### [Income](https://andikadeveloper.github.io/worlens/#story=income)

The [World Bank FY2027 groups](https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups) classify Norway and Singapore as high-income economies using Atlas-method GNI per capita, not the globe’s 2025 GDP per capita (`NY.GDP.PCAP.CD`). Compare their 2025 average [crude oil production including lease condensate](https://www.eia.gov/international/data/world) (EIA International Energy Statistics, December 2026). Multiply `oil` by 1,000 for barrels/day. Singapore’s reported zero isn’t missing. Two countries cannot isolate resource effects or measure all natural wealth.

### [Population](https://andikadeveloper.github.io/worlens/#story=population)

India and China change order between the 2020 and 2021 midyear estimates in this [WDI vintage](wdi.md). Compare 2016 as well. The readings don’t date an exact crossing. Divide India’s 2016 and 2025 populations by each year’s **published** world total (`SP.POP.TOTL`), not the sum of listed countries. India’s population rose while its share edged down.

## Routes and privacy

**Share from the beginning** includes only the hosted atlas address, language and story fragment. A downloaded file gives you just the fragment to append to another copy. Your choice stays in the current history entry, not in the link or on a server. A fresh chapter link starts with the default comparison. Switching languages preserves chapter and choice. Chapters, charts and maps need neither storage nor a network. Publisher links open separately online.

Only `#story=nickel`, `#story=hormuz`, `#story=china`, `#story=income` and `#story=population` open stories. Optionally append `&step=1`, `&step=2` or `&step=3`. Put `?lang=id` or `?lang=en` before the fragment. Unknown, mixed, repeated or malformed fields don’t open stories.

<a name="sources"></a>

## Additional evidence and reuse

Checked 26 December 2026. **The World Bank: World Development Indicators**, national statistical offices, central banks and World Bank staff estimates. The [manufacturing metadata](https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.CD/metadata?format=json) identifies CC BY-4.0. Worlens selected two observations, calculated comparisons and reformatted them. Retain the attribution, changes, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), including dispute resolution and downstream acknowledgment. No endorsement is implied. No publisher illustrations or text are bundled. Existing pack credits and limitations still apply.

To refresh, verify CHN, the indicator, units, years, release and licence against the linked data and metadata. Reconcile both GDP observations with that release before calculating shares. Check both income-group entries in the separate FY2027 table rather than inferring them from GDP. After building, test all three steps in both languages with `pnpm exec playwright test tests/stories.spec.ts`.
