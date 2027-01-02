# Worlens offline · Worlens luring

[English](#read-and-install) · [Bahasa Indonesia](#membaca-dan-memasang) · [Release checks](#release-and-privacy-checks)

## Open a ZIP / Buka ZIP

**No installation needed.** Extract the whole ZIP to a new folder, then open `index.html` in a recent browser. Keep the notices and [teacher guide](classroom.md#offline-pilot) with the file. External links still need a connection. An extracted copy does not update itself: keep the previous folder until you have tested its replacement.

**Tidak perlu memasang aplikasi.** Ekstrak seluruh isi ZIP ke folder baru, lalu buka `index.html` di peramban terbaru. Sertakan berkas atribusi dan [panduan guru](classroom.md#offline-pilot). Tautan eksternal memerlukan koneksi. Salinan ini tidak diperbarui otomatis. Simpan folder lama sampai salinan baru selesai diuji.

Open **Learn → All courses** to study offline or **World** for the globe. / Buka **Belajar → Semua kursus** untuk belajar luring atau **Dunia** untuk menjelajahi globe.

The steps below are for the **website**. / Langkah berikut berlaku untuk **situs web**.

## Read and install

1. Open [the globe](https://andikadeveloper.github.io/worlens/?lang=en#home) online in a regular browser window, or choose **World** from the feed. Select **••• (About and tools)**. In **About Worlens**, expand **Install Worlens & read offline**. Wait for **Ready offline**. If your browser blocks storage or service workers, you can still read online.
2. Bookmark the page or choose **Install app** in your browser menu if available. On iPhone, use **Share → Add to Home Screen**. Open the installed app online once and check readiness there too. It may have separate storage.
3. Turn off the network and reopen the reader before you travel. The globe, topics, country comparisons, source notes and local licence files should work. Figures remain historical. Publisher links, directory pages, articles, embeds and separate API files need a connection.

**Updates.** Worlens checks when you open or return to a tab, reconnect, and every 15 minutes while the tab is visible. You can still choose **Check for updates**. After a complete download, finish your task and close any open dialog. Each tab refreshes automatically after five idle seconds. Refresh waits while you are listening or paused, reading an archive case or expanded briefing answer, or using a course search. Leave that screen or finish the task to continue. A tab with unsaved learning progress keeps its current version to protect your work. An incomplete download leaves the previous version available. Tabs opened before automatic updates were introduced may need one manual refresh.

**Recover or remove.** Browsers can evict offline files. Reopen online first. If that fails, clear site data and reopen online to prepare a new copy. To remove the app, uninstall it through your device or browser. Clear site data separately to remove the stored copy. **Clearing site data can erase saved views, progress and preferences and affect other pages on the same origin.**

## Membaca dan memasang

1. Saat daring, buka [globe](https://andikadeveloper.github.io/worlens/?lang=id#home) di jendela peramban biasa atau pilih **Dunia** dari beranda. Pilih **••• (Tentang dan alat)**. Di **Tentang Worlens**, buka **Pasang Worlens & baca luring**. Tunggu hingga muncul **Siap digunakan luring**. Jika peramban memblokir penyimpanan atau pekerja layanan, atlas tetap bisa dibaca saat daring.
2. Tandai halaman atau pilih **Instal aplikasi** di menu peramban jika tersedia. Di iPhone, pilih **Bagikan → Tambahkan ke Layar Utama**. Buka aplikasi sekali saat daring dan periksa lagi statusnya karena penyimpanannya bisa terpisah.
3. Sebelum bepergian, matikan koneksi lalu buka kembali atlas. Globe, topik, perbandingan negara, catatan sumber, dan berkas lisensi lokal tetap tersedia. Angkanya tetap berupa data historis. Tautan penerbit, halaman direktori, artikel, sematan, dan berkas API terpisah memerlukan koneksi.

**Pembaruan.** Worlens memeriksa pembaruan saat kamu membuka atau kembali ke tab, saat koneksi pulih, dan setiap 15 menit selama tab terlihat. Kamu juga bisa memilih **Periksa pembaruan**. Setelah unduhan selesai, selesaikan kegiatanmu dan tutup dialog yang terbuka. Setiap tab dimuat ulang otomatis setelah lima detik tanpa aktivitas. Tab tidak dimuat ulang selama kamu mendengarkan atau menjeda narasi, membaca kasus arsip, membuka jawaban dalam ringkasan, atau mencari kursus. Selesaikan kegiatan itu atau pindah ke layar lain. Jika kemajuan belajar belum disimpan, tab tetap menggunakan versi saat ini agar kemajuanmu tidak hilang. Jika unduhan gagal, versi sebelumnya tetap tersedia. Tab yang dibuka sebelum fitur ini dirilis mungkin perlu dimuat ulang secara manual satu kali.

**Pulihkan atau hapus.** Peramban bisa menghapus berkas luring. Coba buka kembali atlas saat daring. Jika masih gagal, hapus data situs lalu buka kembali saat daring untuk menyiapkan salinan baru. Untuk menghapus aplikasi, gunakan menu perangkat atau peramban. Hapus juga data situs untuk menghapus salinan luring. **Menghapus data situs bisa menghapus tampilan tersimpan, kemajuan belajar, dan preferensi serta memengaruhi halaman lain di alamat situs yang sama.**

## Package an offline candidate

Use a clean, reviewed Git checkout, the [pinned Node and pnpm versions](../README.md#run-locally), a frozen install and Python 3 (standard library). From the repository root:

```sh
pnpm exec tsx --test tests/release.test.ts
pnpm release:offline
```

The [packager](../scripts/release.mjs) takes no arguments. It checks the source inventory and builds the standalone Community reader from the committed files with installed dependencies. It does not package an existing `out/`, local packs, the event demo, a hosted build or a Pages cache. It never tags, uploads or deploys.

Open the printed directory under `out/releases/`. Its name includes the committed `package.json` version (`MAJOR.MINOR.PATCH`) and full Git commit. Inside, run:

```sh
sha256sum -c *.zip.sha256
python3 -ISB -m zipfile -t *.zip
```

Compare the digest with a separately trusted value before sharing; a checksum is not a signature. Extract to a new folder. `RELEASE.json` identifies the version, commit and SHA-256 of every other member. Keep `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md` and the guides together. Source links not included in the ZIP point to that commit online and may not resolve before publication.

For a repeat build, move the entire candidate directory outside the checkout first; the command refuses to overwrite it. Use the same toolchain and commit and compare both ZIP hashes. Try the [lesson](classroom.md#offline-pilot) offline in both languages. If a check fails, keep the previous verified edition. Review changes under a new commit rather than replacing an approved archive.

## Release and privacy checks

Only the [Pages package](pages.md#check-the-candidate-offline) adds the bilingual install panel, manifest and separate hash-pinned registration script. The public page loads its sample and code from two integrity-checked scripts instead of embedding them in the HTML. The standalone file and private preview don’t register or depend on this worker. Manifest identity, start URL and scope resolve under the project. Node built-ins generate the 192 and 512 pixel Meridian PNGs. Don’t commit generated files.

### Cache rules

- **Install:** on HTTPS or test loopback, the worker caches nine resources under the project prefix: root HTML, `atlas.js` and `reader.js` with their exact version queries, manifest, two icons, `LICENSE`, `NOTICE` and `THIRD_PARTY_NOTICES.md`. The combined uncompressed bodies must fit in 8 MiB. Requests omit credentials, reject redirects and check SHA-256 integrity in one atomic cache batch.
- **Activate:** the version covers those bytes and worker logic. Activation removes obsolete versions for this scope only. The worker collects no analytics or searches, stores no shared URLs and adds no responses at runtime. Preferences are separate. Normal requests still reach the host.
- **Read:** the active version serves its exact script URLs and takes precedence for the root and `index.html`, plain fragments and exactly `?lang=id` or `?lang=en` with optional fragments. A missing entry falls through to the network. Other queries, paths outside the allowlist, ranges, authorization headers and non-GET requests bypass the cache.
- **Roll back:** unpublishing, changing the publishing branch or deleting `sw.js` cannot revoke downloads. Prefer a reviewed replacement with an updated worker at the same path. A pre-worker fallback may require readers to clear site data.

### Verify a package

After building and packaging, run:

```sh
node scripts/check-pages.mjs
pnpm exec playwright test tests/offline.spec.ts
```

The local checker rebuilds and compares the complete file set and bytes. Use the deployed revision’s dependency-free [live checker](pages.md#monitoring-and-recovery) for the worker, manifest, icons and credits. The tests serve the package on a separate loopback port under `/worlens/`. Chromium checks installation, offline navigation and both failed and successful updates. CI requires the package. Local runs skip these cases only when Pages hasn’t been built.
