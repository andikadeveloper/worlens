# Local event packs

The event demo opens at [the local root](http://127.0.0.1:3000/) after `pnpm dev:events` or `pnpm build` followed by `pnpm start`. The [topic atlas](http://127.0.0.1:3000/explore/) does not import packs. Neither app needs a key or a connection to the hosted service.

## Explore the demo

The sample links 18 selected USGS earthquakes in 2023–24 to 11 places. You can search places without events. A marker opens a place, not an epicenter. The sample is neither a complete catalog nor a warning service.

1. Drag the globe, use the zoom buttons or focus the globe and press the arrow keys. This is a canvas projection, not a photo or WebGL.
2. Press `/` outside an input to open **Find a country**. Search by name or code, then press Enter. To check the sample, find `IDN` and filter for `Tanimbar`.
3. Press Escape to close a dialog or, outside the search field, leave a place. The finder stores up to three recent place names in local storage. Choose **Clear** in the finder to remove them.

## Open a file

Choose **Data Packs** (**Packs** on phones) → **Download example**. Edit a copy, then use **Choose a pack**. A valid file replaces the current events in this tab, newest first. An invalid file leaves them intact. Reload or choose **Restore demo** to start over.

Files stay in browser memory. The demo doesn’t upload them, fetch imported links automatically or verify publishers. Check the hostname before opening a link. Keep personal files outside the checkout or in the ignored `packs/` directory.

## File format

Use one UTF-8 JSON object, at most 1 MiB. Set `version` to the number `1`, supply a `name` of up to 80 characters and include an `events` array with 1–500 entries. Use unique JSON keys, plain nonempty text without control or formatting characters, and no extra fields.

| Event field | Requirement                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `id`        | Unique within the pack. Use 1–64 ASCII letters, digits, underscores or hyphens.                                   |
| `code`      | Uppercase atlas code. The lookup in `apps/web/src/lib/places.ts` uses `isoA3` when available, otherwise `adm0A3`. |
| `date`      | Real calendar date in UTC, `YYYY-MM-DD`.                                                                          |
| `title`     | Up to 150 characters.                                                                                             |
| `source`    | Up to 90 characters.                                                                                              |
| `url`       | Direct `https://` source, up to 1,024 characters. No credentials, whitespace or backslashes.                      |
| `summary`   | Optional, up to 600 characters.                                                                                   |
| `magnitude` | Optional number from −10 to 12, displayed to one decimal. Omit for events other than earthquakes.                 |

See the [source credits and terms](../THIRD_PARTY_NOTICES.md) before reusing the demo data or geography.
