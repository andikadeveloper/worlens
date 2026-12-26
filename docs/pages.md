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

The last line prints the SHA-256 of `pages/index.html`. Move the previous `pages/` output outside the checkout before building. Never commit it. The packager compares `out/explore/index.html` byte-for-byte to a fresh Community build. It changes head metadata, adds a directory link and keeps both reader scripts intact. A third hash-pinned script registers the [offline reader](offline.md). The packager accepts only the resulting reader, manifest, two generated icons, service worker, three credits files, `.nojekyll` and the generated public directory. It never copies `out/` recursively.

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

## Sharing and reuse

On the homepage, try the population comparison of the day, or start the Indonesia tour via **Topics → Nickel → Indonesia**. **More actions → Share** copies a view without the watchlist. Inside a production, population, Hormuz or detour experiment, use **Share scenario** instead. It includes the numeric assumptions. If you change a field, create another link. In the standalone file, use **Get scenario code** and paste the code into **Open saved view** in the same edition. A link contains a selection, not an archived copy of a dataset. Later editions may revise observations.

For a lesson, open the static topic page for oil, population, GDP, nickel, coal or renewable electricity and expand **Embed this map**. Copy the iframe as written. The map uses no scripts. Its links open a place in a new tab; keep the sandbox and attribution. If your site blocks frames or pop-ups, link directly to the topic page. Positive values are grouped at the approximate quartiles of the available positive readings (thresholds rounded to three significant digits). Zero and missing are separate. See the topic definition before comparing units.

In `api/v1/index.json`, resolve each `places[].path` and `topics[].embed` against the index URL. `places/IDN.json` contains dated milestones and the latest numeric observation available per topic, not a single-year snapshot. Follow `readings[topic].series` relative to the place file to find definitions, sources, estimates and the full series. An omitted series is not zero. `topics[].coverage` counts places with numeric readings by year, including reported zeros; it is not the population represented. Text topics omit this field. The trade file retains its own product identifiers.

## Reading guides and local feedback

**Data & API** links to `read/api/` and five bilingual articles under `read/`. They work without JavaScript and are listed in the sitemap. Each article links to the corresponding globe story. The pages need a connection and are outside the installed reader cache. Recheck all numerical examples against the source vintage whenever updating data.

**My World** remembers the last ordinary atlas view in this tab, not a simulator’s inputs. Clear it with **My World → Clear watchlist and activity**. Learning suggestions use only the selected path and its cursor. Saving progress is optional. Shared profiles and other applications on the same origin can see saved data.

For a voluntary usability session choose **My World → Start counting**. The four counters record presses of Explore, Learn, Play and Surprise me on the opening screen only in memory, not visits, identities, locations, answers or completed tasks. Readers can report the totals themselves. Stop and erase, clear activity or reload to remove them. There is no analytics endpoint or automated submission. A hosting provider can still log ordinary HTTP requests.

## Moving to an owned domain

No custom domain is configured by this change. `base` in `scripts/check-pages.mjs` is the reviewed HTTPS URL shared by the canonical tags, sitemap, embeds and live check. Do not take it from a request, environment variable or untrusted build input.

1. Get approval for the exact hostname, verify domain ownership with GitHub and record the working Pages URL and DNS settings for rollback. Avoid wildcard DNS.
2. In a separate reviewed change replace the empty argument in `export const base = siteRoot('')` with the approved lowercase hostname only. This targets the root of that origin. The packaged installer derives the expected path from the canonical link and checks the origin on HTTPS. No environment variable or request can change the build target. Check public links, the API shortcut, workflow URL assertions, service worker scope, installation paths and the pinned domain expectations in the tests. Rebuild and rehearse under the final path. Keep GitHub attribution links revision-pinned.
3. Follow the [GitHub Pages domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the approved host. After the certificate is ready, enforce HTTPS. Check navigation, redirects, offline updates, all published bytes and the monitor against the new origin before announcing it. Browser storage does not transfer across origins. Roll back the site, Pages domain and DNS together if verification fails.
