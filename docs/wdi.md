# World Development Indicators in the Community atlas

`atlas/wdi.json` is a static selection, not a live feed. Worlens retrieved the World Bank’s **World Development Indicators** (WDI, API source `2`) on 26 December 2026. The API reports a 16 December 2026 release.[20][21] The query covers 2016–2025 inclusive. The pack contains 16,560 country or territory observations across 214 map identities, plus 78 observations for the world. Counts below are calculated from the linked responses, excluding nulls and unmatched identities.

| Topic                       | Indicator           | Places ever | Local values | Last local year (places) | Last world year | Metadata / data |
| --------------------------- | ------------------- | ----------: | -----------: | -----------------------: | --------------: | --------------- |
| Population                  | `SP.POP.TOTL`       |         214 |        2,140 |               2025 (214) |            2025 | [3][11]         |
| Population growth           | `SP.POP.GROW`       |         214 |        2,139 |               2025 (214) |            2025 | [4][12]         |
| Population density          | `EN.POP.DNST`       |         214 |        1,925 |               2024 (213) |            2023 | [5][13]         |
| Net migration               | `SM.POP.NETM`       |         214 |        2,140 |               2025 (214) |            2025 | [6][14]         |
| GDP, current USD            | `NY.GDP.MKTP.CD`    |         210 |        2,057 |               2025 (197) |            2025 | [7][15]         |
| GDP per capita, current USD | `NY.GDP.PCAP.CD`    |         210 |        2,057 |               2025 (197) |            2025 | [8][16]         |
| Real GDP growth             | `NY.GDP.MKTP.KD.ZG` |         209 |        2,054 |               2025 (197) |            2025 | [9][17]         |
| Inflation, GDP deflator     | `NY.GDP.DEFL.KD.ZG` |         208 |        2,048 |               2025 (197) |            2025 | [22][23]        |

## Attribution and reuse

**The World Bank: World Development Indicators:**

- Population and its growth: UN DESA Population Division, _World Population Prospects_; national statistical offices; Eurostat, _Demographic Statistics_; UN Statistics Division, _Population and Vital Statistics Report_.[3][4]
- Population density: Food and Agriculture Organization of the United Nations (FAO) and World Bank population estimates.[5]
- Net migration: UN DESA Population Division, _World Population Prospects_.[6]
- GDP, GDP per capita and real GDP growth: official statistics from national statistical organizations and central banks; OECD, _National Accounts_ data files; World Bank staff estimates.[7][8][9]
- GDP deflator inflation: national statistical offices, central banks and World Bank staff estimates. It covers prices of domestic output, not the consumer basket. The world figure is a median.[22][23]

The WDI data are licensed under **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** with the [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), including the mandatory dispute resolution provisions. The software license does not replace these terms.[1][2][18] Keep the Bank and provider credits, license link and change notice with redistributions. Pass the acknowledgment requirement along to recipients, including the dataset terms URL. No endorsement or warranty is implied.[18]

Worlens selected years and indicators, matched map identities, omitted missing observations, supplied short labels and definitions, and reformatted the values as JSON. It did not estimate, rescale or fill values. The Bank’s dataset terms flag possible third-party exceptions in the metadata.[18] The WDI catalog names Creative Commons Attribution 4.0.[20] For each included series the linked metadata above explicitly says `License_Type: CC BY-4.0` and points to the Bank’s public license page; no contrary redistribution condition was found in those records.[1] This review concerns the selected WDI observations, not underlying databases or unrelated website content.

**Not included:** CPI inflation (`FP.CPI.TOTL.ZG`). Its WDI record also says CC BY-4.0 but identifies IMF _International Financial Statistics_ as the source.[10] The IMF’s special statistical-data terms direct potential commercial reusers to request permission.[19] Their application to redistribution via WDI is unclear. This pack leaves CPI out pending clarification rather than assuming permission or substituting another measure.

## Reading the numbers

Country rows are keyed by the exact Natural Earth name from `@cublya/world-atlas/countries-50m.json`. The join uses `countryiso3code` against `isoA3 || adm0A3`, as in the demo; there is no name matching or alias fallback. Channel Islands, Gibraltar and Kosovo have no exact map code here. Regional and income aggregates are discarded. Of 239 map identities, 25 lack a matched observation. A missing year is not zero. Each topic’s `years` lists the union of reported local years.

World values come **only** from the Bank’s `WLD` records, never from summing displayed places. In particular there is no world density for 2024, even though 213 local values are available.[13] Net migration is a signed annual balance; the reported world zero is a value, not a denominator for shares.[6][14] Only population and nominal GDP allow shares. The Bank uses a gap-filled world GDP total; country coverage may be incomplete.[7] Real growth is measured at constant prices, not from changes in the displayed current-dollar amounts.[9]

## Refresh and verify

From the project root after installing the locked Node dependencies, use Python 3.10+ (standard library only). No key, server or database is required.

```sh
python3 tests/test_wdi.py             # offline contract, coverage and failure cases
python3 scripts/refresh-wdi.py --check # live comparison; does not write
python3 scripts/refresh-wdi.py         # validate all topics, then atomically replace the pack
python3 tests/test_wdi.py --live      # fetch and compare all world and country cells
```

The updater requests source-2 metadata before each observation page. It checks the full metadata source block against reviewed SHA-256 pins, requires the explicit license and annual WDI identity, and rejects redirects, oversized or non-JSON responses, incomplete pages, changed identifiers, duplicate cells, unexpected years, bad numeric types, mixed vintages and lost history. It reports overlap and revisions. The check compares parsed data, not indentation. The network commands contact the World Bank only; a later release can differ from this snapshot.

Review changes to the terms, third-party notices, providers, units, coverage and revisions before distributing an update. A changed pin is a request for review, not a reason to bypass the gate. The pins use Python `hashlib.sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()` on the metadata `source` array, the sorted unique `(countryiso3code, country.id, country.value)` tuples, and the atlas code-to-name dictionary, respectively. If the year window or geography changes, recheck coverage thresholds, citations and these counts in the same change.

## Sources

[1] https://datacatalog.worldbank.org/public-licenses
[2] https://creativecommons.org/licenses/by/4.0
[3] https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL/metadata?format=json
[4] https://api.worldbank.org/v2/sources/2/series/SP.POP.GROW/metadata?format=json
[5] https://api.worldbank.org/v2/sources/2/series/EN.POP.DNST/metadata?format=json
[6] https://api.worldbank.org/v2/sources/2/series/SM.POP.NETM/metadata?format=json
[7] https://api.worldbank.org/v2/sources/2/series/NY.GDP.MKTP.CD/metadata?format=json
[8] https://api.worldbank.org/v2/sources/2/series/NY.GDP.PCAP.CD/metadata?format=json
[9] https://api.worldbank.org/v2/sources/2/series/NY.GDP.MKTP.KD.ZG/metadata?format=json
[10] https://api.worldbank.org/v2/sources/2/series/FP.CPI.TOTL.ZG/metadata?format=json
[11] https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?source=2&date=2016:2025&format=json&per_page=5000
[12] https://api.worldbank.org/v2/country/all/indicator/SP.POP.GROW?source=2&date=2016:2025&format=json&per_page=5000
[13] https://api.worldbank.org/v2/country/all/indicator/EN.POP.DNST?source=2&date=2016:2025&format=json&per_page=5000
[14] https://api.worldbank.org/v2/country/all/indicator/SM.POP.NETM?source=2&date=2016:2025&format=json&per_page=5000
[15] https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?source=2&date=2016:2025&format=json&per_page=5000
[16] https://api.worldbank.org/v2/country/all/indicator/NY.GDP.PCAP.CD?source=2&date=2016:2025&format=json&per_page=5000
[17] https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.KD.ZG?source=2&date=2016:2025&format=json&per_page=5000
[18] https://www.worldbank.org/ext/en/legal/terms-conditions/datasets
[19] https://www.imf.org/en/about/copyright-and-terms
[20] https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators
[21] https://api.worldbank.org/v2/sources/2?format=json
[22] https://api.worldbank.org/v2/sources/2/series/NY.GDP.DEFL.KD.ZG/metadata?format=json
[23] https://api.worldbank.org/v2/country/all/indicator/NY.GDP.DEFL.KD.ZG?source=2&date=2016:2025&format=json&per_page=5000
