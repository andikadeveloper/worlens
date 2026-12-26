# Through time / Lintas waktu

Open **Through time · Indonesia’s nickel** under **Learn**, or **Play through time** under the globe on a multi-year numeric map. Example: `#topic=nickel&year=2025&measure=output&country=IDN&time=2024`. Use **Compare with** to pin either endpoint. Choose a country on the same globe, or use the existing country comparison to see two pairs.

## Reading playback

- A frame is a published period in the bundled series, not a calendar tick. Rewind, step or drag the year slider (keyboard Home, End, arrows). Play is opt-in, advances one frame every 1.8 seconds and stops at the last. Play at the last frame starts again from the first. There are no animated transitions or automatic starts, including under reduced motion. Leaving the page, opening a dialog or interacting elsewhere pauses playback.
- The map, key, reader, list, selected country, comparison, and URL use the same period. Playback pools finite observations across all dates for the existing map’s distinct nonzero quartile thresholds. Oil keeps its physical or share cutoffs. The normal single-period key returns on close. A country can change value without changing colour. Grey means missing; it is not zero.
- Missing catalog years are listed, not filled in. A country may lack a reading at a valid frame. Missing endpoints suppress the difference; interior gaps are listed. No replacement with the nearest value or interpolation. Without a world reading, choose a country. The map can still show country values.
- The earlier and later readings are ordered by date even when scrubbing backwards. Identical dates show one value. Change is later minus earlier, calculated before rounding. Percentages and country shares change in percentage points. The denominator for each share is the published world figure for that date. World readings themselves remain in the original unit. These are endpoint comparisons, not annualized growth or causal effects.
- Estimates follow the packaged series definitions, including USGS country exceptions. A mixed series without per-observation flags gets a series note where the provider identifies estimates. Lack of a flag is not a guarantee of precision. Recheck flags against the provider tables when replacing the snapshot.

## Dated context and boundaries

- Indonesia’s share of mined nickel was 16% in 2017 (second) and 25% in 2018 (first), per the USGS Indonesia yearbook, under the highlights for each year.[1] These are context, **not** extra frames. Playback uses the 2024 and estimated 2025 mine production columns in the USGS 2026 summary, dividing Indonesia by the rounded world total.[2] No inference about refining or why output changed.
- The population chapters for South Sudan and Sudan note their separation on 9 July 2011, before the observation window.[3] The map uses the same modern Natural Earth geography throughout. No independently cleared, matching historical polygons were verified. CShapes 2.1, for example, ends in 2023 and is CC BY-NC-SA 4.0; it is not bundled.[4]
- Indonesia’s 2017 GDP frame checks the USD 1 trillion crossing against both adjacent observations from the bundled World Bank `NY.GDP.MKTP.CD` series. This is nominal GDP in current USD, not real growth.[5] The 2023 world population frame checks the 8 billion threshold against the 2022 and 2023 midyear estimates in `SP.POP.TOTL`; it does not date an exact crossing.[6]

## Sharing a comparison

Use **More actions → Share** after choosing the two years. The link preserves the topic, selected places, frame (`year`) and comparison year (`time`). It never starts playback automatically. Changing frames replaces the URL, so Back returns to the previous view rather than replaying each frame.

## Sources

[1] https://pubs.usgs.gov/myb/vol3/2017-18/myb3-2017-18-indonesia.pdf
[2] https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf
[3] https://press.un.org/en/2011/sc10318.doc.htm
[4] https://icr.ethz.ch/data/cshapes/beta.html
[5] https://data.worldbank.org/indicator/NY.GDP.MKTP.CD
[6] https://data.worldbank.org/indicator/SP.POP.TOTL
