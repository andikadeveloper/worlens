# Optional markets / Pasar keuangan opsional

## English

Markets is off by default. Before enabling it, review [TradingView’s terms](https://www.tradingview.com/policies/) and [privacy policy](https://www.tradingview.com/privacy-policy/) for your site. Set `WL_ENABLE_MARKETS=1` on the [self-hosted server](self-hosting.md) and restart it. Any other value disables the feature. Only the enabled reader’s content security policy permits frames from `https://www.tradingview-widget.com`. The portable reader and Pages do not include Markets.

1. Open **About Worlens → Markets**. Opening the panel or choosing **Retry** checks `GET /api/live/v1/markets` on your server. It takes no parameters and returns `{"enabled":true}` or the usual 404 when disabled. It never returns prices.
2. Read the notice. **Load TradingView widgets** contacts TradingView directly from your browser. The provider receives your IP address, the site origin, language and currency selection and may use cookies. Close the dialog instead to decline.
3. TradingView displays Brent crude per barrel, gold per troy ounce, Bitcoin and an S&P 500 contract for difference (CFD), all in USD, plus a currency per US dollar (initially IDR). The CFD is not the official index. Prices may be delayed or unavailable. A blank widget is not a zero.

Changing currency reloads only the exchange rate. Close the dialog, collapse Markets or open Sources & definitions to remove the frames. Worlens does not read or store quotes. It saves neither consent nor currency preferences. These widgets do not update the historical map.

## Bahasa Indonesia

Pasar keuangan nonaktif secara bawaan. Sebelum mengaktifkannya, tinjau [ketentuan](https://www.tradingview.com/policies/) dan [kebijakan privasi TradingView](https://www.tradingview.com/privacy-policy/) untuk situs Anda. Atur `WL_ENABLE_MARKETS=1` di [server mandiri](self-hosting.md), lalu mulai ulang server. Nilai lain menonaktifkan fitur ini. Hanya saat fitur ini aktif, kebijakan keamanan pembaca mengizinkan bingkai dari `https://www.tradingview-widget.com`. Fitur ini tidak disertakan dalam versi portabel atau Pages.

1. Buka **Tentang Worlens → Pasar keuangan**. Membuka panel atau memilih **Coba lagi** akan memeriksa `GET /api/live/v1/markets` di server Anda. Permintaan tanpa parameter ini menghasilkan `{"enabled":true}` atau 404 jika nonaktif, bukan harga.
2. Baca pemberitahuan. **Muat widget TradingView** menghubungkan peramban Anda langsung ke TradingView. Penyedia menerima alamat IP, asal situs, bahasa, dan pilihan mata uang Anda serta dapat menggunakan kuki. Untuk menolak, tutup dialog.
3. TradingView menampilkan harga minyak mentah Brent per barel, emas per troy ounce, Bitcoin, dan kontrak selisih harga (CFD) S&P 500 dalam USD, serta nilai tukar per dolar AS (awalnya IDR). CFD bukan indeks resmi. Harga bisa tertunda atau tidak tersedia. Widget kosong bukan berarti nilainya nol.

Mengganti mata uang hanya memuat ulang kurs. Tutup dialog, ciutkan Pasar keuangan, atau buka Sumber & definisi untuk menghapus bingkai. Worlens tidak membaca atau menyimpan harga dan tidak menyimpan persetujuan atau pilihan mata uang. Widget tidak mengubah peta historis.
