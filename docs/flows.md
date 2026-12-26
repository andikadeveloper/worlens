# Trade flows and import exposure | 2024

Indonesia supplied **91.82% of the value of China’s recorded ferronickel imports**, but only **16.58% for coal** in the same year, using CEPII’s reconciled estimates.[4] Lignite is separate from coal, and ferronickel is not a measure of all nickel trade.[4]

`atlas/flows.json` contains 18 products and 20,211 directed product–partner links covering 219 of 239 atlas places.[4] Across these products, 219 places have recorded imports and 190 have recorded exports; Indonesia has 615 links with 172 partners.[4] This is an offline extract, not a live feed.

## What the percentages mean

CEPII BACI reconciles export and import reports from UN Comtrade into one flow per exporter, importer, product and year, estimating and removing insurance and freight from CIF imports to obtain a free-on-board (FOB) valuation.[1] These are **not** separate importer-reported CIF or exporter-reported customs series.[1] BACI warns that 2024, the latest year in this edition, can have missing or one-sided reports and may be revised.[1]

For each product, `[origin, destination, amount]` runs from exporter to importer. The amount is current US dollars, not tonnes, barrels, metal content, or constant-price dollars.[1][4] Import exposure is `100 × amount / imports[destination]`; the corresponding share of the exporter’s sales abroad is `100 × amount / exports[origin]`. Both denominators include **every recorded partner** for that product, year and direction, even when the map cannot show a partner. Never divide by the sum of the visible links. A missing edge or total is unavailable, not evidence of zero trade. These shares do not measure domestic consumption, physical supply dependence, producer origin, final use, or a shipping route.

### Indonesia to China, current USD

Calculated from the 2024 file with `i=360`, `j=156` for the numerator and all `i` for the same `j` and product for the denominator.[4] Shares are rounded only here, to two decimal places.

| Product                                      | From Indonesia | China’s imports | Import share |
| -------------------------------------------- | -------------: | --------------: | -----------: |
| Ferronickel                                  | 13,004,986,641 |  14,164,072,782 |       91.82% |
| Nickel mattes                                |  2,005,190,112 |   2,292,112,263 |       87.48% |
| Nickel oxide sinters and other intermediates |  3,905,503,147 |   5,047,683,433 |       77.37% |
| Coal and coal briquettes                     |  6,513,972,180 |  39,277,437,218 |       16.58% |
| Lignite                                      |  7,920,532,873 |   9,012,551,250 |       87.88% |
| Crude oil                                    |     79,841,783 | 318,377,388,290 |        0.03% |

For example, the ferronickel row has `v=13004986.641` in thousands of USD.[4] The denominator includes $1,589 from code 490, which is not an atlas endpoint.[4] In the other direction of comparison, Indonesia’s ferronickel exports total $13,786,952,641, including $85,987,138 shipped to code 490.[4]

## Coverage and exclusions

These are all mapped links, not a top-partner sample. The extract selects 31 non-overlapping six-digit subheadings and sums them only within the indicated groups, using `product_codes_HS22_V202601.csv` in CEPII’s HS 2022 release.[4] Counts below are calculated from the same file set.[4]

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

Of 11,250,411 records in the annual file, 28,827 matched the selected codes and 28,310 had two mapped endpoints before grouping.[4] Numeric country codes are looked up in `country_codes_V202601.csv`, not interpreted as ISO numeric codes.[1][4] Atlas keys use `isoA3 || adm0A3` from the installed `@cublya/world-atlas` countries-50m file. For these products, `BES`, `CXR`, `GIB`, `TKL` and `S19` do not map; their values still count toward mapped counterparties’ totals.[4] In particular, code 490 is “Other Asia, nes” (`S19`), **not** an explicit Taiwan observation, so it is not assigned to Taiwan.[1][4]

## Attribution and reuse

**CEPII BACI, HS22 V202601.** The ZIP readme dates the release to 22 January 2026.[4] The catalogue lists its update as 30 January 2026.[3] CEPII specifies the Etalab Open Licence 2.0 for BACI.[1]

The licence permits adaptation, redistribution and commercial use with acknowledgement of the source and most recent update, without implying endorsement.[2] Retain each product’s source, link, dated credit, terms and definition with the figures. Worlens selected, grouped, converted and mapped the BACI values; this is not a redistribution of raw UN Comtrade records.

Method reference: Gaulier, G. and Zignago, S. (2010), _BACI: International Trade Database at the Product-Level. The 1994–2007 Version_, CEPII Working Paper 2010-23.[1]

## Verification and rebuild

With locked project dependencies installed and Python 3.11 or later, verify the bundled file without network access:

```sh
python3 -IB scripts/flows.py --check
python3 -IB tests/test_flows.py
```

Download the linked HS22 ZIP separately and keep it outside the distributed site.[3][4] Check the complete release against the bundled JSON, or omit `--check` to regenerate the file:

```sh
python3 -IB scripts/flows.py --check /path/to/BACI_HS22_V202601.zip
```

- ZIP SHA-256: `376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7`.[4]
- `BACI_HS22_Y2024_V202601.csv` SHA-256: `298a39428bede6eaeb9aad1cc35e5244b7f213fa76b25a6928e4c2ebd5522134`.[4]
- JSON SHA-256: `1339a421d4c94cdc5140317aecee88b47b391284be5ae85af73d2b582ccbdffd` (479,705 bytes).

The builder requires the reviewed archive digest, reads the full annual file and multiplies `v` by 1,000 using decimal arithmetic; it does not use quantity `q`.[1][4] It rejects malformed selected rows, duplicate country-pair/subheading records, nonpositive values, fractional dollars and mismatched totals. The offline tests also pin a separate row-wise calculation of all edges and both sets of denominators, not just a checksum of the displayed subset. This checks extraction, not independent corroboration of CEPII’s estimates. Recheck permissions, metadata, coverage and calculations before changing the pinned edition.

## Sources

[1] https://cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html — CEPII, BACI methodology, variables and FAQ
[2] https://www.etalab.gouv.fr/wp-content/uploads/2018/11/open-licence.pdf — Etalab, Open Licence 2.0 (PDF)
[3] https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37 — CEPII, BACI catalogue and release links
[4] https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip — CEPII, BACI HS22 V202601 (ZIP, 301 MB)
