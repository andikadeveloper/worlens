# Worlens offline · Worlens luring

[English](#read-and-install) · [Bahasa Indonesia](#membaca-dan-memasang) · [Release checks](#release-and-privacy-checks)

## Read and install

1. Open [Worlens](https://andikadeveloper.github.io/worlens/?lang=en) online in a regular browser window. Below the atlas, expand **Install Worlens & read offline**. Wait for **Ready offline**. If your browser blocks storage or service workers, you can still read online.
2. Bookmark the page or choose **Install app** in your browser menu if available. On iPhone, use **Share → Add to Home Screen**. Open the installed app online once and check readiness there too. It may have separate storage.
3. Turn off the network and reopen the reader before you travel. The globe, topics, country comparisons, source notes and local licence files should work. Figures remain historical. Publisher links, directory pages, articles, embeds and separate API files need a connection.

**Update.** Reconnect and choose **Check for updates**. If you see **Update ready**, close **all** Worlens tabs and app windows, then reopen. An incomplete download leaves the prior release in place. Retry online if it fails.

**Recover or remove.** Browsers can evict offline files. Reopen online first. If that fails, clear site data and reopen online to prepare a new copy. To remove the app, uninstall it through your device or browser. Clear site data separately to remove the stored copy. **Clearing site data can erase saved views, progress and preferences and affect other pages on the same origin.**

## Membaca dan memasang

1. Saat daring, buka [Worlens](https://andikadeveloper.github.io/worlens/?lang=id) di jendela peramban biasa. Di bawah atlas, buka **Pasang Worlens & baca luring**. Tunggu hingga muncul **Siap digunakan luring**. Jika peramban memblokir penyimpanan atau pekerja layanan, atlas tetap bisa dibaca saat daring.
2. Tandai halaman atau pilih **Instal aplikasi** di menu peramban jika tersedia. Di iPhone, pilih **Bagikan → Tambahkan ke Layar Utama**. Buka aplikasi sekali saat daring dan periksa lagi statusnya karena penyimpanannya bisa terpisah.
3. Sebelum bepergian, matikan koneksi lalu buka kembali atlas. Globe, topik, perbandingan negara, catatan sumber, dan berkas lisensi lokal tetap tersedia. Angkanya tetap berupa data historis. Tautan penerbit, halaman direktori, artikel, sematan, dan berkas API terpisah memerlukan koneksi.

**Perbarui.** Saat daring, pilih **Periksa pembaruan**. Jika muncul **Pembaruan siap**, tutup **semua** tab dan jendela aplikasi Worlens, lalu buka kembali. Unduhan yang belum lengkap tidak menggantikan versi sebelumnya. Jika gagal, coba lagi saat daring.

**Pulihkan atau hapus.** Peramban bisa menghapus berkas luring. Coba buka kembali atlas saat daring. Jika masih gagal, hapus data situs lalu buka kembali saat daring untuk menyiapkan salinan baru. Untuk menghapus aplikasi, gunakan menu perangkat atau peramban. Hapus juga data situs untuk menghapus salinan luring. **Menghapus data situs bisa menghapus tampilan tersimpan, kemajuan belajar, dan preferensi serta memengaruhi halaman lain di alamat situs yang sama.**

## Release and privacy checks

Only the [Pages package](pages.md#check-the-candidate-offline) adds the bilingual install panel, manifest and separate hash-pinned registration script. Both original reader scripts stay byte-identical. The standalone file and private preview don’t register or depend on this worker. Manifest identity, start URL and scope resolve under the project. Node built-ins generate the 192 and 512 pixel Meridian PNGs. Don’t commit generated files.

### Cache rules

- **Install:** on HTTPS or test loopback, the worker caches seven fixed resources under the project prefix: root reader with data, manifest, two icons, `LICENSE`, `NOTICE` and `THIRD_PARTY_NOTICES.md`. The combined uncompressed bodies must fit in 8 MiB. Requests omit credentials, reject redirects and check SHA-256 integrity in one atomic cache batch.
- **Activate:** the version covers those bytes and worker logic. Activation removes obsolete versions for this scope only. The worker collects no analytics or searches, stores no shared URLs and adds no responses at runtime. Preferences are separate. Normal requests still reach the host.
- **Read:** the active version takes precedence for the root and `index.html`, plain fragments and exactly `?lang=id` or `?lang=en` with optional fragments. A missing entry falls through to the network. Other queries, paths outside the allowlist, ranges, authorization headers and non-GET requests bypass the cache.
- **Roll back:** unpublishing, changing the publishing branch or deleting `sw.js` cannot revoke downloads. Prefer a reviewed replacement with an updated worker at the same path. A pre-worker fallback may require readers to clear site data.

### Verify a package

After building and packaging, run:

```sh
node scripts/check-pages.mjs
pnpm exec playwright test tests/offline.spec.ts
```

The local checker rebuilds and compares the complete file set and bytes. Use the deployed revision’s dependency-free [live checker](pages.md#monitoring-and-recovery) for the worker, manifest, icons and credits. The tests serve the package on a separate loopback port under `/worlens/`. Chromium checks installation, offline navigation and both failed and successful updates. CI requires the package. Local runs skip these cases only when Pages hasn’t been built.
