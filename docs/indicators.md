# Additional indicators and their sources

Check how many places reported a value before comparing years. **Latest** means the newest year with at least one matched observation, not the most complete year. The world series may end earlier or have no values at all.

## Check coverage by indicator

`atlas/indicators.json` adds 20 measures to the atlas. This snapshot, retrieved on 26 December 2026, covers 219 distinct map identities, 24,930 local observations and 123 world observations. It preserves 446 reported zeros and does not update live.

The table covers 2016–2025 inclusive, after matching places to the map and removing missing cells. “Places” counts distinct places across years. “Latest” gives the last local year and number of places reporting that year. “World” gives the observation count and final year. A dash means no world observation. The last column pairs series metadata with the observation page, or the publisher’s index with its data file.

| Measure                            | Provider series / selection            | Places | Local values | Latest (places) | World (last) | Evidence |
| ---------------------------------- | -------------------------------------- | -----: | -----------: | --------------: | -----------: | -------- |
| Cereal yield                       | `AG.YLD.CREL.KG`                       |    180 |        1,610 |      2024 (176) |     8 (2023) | [21][36] |
| Agricultural land                  | `AG.LND.AGRI.ZS`                       |    209 |        1,880 |      2024 (208) |     8 (2023) | [22][37] |
| Forest cover                       | `AG.LND.FRST.ZS`                       |    212 |        1,905 |      2024 (209) |     8 (2023) | [23][38] |
| Access to electricity              | `EG.ELC.ACCS.ZS`                       |    213 |        1,917 |      2024 (213) |     9 (2024) | [24][39] |
| Imports as a share of GDP          | `NE.IMP.GNFS.ZS`                       |    186 |        1,789 |      2025 (161) |    10 (2025) | [25][40] |
| Exports as a share of GDP          | `NE.EXP.GNFS.ZS`                       |    186 |        1,789 |      2025 (161) |    10 (2025) | [26][41] |
| Extreme poverty                    | `SI.POV.DDAY`                          |    146 |          639 |        2025 (4) |     8 (2024) | [27][42] |
| Income or consumption inequality   | `SI.POV.GINI`                          |    146 |          639 |        2025 (4) |        0 (—) | [28][43] |
| Education score · HCI+             | `HD_HCIP_EDUC_TO`                      |    175 |          334 |      2025 (166) |        0 (—) | [29][44] |
| Health score · HCI+                | `HD_HCIP_HLTH_TO`                      |    204 |          408 |      2025 (204) |        0 (—) | [30][45] |
| Refugees by place of asylum        | `SM.POP.RHCR.EA`                       |    186 |        1,745 |      2025 (176) |    10 (2025) | [31][46] |
| Refugees by place of origin        | `SM.POP.RHCR.EO`                       |    202 |        1,936 |      2025 (198) |    10 (2025) | [32][47] |
| Internet use · age 15+             | `internet`                             |    139 |          139 |      2024 (139) |     1 (2024) | [33][48] |
| Mobile phone ownership · age 15+   | `con1`                                 |    139 |          139 |      2024 (139) |     1 (2024) | [34][49] |
| Borrowing for healthcare · age 15+ | `fin22d`                               |    152 |          379 |       2024 (97) |        0 (—) | [35][50] |
| Electricity generation             | `Ember: Total generation / generation` |    204 |        1,918 |       2025 (94) |    10 (2025) | [7][10]  |
| Renewable electricity              | `Ember: Renewables / generation`       |    204 |        1,918 |       2025 (94) |    10 (2025) | [7][10]  |
| Solar electricity                  | `Ember: Solar / generation`            |    204 |        1,918 |       2025 (94) |    10 (2025) | [7][10]  |
| Emissions intensity of electricity | `Ember: Total generation / intensity`  |    204 |        1,918 |       2025 (94) |    10 (2025) | [7][10]  |
| Military expenditure · US DoD      | `OMB 3.2 / 051`                        |      1 |           10 |        2025 (1) |        0 (—) | [11][12] |

## Interpret the measures

### Food and land

Cereal yield measures dry grain per harvested hectare, not food availability. Agricultural and forest shares use land area, not population or total surface area. World series stop in 2023 even where local data reach 2024.[21][22][23]

### Electricity and emissions

Electricity access measures people with access, not service quality.[24] For generation, read Ember’s `Generation (TWh)` column. It reports `Total generation`, `Renewables` and `Solar` separately. Do not add them: solar is part of renewables, and renewables are part of total generation.

`Emissions intensity (gCO2e/kWh)` uses the total generation row. It estimates lifecycle greenhouse gases, not total national emissions. Coverage varies and can include estimates. In 2025, 94 mapped places report values.[7][9][10]

### Trade

Imports and exports of goods and services are ratios to GDP. They do not identify trading partners or give dollar totals. Either ratio can exceed 100% because the value of traded goods and services can exceed domestic value added.[25][26]

### Poverty and inequality

The $3.00 threshold uses 2021 purchasing power parity. Do not compare it with earlier PPP editions or national lines. Gini measures inequality on a 0–100 scale. Household survey methods vary, and some surveys use income while others use consumption. The atlas therefore disables cross-country ranking.

Only four places have 2025 values: Costa Rica, Ecuador, Indonesia and Uzbekistan. The world poverty series has no value for 2019 or 2025.[27][28][42]

### Education and health

The World Bank’s Human Capital Index Plus (HCI+) reports separate education (0–188) and health (0–50) scores in 2020 and 2025. These scores are not percentages and do not measure school enrollment or hospital performance. The health pillar combines survival and early growth.[29][30]

### Refugees by asylum location or origin

Choose one perspective. Do not add the two series. Both count people under UNHCR’s refugee mandate, including people in refugee-like situations. They measure stocks, not annual flows, and do not represent all migrants, internally displaced people or crisis severity.

The published world values for 2025 differ: 28,461,306 by asylum versus 28,112,534 by origin. Worlens reports both as published, without reconstructing the totals or inferring a cause for the difference.[31][46][47]

### Technology and borrowing for healthcare

Global Findex asks respondents aged 15+ about internet use in the last three months, ownership of a mobile phone used for personal calls, and borrowing for health or medical needs over the previous year. Borrowing does not measure total health expenditure.

The survey is not an annual census. Technology observations cover 2024 only. Medical borrowing has observations in 2017, 2021, 2022 and 2024.[33][34][35]

### US military expenditure

Use US fiscal years only. The Office of Management and Budget’s FY 2027 Historical Table 3.2, row 13, `BE13:BN13` reports Department of Defense–Military outlays (subfunction 051) in millions of current dollars. The annual subtotal runs from 565,370 in FY 2016 to 868,426 in FY 2025.

Exclude the broader national defense total and columns marked estimate starting with FY 2026. The series supports no global figure, ranking or international comparison.[11][12]

## Attribution and reuse

Keep these notices with the data. The project’s software license does not apply to third-party data. Worlens selected years and measures, matched places, removed missing cells, supplied labels and explanations, and reformatted the observations as JSON. No original figures were rescaled, interpolated or replaced. Worlens is responsible for this selection; no endorsement or warranty is implied.

### World Bank data and provider credits

**The World Bank: World Development Indicators** (source 2, release 16 December 2026) and **The World Bank: Global Findex Database** (source 28, release 6 October 2025). Each series metadata record in the ledger explicitly identifies `CC BY-4.0`. Retain the [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/), credit to the Bank and providers, source links and change notice. The [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) apply, including mandatory dispute resolution and third-party exceptions. Pass the attribution requirement and terms URL on to downstream recipients and require them to do the same.[1][2]

- **FAO. 2025. FAOSTAT: [Crops and livestock products](https://www.fao.org/faostat/en/#data/QCL). FAO. 2026. FAOSTAT: [Land Use](https://www.fao.org/faostat/en/#data/RL).** Accessed through WDI on 26 December 2026. License: CC BY 4.0. Years refer to FAO catalog updates, not observation dates. FAO’s supplementary terms include third-party exceptions, attribution, arbitration, no de-anonymization and no promotion of a commercial enterprise, product or service. No separate FAOSTAT database is bundled.[3][4]
- **World Bank, SDG 7.1.1 Electrification Dataset** (ESMAP). **National statistical offices, central banks and World Bank staff estimates** for imports and exports. The published series are used, not separate national statistical databases.[24][25][26]
- **World Bank, Poverty and Inequality Platform.** Aggregate estimates based on household survey data from government statistical agencies and Bank country departments, including Luxembourg Income Study inputs for high-income economies. No survey microdata or underlying databases are redistributed.[27][28]
- **World Bank, Human Capital Project**, staff calculations. The HCI+ dataset catalog independently lists Creative Commons Attribution 4.0. The noncommercial notices in WDI’s methodology references concern two publications, not the data license. Neither publication is included.[5][29][30]
- **UNHCR, Refugee Population Statistics Database**, via WDI. UNHCR’s portal permits CC BY 4.0 reuse unless otherwise noted. This selection is not official UNHCR information. Do not imply endorsement or use the figures to identify or track people.[6][31][32]
- **World Bank. 2025. [The Global Findex Database 2025: Data Download and Documentation](https://www.worldbank.org/en/publication/globalfindex/download-data).** Public aggregate indicators only, not Gallup records or survey microdata.[33][34][35]

### Ember and US government data

- **Yearly Electricity Data, Ember**, December 2026 extract. Ember explicitly licenses its data under CC BY 4.0, including commercial reuse. Keep the credit and change notice; do not impose further restrictions. The selection uses Ember’s published output, not the component databases discussed in the methodology.[7][8][9]
- **US Office of Management and Budget**, FY 2027 Historical Tables. US government-produced figures, public domain in the United States under the White House copyright policy. No third-party artwork or other site content is included.[11][12][13]

### Excluded series

SIPRI’s own terms require authorization for commercial use and the WDI military series refers to SIPRI terms. No global military spending data are redistributed.[14][15]

We did not rely on WDI access alone to clear IEA electricity or ITU internet series.[16][17]

The WHO health expenditure series and UIS enrollment data are also omitted rather than passing on separate use restrictions or share-alike obligations as plain CC BY.[18][19][20]

## Verify or rebuild the pack

Use Python 3.10+ and its standard library from the project root with locked Node dependencies installed. No credentials, hosted database or API key are needed. Start with the offline tests. The live checks compare the source responses. Run the final command only after review.

```sh
python3 -B tests/test_indicators.py         # offline regression tests
python3 -B scripts/indicators.py --check   # live, exact byte comparison; no writes
python3 -B tests/test_indicators.py --live # full live comparison and source-specific checks
python3 -B scripts/indicators.py           # rebuild atomically after review
```

Reviewed pack SHA-256: `fa8932f3bbb12448514173981ceed95180dfff86f352f0fdc401871b7489875f`.

### Match places and years

Use `isoA3 || adm0A3` and the exact place names from `@cublya/world-atlas/countries-50m.json`. Match by code only, without name matching or alias fallback:

- WDI: `countryiso3code`.
- Global Findex: `country.id` because its ISO field is empty.
- Ember: `ISO 3 code` on country/economy rows only.

Exclude regional and income aggregates. Keep `WLD` and Ember’s `World` region separately. Never sum visible places. The Findex API returns survey years outside the requested window, including 2011 and 2014. The importer drops them explicitly.[36][48][10]

### Check the source files

The importer uses the original WDI checks for geography, strict JSON and HTTP responses. `REVIEWED` pins both complete API pages per code using SHA-256 of `json.dumps(parsed, sort_keys=True).encode()`. For Ember and OMB, the pins cover downloaded bytes before parsing.

In the reviewed responses, WDI returned 2,660 records per series and Findex 1,044, including nulls and aggregates.[36][48] We compared all local and world cells with a separate extraction of the public responses, including the ten US subtotals. This checks transcription and selection, not the underlying estimates.

### Review a changed source

Any change stops reproduction, even a routine update to the rolling Ember CSV. Do not bypass the pins. Review licensing and provider notices, indicators, identity mappings, coverage, revisions and workbook headers again. Replace reviewed hashes, tests and this ledger together. The writer rejects lost history and reports overlapping revisions.

The Bank links in the reader point to the working series metadata endpoints. During review, the chart pages returned HTTP 403 to the automated client.

## Sources

- [1] https://www.worldbank.org/ext/en/legal/terms-conditions/datasets
- [2] https://creativecommons.org/licenses/by/4.0
- [3] https://www.fao.org/contact-us/terms/db-terms-of-use/en
- [4] https://bulks-faostat.fao.org/production/datasets_E.json
- [5] https://datacatalog.worldbank.org/search/dataset/0067030/human-capital-index-plus
- [6] https://refugeedata.unhcr.org/en/terms-and-conditions-of-use
- [7] https://ember-energy.org/data/yearly-electricity-data
- [8] https://api.ember-energy.org/v1/openapi.json
- [9] https://files.ember-energy.org/public-downloads/ember_electricity_data_methodology.pdf
- [10] https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv
- [11] https://www.whitehouse.gov/omb/information-resources/budget/historical-tables
- [12] https://www.whitehouse.gov/wp-content/uploads/2026/04/hist03z2_fy2027.xlsx
- [13] https://www.whitehouse.gov/copyright
- [14] https://www.sipri.org/databases/milex
- [15] https://api.worldbank.org/v2/sources/2/series/MS.MIL.XPND.GD.ZS/metadata?format=json
- [16] https://api.worldbank.org/v2/sources/2/series/EG.ELC.RNEW.ZS/metadata?format=json
- [17] https://api.worldbank.org/v2/sources/2/series/IT.NET.USER.ZS/metadata?format=json
- [18] https://api.worldbank.org/v2/sources/2/series/SH.XPD.CHEX.GD.ZS/metadata?format=json
- [19] https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions
- [20] https://api.uis.unesco.org/api/public/openapi/schema.json
- [21] https://api.worldbank.org/v2/sources/2/series/AG.YLD.CREL.KG/metadata?format=json
- [22] https://api.worldbank.org/v2/sources/2/series/AG.LND.AGRI.ZS/metadata?format=json
- [23] https://api.worldbank.org/v2/sources/2/series/AG.LND.FRST.ZS/metadata?format=json
- [24] https://api.worldbank.org/v2/sources/2/series/EG.ELC.ACCS.ZS/metadata?format=json
- [25] https://api.worldbank.org/v2/sources/2/series/NE.IMP.GNFS.ZS/metadata?format=json
- [26] https://api.worldbank.org/v2/sources/2/series/NE.EXP.GNFS.ZS/metadata?format=json
- [27] https://api.worldbank.org/v2/sources/2/series/SI.POV.DDAY/metadata?format=json
- [28] https://api.worldbank.org/v2/sources/2/series/SI.POV.GINI/metadata?format=json
- [29] https://api.worldbank.org/v2/sources/2/series/HD_HCIP_EDUC_TO/metadata?format=json
- [30] https://api.worldbank.org/v2/sources/2/series/HD_HCIP_HLTH_TO/metadata?format=json
- [31] https://api.worldbank.org/v2/sources/2/series/SM.POP.RHCR.EA/metadata?format=json
- [32] https://api.worldbank.org/v2/sources/2/series/SM.POP.RHCR.EO/metadata?format=json
- [33] https://api.worldbank.org/v2/sources/28/series/internet/metadata?format=json
- [34] https://api.worldbank.org/v2/sources/28/series/con1/metadata?format=json
- [35] https://api.worldbank.org/v2/sources/28/series/fin22d/metadata?format=json
- [36] https://api.worldbank.org/v2/country/all/indicator/AG.YLD.CREL.KG?source=2&date=2016:2025&format=json&per_page=5000
- [37] https://api.worldbank.org/v2/country/all/indicator/AG.LND.AGRI.ZS?source=2&date=2016:2025&format=json&per_page=5000
- [38] https://api.worldbank.org/v2/country/all/indicator/AG.LND.FRST.ZS?source=2&date=2016:2025&format=json&per_page=5000
- [39] https://api.worldbank.org/v2/country/all/indicator/EG.ELC.ACCS.ZS?source=2&date=2016:2025&format=json&per_page=5000
- [40] https://api.worldbank.org/v2/country/all/indicator/NE.IMP.GNFS.ZS?source=2&date=2016:2025&format=json&per_page=5000
- [41] https://api.worldbank.org/v2/country/all/indicator/NE.EXP.GNFS.ZS?source=2&date=2016:2025&format=json&per_page=5000
- [42] https://api.worldbank.org/v2/country/all/indicator/SI.POV.DDAY?source=2&date=2016:2025&format=json&per_page=5000
- [43] https://api.worldbank.org/v2/country/all/indicator/SI.POV.GINI?source=2&date=2016:2025&format=json&per_page=5000
- [44] https://api.worldbank.org/v2/country/all/indicator/HD_HCIP_EDUC_TO?source=2&date=2016:2025&format=json&per_page=5000
- [45] https://api.worldbank.org/v2/country/all/indicator/HD_HCIP_HLTH_TO?source=2&date=2016:2025&format=json&per_page=5000
- [46] https://api.worldbank.org/v2/country/all/indicator/SM.POP.RHCR.EA?source=2&date=2016:2025&format=json&per_page=5000
- [47] https://api.worldbank.org/v2/country/all/indicator/SM.POP.RHCR.EO?source=2&date=2016:2025&format=json&per_page=5000
- [48] https://api.worldbank.org/v2/country/all/indicator/internet?source=28&date=2016:2025&format=json&per_page=5000
- [49] https://api.worldbank.org/v2/country/all/indicator/con1?source=28&date=2016:2025&format=json&per_page=5000
- [50] https://api.worldbank.org/v2/country/all/indicator/fin22d?source=28&date=2016:2025&format=json&per_page=5000
