# Country and territory profiles · historical edition

`atlas/places.json` is independent of the hosted service. It needs no credentials, provider calls, map geometry or private files. **Show “Historical snapshot” beside this material. For leadership, show “Reported start date · not a current officeholder list”.** Never describe `date` as a verification date, term end, or proof that someone still serves. The entries are selected, not a cabinet directory; missing officials do not imply vacancies.

## Coverage and provenance

The 239 keys match `isoA3 || adm0A3` for the installed 50m atlas, not a list of sovereign states. All have a region, terrain, sources and at least one dated milestone. Counts are calculated from this edition:

| Field        | Places | Interpretation                                                       |
| ------------ | -----: | -------------------------------------------------------------------- |
| history      |    239 | 315 milestones, not comprehensive timelines                          |
| resources    |    231 | Selected natural resources, not commercial reserves                  |
| industries   |    227 | Examples, not output shares or a ranking                             |
| capital      |    223 | As listed in the archive; retain administrative qualifiers           |
| government   |    219 | Source classification, not an assessment of effective control        |
| relations    |    219 | Mainly two examples from the 2023 export partner list, not alliances |
| leaders      |    184 | 266 dated office entries, not necessarily first appointments         |
| why          |     41 | Geographic context or a separately dated example                     |
| developments |      1 | Indonesia, also available in Indonesian                              |

**Source credit:** Central Intelligence Agency, _The World Factbook_, via Gerald Bauer’s `factbook/factbook.json` public-domain conversion.[7][8]

The country files in the pinned distribution were checked byte for byte against the 22 January 2026 archive, not dated by the later README changes.[14][21] This dates a collection, not every observation. Western Sahara is a legacy entry from before coverage ceased in 2020; only its physical geography, resources, industries and a historical ceasefire milestone are eligible here.[8] Nothing here takes a position on sovereignty or recognition.

- The explicit crosswalk maps 235 atlas identities to Factbook GEC codes, **not ISO alpha-2**.[7][8] For `PSE` the West Bank and Gaza Strip files are cited separately; `IOA` uses Christmas Island and the Cocos (Keeling) Islands, not the British Indian Ocean Territory.[7] No national government or capital is inferred for either composite.
- `ALA` uses Finland’s foreign ministry on Åland and its autonomy.[20] `KAS` uses NASA Earth Observatory on Siachen Glacier; its milestone concerns observation from orbit, not jurisdiction.[19]
- For the Factbook profiles, `sources` points to exact pinned JSON files. Geography uses Location (broad region), Terrain, Elevation and selected Geography notes. Government uses Capital, Government type, Independence, Constitution and Executive branch. Industries and export partners are from Economy; resources are from Geography.[7][9] HTML tags are removed, entities decoded and whitespace collapsed. Long inventories become selections of whole examples, not character slices. Some entries are rewritten. Neither backgrounds nor complete upstream objects are shipped.
- Historical events use short original summaries of Background and Government or a narrow, full-field match for a dated independence entry. A date printed under Independence is not necessarily an independence event. Federation, constitutional change, declarations, recognition and changes in territorial status are treated separately.[7] A constitutional entry is added only for an explicit effective date, with selected exclusions. The script checks source years for authored Factbook events; that check does not independently establish the interpretation.
- The leadership parser accepts a single named office with an explicit full “since” date, deduplicates identical entries and preserves source spelling and capitalization.[7] It omits imprecise dates, selected transitions, disputed or inconsistent entries and complex multi-office descriptions. Examples held back include the Marshall Islands presidency and Romania’s prime minister. Fields may be outdated or incomplete even in the source; archive fidelity is not independent confirmation of every assertion.

### Indonesia

For `IDN`, prefer the `Id` suffix for localized strings and `history[].textId` for Indonesian milestones. Office and source labels are separate from translated narrative. Geography, government, the capital plan, international participation, 2023 trade partners and most historical events use the Indonesia file.[9]

The 1950 admission resolution is listed under Indonesia in the UN library guide.[18] The Cabinet Secretariat documents the presidential and vice-presidential inauguration on 20 October 2024.[24]

The figure of **62%** is the USGS estimate of Indonesia’s share of global **mined nickel production in 2024**, not reserves, refined metal or the following year.[17] The account of nickel ore and bauxite export restrictions describes the stated policy purpose, not measured effects.[17]

## Redistribution

The CIA’s archived copyright notice permits copying the public-domain Factbook but excludes its official seal.[10] The JSON converter separately dedicates its datasets and scripts to the public domain.[8] Preserve the source credit. No seals, logos, portraits, photographs or official endorsements are included.

Additional publications are cited for individual facts expressed in original wording, not redistributed as documents, images, tables or licensed databases.[17][18][19]

No blanket public-domain claim is made for those sites or the Finnish and Indonesian government pages.[20][24] The project licence covers Worlens contributions; retain the project licence, notices and this provenance note on redistribution.

## Rebuild and verify

From the project root, using Python 3, with Node and the locked atlas dependency installed for the geography test:

```sh
curl -fL https://codeload.github.com/factbook/factbook.json/zip/144d6977b2b01ac1cbd220de754c0a005616760b -o "$TMPDIR/factbook.zip"
python3 -B scripts/places.py "$TMPDIR/factbook.zip"
python3 -B -m unittest discover -s tests -p test_places.py
sha256sum atlas/places.json
```

The builder reads the archive in memory and rejects any input except SHA-256 `939e98689cb8afec5cf7dfcfdc75bcdfe5434335143d42ea3ca7bd5c3f03cd34`. If GitHub repackages the ZIP, review the members before changing the pin. The dated text selections and supplemental facts live in the builder. Do not fetch them at runtime. Expected output: 289,226 bytes; SHA-256 `92e3ef98b5fd3d5b5f058bbf4f35e9b796add50191398052e023a18bc5fab8f0`.

At preparation on 26 December 2026, all 239 distinct pinned Factbook reader URLs returned HTTP 200 with bodies matching their archive members. Supplementary sources were read separately. The Finnish ministry and Indonesian Cabinet Secretariat pages were readable via extraction but direct requests here returned 403 and timed out, respectively. Links can change; the offline pack does not depend on them to open.

## Sources

[7] https://codeload.github.com/factbook/factbook.json/zip/144d6977b2b01ac1cbd220de754c0a005616760b
[8] https://raw.githubusercontent.com/factbook/factbook.json/144d6977b2b01ac1cbd220de754c0a005616760b/README.md
[9] https://raw.githubusercontent.com/factbook/factbook.json/144d6977b2b01ac1cbd220de754c0a005616760b/east-n-southeast-asia/id.json
[10] https://simonw.github.io/cia-world-factbook-2020/docs/contributor_copyright.html
[14] https://api.github.com/repos/factbook/factbook.json/commits?path=east-n-southeast-asia/id.json&per_page=1
[17] https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf
[18] https://research.un.org/en/unmembers/currentmembers
[19] https://science.nasa.gov/earth/earth-observatory/siachen-glacier-152572
[20] https://um.fi/the-special-status-of-the-aland-islands
[21] https://codeload.github.com/factbook/factbook.json/zip/783ed27f7a1116663c10e7b39d162d0c4500505d
[24] https://setkab.go.id/en/farewell-welcome-ceremony-for-indonesias-president-from-jokowi-to-prabowo-subianto
