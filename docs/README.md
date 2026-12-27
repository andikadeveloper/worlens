# Worlens guides

[Open the atlas](https://andikadeveloper.github.io/worlens/) · [Back to the README](../README.md)

## Use the globe

Select the topic name above the globe to change it. On a country profile, choose **Topics** beside the country name. Select the year to jump to another period or step through with the arrows. Use the magnifying glass to search by country, city or code.

**Explore** returns to your last map. Look for it at the top on desktop or at the bottom on your phone. The Worlens logo takes you home.

| I want to…                 | Start here                                |
| -------------------------- | ----------------------------------------- |
| Understand a number        | [Calculations and sources](journeys.md)   |
| Compare two years          | [Through time](time.md)                   |
| Explore long-term rankings | [Historical series and coverage](eras.md) |
| Model a cut in exports     | [Trade scenarios](chains.md)              |
| Read without a connection  | [Set up offline access](offline.md)       |

Switch languages with **ID** or **EN**. The browser remembers your choice when storage is available. The static directory, some explanations and sources, and most archive entries outside Indonesia remain in English.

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
