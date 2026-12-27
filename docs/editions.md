# What each build includes

Choose the smallest build that meets your needs. The map always starts with the same dated, reviewed edition. A running database does not make an observation current.

| Capability                                                                    | Portable HTML | Community Pages                      | Self-hosted                                                                  |
| ----------------------------------------------------------------------------- | ------------- | ------------------------------------ | ---------------------------------------------------------------------------- |
| Globe, finder, comparisons, stories, play, local progress and classroom tools | Yes           | Yes                                  | Yes                                                                          |
| Network needed to read the map after download                                 | No            | No, after the offline shell is ready | The server must serve the page; the map can then run without database access |
| Guides, country and topic pages, static JSON and six embeds                   | Not bundled   | Yes, separately served               | Yes, separately served                                                       |
| Installable offline shell and update check                                    | No            | Yes                                  | Not included                                                                 |
| Check a reading against a database                                            | No            | No                                   | Explicit action on an eligible numeric selection                             |
| Historical profile, trade, conflict, route and long-term evidence API         | No            | No                                   | Read-only, from the built edition                                            |
| PostGIS queries, health, worker, publication and rollback                     | No            | No                                   | Separate reader and writer roles                                             |
| External sources                                                              | None          | None                                 | Off by default; separate opt-in APIs, not map layers                         |

The [local event demo](event-packs.md) is a separate Next.js application. It imports local event packs without uploading them. The [trusted preview builder](../atlas/README.md) is a separate integration point, not an import route for unknown files or a public deployment target.

## What the public edition does not replace

- **Country updates:** [Optional editions](updates.md) support checked offices, portraits, covers and named humanitarian assessments. No current roster, images or private editorial collection is redistributed. Missing coverage does not imply a vacancy or safety.
- **World Brief:** operators can supply approved global headlines with dates, credits, place and development IDs. There is no global crawler, automatic editorial judgment or default news service. Request-only official reporting remains separate.
- **Markets and indicators:** [Provider frames](markets.md) need operator and reader permission. Authorized policy series require supplied daily observations, not a live BIS connection. A separate [opt-in worker](indicator-refresh.md) supports annual GDP growth and life expectancy for configured economies, not every macro or health series.
- **Deployment compatibility:** the [evidence API](evidence-api.md) and [database API](self-hosting.md#read-the-data) document supported routes. They are not a drop-in replacement for another deployment's API, worker queue, database or update protocol. The single-host stack does not provide high availability.

Do not switch an existing deployment on the strength of the demo. Inventory each consumer, verify coverage, attribution and rights for each new source, compare actual responses, and rehearse [restore and rollback](operations.md) on an isolated installation first. Keep the prior service available for rollback. Publishing source, redistributing images, enabling a provider and switching traffic are separate decisions.
