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
