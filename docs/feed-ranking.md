# How the personalized feed chooses cards

[The ranker](../packages/domain/src/feed-rank.ts) orders an existing catalog. For example, choosing trade brings a trade card to the front. Saving it favors another trade card over immediately repeating the one just read. **Following** is narrower: choosing trade in the survey does not follow it. The classic atlas does not need this ranking step.

## Caller contract

Call `rankFeed(cards, prefs, signals, day, followingOnly, seen, recent)` with reviewed, available cards and a UTC date (`YYYY-MM-DD`). Pass stable lowercase hyphenated IDs, ISO3 countries, and `beginner`, `intermediate` or `advanced` levels. Use empty lists and an empty preference level for a skipped survey. `saved` and `hidden` contain card IDs. `following` contains raw topic keys, ISO3 codes or `region-` followed by a region key. Supply session actions **oldest first**. The optional `seen` list excludes IDs already shown in this pass, without removing their feedback from scoring. The last two IDs in `recent` seed the diversity step. `recent` defaults to `seen` for callers ranking a single pass. The result is a complete ordered list of `{ id, reason }` pairs, not a page or a new saved state.

The caller owns catalog validation, evidence, expiry, consent, session reset and localization. The function reads no clock, storage, network or account. It does not change inputs, infer political views or train a model. Keep inferred signals separate from the reader's choices. Pass an empty signal list to clear their effect; explicit saves and follows still apply.

## How the order changes

1. **Eligibility and retrieval.** Keep the first card per ID and remove hidden IDs, including as sources of feedback. Match direct topics and places, follows, saved or completed cards for review, and neighbors of interacted cards. A neighbor shares a topic, country or region. The remaining catalog supplies discovery, including when the survey is skipped. Following requires an exact topic, country or prefixed region match, even for saves, reviews and related cards. No follows means an empty list in this mode.
2. **First score.** Add 7 for following, 6 for a survey topic, 5 for a country or 4 for a region (not both), 2 for format and 1 for level. Count each category at most once. A direct match beats format and level alone on a fresh survey.
3. **Session score.** Use the last 32 actions with visible source cards. Each step back multiplies influence by 0.8; this measures event order, not elapsed time. Apply the strongest shared link per pair: topic ×1, country ×0.8 or region ×0.25. A save in preferences contributes 3 through that link. Take the strongest save contribution across preferences and actions, rather than counting a bookmark twice. Add other neighbor responses and limit the total adjustment from neighbors to −10 through +10.
4. **Review and repetition.** A card does not recommend itself. A saved or completed card gets up to 1 review point. Subtract up to 24 for the most recent interaction with that exact card. Session review and repeat effects fade with the same decay. A card stays eligible unless hidden or outside Following.
5. **Daily order and variety.** Sort by score, then ID. Rotate each tied group by the UTC day count since the Unix epoch. Pick the next best card after subtracting 7 for topic overlap with the last pick and 5 for overlap with the pick before that. These temporary penalties do not remove cards. A unique strongest match can lead on consecutive days; changing the date does not create new material.

| Action                                       | Effect on neighbors before decay and link weighting                                                       |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `open`, `complete`, `useful`, `save`, `more` | +1, +4, +6, +7, +9 respectively                                                                           |
| `skip`, `less`                               | −2 and −10 respectively; neither hides a card                                                             |
| `hard`, `known`                              | Prefer easier or more advanced explanations respectively: +5 for one step, +3 for two steps, −4 otherwise |

A reason names one matching source, not a score breakdown. Precedence is `following`, `review`, `interest`, `place`, `related` (positive net neighbor response), `format`, then `discovery`. Level alone affects order without claiming a topic match.

## Continuous swiping

The [deck](../packages/atlas/src/feed-deck.ts) keeps a separate position and pass for **For You** (`#feed`) and **Following** (`#following`). Both use the same session signals. A direct `#read=` link is independent of either traversal.

- When the reader advances beyond the last visited card, the deck ranks the remaining eligible IDs again. Once all have appeared, it clears the pass exclusions but keeps the last two stories for variety. The last ID cannot lead the new pass if there is another choice. Strong matches can still bring the same subject back; repeated passes revisit the same catalog, not new observations.
- Swiping back and forward replays up to 80 retained stops per feed, including the current one. The oldest stop is the back limit. A separate list of IDs for the current pass keeps coverage independent of that limit. Later feedback changes future picks, not the route back.
- Hiding removes every visit to that story from both feeds. Changing follows from **You** or any story removes only ineligible visits from **Following**. The explanation updates as you edit, but the deck applies the final selection when you leave the dialog, including when you hide the story. Surviving visits keep their order. Adjacent copies left by removal collapse into one stop. If the current visit is one of those copies, it keeps its return token. A single eligible story stays put; an empty pool clears its route.
- Browser Back and Forward return to the exact retained visit, even when another Home or Following entry has moved on to a later pass. The reader keeps up to 100 return points in memory, including focus, disclosure and scroll. Only an opaque entry key goes into browser history. The visit token and reading state stay in the tab, not in links or saved copies. If a visit was removed or expired, the feed uses its current eligible position without restoring the old focus or scroll. Resetting the feed or changing adaptation clears return points.
- `peek(hash, profile, direction)` simulates a step and any skip on a copy, without consuming activity, starting a pass or changing position. At a blocked edge it returns the same card. With no eligible cards it returns `undefined`.
- `move(hash, profile, direction)` calls `prepare` and immediately commits the step, returning `false` if blocked. From an eligible visit, `current(hash, profile)` then matches the preview for the same profile, session and UTC day. Restoring a second story makes it reachable without refreshing the first.
- The reader uses `prepare(hash, profile, direction)` to hold the exact visit shown during a swipe or animated step. Crossing UTC midnight does not replace that pick. Committing checks the original visit, route and eligible pool before applying the prepared position and any skip. If they no longer match, the step is canceled rather than substituting another story.
- Opening **Why this story?** cancels a pending step. Tap **Previous story** or **Next story** in that dialog to move without swiping. Only available directions appear, including while editing follows. A direct story link or a feed with only one eligible story has neither action.
- Before a guess or an evidence reveal, the report link on a mystery opens a blank issue so its title won’t give away the country. After either action, and on ordinary stories, the link prefills `Story: <id>`.
- With adaptation on, leaving an unrevealed story for a new pick counts as a skip unless another kind of interaction with it is still in the session buffer. A later pass may count another skip. Replaying a visit does not. The buffer holds up to 80 actions; recent reading history lists distinct completions and opens, newest first. Switching adaptation clears activity, reveals and routes. With adaptation off, the deck still tracks navigation and revealed answers in memory, and uses explicit preferences, saves and follows, but records no signals.

## Offline evaluation

Run `node --test tests/feed-rank.test.ts` from the repository root with the supported Node version. The [tests](../tests/feed-rank.test.ts) exercise all actions, recency, hidden and stale IDs, daily rotation, and strict Following. Deck tests use the bundled catalog to check multiple passes, previews, small pools, changes to eligibility, navigation and session reset. The synthetic replay uses 12 synthetic cards across three subjects, evaluated on all 28 days of February 2026. The target is trade or Europe. Matches are checked against fixture IDs, not the reasons returned by the ranker.

- Of 56 top-two positions, 36 matched without the survey and 56 with it. All four trade cards took a turn leading.
- All three subjects appeared within the first four places on each date. Every run returned all 12 distinct cards.
- Following `BRA` returned exactly the four matching cards on every date, despite the different survey selections.

These are regression checks, not estimates of reader satisfaction, learning or retention. The weights are heuristics, not a learned model or an experiment assignment. Topic variety depends on the available catalog. The greedy ordering can take quadratic time on a repetitive catalog; it is intended for a small local collection. Evaluate larger catalogs and alternative weights separately before changing this baseline.
