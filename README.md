# Worlens: Your Window to the World

Rotate the globe, search for a place, and follow dated events back to their sources. Try **Find a country → IDN** to see three earthquakes associated with Indonesia, then filter for `Tanimbar`.

This is the **community edition**, a self-contained Next.js app. The included demo has 18 selected earthquakes across 11 places from 2023–24. It is not live, comprehensive, a hazard assessment or an alert system. Markers open places, not epicenters. The atlas has 239 countries and territories; an empty page means no matching entries in the current pack.

## Topic atlas

After `pnpm build` and `pnpm start`, open [Explore topics](http://127.0.0.1:3000/explore/). This second entry point uses the same geography and provides **Oil production**, **Oil & shipping routes** and **Selected earthquakes**. Try Indonesia, change the year, compare it with Malaysia, and tap the numbers for calculations. Choose **Topics → Explore country profiles** for geographic context. The sample does not contain the full edition's country narratives. “No data” does not mean zero.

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
