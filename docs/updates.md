# Publish an approved edition on your own server

The globe opens on the same historical data in every build. The optional self-hosted **About Worlens** tools read separate editions only on request. They never update the embedded map. Nothing here certifies an officeholder, measures safety or grants permission to use a headline, photograph or data series.

## Try it privately

1. Follow [self-hosting](self-hosting.md) for a **new disposable project**. Leave the loopback binding in place. Create a dedicated directory outside the checkout, readable by the container's node user. Never mount a home directory, review archive, database, secrets or unfiltered feed.
2. Save this synthetic example as `brief.json` there. For a test, replace the three timestamps with the current UTC time, one hour earlier and one hour later respectively, including milliseconds. Do not treat it as reporting or update real publication dates to bypass expiry.

```json
{
  "version": 1,
  "channel": "brief",
  "checkedAt": "2026-03-05T12:00:00.000Z",
  "items": [
    {
      "publishedAt": "2026-03-05T11:00:00.000Z",
      "expiresAt": "2026-03-05T13:00:00.000Z",
      "country": "IDN",
      "source": "Example desk",
      "credit": "Example author",
      "url": "https://example.org/bulletin",
      "terms": "https://example.org/terms",
      "headline": "Example bulletin for local testing",
      "event": "sample-1",
      "kind": "report",
      "priority": 1
    }
  ]
}
```

3. Set `WL_UPDATES_DIR` to the absolute directory path. From the project root, using the same project name and credentials as the isolated installation:

```sh
docker compose -f compose.yaml -f infrastructure/updates.compose.yaml up -d --build --wait
curl --fail http://127.0.0.1:3080/api/live/v1/updates/brief
```

Use the configured port if different. This override only mounts the directory **read-only** on the server and enables editorial reads. Use the same Compose files on subsequent operations. To disable them, recreate the server without this override. No subscription, feed, photograph or private edition is included. See [market consent](markets.md) and [managed indicators](indicator-refresh.md) for separate controls.

## Reader contract

`GET` or `HEAD /api/live/v1/updates/{channel}`. No query string. Responses are public to anyone who can reach the server but marked `private, no-store`. For both editions and images, a 404 can mean the channel is not enabled or the requested content is missing, withdrawn or no longer eligible. A 503 indicates a failed read or invalid input. The reader offers **Retry** in either case. A 429 means too many simultaneous edition reads. A valid edition may contain no eligible records. Do not interpret that as a zero, vacancy or all-clear.

Each channel is a separate UTF-8 JSON file named `{channel}.json`, at most 1 MiB and 1,024 records. The version, channel, checkedAt and items fields are required. No extra fields. Use unique JSON keys, numbers serialized by `JSON.stringify`, and UTC instants exactly as above. The check cannot be in the future. Every row must identify a mapped three-letter `country`, `source`, `credit`, direct HTTPS `url`, HTTPS `terms` and exclusive `expiresAt`. Include all required attribution and adaptation information. Text is plain, not markup. Dates are source-specific and cannot be later than the check.

- **brief**: the original `headline`, `publishedAt`, `kind` (report, analysis or alert), stable development ID `event`, and an editorial `priority` from 0 to 3, highest first. Expires within seven days of publication. The brief breaks ties by recency and shows up to three distinct places, developments, normalized headlines and links. Place tags are context, not incident locations. Only use sources permitting storage and display. Do not ingest request-only sources, article bodies, The Conversation or GOV.UK reporting responses. This is a curated feed, not a crawler or independent verification service.
- **leadership**: `name`, persistent `person` ID, `role`, `verifiedAt` and boolean `verified`. Publish only with current evidence for this country and role. Recheck within 31 days or earlier at a transition. Never reuse a person ID. Include disputed status in the role or withhold the record. An expired or false verification is not returned.
- **media**: `caption`, `person` (null for a cover; otherwise the exact leader ID), `verifiedAt`, boolean `approved`, and lowercase `sha256` for a reviewed JPEG named `{sha256}.jpg` alongside the JSON. Maximum 1 MiB per file; recheck within 90 days. Strip metadata, check dimensions, depicted identity, source revision, crop, attribution and rights **before** mounting. The server checks framing and digest, not image safety or ownership. Portraits require a current matching role. To withdraw one approval, remove its manifest entry. Remove the JPEG when no other approval uses it. Content already delivered cannot be recalled.
- **conditions**: `crisis`, `assessedAt`, and `severity` (very-low, low, medium, high, very-high, or null if unscored). Preserve the source's assessment and scope. No countrywide inference from a named crisis. Expires within 90 days. No automatic risk calculation.
- **rates**: one `instrument` per series and a `history` of 1–366 strictly increasing `["YYYY-MM-DD", integer]` observations. Express the annual percentage in ten-thousandths of a percentage point (5.25% → 52500). Never splice instruments or infer missing days. A change in basis points requires consecutive daily observations back through the transition. These are observation dates, not meeting dates. Expiry is at most 31 days from the last observation at UTC midnight. Supply reviewed series; there is no automatic BIS download.
- **indicators** is not read from this directory. The opt-in worker publishes a separate edition. Do not edit the worker volume manually.

**Image requests.** `GET /api/live/v1/updates/media` adds an opaque `grant` (64 lowercase hexadecimal characters) to each eligible row. Do not put `grant` in `media.json`. It identifies the original approval, including the country, person, caption, credits, source, terms, verification and expiry dates and file digest. Different approvals can share the same JPEG.

On **Show image**, the reader requests `GET /api/live/v1/updates/media/{grant}` without a query string. The server rechecks the exact approval and any required role. A file `sha256` alone does not work. A withdrawn or replaced grant returns 404 even if another approval still uses the file. A shorter role changes the deadline, not the grant identifier.

A `200` response is a JSON object with exactly two fields: `{"jpeg":"<base64 JPEG bytes>","expiresAt":"2026-03-05T13:00:00.000Z"}`. The exclusive UTC deadline includes milliseconds. It is the image approval expiry, capped for portraits by the last expiry among currently verified roles for that person and country.

The reader only shortens the loaded deadline. It checks the grant when the response arrives and after decoding, then removes the card and credits at expiry or on resume. **Reload** the edition to pick up a later grant. There is no background polling.

See the [shared checks](../packages/domain/src/updates.ts) and [executable examples](../tests/updates.test.ts). For production, approve attribution, validity windows and source rights separately. Keep revisions and rollback copies outside the mount. Check a replacement in an isolated installation first and activate by same-filesystem atomic rename, never an in-place write. The reader does not retain revoked records on an unreadable manifest. Restore a previously approved file only while its checks and grants remain valid. Mount only trusted directories; keep write access away from the server and the public.
