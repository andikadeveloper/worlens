# Server-side providers

`@worlens/providers` is a local TypeScript package used by the server and worker. Use it in a Node process, not in the browser or a static build. Importing it does not fetch, schedule, log or store anything. The adapters accept no credentials or configurable destinations. For the service's access controls, fixed selections and opt-in switches, see [Optional hosted feeds](feed-operations.md).

## Call a provider

```ts
import { fetchEarthquakes, fetchIndicator, requestReporting } from '@worlens/providers'

// Separate refresh operations; handle each failure independently.
const earthquakes = await fetchEarthquakes()
const population = await fetchIndicator({ country: 'IDN', indicator: 'SP.POP.TOTL' })
```

Only in a reporting request handler, **after** checking access, rate limits and explicit reader intent:

```ts
const reports = await requestReporting({ requested: true })
```

The literal is an intent check, not authorization. Do not pass through a client request object. Set `Cache-Control: no-store` on successes **and failures**; the result includes `cacheControl: 'no-store'` but cannot set your HTTP headers. Never prefetch, schedule, persist or log this result, including links, headlines and digests. Withhold stale reporting. Render labels as text, never HTML. Use direct publisher links with `rel="noopener noreferrer"` for new tabs. Do not embed remote scripts or media.

`Provider<T, Query = void>` is an async function returning `Snapshot<T>`:

- `records`: ordered newest first. Exported types: `Earthquake`, `Observation`, `Report`. No raw upstream objects. `IndicatorQuery` covers country and indicator.
- `provenance`: `provider`, canonical request `url`, `attribution`, `sourceAt`, `fetchedAt` and `sha256`. Times are ISO UTC. The digest covers UTF-8 `JSON.stringify([url, sourceAt, records])` in adapter field order, not raw bytes or the retrieval clock. It identifies the normalized edition, not proof of authenticity.
- `status`: `fresh` at retrieval if strictly before `expiresAt`; otherwise `stale`. Recheck expiry when serving retained results. This measures **source** age, not observation age. A new fetch does not renew an old edition.

For permitted storage, compare only the same request URL. Retain the last valid snapshot on failure, stale results or a regressing `sourceAt`. Do not replace good observations with an all-null series. Equal dates can carry revisions: check the digest and review changes, including missing rows. Keep original expiry and observation dates. Do not treat missing data as zero or publish stale records as current.

## Coverage and reuse

A working endpoint does not authorize redistribution. Review the current terms, third-party exceptions and attribution before enabling publication. Keep provider data out of source control. These adapters do not alter any bundled data.

- **`gdelt`** — [GDELT Article List](https://blog.gdeltproject.org/announcing-the-gdelt-article-list-rss-feed/). The [optional news worker](feed-operations.md#gdelt-headlines) calls `fetchNews(etag?)` separately from the numeric snapshot adapters. It returns a dated bulletin with a response validator when available, or `undefined` for HTTP 304. Publisher rights apply. Only the validated title, publisher host, HTTPS link and time reach the reader.
- **`usgs`** — [USGS GeoJSON summary](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php), `2.5_day`, rolling day ending at `metadata.generated`. Stale after 15 minutes. Validate the full collection (up to 2,000 features); keep only earthquakes with unrounded magnitude at least 2.5, excluding blasts and subthreshold values included by feed rounding. Preserve magnitude type, nullable place, review status, event and update times, coordinates in degrees and depth in km. Derive event links from IDs. IDs and readings can change. A valid empty result is not an all-clear. Not an alert service. Credit U.S. Geological Survey. USGS-produced data are generally public domain in the US; check [credits and third-party rights](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits), including network contributions.
- **`world-bank`** — World Development Indicators, source `2`, one three-letter uppercase economy or aggregate code (including `WLD`, not `ALL`). Use a reviewed place mapping; not every code is a country. A single complete page of up to 100 consecutive years; no interpolation. `SP.POP.TOTL` is population in people, `NY.GDP.MKTP.CD` GDP in current US dollars, `NY.GDP.MKTP.KD.ZG` annual real GDP growth in percent, `SP.DYN.LE00.IN` life expectancy at birth in years. See [managed indicators](indicator-refresh.md). Keep `year`, nulls, original units and nonempty `observationStatus` flags. Stale 120 days after `lastupdated` (release date represented at midnight UTC). Credit the Bank and series providers returned in `attribution`. Check [series metadata and credits](wdi.md#attribution-and-reuse) against the current vintage; include [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and notice of selection, ordering and reformatting.
- **`gov-uk`** — [GOV.UK Search API](https://www.gov.uk/help/reuse-govuk-content) (unsupported). Up to ten official UK government `news_story` entries, **not independent or global news coverage**. Only publisher, headline, canonical news link and `publicAt` from `public_timestamp` (may reflect an update, not first publication). `sourceAt` is the newest public timestamp; stale after seven days. No article fetch. Give publisher and direct link beside each headline and the returned credit: “Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).” Check exclusions; no implied endorsement.

## Failure policy

GDELT uses one conditional RSS request with a 30-second timeout and an 8 MiB limit on declared and decoded bytes. It rejects redirects, DTDs, malformed XML, invalid UTF-8 and unusable editions. See [news retry timing](feed-operations.md#gdelt-headlines).

The JSON adapters use one eight-second network budget per call including body download and backoff. Only fixed HTTPS destinations, no redirects or cookies. Require HTTP 200, JSON or GeoJSON, valid UTF-8 and at most 1 MiB both for declared length and streamed, decompressed bytes. USGS and WDI retry once after 250 ms only for 502/503/504 without `Retry-After`. No retries for reporting, throttling, transport errors or invalid data. Don't wrap calls in a tight retry loop.

Catch `ProviderError` and inspect `code`: `invalid-request`, `invalid-data`, `network`, `timeout`, `too-large` or `http` (numeric `status`). Return a generic unavailable state rather than a stack trace or an empty success. No partial snapshots on validation errors.

## Verify from the workspace root

Offline unit tests use synthetic inputs only:

```sh
pnpm exec tsx --test tests/providers/*.test.ts
node --permission --allow-fs-read='*' --test-isolation=none --test tests/providers/*.test.ts
```

Each command below explicitly contacts one public endpoint and prints only provider, freshness and count. Run individually when permitted, never in tests or builds:

```sh
pnpm --filter @worlens/providers exec node --input-type=module -e 'import * as p from "@worlens/providers"; const s = await p.fetchEarthquakes(); console.log(s.provenance.provider, s.status, s.records.length)'
pnpm --filter @worlens/providers exec node --input-type=module -e 'import * as p from "@worlens/providers"; const s = await p.fetchIndicator({country:"IDN",indicator:"SP.POP.TOTL"}); console.log(s.provenance.provider, s.status, s.records.length)'
```

Request reporting only for an intentional, no-store check:

```sh
pnpm --filter @worlens/providers exec node --input-type=module -e 'import * as p from "@worlens/providers"; const s = await p.requestReporting({requested:true}); console.log(s.provenance.provider, s.status, s.records.length)'
```
