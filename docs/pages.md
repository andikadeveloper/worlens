# Community Pages runbook

Publish only the static Community Edition at <https://andikadeveloper.github.io/worlens/>. The root opens the [learning dashboard](study.md). [The globe](https://andikadeveloper.github.io/worlens/#home) and existing shared links keep their own destinations. Never supply credentials, a snapshot, provider access or another build directory. This workflow does not publish live reporting, accounts or the private preview.

For readers: [share a view or embed a map](#sharing-and-reuse) · [use the API](#read-the-static-api) · [manage local data](#reading-guides-and-local-feedback).

## Check the candidate offline

Use a clean checkout, Node.js 26.15.1 and pnpm 12.15.0. **Move any previous `pages/` outside the checkout before packaging.** The packager expects a fresh destination. Never commit generated output.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
node scripts/package-pages.mjs
node scripts/check-pages.mjs
```

Record the final line: the SHA-256 of `pages/index.html`. Keep `out/` and installed dependencies available. Run `node scripts/check-pages.mjs` again immediately before archiving.

### What the checks cover

- **Reader.** The packager compares `out/explore/index.html` byte for byte with a fresh Community build. It opens the learning dashboard for URLs without a fragment. Before JavaScript runs, a bilingual introduction links to Foundations, a guide, a country, a topic and the directory. Each `/courses/<id>/` page contains the bilingual outline, lesson links and a canonical URL. Only the interactive reader, not those external pages or publisher links, is available offline. The title, canonical URL, website metadata and sharing image are in the initial HTML.
- **Directory.** `out/public-extra/` must exactly match a fresh `directory()` build. Missing, extra or changed files fail, even at allowed paths. This preserves the generated content security policy on every landing page. Links and nonregular inputs fail too.
- **Crawl budget.** The HTML and each of the two scripts must be under 1,900,000 uncompressed bytes, leaving room below [Googlebot’s per-resource limit](https://developers.google.com/search/docs/crawling-indexing/googlebot). `atlas.js` carries the libraries and compressed sample; `reader.js` runs the same app as the portable file. Each URL includes its content digest. The browser checks script integrity and a hash-only script policy. The [offline reader](offline.md) caches both scripts.
- **Package.** Only the reader, `atlas.js`, `reader.js`, manifest, two generated icons, service worker, three credit files, `.nojekyll` and generated public directory belong in `pages/`. Never copy `out/` recursively. The local checker repeats the build comparisons, reconstructs the package for Git `HEAD` and checks every path and byte, including revision-pinned notices. Only the dependency-free `--live` monitor samples the directory.

Checks for private fields, markers and paths cannot replace review of each export and its redistribution terms.

After publication, inspect the canonical URL in [Search Console](https://search.google.com/search-console/) and submit the existing [sitemap](https://andikadeveloper.github.io/worlens/sitemap.xml). Use the live test to check rendering, then request indexing if needed. A passing build cannot confirm indexing or ranking. Crawler rules belong at the host root, not under `/worlens/`.

## One-time cutover (maintainer approval required)

**Check the publication setting before merging.** With `WORLENS_PAGES` enabled, a successful Verify push at the current `main` tip can publish automatically. Stop before merging if approval covers source only.

1. Confirm the [frozen fallback](#frozen-branch-fallback). Protect `main`: require review and Verify, disallow force pushes and restrict workflow changes. Restrict the `github-pages` environment to `main`. Require environment reviewers if each publication needs a separate approval.
2. For the initial cutover, leave the opt-in unset. Merge only approved source. Wait for **Verify community edition** on the exact `main` **push**, not just the PR. Confirm the SHA and checks. No deployment runs while the opt-in is unset.
3. After approval, choose **Settings → Pages → GitHub Actions**. Set the repository Actions variable `WORLENS_PAGES` to `enabled`. It is not a secret. In **Actions → Community Pages → Run workflow**, select `main`. No arbitrary ref or artifact input, personal access token, repository secret or additional service is needed.
4. Check the deployment SHA, published URL and monitor. Under `/worlens/`, try the globe, a country, topic navigation, attribution and a shared link on phone and desktop in both languages. Inspect the console and network for CSP errors and unexpected requests.

Automatic and manual runs require a successful Verify push for the current tip. Both check the workflow, repository and tip before checkout and again before publication. Each build starts fresh without PR artifacts or caches. Only the serialized deploy job can write Pages and request an identity token. It neither checks out nor executes project code. The run’s single tar artifact expires after one day. If it expires or the tip changes, start a new dispatch instead of rerunning part of a job.

## Monitoring and recovery

Enable failed Actions notifications for operators and test delivery. Check the schedule after repository inactivity: runs can be delayed or disabled.

- **Site checks:** at 00:17, 06:17, 12:17 and 18:17 UTC, the read-only monitor probes the reader and credits even when deployment is disabled. The root also pins hashes for discovery files and a sample URL per generated family. After deployment, the monitor requires the exact packaged reader hash. It follows no redirects. Three failed attempts produce a failed run and error annotation, not an automatic rollback. This is a smoke test, not an uptime guarantee.
- **Data checks:** Mondays at 02:39 UTC, a read-only job verifies the pinned UCDP release and rebuilds the World Bank selection from the API. It flags changes and retains a validated WDI candidate for seven days. It cannot publish. Review revisions, rights, validation tests, attribution and pinned digests in a PR. Update the reporting window explicitly for a new year.
- **Manual review:** check the vintage and row credits for [energy and minerals](resources.md). Review [trade flows](flows.md), [place archives](places.md) and [additional indicators](indicators.md) before changing pinned inputs. The earthquake sample and route notes are historical examples.

### Respond to a failure

1. **If you suspect sensitive data, unpublish immediately.** Restrict affected artifacts, notify maintainers privately and assess cache and credential exposure before restoring anything. To stop publication, clear `WORLENS_PAGES`, cancel queued runs and confirm no publication remains in flight. This cannot recall [offline copies](offline.md#release-and-privacy-checks).
2. Check the failed step, latest successful release SHA and Pages status. Run `node scripts/check-pages.mjs --live` from a trusted checkout of the **deployed revision**. Edition labels are part of validation. For a known release append its expected root SHA-256. A CDN mismatch is a failed check. Don’t retry an obsolete SHA.
3. For a transient failure with good, verified source, dispatch again on `main`. For a code or data defect, revert via a reviewed PR and let the new push pass Verify. Never force-push or run an older workflow against unreviewed content.

### Frozen branch fallback

For an approved emergency return to the original smaller demo, confirm that `site/community` still resolves to commit `f2e4f49e1ce91af5725a4f55ebf64b065d50cac2` and tree `72211195f2041a6a445a1440d3a98eca5d523691`. In a trusted checkout:

```sh
git fetch origin refs/heads/site/community
test "$(git rev-parse FETCH_HEAD)" = f2e4f49e1ce91af5725a4f55ebf64b065d50cac2 &&
  test "$(git rev-parse 'FETCH_HEAD^{tree}')" = 72211195f2041a6a445a1440d3a98eca5d523691 &&
  git ls-tree FETCH_HEAD
```

Stop on any mismatch. Expect only `.nojekyll`, `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md` and `index.html`, all regular files. With workflow publication stopped, change **Settings → Pages → Deploy from a branch** to `site/community`, `/(root)`. Allow that branch in the environment only if required for the authorized fallback. After the Pages build, verify the fallback HTML against its pinned digest. The current `--live` check requires split scripts and a service worker that this older edition does not ship.

```sh
set -o pipefail
curl -fsS --max-time 60 https://andikadeveloper.github.io/worlens/index.html |
  sha256sum | grep -Fx 'c2df87002d9d8214ac04e58f7769fe6de954814b15a554de42ec4cb247f04877  -'
```

Stop if the download or digest check fails. Test the globe in a fresh browser profile and separately check an already installed reader. Never clear reader storage to force an update. The fallback lacks the expanded API and landing pages. To return to workflow publishing, restore the main-only environment restriction and repeat the approved cutover; do not merge the generated branch into main.

## Sharing and reuse

Open **••• (More actions)** beside the reading, then choose **Share** for a view without your watchlist. For a production, population, Hormuz or detour experiment, choose **Share scenario** to include the numeric assumptions. Generate a new link after any edit. In the standalone file, choose **Get scenario code**. In another copy of the same edition, paste it into **My World → Open view code** or use **Open saved view** on the opening map. A link saves a selection, not the data. Later releases may revise figures.

### Find a country or territory

Open [Countries and territories](https://andikadeveloper.github.io/worlens/api/v1/) and choose a place. Its summary cites the latest available midyear population estimate, or oil production if there is no population reading. If neither is available, it cites a dated milestone. A reported zero is still a reading. **Open profile** and **Buka profil** open the atlas; **JSON** links to the underlying place record.

The builder uses this same summary for the page description and Open Graph preview. Schema.org microdata identifies the page’s main subject as a `Place`, not necessarily a sovereign state. Its identifier is the atlas code. The observation year is not the page’s publication date.

### Embed a map

1. Open a static topic page for oil, population, GDP, nickel, coal or renewable electricity. Expand **Embed this map**.
2. Copy the iframe exactly, including sandbox and attribution. The map uses no scripts. Place links open in a new tab. If your site blocks frames or pop-ups, link directly to the topic page.
3. Choose **Browse by region** and expand a region to read the values without pointing at map shapes. Regions use the labels in the place archives. Select a reading for that topic, year and place on the globe, **Peta** for Indonesian or **Profile** for the static place page. With a keyboard, use Tab and Enter. **Skip map links** moves past the outlines to the definition and sources.
4. Check the definition and units. Positive values use approximate quartiles of the available positive readings, with thresholds rounded to three significant digits. Zero and missing are separate.

### Read the static API

Start with the [JSON index](https://andikadeveloper.github.io/worlens/api/v1/index.json). Resolve `places[].path` and `topics[].embed` against the index URL.

- `places/IDN.json` contains dated milestones and the latest available numeric observation per topic. Those years can differ. Follow `readings[topic].series` relative to the **place file** for the full series, definitions, estimates and sources. Omission does not mean zero.
- `topics[].coverage` counts places with numeric readings by year, including reported zeros. It does not measure the population represented. Text topics omit the field.
- `trade.json` uses its own product identifiers. Check [bilateral trade definitions](flows.md) before comparing products.

## Reading guides and local feedback

[Data & API](https://andikadeveloper.github.io/worlens/api/v1/) links to the [developer guide and code example](https://andikadeveloper.github.io/worlens/read/api/) and five bilingual articles under `read/`. They work without JavaScript, appear in the sitemap and require a connection even with the reader installed. Each article links to its globe story. Recheck numerical examples against the source vintage whenever updating data.

To share a guide, expand **Share this guide** and copy the displayed link (right-click or press and hold it to copy its address). For the Indonesian section, use **Bagikan panduan ini**. Its `#id` suffix jumps to that section. **Try it on the globe** and **Coba di globe** open the same story in English and Indonesian respectively. **Explore the globe** opens `#home`.

Share the guide URL for a topic preview. Link previews can use the guide’s title and opening paragraph and the existing Worlens icon. Both languages share one canonical URL and English preview because crawlers don’t receive fragments such as `#id` or `#story=nickel`. The public link contains no reader choices or progress. Nothing is sent to a sharing service by the guide.

**My World** remembers the last ordinary atlas view in this tab, not simulator inputs. **Clear watchlist and activity** clears it and saved views, not [learning progress](study.md#privacy-and-reset). Suggestions use only the selected path and current step. Saving progress is optional. Other users of the browser profile and apps on the same origin can see saved data.

For a voluntary usability session choose **You → Passport, watchlist and progress → Start counting**. Four in-memory counters track Home, Learn, You and Surprise me only on the daily World screen. They do not measure visits, identities, locations, answers or completed tasks. Readers can report totals themselves. Stop and erase, clear activity or reload to remove them. There are no tracking pixels, analytics calls or automatic submissions. The host and external sources can log ordinary requests.

## Moving to an owned domain

The public build targets GitHub Pages. `base` in `scripts/check-pages.mjs` is the reviewed HTTPS URL shared by the canonical tags, sitemap, embeds and live check. Do not take it from a request, environment variable or untrusted build input.

1. Get approval for the exact hostname, verify domain ownership with GitHub and record the working Pages URL and DNS settings for rollback. Avoid wildcard DNS.
2. In a separate reviewed change replace the empty argument in `export const base = siteRoot('')` with the approved lowercase hostname only. This targets the root of that origin. The packaged installer derives the expected path from the canonical link and checks the origin on HTTPS. No environment variable or request can change the build target. Check public links, the API shortcut, workflow URL assertions, service worker scope, installation paths and the pinned domain expectations in the tests. Rebuild and rehearse under the final path. Keep GitHub attribution links revision-pinned.
3. Follow the [GitHub Pages domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the approved host. After the certificate is ready, enforce HTTPS. Check navigation, redirects, offline updates, all published bytes and the monitor against the new origin before announcing it. Browser storage does not transfer across origins. Roll back the site, Pages domain and DNS together if verification fails.
