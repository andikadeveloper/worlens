# Data and dependency notices

## Learning platform

The courses, questions, flashcards, bilingual regional briefings and World layer notes are original educational writing. Lessons link to their references; regional cases identify their underlying story and source. These links are citations, not a transfer of publisher rights. External publishers retain their own terms. No course text, cover art or audio from another learning platform is distributed here.

Course covers are decorative SVG illustrations drawn in code, not maps. The [World layer entries](packages/atlas/src/strategic-data.ts) cite the references for each case. The markers and simplified paths are illustrative, not navigational coordinates, real-time locations or exact pipeline or shipping traces. The embedded strait exercise uses the same historical flow and sources as the Hormuz story. On-device narration uses available local browser voices; no recorded voice or voice model is bundled.

## Earthquake demo

Credit: **U.S. Geological Survey**. The [event pack](apps/web/src/lib/demo.json) contains selected numerical facts and event links from the [USGS Earthquake Catalog](https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2023-01-01&endtime=2025-01-01&minmagnitude=6.8&orderby=magnitude), retrieved 25 December 2026. All selected events had network code `us` and review status `reviewed` in that response. This refers to USGS catalog status, not a review of this app. Magnitudes may be revised. Worlens selected events, reduced origin timestamps to UTC dates, wrote short place labels and associated places for navigation, including nearby offshore events. No photographs, publisher prose or agency logos are bundled.

USGS describes its own data and information as being in the U.S. public domain. This does not apply to all third-party content on USGS sites. See [USGS copyrights and credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits). No agency endorsement is implied.

## Topic atlas

### Crude oil production

Source: **U.S. Energy Information Administration**, International Energy Statistics, December 2026 snapshot. [Crude production](atlas/crude.json) is annual average crude oil including lease condensate in thousands of barrels per day, 2020–25. The reader matches 208 EIA-credited series by atlas code and uses the separately published world total. It excludes two series credited to the IEA in the annual petroleum file. Historical estimates can change. [EIA data](https://www.eia.gov/international/data/world) · [reproduction terms](https://www.eia.gov/about/copyrights_reuse.php). Commentary and illustrative calculations are by Worlens; assumptions are not observed domestic refinery output.

### Development, conflict, minerals and energy

- The World Bank: World Development Indicators, December 2026 release. Worlens selected years, mapped economies and reformatted observations. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets). [Provider credits by series](docs/wdi.md).
- Uppsala Conflict Data Program (UCDP), Uppsala University, and PRIO: UCDP/PRIO Armed Conflict Dataset and UCDP Battle-Related Deaths Dataset v26.1. Worlens selected, grouped and summarized records and estimates. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Citations and methods](docs/conflict.md).
- U.S. Geological Survey, Mineral Commodity Summaries 2026, and U.S. Energy Information Administration, December 2026 extract. [Tables, coverage and reuse](docs/resources.md). Worlens selected, labeled and converted units. No endorsement by any source is implied.

### Shipping, earthquakes and map profiles

The shipping demo uses original schematic geography and explanatory text. See [EIA, World Oil Transit Chokepoints, 3 March 2026](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints). No tracking data is included. The earthquake view projects the USGS selection described above. Map profiles derive approximate centroids from Natural Earth. All map library notices are embedded in the generated reader.

## Country archives, trade and additional indicators

- Central Intelligence Agency, _The World Factbook_, via Gerald Bauer’s public-domain conversion, January 2026 archive. Selected, edited and mapped by Worlens. Supplementary sources and dated exceptions are identified in the [place notes](docs/places.md). No current-office or endorsement claims.
- CEPII BACI HS22 V202601, released 22 January 2026, catalogue updated 30 January 2026. Reconciled estimates grouped, converted and mapped by Worlens. [Etalab Open Licence 2.0](https://www.etalab.gouv.fr/wp-content/uploads/2018/11/open-licence.pdf). Retain the source and date. See [products and method](docs/flows.md).
- World Bank WDI and Global Findex 2025, including FAO, UNHCR and ESMAP data via WDI, and Ember Yearly Electricity Data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). US Office of Management and Budget FY 2027 historical tables, public domain in the US. Worlens selected, formatted and matched these observations to places. Retain all [indicator credits and supplementary terms](docs/indicators.md) and the [World Bank terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) on redistribution. No endorsement. This is not official UNHCR information.

## Learning examples

### Historical rankings and globe stories

- The World Bank: World Development Indicators, December 2026 vintage. Worlens selected, matched and reformatted GDP, population, fertility and life expectancy observations and two Chinese manufacturing value added readings. See the [time series credits](docs/eras.md) and [story sources](docs/stories.md) for providers, calculations and classification dates. Preserve the acknowledgment, changes, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), including dispute resolution and downstream acknowledgment. No endorsement implied.
- Source: U.S. Energy Information Administration, International Energy Statistics, December 2026 extract. The historical crude rankings use selected EIA-credited production observations, excluding IEA-credited records. See the [source checks](docs/eras.md).

### Hormuz and Indonesian nickel

- The Hormuz exercises use historical EIA estimates from [World Oil Transit Chokepoints, table 3](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints), based on Vortexa tanker tracking. The first-half 2025 average was 20.9 million barrels of oil per day. The visual story also uses EIA’s approximate quarter of maritime oil trade and 89% Asian destination share for crude oil and condensate in the same period. Diagrams are original. No tracking records are included. Days closed and rerouted shares are hypothetical.
- The [USGS Minerals Yearbook, Indonesia 2024](https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf) describes processing demand behind higher nickel output in 2024. The example does not attribute the next year's market share to a single cause.

### Geopolitics curriculum

The 30 lesson scenarios, schematic diagrams and assessments are original. The procedural example in level 16 summarizes [Article 20 of the ASEAN Charter](https://asean.org/wp-content/uploads/2024/07/27th-reprint_The-ASEAN-Charter-14042020-final.pdf#page=26). The document is linked for reference only. The catalog charts reuse the observations, dates, rounding and source links in the community stories. Simulated quantities in the lessons are fictional.

## Optional self-hosting

The server and worker integrate node-postgres (`pg`), PostgreSQL and PostGIS. No database, container image or live feed is distributed with the source. Before distributing an image, review the base system, included libraries, license texts, notices and corresponding source obligations independently. See the [PostgreSQL licence](https://www.postgresql.org/about/licence/) and [PostGIS licensing FAQ](https://postgis.net/documentation/faq/gpl-license/).

The optional USGS, World Bank and GOV.UK adapters are disabled by default. These services and their content are not covered by the project licence. Check [provider credits and terms](docs/providers.md#coverage-and-reuse) before enabling any retrieval, storage, display or redistribution. Official announcements are not independent reporting.

## Geography and software

The Community Edition embeds the Latin variable font from `@fontsource-variable/dm-sans` 6.0.0. Copyright 2014 The DM Sans Project Authors (https://github.com/googlefonts/dm-fonts). The reader includes the full SIL Open Font License 1.1 in its software notices. Keep that license with the font.

Made with [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) (public domain). The app uses `@cublya/world-atlas` 3.0.0, `countries-50m.json` (Natural Earth 5.1.2). Boundaries and labels are navigation aids, not positions on sovereignty. The geography is installed via the package manager, not checked into this source tree.

Dependencies are identified in [the lockfile](pnpm-lock.yaml) and retain their own licenses. A compiled site includes third-party software. Before distributing generated files, retain the licenses and notices applicable to all included dependencies. User-supplied packs retain their respective terms. The project license covers neither linked works nor user-supplied data.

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

## State and optional reporting

[Redux Toolkit](https://github.com/reduxjs/redux-toolkit), [Redux](https://github.com/reduxjs/redux), [Redux Thunk](https://github.com/reduxjs/redux-thunk), [Reselect](https://github.com/reduxjs/reselect), [Immer](https://github.com/immerjs/immer) and [Standard Schema](https://github.com/standard-schema/standard-schema) are MIT licensed. Their notices travel in the reader. The event demo also uses [React Redux](https://github.com/reduxjs/react-redux) under the MIT license.

[GDELT Article List](https://blog.gdeltproject.org/announcing-the-gdelt-article-list-rss-feed/) is an optional discovery index for self-hosted installations. The worker filters and deduplicates headline, publisher domain, HTTPS link and publication or indexing time. Publishers retain their rights. Check reuse terms before enabling display. No news content ships in the source, portable download or Pages build. See [operations](docs/feed-operations.md#gdelt-headlines).

### saxes 6.0.0

```text
The ISC License

Copyright (c) Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

====

The following license is the one that governed sax, from which saxes
was forked. Isaac Schlueter is not *directly* involved with saxes so
don't go bugging him for saxes issues.

The ISC License

Copyright (c) Isaac Z. Schlueter and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

====

`String.fromCodePoint` by Mathias Bynens is no longer used, but it can
still be found in old commits. It was once used according to terms of
MIT License, as follows:

    Copyright Mathias Bynens <https://mathiasbynens.be/>

    Permission is hereby granted, free of charge, to any person obtaining
    a copy of this software and associated documentation files (the
    "Software"), to deal in the Software without restriction, including
    without limitation the rights to use, copy, modify, merge, publish,
    distribute, sublicense, and/or sell copies of the Software, and to
    permit persons to whom the Software is furnished to do so, subject to
    the following conditions:

    The above copyright notice and this permission notice shall be
    included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
    MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
    LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
    OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
    WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### xmlchars 2.2.0

```text
Copyright Louis-Dominique Dubeau and contributors to xmlchars

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## Historical story context

The [story collection](packages/atlas/src/editorial.ts) links each account to its source. EIA country analyses and transit data inform the oil routes, Guyana and Venezuela. The IEA covers Indonesian nickel policy, Ivanhoe Mines reports its Lobito trial and USDA Cairo documents the Egyptian wheat purchase. Other references include the World Bank on Singapore’s exports and Vietnam’s grid, the African Development Bank on Kenya’s Last Mile project, Japan’s Ministry of Education on school reuse and UNHCR on eastern Chad.

Energy and industry stories also draw on Singapore’s Economic Development Board, AEMO, New Zealand’s MBIE, RTE, the Natural Resources Institute Finland, Brazil’s INPE, USGS, BHP, Rio Tinto, the London Bullion Market Association, the Bank of Ghana and Malaysia’s MITI. The other stories reference the UN Black Sea Grain Initiative, WFP, UNCTAD, UNICEF, UN DESA, UNHCR, UCDP, the World Bank, the ILO, the US Government Accountability Office, the US Bureau of Economic Analysis and the USMCA rules of origin published by USTR.

Additional context on [Viv Ansanm](https://main.un.org/securitycouncil/en/content/viv-ansanm) and [Azawad in northern Mali](https://digitallibrary.un.org/record/3925661) comes from United Nations Security Council materials.

Worlens uses factual observations, original bilingual summaries, illustrative examples and an original route sketch. No publisher articles, photographs or maps are bundled. External publications remain subject to their publishers’ terms. The original atlas data credits and qualifications still apply.
