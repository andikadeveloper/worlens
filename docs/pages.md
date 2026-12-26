# Community Pages runbook

The only target is <https://andikadeveloper.github.io/worlens/>. This static edition is not a feed or a hosted preview. Never supply credentials, a snapshot, provider access or another build directory.

## Check the candidate offline

From a clean checkout with Node 26.15.1 and pnpm 12.15.0. Move any previous `pages/` output outside the checkout **before the Next.js build**: Next treats it as an application directory and will refuse to build alongside `src/app/`.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
node scripts/package-pages.mjs
node scripts/check-pages.mjs
```

The last line prints the SHA-256 of `pages/index.html`. `pages/` must not exist before packaging: move the previous output aside and use a clean checkout for each release. Never commit it. The packager compares `out/explore/index.html` byte-for-byte to a fresh, argument-free Community build. It changes head metadata and adds a non-JavaScript directory link, without modifying scripts. Only that reader, the three credits files, `.nojekyll` and the generated public directory are eligible. No recursive copy of `out/` takes place.

The packager requires `out/public-extra/` to match a fresh `directory()` build from this checkout. Missing, additional or changed files fail packaging, even at allowed paths. This preserves the generated content security policy on every landing page. Links and nonregular inputs are rejected. The checks for private fields, markers and paths are guardrails, not a substitute for reviewing every data export and its redistribution terms.

Immediately before archiving, `node scripts/check-pages.mjs` repeats the source-to-build checks and reconstructs the expected package for Git `HEAD`. It compares the complete file set and every byte on disk in `pages/`, including the root reader, revision-pinned notices, other credits and `.nojekyll`. Keep `out/` and the installed build dependencies available for this step. Only the dependency-free `--live` monitor uses a sample of the generated directory.

## One-time cutover (maintainer approval required)

1. Protect `main`: require review and Verify, disallow force pushes and restrict changes to workflows. Restrict the `github-pages` environment to the `main` branch only. Add environment reviewers if each publication needs a separate approval. Keep the legacy branch frozen. Check the fallback below first.
2. Merge only the approved source. Wait for **Verify community edition** on the exact `main` **push**, not just the PR. Confirm the SHA and all checks. With the opt-in unset, no deployment runs.
3. After approval, in **Settings → Pages** choose **GitHub Actions**. Set the **repository Actions variable** `WORLENS_PAGES` to `enabled` (not a secret). In **Actions → Community Pages → Run workflow**, select `main`. There is no arbitrary ref or artifact input. No PAT, repository secret or additional service is needed.
4. Check the published URL, the deployment and the monitor job. Test the globe, a country, topic navigation, attribution and a shared link on phone and desktop under `/worlens/`. Inspect the console and network for CSP errors or unexpected requests.

Subsequent successful Verify pushes at the current main tip trigger a fresh, cache-free build. Manual dispatch needs the same successful push. Both check the Verify workflow, repository and current tip before checkout and again before publication. No PR artifacts or caches are consumed. Only the serialized deploy job can write Pages and request an identity token; it does not check out or execute project code. The run's single tar artifact expires after one day. Start a new dispatch, not a partial job rerun, if it expires or the tip changes.

## Monitoring and recovery

On Mondays at 02:39 UTC, a read-only job verifies the pinned UCDP release and rebuilds the World Bank selection from the API. It saves a validated WDI candidate for seven days and flags differences. No data job can publish. Review revisions, rights, validation tests, attribution and pinned digests in a PR. Update the reporting window explicitly when a new year is available. The [energy and minerals inputs](resources.md) require a manual vintage and row-credit review. The earthquake sample and route notes are historical examples.

Use the monitor from the **deployed revision** when checking an earlier release. The reader edition label is part of the validation. Keep [trade flows](flows.md), [place archives](places.md) and [additional indicators](indicators.md) on manual review before changing the pinned inputs.

Enable failed Actions notifications for the operators and check delivery. At 00:17, 06:17, 12:17 and 18:17 UTC the read-only job probes the reader and credits even when deployment is disabled. New packages also bind a representative URL per generated family and the discovery files to hashes in the root. The post-deploy check additionally requires the exact packaged reader hash. No redirect is followed. Three failed attempts produce a failed Actions run and an error annotation, not an automatic rollback. Check the schedule is still active after repository inactivity; scheduled runs can be delayed or disabled. This is a smoke test, not an external uptime guarantee.

- Inspect the failed step, the latest successful release SHA and the Pages deployment status. Retry `node scripts/check-pages.mjs --live` from a trusted checkout. For a known release append its expected root SHA-256. A CDN mismatch is not a successful release. Do not retry an obsolete SHA.
- If the current verified source is good and the failure was transient, dispatch again on `main`. For a code or data defect, revert via a reviewed PR and let the new main push pass Verify. Do not force-push or run an older workflow against unreviewed content.
- To stop publishing, clear `WORLENS_PAGES`, cancel queued runs and confirm no publication remains in flight. If sensitive data is suspected, unpublish immediately, restrict access to affected artifacts, notify maintainers privately and assess cache and credential exposure before restoring anything.

### Frozen branch fallback

For an approved emergency return to the original smaller demo, confirm that `site/community` still resolves to commit `f2e4f49e1ce91af5725a4f55ebf64b065d50cac2` and tree `72211195f2041a6a445a1440d3a98eca5d523691`. In a trusted checkout:

```sh
git fetch origin refs/heads/site/community
test "$(git rev-parse FETCH_HEAD)" = f2e4f49e1ce91af5725a4f55ebf64b065d50cac2 &&
  test "$(git rev-parse 'FETCH_HEAD^{tree}')" = 72211195f2041a6a445a1440d3a98eca5d523691 &&
  git ls-tree FETCH_HEAD
```

Stop on any mismatch. Expect only `.nojekyll`, `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md` and `index.html`, all regular files. With workflow publication stopped, change **Settings → Pages → Deploy from a branch** to `site/community`, `/(root)`. Allow that branch in the environment only if required for the authorized fallback. Wait for the Pages build and verify the previously served reader:

```sh
node scripts/check-pages.mjs --live c2df87002d9d8214ac04e58f7769fe6de954814b15a554de42ec4cb247f04877
```

Repeat the browser checks. The fallback lacks the expanded API and landing pages. To return to workflow publishing, restore the main-only environment restriction and repeat the approved cutover; do not merge the generated branch into main.
