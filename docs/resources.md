# Mineral and energy production, reserves and trade

Check the unit, year and geographic coverage before comparing values. Production measures output over time. Reserves describe a stock whose measurement date may differ from the reporting year.

The 26 December 2026 extract in `atlas/resources.json` contains 18 measures, 6,767 place-year observations across 213 map identities and 55 published world observations. Coverage varies by year. Missing values do not mean zero. Never sum visible places to replace a missing world value. You can read the pack without a data service or key.

## Read USGS mine production and reserves

Use page 2 of each commodity chapter. In the pairs below, the first count covers places with production in 2024 and 2025. The second covers places with reserves.

The reserve column is undated. Worlens uses 2025 for the reporting cycle, not as a common measurement date. Reserve definitions and country methods can vary.[7] Use the main Australian reserve cells rather than the footnote alternatives. Exclude grouped “other countries” and preserve the published rounded totals.

- Nickel (9 / 9): China’s 2024 production and the 2025 column are estimates. New Caledonia is separate. Omit the bounded world reserve figure; Australia’s leading 9 is a note marker.[1]
- Gold (13 / 13): 2025 estimated; 2024 estimates for Brazil, Canada, Indonesia, Kazakhstan and Russia. Australia’s 11 is a note marker.[2]
- Copper (17 / 17): use mine, not refinery, output. Multiply all thousand-tonne cells by 1,000 for tonnes. The legend defines a dash as zero, including Germany, Japan and South Korea. The 2025 mine column is estimated. Australia’s 7 is a note marker.[3]
- Lithium (9 / 10): both years estimated except reported 2024 Argentina and Chile (note 5). World production excludes withheld U.S. output (note 8); U.S. reserves are available. Australia’s 6 is a note marker.[4]

## Compare EIA international estimates

Coal flows use thousand metric tons, but coal reserves use million short tons.[21][22] Petroleum and other liquids use thousand barrels per day, not barrels per day or crude alone.[15]

| Measure             | Bulk geoset | CSV unit | Years   | Places ever / 2025 | Place-years |
| ------------------- | ----------- | -------- | ------- | ------------------ | ----------- |
| Coal production     | 7-1-MT      | MT       | 2020–25 | 203 / 78           | 640         |
| Coal imports        | 7-3-MT      | MT       | 2020–25 | 213 / 105          | 911         |
| Coal exports        | 7-4-MT      | MT       | 2020–25 | 213 / 84           | 817         |
| Coal reserves       | 7-6-MST     | MMST     | 2020–25 | 134 / 129          | 651         |
| Liquids consumption | 5-2-TBPD    | MBPD     | 2016–25 | 187 / 93           | 1,474       |
| Liquids production  | 53-1-TBPD   | MBPD     | 2016–25 | 210 / 210          | 2,100       |

After the credit check, only the world estimate remains for coal reserves in 2020. Keep a zero only when the source explicitly supplies it. Do not rank missing places as zero.

### Match the bulk series to annual files

In `INTL.txt`, look for `INTL.<product>-<activity>-<place>-<unit>.A`. Use `WORL` for the published world series. Match country codes exactly to `isoA3 || adm0A3` in the 50m atlas without substituting regional or historical codes.[8]

Match CSV rows by trimmed EIA place label, year, product, activity and unit. Values must agree within absolute tolerance 1e-9 or relative tolerance 1e-12. Preserve the bulk numeric precision and the signs of published supply values. Precision does not imply measurement accuracy. Country and world units match within each measure.

## Identify U.S.-only EIA series

The reviewed international files did not provide comparable worldwide annual crude trade and proved reserves.[8][15] Each series below has one U.S. row and an empty `world`. Do not use these as global benchmarks or rankings. Worlens uses no OPEC data.

- Imports and exports: 2020–25, thousand barrels per day, `PET.MCRIMUS2.A` and `PET.MCREXUS2.A`, updated September 1, 2026.[17][18]
- First purchase price: 2020–25, dollars per barrel, `PET.F000000__3.A`, updated September 22, 2026. Non-additive. Brent and WTI spot records credit Thomson-Reuters and are excluded.[9][19]
- Proved reserves: 2014–24, million barrels, crude oil plus lease condensate, December 31 column of Table 5 from Form EIA-23L, released April 7, 2026. Not inventories.[16][20]

## Attribution and reuse

### USGS tables

USGS identifies Mineral Commodity Summaries 2026 as public domain in the front matter of version 1.3 (May 2026), except for copyrighted material within the publication.[7] We took numerical facts from the USGS world mine tables only. The four February 2026 chapter tables match those in the full report after whitespace normalization. No illustrations, commercial price tables, logos or original narrative are included.

### EIA series and individual credits

EIA permits distribution of its public-domain data and asks for dated acknowledgement. Its permission does not extend to protected third-party contributions.[5] Keep `credit`, `terms`, `url`, `definition` and `scope` with each series. International Energy Statistics are estimates using multiple sources, not direct EIA survey returns.[13] Bulk records must be annual, have EIA as source and carry the literal copyright flag `None`.[8][9]

The bulk flag alone is insufficient. Annual CSVs can name other suppliers for individual observations.[15][21][22] For each international observation, the matching CSV row must have `SOURCE_NAME` exactly `Energy Information Administration, United States`.

All 9,347 numeric candidates, including world values, matched the annual files numerically. The credit check excluded 2,710. For example, Indonesia’s 2025 coal imports credit Global Trade Tracker and its 2025 liquids consumption credits the International Energy Agency.[22][15] No independent rights to third-party material are assumed. These checks cover this edition only.

## Rebuild and verify the extract

Use Python 3.11+ with `pypdf==6.9.1`, Node and the project’s public `@cublya/world-atlas` 3.0.0 dependency. Download the four chapter PDFs, two bulk ZIPs, three annual CSVs and Table 5 PDF from the sources below. Save them in one directory and keep the filenames from the URLs. Do not distribute raw archives with the extract.

```sh
python3 scripts/resources.py /path/to/inputs > candidate.json
cmp candidate.json atlas/resources.json
node --test tests/resources.test.ts
```

`scripts/resources.py` pins the inputs by SHA-256. EIA updates its files at the same URLs, so later downloads may fail the checks. Review the new release and its row credits before updating any pin.

## Sources

- [1] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf
- [2] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-gold.pdf
- [3] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-copper.pdf
- [4] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-lithium.pdf
- [5] https://www.eia.gov/about/copyrights_reuse.php
- [7] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf
- [8] https://www.eia.gov/opendata/bulk/INTL.zip
- [9] https://www.eia.gov/opendata/bulk/PET.zip
- [13] https://www.eia.gov/international/data
- [15] https://www.eia.gov/international/data/csv/petroleum_annual.csv
- [16] https://www.eia.gov/naturalgas/crudeoilreserves
- [17] https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=MCRIMUS2&f=A
- [18] https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=MCREXUS2&f=A
- [19] https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=F000000__3&f=A
- [20] https://www.eia.gov/naturalgas/crudeoilreserves/pdf/ARR_2024_TABLE_05.pdf
- [21] https://www.eia.gov/international/data/csv/coal-prod_annual.csv
- [22] https://www.eia.gov/international/data/csv/coal-trade_annual.csv
