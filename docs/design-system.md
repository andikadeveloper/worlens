# Atlas design system

See the [Worlens design guide](../DESIGN.md) for layout, typography and content examples.

The three destinations and profile share one Community reader. The [builder](../scripts/build-atlas.mjs) inlines the font and the private `@worlens/ui` styles into the HTML. No CSS request or package loader is needed offline. The separate operator preview keeps its own theme; do not make styles shared with that preview depend on Community-only tokens.

## Where to make a change

- [Tokens](../packages/ui/tokens.css): use `--ink` on `--paper` and `--light` on `--night`. Use `--feature` for illustrated panels, `--green` for actions and `--gold` for emphasis. Keep the map’s data scale separate from interface colors.
- [Controls](../packages/ui/controls.css): reuse `.pill`, `.solid`, native fields and the dialog frame. Keep interactive targets at least `--target` (44 CSS pixels) on both axes. Preserve `:focus-visible` and use `--focus-on-dark` over the globe or dark header.
- [Navigation](../packages/ui/navigation.css): keep the Meridian mark, finder and destination icons together. Home, Learn and World use the same [links](../packages/atlas/src/stream.ts) on every route after onboarding. [Layout](../atlas/stream.css) places them in one collapsible desktop rail and in a single bottom bar at 940px and below. Put the profile icon next to the language switch, not in the rail or bottom bar. [Atlas sections](../packages/atlas/src/navigation.ts) own their headings and focus. Keep Topics with the globe in [workspace.css](../atlas/workspace.css).

Use `--dur-press` for control feedback, `--dur-panel` for entry and `--dur-reveal` for results, with `--ease-atlas`. Keep durations in milliseconds: panel entry reads the numeric value from CSS. Opt in under `prefers-reduced-motion: no-preference`; the result and keyboard focus must not depend on animation completion.

## Compare two builds

Start with a [working local build](../README.md#run-locally) of the approved revision. Save the **Community** HTML outside the checkout before editing. Only use trusted local builds: the test runs their scripts.

```sh
review=$(mktemp -d)
cp out/explore/index.html "$review/approved.html"
```

After editing, in the same shell:

```sh
node scripts/build-atlas.mjs
WORLENS_DESIGN_BASELINE="$review/approved.html" pnpm exec playwright test tests/design.spec.ts --output "$review/results"
```

The [design tests](../tests/design.spec.ts) always check keyboard focus, target sizing and rendered styles. With the baseline set, they also compare exact viewport screenshots in the same browser for Globe (`#home`), Learn, Play and My World. Both builds use the same UTC date, reduced motion, bundled fonts, English and Indonesian, at 320 × 568, 390 × 844 and 1440 × 920. Inspect both attached frames on failure. Keep the HTML, screenshots and results out of source control. For motion changes also run `tests/living.spec.ts` and `tests/living-globe.spec.ts`; a settled frame cannot verify interruption.
