# Today · study and optional World Brief

## Study offline

Open **Today** (`#brief`) for up to three historical stories. Follow a topic, country or region from a story’s **•••** menu, or bookmark a story to save it. Country and topic names are visible before opening a story. With [GDELT enabled](feed-operations.md#gdelt-headlines), the tab is called **News** and dated publisher links appear above the historical reading list. Survey choices can affect the [order](feed-ranking.md) without becoming follows. **Try another topic or region** opens Discover. Choose a filter there, then use Back to return to the same list.

Below the list, compare two readings about one geopolitical question. Open a reading, explore the map, check the evidence and use Back for the other reading. Then try the daily map challenge or continue on a learning path. The question changes by UTC weekday when opening Today. It repeats weekly. The displayed date identifies the selection, not the age of the sources. Hiding either reading removes that pair. The rest of Today still works.

**Download reminder (.ics)** makes one calendar file for 09:00 tomorrow in local time, calculated when you press the button. Import it only if you want the reminder. The event is marked private (`CLASS:PRIVATE`). The file contains no link, reading list, interests or account data. Check your calendar’s time zone, alert and sharing settings. Some calendars ignore alarms or sync events elsewhere. Delete the imported event there to cancel it. Worlens never requests notification permission or schedules a job.

**Hari ini** menampilkan hingga tiga cerita berdasarkan data historis. Ikuti topik, negara, atau kawasan dari menu **•••** pada cerita. Gunakan penanda untuk menyimpan cerita. Agar jawabannya tidak bocor, label **Negara misteri** menggantikan keterangan tentang yang kamu ikuti sampai kamu menebak atau membuka bukti. Pilihan survei bisa memengaruhi urutan bacaan, tetapi tidak otomatis kamu ikuti. Pilih **Coba topik atau kawasan lain** untuk membuka **Temukan**. Pilih filter, lalu kembali ke daftar semula.

Buka kedua bacaan di bawah daftar, periksa bukti masing-masing, lalu bandingkan. Topik mengikuti hari dalam sepekan menurut UTC dan berulang setiap pekan. Tanggal pilihan bukan tanggal data. Coba tantangan harian atau jalur belajar. **Unduh pengingat (.ics)** hanya membuat berkas untuk besok pukul 09.00 waktu setempat. Acara ditandai sebagai pribadi dan tidak memuat daftar bacaanmu. Impor jika berminat. Periksa pengaturan berbagi dan pengingat kalender. Untuk membatalkan, hapus acara di kalender.

## Optional server checks

**Today → Check for updates** (**Hari ini → Periksa pembaruan**) reads two editions already published on this server. Opening Today, following a country or returning to a tab makes no request. The button does not start an ingestion job. The portable and Pages readers need neither this panel nor a server.

- **USGS earthquakes**: the newest qualifying event in the worldwide catalog, not necessarily near a place you follow. The rolling 24 hours end at generation. Magnitude ≥ 2.5, type, coordinates, depth, times and automatic or reviewed status belong together. Records can change. An empty catalog is not an all-clear; this is not an alert service.
- **World Bank population**: the latest reported year for Indonesia (`IDN`, `SP.POP.TOTL`), in people, including any status flag. Missing years are omitted. Following Indonesia puts this reading first and marks it **Following**. The globe link opens the historical profile, not a map updated by this check. Other countries are not inferred from earthquake coordinates.

**Check for updates** makes one `GET /api/live/v1/earthquakes` and one `GET /api/live/v1/indicators` in fixed order, without sending follows, credentials, query strings or a referrer. The reader requires a same-origin HTTP 200 response without redirects, with `Content-Type: application/json`, valid UTF-8, at most 1 MiB per response and an eight-second timeout per request. A repeated field name anywhere in the edition or a number that loses decimal precision invalidates the entire response. For example, `2.50` is valid, but `2.49999999999999999` cannot round up to qualify. No polling, saved edition or automatic retry. Source links are separate reader actions. For more rows, use [Server updates](feed-operations.md#read-an-edition-in-the-atlas). The [managed GDP and life expectancy edition](indicator-refresh.md) is a separate channel, not the population route.

## Check World Brief

**Check World Brief** (**Periksa Ringkasan Dunia**) makes a separate `GET /api/live/v1/updates/brief` under the same request limits. It reads only the server’s reviewed edition, never a publisher feed. Neither button starts the other check.

**Checked today** and **Earlier check** refer to the UTC date of the edition check, not when each report was published. The label changes at UTC midnight without fetching or extending a report. A working endpoint does not imply a new check. On a day without a new edition, keep the earlier date visible for still-valid material. Never relabel a historical exercise as news.

An empty World Brief still shows the original check time. Only reports have expiry dates. If the device clock moves behind the check time, the reader shows **unavailable** when it rechecks the date. Correct the clock and choose **Check World Brief** again.

For a daily geopolitical edition, the responsible editor should check source permissions, choose distinct developments, verify the named countries, publication times, original headlines and expiry, then follow the [review queue](feed-desk.md). Review withdrawals as well as additions. Keep the edition disabled without authorized inputs and a publisher. Checking, approving and publishing are separate actions.

The reader chooses up to three distinct developments by editorial priority, then publication time. It skips repeated events, places, headlines and links. Among those picks, countries you follow come first on this device. Each headline links to the original and shows the type of reporting, publication time in UTC, publisher, credit and terms.

Choose **Explore Japan in the atlas** (**Jelajahi Jepang di atlas**), for example, to open the historical profile of the country named in the reviewed record. It gives geographic context, not the exact event location. The link leaves the brief without sending a request. Use Back and check again to read the current edition. While the brief is open, each expired report and its links disappear together. Another eligible story can take its place without a request.

Check again in the same panel to see **New** events and **Updated** reports. The comparison uses the previous successful check, including reports outside the top three. It compares event IDs and changes to the headline, publisher, destination, country or reporting type. A new check, publication time, priority or expiry alone doesn’t count. Leaving the panel discards the comparison; nothing is written to storage or sent back.

## From source to reader

1. **Approve each use first.** Record the source, exact selection, applicable terms, permitted retrieval, storage, display and redistribution, required credits, reviewer and review date outside the repository. Check [provider restrictions](providers.md#coverage-and-reuse), including USGS network contributors and World Bank series providers. Preserve the World Bank attribution, dataset terms, CC BY 4.0 and selection, ordering and formatting notice. A reachable endpoint, passing test or source-code licence grants no data rights. Leave unapproved feeds off.
2. **Use the existing scheduled worker.** Follow [self-hosting](self-hosting.md) and [feed operations](feed-operations.md#decide-what-to-enable) only on an authorized installation. The existing watch worker checks enabled USGS (`WL_ENABLE_USGS`) and population (`WL_ENABLE_WDI`) jobs at startup and then waits five minutes and 24 hours respectively after each attempt. The adapters validate full inputs; the worker publishes through the existing database writer. The read API serves only fresh projections. Never let a browser choose a provider URL or run a writer.
3. **Check the edition, not just the job.** Compare source and retrieval times, observation dates, flags, links, credits and UTC expiry in both languages. A successful recheck does not extend the USGS 15-minute window from generation or the World Bank 120-day window from release at midnight UTC. A new check is not a new event or observation.

## Publish a reviewed story separately

A worker refresh never writes a story. For a hosted **World brief**, verify the original reporting and publication time, country context, author, publisher, direct link, permission to retain and display the headline, attribution and expiry. Have an editor review the selection and priority. Use the [approved edition procedure](updates.md) to prepare `brief.json` outside the checkout with the original headline, stable event ID, kind, credits, terms and an exclusive expiry no later than seven days after publication. Exclude article bodies, request-only reporting and unapproved images.

Test the complete file privately. After publication approval, replace it by same-filesystem atomic rename in the dedicated directory mounted read-only on the server. Check `/api/live/v1/updates/brief` and the **World brief** channel in Server updates. Withdraw or correct a row by reviewing and replacing the file again. Never extend dates to revive expired material. Verify the same picks in **Today → Check World Brief** before and after the change. For a bundled [globe story](stories.md), review both language versions, source rows, calculations and links, then use the normal reviewed build and release process instead.

## When a check fails

A failed worker job leaves the last good edition in place until its original deadline. Investigate `retained` or `failed` events, clock skew and source changes using [monitoring and withdrawal](feed-operations.md#monitor-and-stop). Stop reads as well as writes if rights end. Restore only previously approved, still-valid material.

The reader removes an expired edition, including its credits and links, at the deadline or on return to a suspended tab. A disabled route, invalid response, timeout or failed read shows **unavailable**, not zero. The server can return the same 503 for missing and expired data, so only a known deadline supports **expired**. A valid catalog with no qualifying events has a separate message. The other channels can still work when one fails. Check again manually after the issue is resolved.

Offline verification from the installed workspace uses synthetic projections:

```sh
node --permission --allow-fs-read='*' --test-isolation=none --test tests/feed-today.test.ts tests/updates.test.ts tests/hosted/feeds.test.ts
node scripts/build-atlas.mjs
pnpm exec playwright test tests/feed-brief.spec.ts
```
