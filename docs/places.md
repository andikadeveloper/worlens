# Country and territory profiles

Label profiles **“Historical snapshot”**. Beside leadership entries, show **“Reported start date · not a current officeholder list”**. The `date` field is not a verification date, a term end or proof that someone still serves. The selection is not a cabinet directory. A missing official does not imply a vacancy.

`atlas/places.json` works independently of the hosted service. Reading it requires no credentials, provider calls, map geometry or private files.

## Check profile coverage

The 239 keys match `isoA3 || adm0A3` in the installed 50m atlas. They do not represent a list of sovereign states. Every profile includes a region, terrain, sources and at least one dated milestone. The table counts places in this edition.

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

## Trace a profile to its sources

**Source credit:** Central Intelligence Agency, _The World Factbook_, via Gerald Bauer’s `factbook/factbook.json` public-domain conversion.[7][8]

The country files in the pinned distribution match the 22 January 2026 archive byte for byte. Later README edits do not change the archive date.[14][21] That date applies to the collection, not every observation.

Western Sahara’s entry predates the end of coverage in 2020. Only its physical geography, resources, industries and a historical ceasefire milestone qualify here.[8] Nothing here takes a position on sovereignty or recognition.

### Match places to archive files

The crosswalk explicitly maps 235 atlas identities to Factbook GEC codes, **not ISO alpha-2**.[7][8] Check these cases before interpreting a profile:

- `PSE` cites the West Bank and Gaza Strip files separately. `IOA` uses Christmas Island and the Cocos (Keeling) Islands, not the British Indian Ocean Territory.[7] Worlens infers no national government or capital for either composite.
- `ALA` uses Finland’s foreign ministry on Åland and its autonomy.[20]
- `KAS` uses NASA Earth Observatory on Siachen Glacier. Its milestone concerns observation from orbit, not jurisdiction.[19]

### Check geography, government and economy

In Factbook profiles, `sources` points to the exact pinned JSON files. Check the following source fields:[7][9]

- Geography: Location (broad region), Terrain, Elevation, selected Geography notes and natural resources.
- Government: Capital, Government type, Independence, Constitution and Executive branch.
- Economy: industries and export partners.

Worlens removes HTML tags, decodes entities and collapses whitespace. It selects whole examples from long inventories rather than cutting text at a character limit. Some entries are rewritten. The pack omits background texts and complete upstream objects.

### Check milestones and leaders

Historical entries use short original summaries of Background and Government or a narrow match against the entire field for a dated independence entry. A date under Independence may instead describe federation, constitutional change, a declaration, recognition or a change in territorial status. Worlens distinguishes these events.[7] Constitutional entries require an explicit effective date, with selected exclusions. The script checks source years for authored Factbook events but cannot independently confirm their interpretation.

The leadership parser accepts a single named office with an explicit full “since” date. It removes identical entries and preserves source spelling and capitalization.[7] It omits imprecise dates, selected transitions, disputed or inconsistent entries and complex multi-office descriptions. Examples held back include the Marshall Islands presidency and Romania’s prime minister. Even a faithful copy of the archive can be outdated or incomplete. It does not independently confirm every assertion.

## Use the Indonesia profile in Indonesian

For `IDN`, prefer the `Id` suffix for localized strings and `history[].textId` for Indonesian milestones. Keep office and source labels separate from translated narrative. The Indonesia file supplies geography, government, the capital plan, international participation, 2023 trade partners and most historical events.[9]

The 1950 admission resolution is listed under Indonesia in the UN library guide.[18] The Cabinet Secretariat documents the presidential and vice-presidential inauguration on 20 October 2024.[24]

The figure of **62%** is the USGS estimate of Indonesia’s share of global **mined nickel production in 2024**, not reserves, refined metal or the following year.[17] The account of nickel ore and bauxite export restrictions describes the stated policy purpose, not measured effects.[17]

## Attribution and reuse

The CIA’s archived copyright notice permits copying the public-domain Factbook but excludes its official seal.[10] The JSON converter separately dedicates its datasets and scripts to the public domain.[8] Preserve the source credit. No seals, logos, portraits, photographs or official endorsements are included.

Additional publications are cited for individual facts expressed in original wording, not redistributed as documents, images, tables or licensed databases.[17][18][19]

No blanket public-domain claim is made for those sites or the Finnish and Indonesian government pages.[20][24] The project licence covers Worlens contributions; retain the project licence, notices and this provenance note on redistribution.

## Rebuild and verify the profiles

Run these commands from the project root with Python 3. The geography test also needs Node and the locked atlas dependency. Set `TMPDIR` to a private, writable directory outside the checkout. Use an empty directory so the download cannot overwrite another archive.

```sh
curl -fL https://codeload.github.com/factbook/factbook.json/zip/144d6977b2b01ac1cbd220de754c0a005616760b -o "$TMPDIR/factbook.zip"
python3 -B scripts/places.py "$TMPDIR/factbook.zip"
python3 -B -m unittest discover -s tests -p test_places.py
sha256sum atlas/places.json
```

The builder reads the archive in memory and accepts only SHA-256 `939e98689cb8afec5cf7dfcfdc75bcdfe5434335143d42ea3ca7bd5c3f03cd34`. If GitHub repackages the ZIP, review its members before changing the pin. The builder contains the dated text selections and supplemental facts. Do not fetch them at runtime.

Expected output: 289,226 bytes; SHA-256 `92e3ef98b5fd3d5b5f058bbf4f35e9b796add50191398052e023a18bc5fab8f0`.

### Archive link checks

On 26 December 2026, all 239 distinct pinned Factbook reader URLs returned HTTP 200 with bodies matching their archive members. Supplementary sources were read separately. Extraction worked for the Finnish ministry and Indonesian Cabinet Secretariat pages, but a direct request to the ministry returned 403 and one to the Secretariat timed out. Links can change. The offline pack opens without them.

## Sources

- [7] https://codeload.github.com/factbook/factbook.json/zip/144d6977b2b01ac1cbd220de754c0a005616760b
- [8] https://raw.githubusercontent.com/factbook/factbook.json/144d6977b2b01ac1cbd220de754c0a005616760b/README.md
- [9] https://raw.githubusercontent.com/factbook/factbook.json/144d6977b2b01ac1cbd220de754c0a005616760b/east-n-southeast-asia/id.json
- [10] https://simonw.github.io/cia-world-factbook-2020/docs/contributor_copyright.html
- [14] https://api.github.com/repos/factbook/factbook.json/commits?path=east-n-southeast-asia/id.json&per_page=1
- [17] https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf
- [18] https://research.un.org/en/unmembers/currentmembers
- [19] https://science.nasa.gov/earth/earth-observatory/siachen-glacier-152572
- [20] https://um.fi/the-special-status-of-the-aland-islands
- [21] https://codeload.github.com/factbook/factbook.json/zip/783ed27f7a1116663c10e7b39d162d0c4500505d
- [24] https://setkab.go.id/en/farewell-welcome-ceremony-for-indonesias-president-from-jokowi-to-prabowo-subianto
