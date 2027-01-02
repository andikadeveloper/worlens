<div align="center">

<img src="atlas/imprint.svg" width="64" alt="">

# Worlens: Your Window to the World

Learn geopolitics for free in English or Bahasa Indonesia. Study a question, explore it on the globe and check your reasoning. No account required.

[Open Worlens](https://andikadeveloper.github.io/worlens/) · [Guides](docs/README.md) · [What’s new](CHANGELOG.md) · [Data & API](https://andikadeveloper.github.io/worlens/api/v1/) · [Run locally](#run-locally)

[English](https://andikadeveloper.github.io/worlens/?lang=en) · [Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id) · [Go straight to the globe](https://andikadeveloper.github.io/worlens/#home)

</div>

## Start learning

[Geopolitics Foundations](https://andikadeveloper.github.io/worlens/?lang=en#course=foundations) · [Dasar Geopolitik](https://andikadeveloper.github.io/worlens/?lang=id#course=foundations) · [All courses](https://andikadeveloper.github.io/worlens/#courses)

Start with [Why narrow straits matter](https://andikadeveloper.github.io/worlens/?lang=en#lesson=foundations.straits). How long can a refinery keep running if a tanker is delayed? Try a disruption, return to the lesson and test your answer. [Read the study guide](docs/study.md) for flashcards, audio and saving progress.

Each of the 30 courses has 12 lessons. After Foundations, try the [intermediate and advanced paths](https://andikadeveloper.github.io/worlens/?lang=en#courses) or go straight to a case that interests you. [Jalur menengah dan lanjutan](https://andikadeveloper.github.io/worlens/?lang=id#courses).

## Try a story

**[Who mined more copper in 2025, Indonesia or Australia?](https://andikadeveloper.github.io/worlens/?lang=en#read=field-copper-idn-aus-2025)** Pick a country. The globe turns toward your choice, but the two figures show who led and by how much. Open the evidence to see what the estimates measure. [Coba dalam bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id#read=field-copper-idn-aus-2025).

- **Compare years.** [How did solar generation change in Pakistan?](https://andikadeveloper.github.io/worlens/?lang=en#read=field-solar-pak-2025) Compare electricity generated, not installed capacity. [Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id#read=field-solar-pak-2025)
- **Change an assumption.** [What if Hormuz closed for a week?](https://andikadeveloper.github.io/worlens/?lang=en#read=hormuz-week) Switch from one day to seven. The amount to reroute or delay is a scenario, not a forecast of lost production. [Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id#read=hormuz-week)
- **Try a different supplier.** [Change an export cut](https://andikadeveloper.github.io/worlens/?lang=en#trade=2024.ferronickel.out.IDN.CHN.COL.20.0) and see how much another seller could replace under your assumptions. [Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id#trade=2024.ferronickel.out.IDN.CHN.COL.20.0) · [Read the calculation](docs/chains.md#compare-suppliers)

## Explore at your own pace

The [personalized feed](docs/README.md#try-the-personalized-feed) offers **60 stories**, each with three slides in English and Indonesian. Practice also has 168 atlas exercises. The full catalog contains 228 bilingual questions covering 105 countries. Choose interests or skip to start. Swipe up for another story. To stop the globe mid-turn, drag sideways or focus the map and press ← or →. With reduced motion, you see the same result immediately.

Choose a first topic in **Following**, or follow a topic, place or region from a story’s menu. **Today** offers a short historical lesson. A self-hosted reader can add [GDELT news](docs/feed-operations.md#gdelt-headlines).

The globe’s lighting adds depth, not data. [Read the map](docs/feed-scenes.md#reading-the-globe) for the scale behind each bar.

The [reader ranks stories locally](docs/feed-ranking.md). You can save a copy of your choices on this device. No account is required. Choose **World** to explore the atlas or return to your last map. **Learn** opens courses, stories, learning paths, games and the classroom. The **You** profile icon brings together saved lessons, saved stories, your passport, watchlist and progress. Existing map links open directly.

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
pnpm dev
```

<a name="bring-your-own-data"></a>

- [Open the learning dashboard](http://127.0.0.1:3000/feed/) or [open the atlas](http://127.0.0.1:3000/). Refresh to rebuild from source. Stop the development server before switching modes.
- For the [local event demo](docs/event-packs.md), run `pnpm dev:events` instead.
- Run `pnpm build` then `pnpm start` to serve the learning dashboard at `/feed/`, the [atlas](http://127.0.0.1:3000/explore/) at `/explore/` and the [event demo](http://127.0.0.1:3000/) at `/`. For a standalone reader, open `out/feed/index.html` directly.

Use a recent browser with `DecompressionStream` and `Intl.Segmenter`. Keep the preview on loopback. For public static hosting, see [Community Pages](docs/pages.md).

## Self-host or extend the atlas

[Compare deployment modes and coverage](docs/editions.md) before choosing a build.

The [reader](packages/atlas/src/stream.ts) handles navigation and gestures, the [catalog](docs/feed-catalog.md) builds questions from the atlas data and the [ranking module](packages/domain/src/feed-rank.ts) orders cards in memory. GitHub Pages serves the static reader. It does not run the optional account or reporting services.

The [optional Docker stack](docs/self-hosting.md) serves the same globe at `/` and adds a PostgreSQL/PostGIS read API at `/api/live/v1/`. A separate worker validates and publishes the historical data. The reader still opens when the database is down. Neither the portable file nor GitHub Pages needs this stack.

Use the [evidence API](docs/evidence-api.md) for country history, trade, passages and conflict records. [External feeds](docs/feed-operations.md) are off by default. Enabling one adds a separate endpoint, not live updates to the map. Run the [recovery drill](docs/operations.md) before relying on an installation.

To add a topic, start with the [worked example](docs/adding-a-topic.md). It uses existing observations to exercise search, rankings, both languages and the static API without publishing anything. See [architecture](docs/architecture.md) for the workspace layout and [providers](docs/providers.md) for optional server-side adapters.

<a name="scope-and-license"></a>

## Contributing and reuse

See the [roadmap](docs/roadmap.md), read the [contribution guide](CONTRIBUTING.md) or [report a security issue](SECURITY.md).

The original code uses the [Apache 2.0 license](LICENSE). Data providers set their own terms. Check the [credits](NOTICE) and [third-party notices](THIRD_PARTY_NOTICES.md) before reusing data or maps.
