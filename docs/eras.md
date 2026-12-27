# Rankings through the decades

In the Community Edition, open **Rankings through the decades** from **Learn** or the time comparison.

- Choose a measure. Play the sequence or step through the snapshots. The event picker offers only years available for that measure.
- Select a row or follow any atlas place. Open its dates to jump to a reading. The fertility and life expectancy views show both indicators for the same year.
- Close the rankings to return to the original topic and year.

## Read a ranking

Each snapshot ranks only the places with a value for that measure and year. A rank is one plus the number of strictly larger values **before rounding**. The chart shows eight entries and orders ties by display name. A reported zero counts. Nulls, missing observations and unmatched places do not.

Ranking bars use the largest value in the snapshot. In the oil history table, bars use the selected place’s largest value across the displayed years. Animation moves rows without changing values. Reduced motion stops that movement but still lets you start playback.

These are not complete historical world rankings. Coverage, territories, methods and price levels can change. Worlens excludes aggregates and world totals and does not substitute successor states, interpolate or fill gaps.

### Compare measures

- GDP is in current US dollars. It does not measure real growth or purchasing power. Population estimates count midyear residents.[1][2]
- Fertility measures births per woman under that year’s age-specific rates. Life expectancy measures years at birth under prevailing mortality rates. Neither forecasts an individual outcome. UN annual estimates can include interpolation from five-year periods. Do not infer the immediate effect of a dated event from these observations.[3][4]
- Oil measures annual average crude production including lease condensate, in **thousand barrels per day**. It measures neither reserves nor total liquids. Saudi Arabia has no included value for 2005. Its absence does not establish a production decline.[9][10]

## Check coverage by year

`atlas/eras.json` is a separate offline extract, not a new catalog or pack format. It contains 12,797 non-null observations across 223 atlas identities in 68 measure-year snapshots. The counts reflect place matching, credit checks and date selection.

Each track stores a source code, ordered years and a parallel array of values per place. Snapshots normally fall five years apart. Oil starts with an extra observation in 1973, and the demographic tracks end in 2024 rather than 2025.

| Measure          | Series             | Window    | Places ever | First → last coverage | Values | Evidence |
| ---------------- | ------------------ | --------- | ----------: | --------------------: | -----: | -------- |
| Nominal GDP      | `NY.GDP.MKTP.CD`   | 1960–2025 |         211 |             110 → 197 |  2,481 | [1][5]   |
| Population       | `SP.POP.TOTL`      | 1960–2025 |         214 |             213 → 214 |  2,990 | [2][6]   |
| Fertility        | `SP.DYN.TFRT.IN`   | 1960–2024 |         214 |             213 → 214 |  2,990 | [3][7]   |
| Life expectancy  | `SP.DYN.LE00.IN`   | 1960–2024 |         214 |             212 → 214 |  2,988 | [4][8]   |
| Crude production | `INTL.57-1-TBPD.A` | 1973–2025 |         210 |              23 → 208 |  1,348 | [9][10]  |

## Interpret historical events

The explorer shows each world event only in its snapshot year, with a publisher link. The events give context, not country-specific explanations for changes. The embargo has a year but no specific day.

- 1960-09-24: launch of the International Development Association with 15 signatories.[23]
- 1970-03-05: nuclear non-proliferation treaty entered into force.[25]
- 1973: Arab members of OPEC imposed an oil embargo on the US.[24]
- 1980-05-08: World Health Assembly declaration of smallpox eradication.[17]
- 1990-10-03: German reunification.[21]
- 1995-01-01: start of WTO operations.[18]
- 2015-12-12: Paris Agreement adopted, not its entry into force.[20]
- 2020-03-11: WHO characterized COVID-19 as a pandemic.[19]

## Read the map boundaries

The dialog uses modern Natural Earth geography, a public-domain navigation aid.[16] It does not redraw historical borders or recolor the underlying atlas for a different date. Exact statistical codes and present-day display names do not establish sovereignty, the existence of a state at the time or its historical extent.

Two historical alternatives are excluded:

- ETH Zürich’s CShapes 2.0 offers historical borders from 1886 to 2019 under CC BY-NC-SA 4.0. Noncommercial, attributed, share-alike use under those terms is not general clearance for unrestricted redistribution, and the final years of these tracks are outside its span.[14]
- Historical Basemaps has a GPLv3 license file. The project describes multiple upstream sources and calls for verification. That is not a cleared layer-by-layer provenance chain or a documented mapping to these statistical series.[15][22]

Do not substitute either for Natural Earth. Before adding a historical layer, review rights and attribution, match identities for each date and validate territorial changes.

## Attribution and reuse

### World Bank series

Retrieved 26 December 2026. **The World Bank: World Development Indicators**, source 2, release 16 December 2026:

- GDP: national statistical organizations and central banks; OECD National Accounts; World Bank staff estimates.[1][5]
- Population: UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.[2][6]
- Fertility and life expectancy: UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics.[3][4]

GDP and population metadata specify `CC BY-4.0`.[1][2]

Fertility and life expectancy metadata specify the same license.[3][4] No contrary provider restriction was identified in those records.

Retain the Bank and provider credits, license, change notice, and dataset terms URL. Pass the same acknowledgment requirement on to recipients. The Bank’s additional terms include mandatory dispute procedures and warn about third-party exceptions. No endorsement, warranty or rights to other underlying datasets are implied.[12][13]

### Crude production

**Source: U.S. Energy Information Administration, International Energy Statistics, December 2026 extract.** EIA permits reuse with dated acknowledgment requested; protected contributions are not covered.[11][26]

The builder matches annual bulk series `INTL.57-1-{place}-TBPD.A` (`copyright` equal to `None`, EIA source) to petroleum CSV rows by trimmed place label and year. It requires product `crude oil including lease condensate`, activity `production` and unit `MBPD`. Values must agree within relative tolerance 1e-12 or absolute 1e-9.

Only rows credited to `Energy Information Administration, United States` qualify. The builder excluded 73 matched numeric place-year candidates credited to IEA at the selected dates.[9][10]

### Place matching and cross-checks

Worlens selected, matched and reformatted data, calculated ranks, and wrote the labels and summaries. The builder matches atlas `isoA3 || adm0A3` exactly to WDI `countryiso3code` or EIA `geography`. It checks every overlapping year against the separate catalog extracts for GDP, population and crude, including published world rows. Those checks do not add aggregates to the rankings.

## Rebuild and verify the rankings

Normal builds use only the committed JSON. To audit the extraction, use Python 3.10+ with its standard library and the locked project geography. Keep the inputs in a private directory outside the reader and source export.

- Use the World Bank links in the table: metadata first, observations second. Substitute the series code in `CODE.meta` and `CODE.json` when saving each pair.
- Save the two EIA files [9][10] as `petroleum_annual.csv` and `INTL.zip` in the same directory.
- Set the input directory in your shell as `INPUTS`, then run:

```sh
python3 scripts/eras.py "$INPUTS" > "$INPUTS/candidate.json"
cmp "$INPUTS/candidate.json" atlas/eras.json
python3 -B tests/test_eras.py --inputs "$INPUTS"
node scripts/build-atlas.mjs
pnpm exec playwright test tests/eras.spec.ts
```

Omitting `--inputs` skips only the source replay. The event wording and links live in `packages/atlas/src/eras.ts`, separate from the numeric rebuild.

The SHA-256 pins in `scripts/eras.py` cover all ten complete files, including terms metadata. Later downloads can change. Review provenance, license, labels, dates, overlap and coverage before revising pins.

## Sources

- [1] https://api.worldbank.org/v2/sources/2/series/NY.GDP.MKTP.CD/metadata?format=json
- [2] https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL/metadata?format=json
- [3] https://api.worldbank.org/v2/sources/2/series/SP.DYN.TFRT.IN/metadata?format=json
- [4] https://api.worldbank.org/v2/sources/2/series/SP.DYN.LE00.IN/metadata?format=json
- [5] https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?source=2&date=1960:2025&format=json&per_page=20000
- [6] https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?source=2&date=1960:2025&format=json&per_page=20000
- [7] https://api.worldbank.org/v2/country/all/indicator/SP.DYN.TFRT.IN?source=2&date=1960:2025&format=json&per_page=20000
- [8] https://api.worldbank.org/v2/country/all/indicator/SP.DYN.LE00.IN?source=2&date=1960:2025&format=json&per_page=20000
- [9] https://www.eia.gov/international/data/csv/petroleum_annual.csv
- [10] https://www.eia.gov/opendata/bulk/INTL.zip
- [11] https://www.eia.gov/about/copyrights_reuse.php
- [12] https://www.worldbank.org/ext/en/legal/terms-conditions/datasets
- [13] https://creativecommons.org/licenses/by/4.0
- [14] https://icr.ethz.ch/data/cshapes
- [15] https://raw.githubusercontent.com/aourednik/historical-basemaps/master/README.md
- [16] https://www.naturalearthdata.com/about/terms-of-use
- [17] https://www.who.int/news/item/08-05-2020-commemorating-smallpox-eradication-a-legacy-of-hope-for-covid-19-and-other-diseases
- [18] https://www.wto.org/english/thewto_e/whatis_e/tif_e/fact1_e.htm
- [19] https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020
- [20] https://legal.un.org/avl/ha/pa/pa.html
- [21] https://www.bundesregierung.de/breg-de/schwerpunkte/deutsche-einheit/die-einheit-ist-wirklichkeit-432814
- [22] https://raw.githubusercontent.com/aourednik/historical-basemaps/master/LICENSE
- [23] https://ida.worldbank.org/en/about/history
- [24] https://history.state.gov/milestones/1969-1976/oil-embargo
- [25] https://legal.un.org/avl/ha/tnpt/tnpt.html
- [26] https://www.eia.gov/international/data
