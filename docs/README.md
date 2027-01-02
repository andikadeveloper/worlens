# Worlens guides

[Open Worlens](https://andikadeveloper.github.io/worlens/) · [Open the atlas](https://andikadeveloper.github.io/worlens/#home) · [Back to the README](../README.md) · [What’s new](../CHANGELOG.md)

## Use the globe

Select the topic name above the globe to change it. On a country profile, choose **Topics** beside the country name. Select the year to jump to another period or step through with the arrows. Use the magnifying glass to search by country, city or code.

On a multi-year map, press **Play timeline** or drag the slider to change years. Choose **Through time** to compare two years. On phones, drag the handle above a country name up for more reading space or down for a larger globe. You can also tap the handle or focus it and press Enter.

**Home** starts or resumes a course and shows a dated briefing, not live alerts. **Learn** opens the course catalog and story search. **World** returns to your last map in this tab. The Worlens logo opens the globe overview. Choose **Learn → Practice** for daily questions, reviews and games. The three main links sit on the left on desktop and at the bottom on phones. Find saved material in the profile beside the language switch.

| I want to…                 | Start here                                |
| -------------------------- | ----------------------------------------- |
| Understand a number        | [Calculations and sources](journeys.md)   |
| Compare two years          | [Through time](time.md)                   |
| Explore long-term rankings | [Historical series and coverage](eras.md) |
| Model a cut in exports     | [Trade scenarios](chains.md)              |
| Read without a connection  | [Set up offline access](offline.md)       |

Switch languages with **ID** or **EN**. The browser remembers your choice when storage is available. The static directory, some explanations and sources, and most archive entries outside Indonesia remain in English.

## Try the personalized feed

On GitHub Pages, choose **Home → Visual stories**. Use `#home` for the globe, `#daily` for the population quiz and `#feed` for stories. **Learn** links to globe stories, games and Classroom. In **You**, choose **My World** in **Library** for your passport, watchlist and progress. These destinations work from a shared link or after a reload. To run locally, use `/feed/` with `pnpm dev` or `pnpm start` after building, or open `out/feed/index.html` directly.

Choose subjects and places, or skip for a global mix. Expand **Format and difficulty** to refine the order. The session switch controls whether opens, completions, skips and feedback affect later cards.

1. **Compare two places.** Try the [copper comparison](https://andikadeveloper.github.io/worlens/?lang=en#read=field-copper-idn-aus-2025). Select a place to bring it into focus. Read both figures and the gap to see which country led. Use the information icon to check the date and source or open the full atlas. Back returns to the story.
2. **Move the globe.** Drag sideways, even while the map is turning. With the map focused, use the left or right arrow to rotate it and Home to reset the view. With reduced motion, the map goes straight to the result.
3. **Explore another story.** In For You or Following, swipe up, drag the map vertically, scroll the wheel or use the up and down arrow keys. From a shared story, swipe up or scroll down to continue in For You. Use Back to return to the shared link. On a tall card, reach the edge first. A reversed swipe leaves your choice intact. On a timeline, choose a year or press Play to step through the available observations.

The [interactive scenes](feed-scenes.md) come from a finite catalog. Once you’ve seen the eligible set, the feed ranks it again. [Preparing new editions](feed-edition.md) is a separate editorial step.

- **Following** starts with a choice of topics when you have no follows and there are stories available. Choose a button such as **Follow Energy** to start reading. You can also follow topics, countries and regions from a story’s **•••** menu. Choosing an interest in the survey does not follow it.
- **Learn** searches the [bilingual catalog](feed-catalog.md) and atlas places. Type `IDN` to see the matching place above the shortcuts, or paste an offline story code such as `#read=indonesia-nickel`. If there are no matches, change the query or clear a filter. Use the same screen for lessons, games and classroom tools.
- **Today** offers a short historical reading list, a rotating two-story lesson, practice and a [one-time calendar download](feed-today.md#study-offline). A new date does not mean new observations. [Optional server checks](feed-today.md) are separate, manual and not available in the portable file or on Pages.
- **You** groups saved stories, follows and My World in **Library**. Edit interests under **Preferences**. Open **Privacy and data** to pause session activity or save a browser copy. A browser copy is an explicit snapshot, not continuous saving. Do not save on a shared device. Reset removes the feed snapshot, not the watchlist or classroom progress. Close other tabs with old choices. No activity history is included in a browser or [optional account copy](accounts.md).
- [Ranking and feedback](feed-ranking.md) run in the reader. The [offline experiment](feed-experiment.md) is not part of it. Nothing here enables tracking, a live service or a learned model.
- **You → Compare suggestions** runs a [voluntary comparison](feed-pilot.md) on this device. Nobody receives your choice.
- Editors can [review changes for World Brief](feed-desk.md) separately from the fixed historical catalog.

## Learn and teach

- [Follow a globe story](stories.md)
- [Play a challenge or save learning progress](study.md)
- [Prepare a classroom lesson](classroom.md) or [try the offline nickel pilot in English or Indonesian](classroom.md#offline-pilot).

**Watch** saves up to 40 views in **My World → Watchlist**. On a shared computer, check [what stays in the browser](pages.md#reading-guides-and-local-feedback).

## Check the data

Start with the [API directory](https://andikadeveloper.github.io/worlens/api/v1/) or [JSON index](https://andikadeveloper.github.io/worlens/api/v1/index.json) for free, versioned static files. See the [API example](https://andikadeveloper.github.io/worlens/read/api/) or [embed a map](pages.md#sharing-and-reuse). Check the year and definition before comparing places.

| Subject                      | Reference                                                            |
| ---------------------------- | -------------------------------------------------------------------- |
| Countries and territories    | [Profiles, geography and milestones](places.md)                      |
| Economic and social measures | [World Bank indicators](wdi.md) · [Additional series](indicators.md) |
| Energy and minerals          | [Production, reserves and units](resources.md)                       |
| Trade                        | [Bilateral values and import exposure](flows.md)                     |
| Conflict                     | [Definitions and annual counts](conflict.md)                         |

Browse [Indonesia](https://andikadeveloper.github.io/worlens/country/IDN/) or open a topic: [population](https://andikadeveloper.github.io/worlens/topic/population/), [GDP](https://andikadeveloper.github.io/worlens/topic/gdp/), [nickel](https://andikadeveloper.github.io/worlens/topic/nickel/) or [annual conflicts](https://andikadeveloper.github.io/worlens/topic/state-conflicts/). Office start dates are historical records, not a current leadership directory. Annual counts are not live alerts.

Inflation here measures prices of domestic output, not consumer prices. The EIA crude import and export volumes, price and proved reserves cover only the US. Military spending covers only US Department of Defense military outlays.

## Make a first contribution

1. Choose one task from the [roadmap](roadmap.md). A small start: follow a classroom prompt in both languages and flag a confusing label. Include the topic, year, exact step and expected result, not personal data.
2. For a fix, start a branch from `main`, [run locally](../README.md#run-locally) and reproduce the problem. Add a failing test before changing behavior. For a data correction, cite the source row, unit and terms.
3. Follow the [contribution checks](../CONTRIBUTING.md#check-a-change). Describe what changed and what you tested in a small pull request. Keep generated files out of Git.

## Build and publish

- [Package a versioned offline ZIP](offline.md#package-an-offline-candidate) without publishing it.
- [Compare deployment modes and coverage](editions.md).
- [Run the atlas locally](../README.md#run-locally) or [check a change](../CONTRIBUTING.md).
- [Understand the architecture and release boundaries](architecture.md).
- [Add an annual indicator](adding-a-topic.md) or [use the shared design system](design-system.md).
- [Self-host the atlas and read API](self-hosting.md) or [work with providers](providers.md).
- [Query historical evidence](evidence-api.md), [configure optional feeds](feed-operations.md) or [test recovery](operations.md).
- [Publish approved updates](updates.md), [manage economic and health data](indicator-refresh.md) or [configure markets](markets.md).
- [Load an event pack](event-packs.md) in the separate local demo.
- [Deploy or recover Community Pages](pages.md).
- [Operate the optional access-controlled preview](../atlas/README.md). This is separate from the public atlas.
- [Report a security issue privately](../SECURITY.md).
