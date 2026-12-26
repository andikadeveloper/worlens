# Worlens: Your Window to the World

[Explore Worlens](https://andikadeveloper.github.io/worlens/) · [Browse the data](https://andikadeveloper.github.io/worlens/api/v1/) · [JSON index](https://andikadeveloper.github.io/worlens/api/v1/index.json)

Choose a subject, turn the globe and select a country or territory. See how its figures changed, compare two places over common years or tap a number for the calculation. The Community Edition has 239 map profiles. Coverage varies by series. No data does not mean zero.

## Try a journey

Choose **Explore → Topics** to change the globe, **Learn** to follow a story or **Play** for a challenge. **My World** holds your watchlist, last view, learning progress and passport. Find these four destinations above the globe on desktop or along the bottom of a phone. Choose Explore to return to your place, or the Worlens logo to start over. The search icon opens the country finder. In a topic or country view, **More actions** groups sharing and exports. The opening population question changes each day at midnight UTC when you reopen the atlas. Try **Surprise me** for a random place with a dated reading, or pick **Topics → Nickel → Indonesia** for a five-stop tour. Start with nickel, change a production assumption, then follow coal and oil to population and GDP. Try a detour in the oil view or download a PNG of a dated fact. Open a place profile for a local path through its available figures. See [calculations and evidence](docs/journeys.md).

Try [Through time](docs/time.md) to compare years while the globe changes. The borders stay fixed. In [Explore trade](docs/chains.md), compare other recorded suppliers to the same buyer, then share a hypothetical cut and replacement. Recorded sales tell you nothing about spare capacity.

[Learning paths](docs/study.md) offers geography games, weekly comparisons and downloadable stories. Progress stays in this tab unless you opt in to saving it on this device. Use the [offline guide](docs/offline.md) to install the public atlas and check for updates.

Open [Globe stories](docs/stories.md) for five guided comparisons. Try [Rankings through the decades](docs/eras.md) for dated snapshots from 1960 to 2025, and [Connected world](docs/chains.md) to compare the effect of two hypothetical supplier cuts. In [Classroom](docs/classroom.md), prepare a lesson, print a worksheet or download a square fact image. **Play** includes daily rounds, friend challenges and a passport. A challenge link shares the questions, not your score.

## Topic atlas

Explore 52 topics and measures, including [population](https://andikadeveloper.github.io/worlens/topic/population/), [GDP](https://andikadeveloper.github.io/worlens/topic/gdp/), [nickel](https://andikadeveloper.github.io/worlens/topic/nickel/) and [annual conflicts](https://andikadeveloper.github.io/worlens/topic/state-conflicts/). Try [Indonesia](https://andikadeveloper.github.io/worlens/country/IDN/) to see which observations are available and when.

Switch with **ID** or **EN**, or open `?lang=id`. The reader remembers your language when local storage is available. Source text, some explanations, most archive entries outside Indonesia and the static directory remain in English. [Place profiles](docs/places.md) show historical milestones and reported office start dates, not a current leadership directory.

**Explore trade** compares 18 products by 2024 bilateral value, including crude, coal and nickel products. Links connect partners, not ships. The JSON index points to `trade.json`. See [trade calculations](docs/flows.md) and [additional indicators](docs/indicators.md). Military spending here is limited to US Department of Defense military outlays.

Read the source and update notes for [World Bank indicators](docs/wdi.md), [energy and minerals](docs/resources.md) and [conflict records](docs/conflict.md). Inflation here measures prices of domestic output, not consumer prices. Annual EIA crude import and export volumes, price and proved reserves cover the United States only. The [Pages runbook](docs/pages.md) covers deployment and recovery.

- Try **Energy → Indonesia → Compare**. See how many tank fills a day's output might represent under illustrative refinery and driving assumptions. They are not actual petrol deliveries.
- **Learn → Daily discovery** rotates through dated observations using the UTC date at page load. **Play → Quiz** draws each question from two same-year readings. Source links and a comparison follow each answer.
- **Watch** saves up to 40 views in browser storage. **My World → Watchlist** lets you reopen or clear them. The activity counts stay in memory until reload. No accounts, tracking pixels or analytics calls. Other pages on the same origin can access local storage. Shared links include the selected view, not your watchlist. Hosting and external sources can log normal web requests.
- The [public API](https://andikadeveloper.github.io/worlens/api/v1/) serves free, versioned static JSON. See the [developer guide](docs/pages.md#reading-guides-and-local-feedback) for the code example location, bilingual article links and optional in-tab feedback. The index includes per-place JSON, yearly coverage, series paths, units and sources. Six topic pages offer [maps you can embed](docs/pages.md#sharing-and-reuse). Keep each provider's attribution and check its terms. Estimates and historical records are not live alerts.

After `pnpm build` and `pnpm start`, open [Explore topics](http://127.0.0.1:3000/explore/). The separate local [event globe](http://127.0.0.1:3000/) accepts optional event packs and includes 18 selected earthquakes linked to 11 places in 2023–24. Markers open places, not epicenters. Try **Find a country → IDN** and filter for `Tanimbar`.

This reader is assembled from `atlas/` by `scripts/build-atlas.mjs` into a standalone `out/explore/index.html`. Its ordered browser scripts share one scope and are linted together as well as individually. The public build never reads operator configuration or external packs. A recent browser with `DecompressionStream` and `Intl.Segmenter` is required. `pnpm dev` serves the event app only; rebuild to refresh the topic reader. See [preview operations](atlas/README.md) for the separate, optional access-controlled mode.

## Run locally

Use Node.js 26.15.1 and pnpm 12.15.0 (the versions used in CI). If needed, install pnpm with `npm install --global pnpm@12.15.0`.

```sh
git clone https://github.com/andikadeveloper/worlens.git
cd worlens
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Open <http://127.0.0.1:3000>. For development use `pnpm dev` instead of building and starting. No API key, account, database, Docker or `.env` is needed. The static export in `out/` uses an origin root, not a subdirectory. `pnpm start` is a loopback preview, not a production server.

- Drag the globe, use the zoom buttons, or focus it and press the arrow keys. The globe uses a canvas projection, not a photo or WebGL.
- Press `/` outside an input to open the finder. Search by name or code, then press Enter. Press Escape to dismiss a dialog or leave a place when outside the search field.
- Open **Data Packs** (**Packs** on phones) to download the demo, load an event file, or restore the demo. Local files stay in browser memory. The finder stores up to three recent place names in local storage; use **Clear** in the finder to remove them.

## Bring your own data

Start with [the example](src/lib/demo.json). A pack is a UTF-8 JSON object, at most 1 MiB, with `version: 1`, a `name` (up to 80 characters), and an `events` array (1–500 entries). Each event uses:

- `id`: unique, 1–64 ASCII letters, digits, underscores or hyphens.
- `code`: uppercase atlas code, usually ISO alpha-3. See [the lookup](src/lib/places.ts) for the fallback. `date`: a real calendar date as `YYYY-MM-DD` in UTC.
- `title` (up to 150 characters), `source` (90), and `url` (a direct `https://` source, up to 1,024 characters, no credentials).
- Optional `summary` (600 characters) and numeric earthquake `magnitude` (−10 to 12, displayed to one decimal). Omit magnitude for other types of event.

Use plain, nonempty text and no extra fields. Use unique JSON keys. Entries appear newest first. Opening a valid pack replaces the view until reload; invalid files leave the current pack intact. The app does not fetch imported links automatically or verify the publisher. Keep personal files outside the checkout or in the ignored `packs/` directory.

## Scope and license

This repository contains the interactive reader, country finder, timeline and local pack tools. It does **not** contain the hosted edition's ingestion jobs, database, news feeds, photos, historical collection or full indicator snapshot. The demo does not connect to that service.

Original application code is licensed under [Apache-2.0](LICENSE). See [NOTICE](NOTICE) and [sources and terms](THIRD_PARTY_NOTICES.md) for the U.S. Geological Survey facts, Natural Earth geography and software licenses. See [contributing](CONTRIBUTING.md) and [security](SECURITY.md) before opening an issue or pull request.
