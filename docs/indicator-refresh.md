# Daily World Bank indicator checks

The [self-hosted worker](self-hosting.md) can check two annual World Development Indicators (WDI, source `2`). **Off by default.** This does not update the historical map, static API, database or [separate Indonesia population feed](feed-operations.md). A daily check does not produce daily observations.

## Before enabling

Review the current series metadata, third-party restrictions, credits and your permission to retrieve, store and display the results. The [growth credits](wdi.md#attribution-and-reuse) and [life expectancy credits](eras.md#world-bank-series) describe reviewed historical extracts, not clearance for future releases. The worker does not check for changes in licensing or providers.

- [Real GDP growth (`NY.GDP.MKTP.KD.ZG`)](https://api.worldbank.org/v2/sources/2/series/NY.GDP.MKTP.KD.ZG/metadata?format=json): annual percent change at constant prices, not a change in current US dollars. Credit The World Bank: World Development Indicators; national statistical organizations and central banks; OECD, National Accounts data files; World Bank staff estimates.
- [Life expectancy at birth (`SP.DYN.LE00.IN`)](https://api.worldbank.org/v2/sources/2/series/SP.DYN.LE00.IN/metadata?format=json): years under the mortality rates of the observation period, not an individual forecast. Estimates may include interpolation. Credit The World Bank: World Development Indicators; UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics.

Keep the source link, credits, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) including dispute resolution and acknowledgment obligations, and the change notice with any permitted redistribution. Worlens selects, orders and reformats observations; it does not fill gaps or estimate values. No endorsement is implied.

## Choose places and operate the worker

Follow the [self-hosting prerequisites](self-hosting.md#start-a-new-installation). Use the same project, credentials and reviewed build for both services. The base Compose file alone does not pass `WL_INDICATOR_COUNTRIES` or mount the edition. The [feeds override](../infrastructure/feeds.compose.yaml) passes the setting to **both worker and server** and mounts `indicator-edition` at `/var/lib/worlens-indicators/`, writable by the worker and read-only on the server. It also gives the worker network access. Restrict indicator requests to HTTPS on `api.worldbank.org`. Run one watch worker. Never expose the volume as a web root.

Choose one to eight distinct uppercase `places[].code` values from `out/evidence/v1.json`, separated by commas without spaces. No aliases, `ALL` or `WLD`. Choose places with both series. This does not require `WL_ENABLE_WDI` (Indonesia population) or `WL_ENABLE_UPDATES` (editorial files). Example **only after authorization**:

```sh
export WL_INDICATOR_COUNTRIES=IDN,JPN
docker compose -f compose.yaml -f infrastructure/feeds.compose.yaml up --build -d --wait
```

Keep both `-f` options for subsequent operations. To change the selection, export the new list and recreate **both** services on the running installation. A restart alone does not apply environment changes.

```sh
docker compose -f compose.yaml -f infrastructure/feeds.compose.yaml up -d --no-deps --force-recreate --wait worker server
```

The worker checks on startup and waits 24 hours after each attempt, including failures. Requests are sequential, one per place and series, subject to the [adapter timeout and retry rules](providers.md#failure-policy). Shutdown interrupts the wait and stops further calls after the bounded in-flight request. `once`, `rollback` and `resume` never run this job.

After an `indicators` publication, check the response on the configured loopback port:

```sh
curl -fsS "http://127.0.0.1:${WL_PORT:-3080}/api/live/v1/updates/indicators"
```

The server validates the entire file before filtering by country and expiry. A malformed, incomplete or mixed-release file returns 503, even if the offending row would be hidden. A missing file or disabled route returns 404. A valid file returns 200 with only unexpired readings in the server’s selection, possibly none. Check the countries and dates, not just the status: a previous edition may still be readable after a failed refresh.

## Withdraw access

Stopping the worker alone does not stop reads. To disable this channel, set `export WL_INDICATOR_COUNTRIES=''` and repeat the **worker and server** recreation command above. Verify that `GET /api/live/v1/updates/indicators` returns 404. To withdraw only some places, recreate both with the reduced list and verify the removed codes are absent, even before a new publication succeeds. Block access at the proxy first if withdrawal must be immediate.

Disabling does not erase the named volume. It is outside database backups and rollback. Remove retained files and copies as required by the applicable terms before restoring access. Do not delete the database volume. If no other worker feeds are needed, [remove the feeds override](feed-operations.md#monitor-and-stop) to withdraw worker egress too.

## Interpret a publication

- `indicators.json` holds exactly one latest non-null observation for each of the two series per place, all with the same `sourceAt`. Zero is a reading. Compare `year` and retain `status` flags; observation years can differ. The accepted life expectancy range is 0–150 years inclusive.
- `checkedAt` records a successful worker check. `sourceAt` comes from WDI `lastupdated` at midnight UTC. A recheck cannot extend `expiresAt`, 120 days after that release. Readers must withhold expired rows.
- An `indicators` log event with result `published` means a complete, validated file of at most 1 MiB replaced its predecessor by same-directory rename. It does **not** mean the Bank released new data. A successful selection change replaces the entire previous selection.
- `failed` leaves the previous bytes untouched. Check the selection, evidence build, storage permissions, clock, provider availability and releases. An incomplete page, all-null series, mixed or stale release, older vintage, regressing observation year or changed reading at the same release date blocks the whole batch. An invalid previous file also blocks replacement. Investigate before restoring a trusted copy; do not reset dates to bypass validation.

## Verify offline

From the installed workspace root, use synthetic responses and a temporary directory:

```sh
pnpm exec tsx --test tests/indicators.test.ts tests/providers/*.test.ts
node --permission --allow-fs-read='*' --test-isolation=none --test tests/providers/*.test.ts
```
