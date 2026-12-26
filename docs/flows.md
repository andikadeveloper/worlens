# Trade flows and import exposure in 2024

To measure a supplier’s share of imports, choose one product and divide the value from that supplier by the buyer’s imports from **all recorded partners**, including those missing from the map.

For example, Indonesia supplied **91.82%** of China’s recorded ferronickel imports by value but only **16.58%** of its coal imports, according to CEPII’s reconciled estimates.[4] Coal excludes lignite, and ferronickel covers only part of the nickel trade.[4]

## Calculate a trade share

In `atlas/flows.json`, each product link has the form `[origin, destination, amount]`. It runs from exporter to importer. The amount is in current US dollars, not tonnes, barrels, metal content or constant-price dollars.[1][4]

- Supplier’s share of the buyer’s imports: `100 × amount / imports[destination]`.
- Buyer’s share of the supplier’s exports: `100 × amount / exports[origin]`.

Use the total for the same product, year and direction. Never sum just the visible links. A missing link or total means the value is unavailable, not that trade was zero. Neither share measures domestic consumption, physical supply dependence, producer origin or final use. The links do not show shipping routes.

CEPII BACI reconciles UN Comtrade export and import reports into one flow per exporter, importer, product and year. It estimates and removes insurance and freight from CIF imports to obtain a free-on-board (FOB) value.[1] These are reconciled estimates, not separate importer-reported CIF or exporter-reported customs series.[1] BACI warns that reports for 2024, the latest year in this edition, may be missing, one-sided or subject to revision.[1]

### Example: Indonesia’s share of China’s imports

In the 2024 file, select `i=360` and `j=156` for the numerator. For the denominator, keep the same `j` and product but include all `i`.[4] The table shows current USD. Only the displayed shares are rounded to two decimal places.

| Product                                      | From Indonesia | China’s imports | Import share |
| -------------------------------------------- | -------------: | --------------: | -----------: |
| Ferronickel                                  | 13,004,986,641 |  14,164,072,782 |       91.82% |
| Nickel mattes                                |  2,005,190,112 |   2,292,112,263 |       87.48% |
| Nickel oxide sinters and other intermediates |  3,905,503,147 |   5,047,683,433 |       77.37% |
| Coal and coal briquettes                     |  6,513,972,180 |  39,277,437,218 |       16.58% |
| Lignite                                      |  7,920,532,873 |   9,012,551,250 |       87.88% |
| Crude oil                                    |     79,841,783 | 318,377,388,290 |        0.03% |

The ferronickel row records `v=13004986.641` in thousands of USD.[4] China’s import total includes $1,589 from code 490, which has no atlas endpoint.[4] For the export share, use Indonesia’s total ferronickel exports of $13,786,952,641, including $85,987,138 shipped to code 490.[4]

## Check product coverage

This offline snapshot covers 18 products and 20,211 directed product–partner links across 219 of 239 atlas places.[4] Across these products, 219 places have recorded imports and 190 have recorded exports. Indonesia has 615 links with 172 partners.[4] It includes every mapped link, not just the largest partners. There is no live feed.

The extract selects 31 non-overlapping six-digit subheadings from `product_codes_HS22_V202601.csv` in CEPII’s HS 2022 release. It sums values only within the groups shown here.[4] The counts come from the same files.[4]

| Product                                       | HS 2022 codes                  | Links | Importers | Exporters |
| --------------------------------------------- | ------------------------------ | ----: | --------: | --------: |
| Ferronickel                                   | 720260                         |   327 |        64 |        54 |
| Nickel mattes                                 | 750110                         |   199 |        67 |        42 |
| Nickel oxide sinters and other intermediates  | 750120                         |   248 |        55 |        50 |
| Unwrought nickel, not alloyed                 | 750210                         |   947 |       101 |        70 |
| Nickel ores and concentrates                  | 260400                         |   290 |        66 |        58 |
| Coal and coal briquettes                      | 270111, 270112, 270119, 270120 | 1,708 |       175 |       122 |
| Lignite                                       | 270210, 270220                 |   328 |        95 |        65 |
| Crude oil                                     | 270900                         | 1,225 |       140 |       134 |
| Liquefied natural gas                         | 271111                         |   634 |       118 |        79 |
| Natural gas, gaseous                          | 271121                         |   334 |       112 |        77 |
| Copper ores and concentrates                  | 260300                         |   822 |       101 |       107 |
| Iron ores and concentrates                    | 260111, 260112                 | 1,025 |       120 |       127 |
| Lithium carbonate                             | 283691                         |   662 |       113 |        57 |
| Unwrought non-monetary gold, excluding powder | 710812                         | 1,471 |       137 |       143 |
| Rare-earth, yttrium and scandium compounds    | 284610, 284690                 | 1,274 |       135 |        74 |
| Palm oil and fractions                        | 151110, 151190                 | 2,209 |       207 |       142 |
| Wheat and meslin                              | 100111, 100119, 100191, 100199 | 2,122 |       189 |       132 |
| Rice, including paddy and broken rice         | 100610, 100620, 100630, 100640 | 4,386 |       218 |       172 |

Coal includes manufactured solid fuels made from coal; lignite excludes jet.[4] Crude includes crude petroleum and crude oils from bituminous minerals, not refined fuels.[4] Palm oil includes crude and refined fractions that are not chemically modified; iron ore excludes roasted iron pyrites.[4]

### Partners without a map entry

Of 11,250,411 records in the annual file, 28,827 matched the selected codes. Before grouping, 28,310 had two mapped endpoints.[4] Look up numeric country codes in CEPII’s `country_codes_V202601.csv` rather than assuming every code matches ISO.[1][4] The atlas uses `isoA3 || adm0A3` from the installed `@cublya/world-atlas` countries-50m file.

For these products, `BES`, `CXR`, `GIB`, `TKL` and `S19` have no match. Their values still count toward mapped partners’ totals.[4] Code 490 is “Other Asia, nes” (`S19`). It does not explicitly identify Taiwan, so the atlas does not assign it to Taiwan.[1][4]

## Attribution and reuse

**CEPII BACI, HS22 V202601.** The ZIP readme dates the release to 22 January 2026.[4] The catalogue lists its update as 30 January 2026.[3] CEPII specifies the Etalab Open Licence 2.0 for BACI.[1]

The licence permits adaptation, redistribution and commercial use with acknowledgement of the source and most recent update, without implying endorsement.[2] Retain each product’s source, link, dated credit, terms and definition with the figures. Worlens selected, grouped, converted and mapped the BACI values; this is not a redistribution of raw UN Comtrade records.

Method reference: Gaulier, G. and Zignago, S. (2010), _BACI: International Trade Database at the Product-Level. The 1994–2007 Version_, CEPII Working Paper 2010-23.[1]

## Verify or rebuild the extract

Install the locked project dependencies and use Python 3.11 or later. To check the bundled file offline, run:

```sh
python3 -IB scripts/flows.py --check
python3 -IB tests/test_flows.py
```

To compare the complete release with the bundled JSON, download the HS22 ZIP separately and keep it outside the distributed site.[3][4] Omit `--check` only to regenerate the file.

```sh
python3 -IB scripts/flows.py --check /path/to/BACI_HS22_V202601.zip
```

- ZIP SHA-256: `376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7`.[4]
- `BACI_HS22_Y2024_V202601.csv` SHA-256: `298a39428bede6eaeb9aad1cc35e5244b7f213fa76b25a6928e4c2ebd5522134`.[4]
- JSON SHA-256: `1339a421d4c94cdc5140317aecee88b47b391284be5ae85af73d2b582ccbdffd` (479,705 bytes).

The builder requires the reviewed archive digest. It reads the full annual file and multiplies `v` by 1,000 using decimal arithmetic, ignoring quantity `q`.[1][4] It rejects malformed selected rows, duplicate country-pair/subheading records, nonpositive values, fractional dollars and mismatched totals.

The offline tests check all links and both sets of denominators against a separate row-by-row calculation, rather than relying on a checksum of the displayed subset. This verifies extraction, not CEPII’s estimates. Recheck permissions, metadata, coverage and calculations before changing the pinned edition.

## Sources

- [1] https://cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html — CEPII, BACI methodology, variables and FAQ
- [2] https://www.etalab.gouv.fr/wp-content/uploads/2018/11/open-licence.pdf — Etalab, Open Licence 2.0 (PDF)
- [3] https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37 — CEPII, BACI catalogue and release links
- [4] https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip — CEPII, BACI HS22 V202601 (ZIP, 301 MB)
