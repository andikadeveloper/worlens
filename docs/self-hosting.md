# Self-host Worlens

Run this optional stack on a **dedicated** Docker host or use the [standalone reader](../README.md) with no database. Both serve the same public historical atlas. The hosted root `/` opens the atlas, not the event demo. `/api/v1/` remains the static directory. The separate `/api/live/v1/` API reads PostgreSQL; “live” describes the service, **not** the age of a reading. The globe still uses its embedded edition.

## Start a new installation

Use Node 26.15.1, pnpm 12.15.0, Docker Engine 28 or newer, and current Docker Compose with BuildKit and `--wait`. The pinned PostGIS image was tested on Linux amd64. Use a clean source tree, no previous `pages/` or `out/`, and a fresh project name. Do not mount an existing database or use an external volume. The migrator sets database-wide permissions and creates cluster roles.

```sh
pnpm install --frozen-lockfile
pnpm build
node --test tests/hosted/*.test.ts
```

Generate three independent passwords once, save them in your secret manager outside the checkout and supply them to Compose for **every** command. For example, in a private shell:

```sh
export WL_ADMIN_PASSWORD="$(openssl rand -hex 32)"
export WL_READER_PASSWORD="$(openssl rand -hex 32)"
export WL_WRITER_PASSWORD="$(openssl rand -hex 32)"
export COMPOSE_PROJECT_NAME=worlens_atlas
export WL_PORT=3080
docker compose up --build -d --wait --wait-timeout 120
curl -fsS http://127.0.0.1:3080/readyz
curl -fsS 'http://127.0.0.1:3080/api/live/v1/observations?topic=oil&country=IDN&year=2025'
```

Open <http://127.0.0.1:3080/>. Only the server port is published, on IPv4 loopback. `docker compose down` stops the project and keeps its named volume. **Do not add `-v`** on an installation you want to keep. Changing `WL_ADMIN_PASSWORD` in the environment does not rotate an initialized database password.

The build needs registry access for pinned dependencies and images. It packages the generated `out/hosted/index.html` and public directory, not arbitrary event packs, local databases or `.env` files. Rebuild both services from one reviewed revision to change the edition. Never use an operator snapshot or untrusted build directory. Check [credits and reuse terms](../THIRD_PARTY_NOTICES.md) before redistribution; review dependencies and images independently.

## Read the data

Open [Indonesia's 2025 oil reading](http://127.0.0.1:3080/#topic=oil&country=IDN&year=2025). Under **About and tools** (•••), choose **Check source value on this server**. Only this action sends the displayed topic ID, primary country code (or `WLD`) and year to the same server. It compares the underlying observation in source units, not a calculated share or estimate of today's value. The check date is not the observation date. A difference, missing row or unavailable database does not replace the map. This control is not included in the portable file or GitHub Pages.

Use `GET` or `HEAD` for historical records. No account, writes, cross-origin API or provider keys are required. The server provides `/healthz` for process liveness and `/readyz` for a reachable published generation. Before first publication or during a database outage, the database reads and readiness return 503. The atlas, static files and [historical evidence API](evidence-api.md) remain available. Try `/api/v1/profile?country=IDN` for a profile with citations.

[Optional provider feeds](feed-operations.md) have separate switches and freshness rules. They are disabled by default, do not change the map and are not part of a historical rollback or backup. Reporting requires explicit intent and authorization. Never pass a reporting credential to browser code.

| Under `/api/live/v1/` | Query and meaning                                                                                                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `topics`              | Optional `id=oil`. Includes definition, unit, years and qualifications. Text topics have metadata but no numeric observations.                                                                                            |
| `sources`             | Optional topic `id`. Attribution, citation and supplied reuse terms by topic.                                                                                                                                             |
| `countries`           | Optional `id=IDN`. Supply both `lat` and `lon` in decimal degrees to sort by PostGIS distance in km to Natural Earth outline centroids. These can be offshore, not capitals, borders or event locations.                  |
| `observations`        | Required `topic`. Optional `country` (three uppercase letters or `WLD` for a published world series) and `year` (four digits). Includes topic metadata and supplied low/high bounds. Empty means unavailable, never zero. |
| `freshness`           | No parameters. Generation, publication/check times, failed check, overdue and pause indicators.                                                                                                                           |

Collections accept `limit` (1–250, default 100) and `offset` (0–250000, default 0). Check `hasMore` and advance by `limit`. Restart pagination if `generation` changes between requests. Observations sort by country then year; other collections sort by ID unless proximity is requested. Invalid or repeated filters return 400, an unknown observation topic or route 404, unsupported methods 405, and a saturated read queue 429. Responses use `no-store` and `X-Request-Id`.

`publishedAt` is the initial import of this retained generation. `activatedAt` can change on rollback. `checkedAt` records successful local validation, not a provider update. `attemptedAt` and `checkFailed` describe the latest recorded attempt. `overdue` means more than two configured intervals since validation. Always use observation years and read the topic definition, scope, estimate notes and source. World totals are never sums of the listed countries. See the [API guide](README.md#check-the-data) for static place milestones, text records and bilateral trade. These are not separate dynamic feeds.

## Refresh, observe and roll back

The worker checks the **local public build** on startup and every `WL_REFRESH_SECONDS` (60–86400, default 3600). No automatic external requests. It validates identities, dates, numeric series, coverage and source URLs. The input is bounded to 512 KiB per topic/index, 239 mapped places, 52–256 topics and 250000 observations. Changed projections replace the active digest in one transaction. A locked singleton prevents overlapping publications; only the current and previous generations are retained. Run one worker edition at a time. Rechecking identical content does not advance `publishedAt`.

A failed validation or insert keeps the prior data readable. The worker retries errors after 60 seconds. Monitor `/readyz`, `/api/live/v1/freshness` and `docker compose logs --tail 100 server worker` together: readiness can remain healthy with a failed, overdue or paused refresh. App logs use request IDs, route categories, timings and outcomes, not submitted query strings. Protect database logs separately. If the database cannot record a failure, the last check ages instead.

```sh
# Force one local check, without waiting for the timer.
docker compose run --rm --no-deps worker node apps/worker/src/main.ts once
# Switch back one generation and persistently pause automatic publication.
docker compose run --rm --no-deps worker node apps/worker/src/main.ts rollback
curl -fsS http://127.0.0.1:3080/api/live/v1/freshness
```

Rollback fails if no previous generation exists or publication is already paused. It does not roll back static files, schema or application code. Redeploy a known-good matching application and build before resuming; otherwise the next check can republish the rejected edition.

```sh
docker compose run --rm --no-deps worker node apps/worker/src/main.ts resume
docker compose run --rm --no-deps worker node apps/worker/src/main.ts once
```

## Back up and restore

Backups are **off by default**. After first publication, run this from the checkout on the Linux Docker host with the project's three Compose passwords and `COMPOSE_PROJECT_NAME` exported as above. Install util-linux `flock` at `/usr/bin/flock`. Choose a **new**, dedicated directory on protected local storage outside the checkout, web roots and container mounts. Use a trusted parent and a filesystem supporting POSIX permissions, hard links, directory locks and directory `fsync`. The directory must already exist for scheduled runs; never let a missing mount fall back to an unprotected path.

```sh
export WL_BACKUP_DIR=/mnt/encrypted/worlens-atlas
umask 077
mkdir -m 700 "$WL_BACKUP_DIR" && node scripts/backup.ts run
node scripts/backup.ts check
```

Run `node scripts/backup.ts run` again before upgrades. [Schedule the job and monitor it](operations.md#schedule-and-monitor-backups) separately from the worker. **Monitor job starts and exit status independently of `check`.** An older dump can still pass if the schedule fails or the job cannot lock the directory or create its first file on unwritable storage.

`run` uses the pinned database tools in the running `db` service, not a host database or new container. It dumps only `live` in PostgreSQL custom format. This includes the migration ledger, grants, publication state and retained generations, not cluster roles, PostGIS, static files or optional feeds. It checks the archive catalog, looks for an active generation **inside the archive** and reads the whole dump through `pg_restore` without executing SQL. This does **not** prove a restore works.

The dump is **not encrypted by the script**. Keep independent encrypted, access-controlled off-host copies with separate retention. Record the filename, SHA-256, source revision, image digests, generation and representative readings privately with the recovery procedure. Preserve credentials and decryption keys separately. Never commit backups or send them to application logs. A daily job alone risks losing a day's changes or more if it fails.

### Rehearse recovery

Regularly restore an off-host copy, including after changing releases or storage. Use a **fresh dedicated recovery host/project**, new passwords, a new volume, an unused loopback port and the matching source and images. In a separate shell, export the three new passwords and set `BACKUP` to the absolute path of the decrypted file and `EXPECTED_SHA256` to the digest from the independent trusted record. A name or digest stored beside a dump isn't proof of origin: restoring an untrusted dump can execute arbitrary SQL. **Never target the original project**; `--clean` replaces the destination schema.

Run the whole block from the trusted checkout. Use a local Docker Unix socket with the pinned PostGIS image already loaded and no concurrent project creators. First explicitly export `TMPDIR` (for example, `export TMPDIR=/mnt/encrypted/recovery-scratch`). It must be an existing directory outside the checkout, owned by the recovery user with mode `0700`. Use an absolute canonical path without symlinks or a trailing slash. Choose trusted parent directories and encrypted storage with room for another full dump. The script checks the path, owner and mode, not encryption or free space. There is no system temporary directory fallback.

`rehearse` reads the source once, hashing it as it copies to an unlinked temporary file. Only a match against the recorded lowercase SHA-256 allows Docker startup. The same open file feeds `pg_restore` only after migration and confirmation that `live.releases` has zero rows.

```sh
set -eu
: "${BACKUP:?Choose a trusted dump}" "${EXPECTED_SHA256:?Use the recorded SHA-256}"
: "${TMPDIR:?Choose protected scratch storage}"
export BACKUP EXPECTED_SHA256
suffix=$(openssl rand -hex 12) || exit 1
case "$suffix" in *[!0-9a-f]*) exit 1 ;; esac
test "${#suffix}" = 24
export COMPOSE_PROJECT_NAME="worlens_recovery_$suffix"
export COMPOSE_DISABLE_ENV_FILE=1 COMPOSE_FILE=compose.yaml
export WL_PORT=3081
node scripts/backup.ts rehearse
sql() { docker compose exec -T db psql -XAt -v ON_ERROR_STOP=1 -U postgres -d worlens -c "$1"; }
sql 'SELECT active, previous, paused FROM live.state; SELECT * FROM live.current_release; SELECT count(*) FROM live.current_countries;'
sql "SELECT value FROM live.current_observations WHERE topic='oil' AND country='IDN' AND year='2025'"
```

The script refuses existing project containers (including stopped ones), volumes, networks or matching app tags. If any step fails, stop. Check the `configuration`, `snapshot`, `preflight`, `recovery` or `restore` stage and inspect only your own rehearsal resources. Never reuse a project or delete a colliding resource. Start a new rehearsal with a fresh name.

Compare the restored state, generation, publication time, country coverage and readings with your record **before** starting the worker: it can republish the local build. Stop on any mismatch. Then check the matching application and sources in the same shell:

```sh
docker compose up --build -d --wait --wait-timeout 120
curl -fsS http://127.0.0.1:3081/readyz
curl -fsS http://127.0.0.1:3081/api/live/v1/freshness
curl -fsS 'http://127.0.0.1:3081/api/live/v1/sources?topic=oil'
```

Record the restore time and results privately. Keep the original deployment and backup until recovery is verified. A rehearsal does not switch traffic.

## Boundaries and verification

- The one-shot `migrate` service uses the database administrator. `atlas_reader` can query active views but not base tables. `atlas_writer` can publish and prune generations, not migrate. Neither application receives the administrator password. The worker and database use an internal Docker network. App processes are non-root with read-only filesystems.
- Compose environment values are visible to Docker administrators. Restrict host, Docker socket and log access. Never share expanded Compose output. For outward access, keep loopback binding and use a managed reverse proxy with HTTPS, host checks, request limits, log redaction and any required access controls. Patch and review image pins. This is a single-host setup, not HA or a managed backup service.
- After building, run [the recovery drill](operations.md) with `pnpm test:postgis` and Playwright Chromium. It generates an isolated project name, credentials and loopback port, refuses existing resources and removes its containers, networks, volumes and application images. It never needs a live provider or operator configuration.
