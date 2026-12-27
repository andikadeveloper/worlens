# Hosted service smoke test

Use this drill to check the default [self-hosted stack](self-hosting.md) before an upgrade. It runs the actual HTTP server, worker, migrations and PostGIS database against the bundled historical atlas. **Do not point it at an installation or supply deployment credentials.** It stops its test database, deliberately fails a refresh and replaces its own volume.

## Run locally

Use a trusted checkout with the [self-hosting prerequisites](self-hosting.md#start-a-new-installation), installed workspace dependencies and a local Docker Unix socket. Check available memory, disk and Docker resources first. Leave room for two project networks, the database volume, app images and optional Chromium. Run from the repository root:

```sh
docker info --format 'CPUs={{.NCPU}} MemoryBytes={{.MemTotal}} Running={{.ContainersRunning}}'
docker system df
node scripts/build-atlas.mjs
node scripts/publish-index.mjs
node scripts/build-evidence.mjs
node --test tests/hosted/*.test.ts
node tests/hosted/integration.mjs
```

Use `node tests/hosted/integration.mjs --browser` instead of the last command to exercise the restored atlas in English and Indonesian at three viewport sizes. Install Playwright Chromium first or set `CHROMIUM_PATH` to an installed Chromium executable.

The harness picks a fresh `wl42hosted-` name with a random suffix, rejects existing project resources and app tags, and generates three temporary passwords. It uses only `compose.yaml` and an automatically assigned IPv4 loopback port. The worker reads local files on the internal network; no upstream data providers or keys are needed. HTTP probes reject redirects and the browser blocks requests outside the test origin. A cold Docker build can still require package and image registries. Docker administrators can see container environment values; never share expanded configuration or dumps.

## Interpret the results

Each `http_smoke` JSON line reports a path, concurrency, sample count and nearest-rank **p50** and **p95** in milliseconds. Four clients each make one unmeasured warm-up and 20 timed GETs per path, one request at a time per client. The three runs are separate: an Indonesian oil observation for 2025, `/api/live/v1/freshness` and `/readyz`. Timing uses the client’s monotonic clock through response consumption and JSON parsing. A timeout, unexpected status, wrong reading or changed generation fails the run. Check the final exit code, not just the timing lines.

This is a local smoke measurement, not a capacity test or latency guarantee. Record the revision, machine load, Node and Docker versions and repeat under comparable conditions before drawing comparisons. The read phase runs before the scheduled worker starts. It compares publication state, both release records and ordered data checksums before and after GET/HEAD traffic.

| Test condition                                        | Expected behavior                                                                                                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Empty database or stopped database                    | `/healthz` and static files work; readiness and database reads return 503. After restart the same HTTP process serves the original generation and reading.                                             |
| Reader or writer socket cut mid-query before commit   | The operation rejects without crashing the test process. The active and previous releases stay intact. The same pools serve another read and publish the candidate on retry.                           |
| Last validation aged three hours in the test database | `overdue` becomes true despite healthy readiness. The next local validation clears it without changing generation or publication time.                                                                 |
| Invalid worker input                                  | A `refresh_failed` validation event and a later attempt time accompany `checkFailed`. Previously checked data remain readable. A good check clears the failure.                                        |
| Request logging                                       | A freshness request ID matches its status and duration in the server log. The query marker and generated passwords must not appear in application logs.                                                |
| Rollback and recovery                                 | Rollback pauses publication until resumed. An in-memory `live` dump restores to an empty, freshly migrated volume. State and data are compared before worker startup; HTTP is checked again afterward. |

`checkedAt` measures local validation, not a new provider release. For an actual installation, monitor readiness, failed checks, overdue checks and pauses separately. Follow the [backup and recovery instructions](self-hosting.md#back-up-and-restore) for real data; this drill does not test your backups.

## Cleanup

On success or assertion failure the harness removes its project containers, networks, volumes and the two project-local app tags, then checks for leftovers. It does not prune shared images or build caches. An interrupted host or unavailable Docker daemon can prevent cleanup. Keep the printed project name, verify exact names and Compose project labels before any manual cleanup, and never run a global prune or remove resources by prefix.

## Schedule and monitor backups

This is an optional **operator** job, not part of the smoke test or `docker compose up`. First [run and rehearse a backup](self-hosting.md#back-up-and-restore). Use one scheduler per project and directory. `WL_BACKUP_DIR` must be a canonical absolute path (no symlinks or trailing slash), owned by the job user with mode `0700`. Use an explicit Compose project name (1–63 lowercase letters, digits, `_` or `-`, starting with a letter or digit). `WL_BACKUP_KEEP` counts copies, not days (2–365, default 7); `WL_BACKUP_MAX_HOURS` sets the age alarm (1–8760, default 30).

For example, adapt this **user crontab** on a host with cron and tested mail delivery. Replace the paths, project and recipient. Use the same Docker account and context as the installation. Keep only the three required password assignments in a trusted, owner-only `0600` shell file outside the checkout, or inject them with your secret manager. Never put passwords in the crontab. The hourly check needs neither Docker nor secrets.

```cron
SHELL=/bin/sh
PATH=/usr/local/bin:/usr/bin:/bin
MAILTO=oncall@example.org
COMPOSE_PROJECT_NAME=worlens_atlas
WL_BACKUP_DIR=/mnt/encrypted/worlens-atlas
WL_BACKUP_KEEP=7
WL_BACKUP_MAX_HOURS=30
15 2 * * * (set -eu; cd /srv/worlens; set -a; . /etc/worlens/backup.env; exec node scripts/backup.ts run) >/dev/null
45 * * * * (set -eu; cd /srv/worlens; exec node scripts/backup.ts check) >/dev/null
```

This runs daily at 02:15 host time and checks hourly at :45. The example suppresses successful output; errors go to cron mail. Verify delivery with `WL_BACKUP_DIR=/nonexistent node scripts/backup.ts check` in the same scheduler environment. Remove both entries to disable the jobs; keep the backups. Nothing here changes `/healthz`, `/readyz` or historical freshness.

**Cron mail and `check` are not enough.** Independently monitor each scheduled start, completion deadline and exit status from another host. Alert on missed or failed schedules, nonzero exits, unwritable or full storage, missing mounts and missed off-host copies. A job that never starts, fails configuration, cannot take the initial lock or cannot open `.<project>.part` may leave no failure marker. A storage failure can also prevent recording a later error. An older dump can still pass `check` in these cases. Never clear a job failure on `backup_fresh` alone.

Use a dedicated local directory per project and util-linux `/usr/bin/flock` on Linux. All jobs must use the same locking protocol. `check` holds a shared directory lock through checksum and reporting. `run` waits up to 60 seconds for an exclusive lock and holds it through publication, cleanup and the final directory sync. A check during an exclusive lock fails immediately as `incomplete`; retry after the job finishes. The kernel releases the lock on close or process exit. Do not replace the directory or modify its contents while either job runs.

- **Success:** exit 0, `backup_ok` or `backup_fresh` JSON. `started` is the snapshot job's start in Unix milliseconds; `check` also reports `ageSeconds`. Check the checksum and age of the **newest** project dump, not its modification time or the age of an observation. Filenames are `<project>.live.<started>.<sha256>.dump` (mode `0600`).
- **Failure:** nonzero exit, `backup_failed` with a stage. For `configuration`, check the directory, owner, mode and settings. For `dump` or `verify`, check Compose access, database health, publication and space privately. For `publish` or `retention`, inspect storage permissions, hard-link support and the clock. A failed run can leave a completed archive; never assume the newest file alone means success.
- **Lock or interrupted run:** For `lock`, check `flock` availability, contention, mount and write access. `.<project>.part` is an exclusive staging file, **not** a backup. It blocks another run. Either a stranded `.part` or `.<project>.incomplete` causes `check` to report `incomplete` regardless of age. If initial marker creation fails, the job leaves `.part` in place. Check free space, inodes and permissions. Confirm no job is running before privately quarantining a stranded `.part`; never bypass a live lock. Retry `run` then `check`. A successful retry clears the `.incomplete` marker.
- **Missing, stale, future or integrity alarm:** check scheduling, clock, mount, file permissions and SHA-256 against the trusted record. Preserve older copies and investigate unexpected changes. Never rename or touch a dump to make it look fresh. Recover from an independently verified copy if necessary.

Before pruning, `run` sets mode `0600` regardless of umask, syncs the dump, verifies the published file's permissions and syncs the backup directory. It syncs the directory again after cleanup. Use storage that supports hard links and directory `fsync`; treat sync errors as backup failures even if a dump is visible.

Retention skips unrelated names, other projects, links, non-private files and checksum mismatches; these don't count toward the limit. Budget for an extra full dump and checksum reads. Archive important pre-upgrade copies separately before rotation. Run the [recovery rehearsal](self-hosting.md#rehearse-recovery) to test actual recoverability rather than relying on a successful check.
