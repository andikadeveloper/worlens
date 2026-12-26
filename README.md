<div align="center">

<img src="atlas/imprint.svg" width="64" alt="">

# Worlens: Your Window to the World

An interactive atlas for comparing countries over time.

[Open Worlens](https://andikadeveloper.github.io/worlens/) · [Guides](docs/README.md) · [Data & API](https://andikadeveloper.github.io/worlens/api/v1/) · [Run locally](#run-locally)

[English](https://andikadeveloper.github.io/worlens/?lang=en) · [Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id)

</div>

<a name="try-a-journey"></a>

## Start with Indonesia

Indonesia accounted for about two-thirds of the world’s estimated nickel mine production in 2025. How did the Philippines compare?

[![Estimated shares of world nickel mine production in 2025: Indonesia 66.67%, Philippines 6.92%.](docs/nickel.svg)](https://andikadeveloper.github.io/worlens/?lang=en#topic=nickel&year=2025&measure=output&country=IDN&vs=PHL)

[Open the comparison](https://andikadeveloper.github.io/worlens/?lang=en#topic=nickel&year=2025&measure=output&country=IDN&vs=PHL) · [Buka perbandingan](https://andikadeveloper.github.io/worlens/?lang=id#topic=nickel&year=2025&measure=output&country=IDN&vs=PHL)

The U.S. Geological Survey estimates **2.6 million tonnes** for Indonesia and **270,000 tonnes** for the Philippines. Those figures count nickel in the ore, not the ore itself. Choose **See calculation** to check the gap and **Sources & notes** to find the original table.

The Community Edition covers 239 countries and territories across 52 topics and measures. It uses historical data. Coverage varies by year and topic. Missing data doesn’t mean zero.

<a name="topic-atlas"></a>

## Using the atlas

- [Compare years](docs/time.md) on a map with modern borders.
- [Follow a globe story](docs/stories.md) or [teach a lesson](docs/classroom.md) with a printable worksheet.
- [Play a challenge](docs/study.md) and send a friend the same questions without sharing your score.
- [Read offline](docs/offline.md) on your phone or computer.

You don’t need an account. **My World** keeps saved views in your browser. Learning progress lasts for the current tab unless you choose to save it on this device. Some sources and historical notes are available only in English.

## Run locally

Use Node.js 26.15.1 and pnpm 12.15.0. If needed, install pnpm with `npm install --global pnpm@12.15.0`. You don’t need an API key, database, Docker or `.env`.

```sh
git clone https://github.com/andikadeveloper/worlens.git
cd worlens
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

<a name="bring-your-own-data"></a>

- [Open the atlas](http://127.0.0.1:3000/explore/) at `/explore/`. Rebuild after changing files in `atlas/`.
- [Open the event demo](http://127.0.0.1:3000/) at `/` to load a [local event pack](docs/event-packs.md). `pnpm dev` serves this demo only.

Use a recent browser with `DecompressionStream` and `Intl.Segmenter`. Keep the preview on loopback. For public hosting, see [Community Pages](docs/pages.md).

<a name="scope-and-license"></a>

## Contributing and reuse

Read the [contribution guide](CONTRIBUTING.md) or [report a security issue](SECURITY.md).

The original code uses the [Apache 2.0 license](LICENSE). Data providers set their own terms. Check the [credits](NOTICE) and [third-party notices](THIRD_PARTY_NOTICES.md) before reusing data or maps.
