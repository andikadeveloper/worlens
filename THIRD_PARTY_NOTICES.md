# Data and dependency notices

## Demo

Credit: **U.S. Geological Survey**. The [event pack](https://github.com/andikadeveloper/worlens/blob/149bb1376a00a9f78c9e19192dcec3e3abe68b9e/src/lib/demo.json) contains selected numerical facts and event links from the [USGS Earthquake Catalog](https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2023-01-01&endtime=2025-01-01&minmagnitude=6.8&orderby=magnitude), retrieved 25 December 2026. All selected events had network code `us` and review status `reviewed` in that response. This refers to USGS catalog status, not a review of this app. Magnitudes may be revised. Worlens selected events, reduced origin timestamps to UTC dates, wrote short place labels and associated places for navigation, including nearby offshore events. No photographs, publisher prose or agency logos are bundled.

USGS describes its own data and information as being in the U.S. public domain. This does not apply to all third-party content on USGS sites. See [USGS copyrights and credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits). No agency endorsement is implied.

## Topic atlas

Source: **U.S. Energy Information Administration**, International Energy Statistics, December 2026 snapshot. [Crude production](https://github.com/andikadeveloper/worlens/blob/149bb1376a00a9f78c9e19192dcec3e3abe68b9e/atlas/crude.json) is annual average crude oil including lease condensate in thousands of barrels per day, 2020–25. The reader matches 210 series by atlas code and uses the separately published world total. Historical estimates can change. [EIA data](https://www.eia.gov/international/data/world) · [reproduction terms](https://www.eia.gov/about/copyrights_reuse.php). This selection contains numerical data, not maps, photography or other third-party media. Commentary and illustrative calculations are by Worlens; assumptions are not observed domestic refinery output.

The shipping demo uses original schematic geography and explanatory text. See [EIA, World Oil Transit Chokepoints, 3 March 2026](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints). No tracking data is included. The earthquake view projects the USGS selection described above. Map profiles derive approximate centroids from Natural Earth. All map library notices are embedded in the generated reader.

## Geography and software

Made with [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) (public domain). The app uses `@cublya/world-atlas` 3.0.0, `countries-50m.json` (Natural Earth 5.1.2). Boundaries and labels are navigation aids, not positions on sovereignty. The geography is installed via the package manager, not checked into this source tree.

Dependencies are identified in [the lockfile](https://github.com/andikadeveloper/worlens/blob/149bb1376a00a9f78c9e19192dcec3e3abe68b9e/pnpm-lock.yaml) and retain their own licenses. A compiled site includes third-party software. Before distributing generated files, retain the licenses and notices applicable to all included dependencies. User-supplied packs retain their respective terms. The project license covers neither linked works nor user-supplied data.

### @cublya/world-atlas (ISC)

```text
Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```
