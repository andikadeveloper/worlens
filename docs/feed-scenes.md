# Feed scenes

Visual stories and shared story links use `storyScene`. Readers see the context and dated map immediately. The Hormuz scenario multiplies daily flow by the selected duration. Nickel supply scenarios multiply estimated Indonesian output by the selected reduction, assuming other production holds steady. Neither is a forecast. **Practice → Story questions** uses the scored prompts below, with independent choices and evidence.

Call [scene](../packages/atlas/src/feed-scenes.ts) with a reviewed [catalog card](feed-catalog.md) and a zero-based choice index. Call again after changing the language. The function uses the reader’s `say` helper; it does not draw, fetch, store answers or start timers.

```ts
function scene(card: FeedCard, selection: number | undefined): FeedScene
interface FeedScene {
  choices: readonly string[]
  prompt: string
  result: string
  verdict?: string
  gap?: string
  readings?: readonly { text: string; share: number }[]
  label: string
  focus?: string
  play?: boolean
  secret?: boolean
  values?: readonly number[]
  unit?: string
}
```

Show `label` (format), `prompt` and the two or three `choices` (at most 13 characters each). Keep the source and date visible. `undefined` or an invalid index returns `result: ''` and no focus. Show `result` as text after a tap. When present, `focus` is a map ISO3 code, not necessarily the answer or the first country on the card.

- **Country battle / quick quiz:** `scene(coal, 1)` for `indonesia-coal-exports` focuses Australia and explains why Indonesia led by weight. A tie at reported precision need not mean identical quantities.
- **Guess the country:** while `secret && !result`, show the silhouette and clue instead of the title or country name, including in accessible labels. Keep the date. Any guess reveals the real place. Don’t use the guessed index to look up a country.
- **Scenario:** `hormuz-week` offers 1, 3 or 7 days. Index 1 means three days at the [January–June 2025 average](stories.md#hormuz), or 62.7 million barrels to reroute or delay. The 2026 passage reference is not the flow period. This is not a forecast.
- **Time map / history replay:** `play` enables a Play button. Step through the same indices as manual taps. Show the selected year. For `brazil-forest`, `choices` is `['2016', '2024']`, `values` is `[61.4, 58.5]` and `unit` is `%`. Draw a national level, not forest locations. Don’t interpolate missing years or display levels before a choice. Some replays have no numeric graphic: `india-china-population` follows the leader in selected midyear estimates; `argentina-growth` retains a negative rate in text.
- **Map explainer:** `pakistan-border` links each dispute to a government, then explains the count. Markers do not establish borders or locate fighting. New IDs default to a location and the catalog evidence.

## Reading the globe

The pressed button marks your choice, not necessarily the leader. On a field comparison or the coal export question, the two callouts show the observations in country order. The gap names the leader regardless of your guess. On a direction quiz, read the two years in order: the signed change is the later value minus the earlier one. Subtracting percentages gives percentage points.

`readings` and `gap` are absent before a valid choice. A bar starts at zero. Its full width represents the larger reading for a pair, the largest listed level for a timeline (100 for percentages), the rounded world estimate for nickel or seven days for Hormuz. Use the printed values for close comparisons. Lighting is illustrative, not terrain or a data layer.

Drag or use the arrow keys to interrupt travel. Home returns to the current scene. Reduced motion goes straight to the same result. Only the camera and bar reveal move between frames; the labels always show actual observations or the selected scenario. The globe uses simplified outlines in flight, then redraws at full detail and stops.

## Walk through the new scenes

- `yemen-red-sea`: choose **Red Sea**, **Israel**, then **Count**. The map turns to the UK, Israel and Yemen in turn. Compare the parties named in the two [distinct conflict records](feed-catalog.md#trace-three-stories), not the distance between markers.
- `chad-ethiopia-asylum`: choose either country. Both results show the two years in the same country order. The selected country stays in focus even if the answer is wrong. The comparison opens in 2023, not 2022.
- `venezuela-liquids`: tap 2016, 2020 and 2025 or play the sequence. Each frame gives the estimate for just that year. The middle point is a separate observation, not an interpolation.

When a prompt changes, keep the question that makes the evidence understandable. For `vietnam-solar`, “More than double” answers the original five-year question, not the prompt about electricity generated. For `kazakhstan-land`, the clue and answer both use **land area** as the denominator. The agricultural share includes permanent pasture.

Run `pnpm exec tsx --test tests/feed-scenes.test.ts tests/feed-catalog.test.ts` to check both languages, periods, figures and destinations against the bundled inputs. Keep each card’s attribution and qualifications when changing the copy.
