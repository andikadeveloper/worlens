# Optional hosted feeds

The [self-hosted service](self-hosting.md) makes **no provider requests by default**. The public atlas, static files and the `live` historical publication never consume these feeds. The feed API has no effect on `/readyz`, historical freshness, rollback or the globe. A fresh source edition does not make an annual statistic a current estimate, or an earthquake catalog an alert service.

## Decide what to enable

Check the [provider scopes, terms, credits and exceptions](providers.md#coverage-and-reuse) against the current sources first. Set a switch to the exact string `1` only if you have authorization for the indicated retrieval, retention and display. Leave it unset otherwise. These switches do not constitute permission. Keep the installation on loopback or behind a restricted HTTPS proxy. Do not cache these routes or log credentials, bodies or query strings there.

| Switch                | Fixed selection                                                                              | Worker schedule               | Source expiry                                     |
| --------------------- | -------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------- |
| `WL_ENABLE_GDELT`     | Selected headlines from the GDELT Article List                                               | Startup, then every minute    | Delayed after 20 minutes, withheld after 24 hours |
| `WL_ENABLE_USGS`      | USGS rolling day, earthquakes M ≥ 2.5 only                                                   | Startup, then every 5 minutes | 15 minutes after generation                       |
| `WL_ENABLE_WDI`       | World Development Indicators source 2, Indonesia (`IDN`), population (`SP.POP.TOTL`), people | Startup, then every 24 hours  | 120 days after release at midnight UTC            |
| `WL_ENABLE_REPORTING` | GOV.UK official news stories, not independent or global news                                 | **Never**                     | Withhold entries seven days old or older          |

Use the [normal installation prerequisites and secrets](self-hosting.md#start-a-new-installation). Apply migration 002 via `migrate` and rebuild both apps from the same source. The base Compose file keeps the worker on an internal network and does **not** pass numeric switches. The [feeds override](../infrastructure/feeds.compose.yaml) adds worker egress and passes the GDELT and numeric switches and `WL_INDICATOR_COUNTRIES` to the worker and server. It does not enable any feed by itself. Example **only after authorization** for USGS:

```sh
export WL_ENABLE_USGS=1
# Set WL_ENABLE_WDI=1 separately only if approved.
docker compose -f compose.yaml -f infrastructure/feeds.compose.yaml up --build -d --wait
```

For [GDP growth and life expectancy](indicator-refresh.md), set `WL_INDICATOR_COUNTRIES` to the approved list on **both worker and server** using the same override. It shares a separate file volume, read-only on the server. Recreate both services when the list changes. `/api/live/v1/updates/indicators` reads that file, not the population database route `/api/live/v1/indicators`. Neither setting enables the other.

Keep the same project and both `-f` options on subsequent operations. Run one watch worker. Each job waits its own interval after completion, including after a failure. `once`, `rollback` and `resume` are local atlas commands, not feed triggers. The server already has its original front network for the loopback port. Reporting alone needs no worker override. Compose networking is not a destination firewall: restrict provider egress to HTTPS on the enabled hosts (`data.gdeltproject.org`, `earthquake.usgs.gov`, `api.worldbank.org`) for the worker and `www.gov.uk` for reporting on the server, only where authorized. The adapters use fixed URLs, reject redirects and never forward client credentials.

For reporting only, supply `WL_ENABLE_REPORTING=1` and a separate `WL_REPORTING_TOKEN` generated with `openssl rand -hex 32` to the server through the deployment secret environment. Recreate the server. Keep that secret outside the repository, URLs, frontend, screenshots and logs; Docker administrators can inspect environment settings. Authenticate individual users and apply request limits at the proxy. The bearer is a shared service credential, not an end-user identity. Never have a proxy insert intent or automatically request reporting on page load.

## Read an edition in the atlas

On the self-hosted root, open **About Worlens → Server updates** (**Tentang Worlens → Pembaruan server**). Choose a channel, then **Load** (**Muat**). Opening the panel or choosing a channel does not request anything. Each load reads one fixed route on this server, not a provider. No map location, query, credentials or referrer are sent. External evidence links open only when followed.

- **Earthquakes · USGS** (**Gempa · USGS**) reads `earthquakes`. The window ends at catalog generation, not when you open it. Read the magnitude and type, review status, event and revision times, latitude, longitude and depth together. Follow the USGS event link for the source record. A selected country never filters the catalog. Coordinates are not a country assignment or an assessment of who felt shaking. Records can be revised. No qualifying events does not mean safe.
- **Population · IDN** (**Penduduk · IDN**) reads `indicators` for Indonesia only. Check the observation year and status beside each value and the World Bank credits, terms and licence below each page. Missing years are omitted. The release date is not a live count.
- **Indicators** (**Indikator**) reads the separate `updates/indicators` edition of annual real GDP growth and life expectancy at birth. Only configured economies are covered. The place filter operates locally. Missing observations are not zero.

Check the source date, retrieval time and expiry in UTC. The worker can publish a replacement while the panel is open. **Reload** reads the latest available edition; it does not start a worker job. There is no polling or saved feed copy. Closing the panel or changing channels clears the results. At expiry, including on return to a suspended tab, the catalog or population edition disappears. **Retry** is manual; a disabled, unavailable, invalid or expired edition is not an empty catalog.

These channels do not supply humanitarian assessments, officeholders, images or news. Those require [separately approved editions](updates.md). The reader does not access the request-only reporting API. The portable and Pages readers include neither these controls nor the hosted read endpoints.

## HTTP contract

The following contract covers only the three switches in the table above. All paths below are under `/api/live/v1/`. No query string, input URL, paging or request body is needed. Responses use `Cache-Control: private, no-store`, including errors. A disabled feed returns 404. Unsupported methods return 405; query strings return 400 on enabled routes. Missing or expired data and upstream failures return 503, not an empty success. A full read queue or exhausted reporting budget returns 429 with `Retry-After`.

Successful GET responses contain `version: 1`, `status: "fresh"`, `expiresAt`, `provenance` and `items` newest first. Provenance includes `provider`, canonical `url`, `attribution`, `sourceAt`, `fetchedAt` and `sha256` of the **adapter edition**, before hosted selection, not a response checksum. Dates are ISO timestamps. Show attribution, observation time or year, units and qualifications alongside the data.

- **GET or HEAD `earthquakes`** reads only the database. Up to 2,000 items with `id`, `magnitude`, `magnitudeType`, `occurredAt`, `updatedAt`, `latitude`, `longitude` (degrees), `depthKm`, `review` and a derived USGS `url`. No place text. Credit U.S. Geological Survey. A valid empty catalog is not an all-clear.
- **GET or HEAD `indicators`** reads only the database. Up to 100 numeric observations with `country`, `indicator`, `year`, `value`, `unit`, `observationStatus`. Preserve estimate flags. Missing observations are omitted, never zero-filled. Include the supplied credit, [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and notice of selection, reordering and reformatting.
- **GET `reporting`** only after a deliberate reader action. Require `Authorization: Bearer <64 lowercase hex characters>` and `X-Worlens-Request: reporting`. A missing or misconfigured server token disables the route. Invalid credentials give 401; missing intent or a prefetch purpose gives 400. HEAD never contacts GOV.UK. The server allows one upstream attempt per ten seconds per process, including failures; restarting resets this limit. No prefetch, retry, caching, database storage or content logging. Return at most ten `publisher`, `headline`, `url`, `publicAt` items. The timestamp may describe an update. Render headlines as text with direct publisher links (`rel="noopener noreferrer"` for new tabs) and the returned credit: Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Do not persist results or their digests downstream.

## Monitor and stop

Watch worker `feed` events by provider. `published` means a newer source edition replaced its predecessor atomically. `unchanged` keeps the original fetch and expiry. `retained` means the source regressed or the digest changed at the same source time; review before changing policy. `failed` covers provider, validation, expiry, all-null population or database failure. There are no raw payloads or stack traces in these events. A failure cannot renew or erase the previous edition. Monitor each route independently: a last valid result may still be readable after a failure.

Only `feeds.publish` is granted to the writer in the separate `feeds` schema. The reader can select only the `feeds.fresh` view there, not the base tables. The API rechecks expiry after reading. Keep database and application clocks synchronized. There is one retained edition per fixed source, with typed observations and provenance, no revision archive. Expired editions stay inaccessible pending replacement. The standard `live`-only backup does not include them. Migrate a fresh recovery project at the matching revision before restoring the historical schema; repopulate feeds only if still authorized.

To stop just the file-based indicators, [withdraw access on both services](indicator-refresh.md#withdraw-access) and keep the override for any remaining worker feeds. Stopping only the worker leaves the previous edition readable.

To stop all feeds above, clear `WL_INDICATOR_COUNTRIES`, all three switches and the reporting token, then recreate the server and worker with `docker compose -f compose.yaml up -d --wait` (keep any unrelated overrides you still need). Omitting the feeds override removes the indicator mounts and the worker's egress attachment. Verify 404 for each disabled route, including `updates/indicators`. Disabling does not erase retained rows or the indicator volume. If rights end, have the database administrator purge the affected feed tables and matching edition together, plus any copies, according to the retention policy. Never use an atlas rollback as a feed purge.

## Offline checks

From the installed workspace, no generated atlas or network access required:

```sh
node --permission --allow-fs-read='*' --test-isolation=none --test tests/hosted/feeds.test.ts tests/providers/*.test.ts
```

Run `pnpm test:postgis` after following the [integration prerequisites](operations.md). The harness verifies a fresh database and its random marker before exercising synthetic publication races, failure retention and reader privileges. A one-shot test container receives temporary reader and writer credentials. Do not give both to a normal service.

## GDELT headlines

Set `WL_ENABLE_GDELT=1` on both the worker and server using the feeds override above. Allow worker HTTPS access to `data.gdeltproject.org`. Only enable display where permitted by publisher terms. This switch requires no token or new migration.

One worker checks the [GDELT Article List](https://blog.gdeltproject.org/announcing-the-gdelt-article-list-rss-feed/) [RSS feed](https://data.gdeltproject.org/gdeltv3/gal/feed.rss) on startup and one minute after each successful check. It uses the published edition’s ETag when available. A 304 keeps the edition unchanged. No reader input reaches GDELT. An upstream failure leaves the previous file intact. Retry delays start at one minute, double up to an hour and respect a longer HTTP Retry-After.

The feed covers a rolling 15-minute window. Reports can arrive in batches. The worker matches selected English and Indonesian terms in headlines about conflicts, disasters, sanctions, Cuba and Hormuz. Titles stay in their original language. The first check only covers the available window. Each later check combines it with recent links from `news.json`, keeping up to 75 distinct HTTPS links from the last three hours of feed time. Outages, language, missing keywords and volume can leave gaps. Times may reflect publication or indexing. They cannot establish when an event happened or verify a claim. Do not use this feed for emergency alerts.

To verify delivery, look for a `gdelt` worker result of `published` followed by `unchanged` or another publication. The worker replaces `news.json` atomically in the shared indicator volume. Check `GET /api/live/v1/news` on the same installation. It returns 404 when disabled and 503 for missing, corrupt or day-old editions. The existing `fetchedAt` field carries the RSS build time and `seenAt` carries the item date. A cached response cannot advance either time. Open **News** or **Berita** on Home and compare the UTC edition time with the API. The reader checks its own server every 30 seconds while the tab is open. It marks editions older than 20 minutes delayed and keeps the last available timestamp on request failure.
