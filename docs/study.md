# Learning paths / Jalur belajar

Open **Learning paths** beside Daily discovery in the Community atlas. Switch between English and Indonesian in the header. Everything runs in the reader, including downloaded copies opened from disk. No accounts, inferred interests, analytics, AI, feed or background requests. Source links are ordinary links: opening one deliberately leaves the offline reader.

## What the learner can do

- **Choose a path.** Select Population, GDP or Oil production. Each path has its own next question. The first pair teaches what the measure means, the second shows the absolute gap and the third gives a ratio. The quiz takes one answer per question, then shows both dated readings, proportional bars, the source and a link to the same pair in the atlas. Completing a path earns Path finisher regardless of accuracy; replay is available.
- **Map challenge.** Find the country containing the named city on the existing globe. Rotate or zoom, then tap a country, or use Choose by name with the keyboard. A miss names the selection and allows another try; a hit earns Navigator. The globe's shading still represents the atlas measure, not a score. Exit returns to learning. Opening a new atlas view ends the round.
- **Guess the country.** Use a generalized Natural Earth outline or a text city clue. Each round allows one guess, reveals the country and offers its profile. A correct answer earns Detective. Shapes are individually fitted, not comparable in size. The five map rounds and six outline rounds repeat; city clues come from the bundled profiles and do not assert capital status.
- **Weekly world digest.** Three rotating comparisons, not current news. Monday 00:00 UTC changes the selection when the digest is opened; the three-week cycle uses the device clock. That date is not a data update. Each card identifies its own annual observation year and source. **Download story** saves a standalone bilingual SVG with both number formats, units, interpretation, credit and source/terms addresses. Share that file, not a URL containing progress. It contains no executable code, external resources, reader path or personal settings.

## How the numbers work

The three paths and digest use the same public catalog as the atlas, not a second dataset. Each pair uses a common latest catalog year. Missing or tied readings do not generate a question. Bars start at zero and the larger value sets the scale within each pair. The gap is larger minus smaller and the ratio is larger divided by smaller, calculated before rounding. The selected comparisons use positive values. Whole numbers in the reader and downloads are rounded for display.

Population and GDP use World Bank World Development Indicators (SP.POP.TOTL and NY.GDP.MKTP.CD). GDP is at current US dollar prices, not adjusted for inflation. Oil is U.S. EIA annual average crude production including lease condensate; multiply the series in thousands by 1,000 to display barrels per day. Keep the attribution and terms with shared images.

## Privacy and reset

Progress is in memory by default. **Save progress on this device** opts into browser-profile storage under `worlens.study.1`. It saves only an enable flag, the selected interest, each path’s current step and the three badges. Replaying a path advances its step without losing the completion badge. Anyone using the profile can see the saved progress. The reader validates the saved interest and bounded counts. Saving and removal use Web Locks to prevent overlapping changes across tabs. If locking or storage is unavailable, play continues in memory with a warning that an older copy may remain.

**Stop saving & remove saved copy** deletes that key and keeps this tab’s progress until reload. **Reset learning & stop saving** also clears this tab’s learning state. Other open tabs can retain in-memory progress; revoking saving stops their automatic writes. This is not a multi-device or simultaneous-tab synchronization service. File-origin storage support varies by browser.

The existing watchlist and language preference are separate. Learning quizzes contribute to the existing tab-only quiz counters. Learning reset never erases them or the watchlist; clearing watchlist/activity never removes learning progress. Individual answers and visit counts are never stored as learning progress.

## Verification

Build the static atlas with `node scripts/build-atlas.mjs` and run `pnpm exec playwright test tests/study.spec.ts` with the local Chromium configuration and a working Playwright server readiness URL. The suite covers English and Indonesian at 320, 390 and 1440 pixels, real map taps, keyboard answering, weekly rollover, downloaded SVG text bounds, opt-in, reset, invalid data, blocked storage and consent withdrawal across tabs.
