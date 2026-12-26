# Worlens offline · Worlens luring

## Read and install

1. Open the Community Pages reader at `/worlens/` while online in a regular browser window. Expand **Install Worlens & read offline** below the atlas. Wait for **Ready offline**. If your browser blocks storage or service workers, the online reader still works.
2. Bookmark the page or use **Install app** in your browser menu if available. On iPhone, use **Share → Add to Home Screen**. Open the installed app online once and check readiness there too: it may have separate storage. Try reopening with the network off before travelling.
3. The globe, topics, country comparisons, source notes and local licence files work offline. The figures remain historical. External sources, directory pages, embeds and separate API files need a network connection.
4. Reopen online and choose **Check for updates**. If **Update ready** appears, close every Worlens tab and app window, then reopen. An incomplete download does not replace the previous release. Retry online if it fails. Browsers can evict stored files; if the offline copy is unavailable, clear site data and reopen online.
5. To remove the app, use the device or browser uninstall option. To remove the saved copy, also clear the site's data in browser settings. This can erase saved views and preferences and affect other pages on the same origin. Returning online to the reader prepares a new copy.

## Membaca dan memasang

1. Saat daring, buka pembaca Edisi Komunitas di `/worlens/` melalui jendela peramban biasa. Buka **Pasang Worlens & baca luring** di bawah atlas. Tunggu hingga muncul **Siap digunakan luring**. Jika peramban memblokir penyimpanan atau pekerja layanan, pembaca daring tetap berfungsi.
2. Tandai halaman atau pilih **Instal aplikasi** di menu peramban jika tersedia. Di iPhone, pilih **Bagikan → Tambahkan ke Layar Utama**. Buka aplikasi saat daring dan periksa lagi statusnya karena penyimpanannya bisa terpisah. Coba buka kembali tanpa koneksi sebelum bepergian.
3. Globe, topik, perbandingan negara, catatan sumber, dan berkas lisensi lokal tersedia secara luring. Angkanya tetap berupa data historis. Sumber eksternal, halaman direktori, sematan, dan berkas API terpisah memerlukan koneksi.
4. Buka kembali saat daring dan pilih **Periksa pembaruan**. Jika muncul **Pembaruan siap**, tutup semua tab dan jendela Worlens, lalu buka kembali. Unduhan yang belum lengkap tidak menggantikan versi sebelumnya. Jika gagal, coba lagi saat daring. Peramban dapat menghapus berkas tersimpan. Jika salinan luring tidak tersedia, bersihkan data situs dan buka kembali saat daring.
5. Hapus aplikasi melalui perangkat atau peramban. Untuk menghapus salinan luring, bersihkan juga data situs di pengaturan peramban. Tindakan ini bisa menghapus tampilan tersimpan dan preferensi serta memengaruhi halaman lain di alamat situs yang sama. Saat pembaca dibuka kembali secara daring, salinan baru akan disiapkan.

## Release and privacy checks

Only the [Pages package](pages.md) adds the bilingual disclosure, install metadata and a separate hash-pinned registration script. Both original reader scripts stay byte-identical. The standalone file and private preview have no registration or dependency on this worker. The manifest uses project-relative identity, start URL and scope. The 192 and 512 pixel Meridian PNGs are generated with Node built-ins; do not commit generated files.

On HTTPS (or loopback for tests), the worker installs **seven fixed resources** under the project prefix: the root reader including its data, manifest, two icons, `LICENSE`, `NOTICE` and `THIRD_PARTY_NOTICES.md`. The package caps their combined uncompressed transfer bodies at 8 MiB. Installation uses credential-free, non-redirecting requests with SHA-256 integrity and a single atomic cache batch. The version covers those bytes and the worker logic. Activation removes obsolete versions for this scope only. The worker does not collect analytics, store search terms, cache shared URLs or save responses at runtime. Existing reader preferences are separate from this cache. Normal web requests still reach the host.

The reader uses the active version first, including `index.html`, plain fragments and exactly `?lang=id` or `?lang=en` with optional fragments. A missing entry falls through to the network. A different query, request outside the allowlist, range, authorization header or non-GET bypasses the cache. Do not rely on unpublishing, changing the publishing branch or deleting `sw.js` to revoke already downloaded copies. For rollback, prefer a reviewed replacement release with an updated worker at the same path. A pre-worker fallback may require readers to clear site data.

After building and packaging, run `node scripts/check-pages.mjs` and `pnpm exec playwright test tests/offline.spec.ts`. The local gate rebuilds the exact file set and bytes; the dependency-free live checker also verifies the worker, manifest, icons and credits against the checked release. Use the checker from the deployed revision. The Chromium tests serve packaged bytes on an independent loopback port under `/worlens/`, check installability, offline navigation and failed/successful updates. CI requires the package. Local runs skip these cases only when Pages has not been built.
