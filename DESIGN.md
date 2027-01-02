---
version: alpha
name: Worlens
description: A bilingual atlas for exploring a place, comparing figures and checking the source.
colors:
  stage: '#040E1C'
  night: '#071D2C'
  light: '#EFFBF9'
  glass: '#173548'
  seafoam: '#A7F3E5'
  gold: '#FFCF74'
  paper: '#FFFFFF'
  ink: '#122F38'
  muted: '#526563'
  line: '#DCE4E1'
  wash: '#F3F7F6'
  primary: '#006756'
  copper: '#A34121'
  focus: '#B6531B'
typography:
  question:
    fontFamily: DM Sans
    fontSize: 40px
    fontWeight: 650
    lineHeight: 1.1
    letterSpacing: -0.035em
  section:
    fontFamily: DM Sans
    fontSize: 22px
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: -0.02em
  body:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: 450
    lineHeight: 1.5
  control:
    fontFamily: DM Sans
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.35
  source:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: 450
    lineHeight: 1.45
spacing:
  related: 8px
  group: 16px
  section: 32px
  page: 48px
rounded:
  control: 9px
  dialog: 16px
motion:
  press:
    duration: 140ms
    timingFunction: cubic-bezier(0.21, 0.7, 0.25, 1)
  panel:
    duration: 260ms
    timingFunction: cubic-bezier(0.21, 0.7, 0.25, 1)
  reveal:
    duration: 480ms
    timingFunction: cubic-bezier(0.21, 0.7, 0.25, 1)
components:
  question:
    backgroundColor: '{colors.night}'
    textColor: '{colors.light}'
    typography: '{typography.question}'
  navigation-current:
    backgroundColor: '{colors.night}'
    textColor: '{colors.seafoam}'
    typography: '{typography.control}'
  answer-marker:
    backgroundColor: '{colors.gold}'
    textColor: '{colors.ink}'
  section-heading:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.section}'
  comparison-peer:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.copper}'
  row-hover:
    backgroundColor: '{colors.wash}'
    textColor: '{colors.ink}'
  divider:
    backgroundColor: '{colors.line}'
    height: 1px
  focus-ring:
    backgroundColor: '{colors.focus}'
  dialog:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.dialog}'
  action:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.paper}'
    typography: '{typography.control}'
    rounded: '{rounded.control}'
  map-control:
    backgroundColor: '{colors.glass}'
    textColor: '{colors.light}'
    typography: '{typography.control}'
    rounded: '{rounded.control}'
  globe-reader:
    backgroundColor: '{colors.night}'
    textColor: '{colors.light}'
    typography: '{typography.body}'
  reader:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
  source-note:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.muted}'
    typography: '{typography.source}'
---

# Worlens design guide

## Overview

A reader should be able to point to a place, see what was measured and check who measured it. Let the shape of a coastline, the difference between two bars or the wording of a question carry the page. Keep the Meridian mark and give the globe the most visual space.

Keep the globe and its reading panel on one dark surface. Place them side by side on wide screens and stack the map above its reading on phones. Put the question, answer choices and result together. Use a light surface for reading guides, browsing long lists and editing settings. Keep the same navigation, type, spacing and actions throughout. The trade-off is a visible change of surface when switching tasks. Avoid a change of surface halfway through one task.

The primary color maps to the existing `--green` variable. The palette, control radius and motion timings above reflect the Community reader. The type scale and spacing adapt to the available screen width and height. Keep runtime values in `packages/ui/tokens.css` and reuse `packages/ui/controls.css` and `packages/ui/navigation.css`. Follow `docs/design-system.md` and preserve the behavior in `AGENTS.md`. This guide describes the intended result and requires no runtime dependency.

## Colors

- **On the globe** use stage behind feed stories, night behind the atlas map, light for the question and glass for controls over variable terrain. Limit seafoam to the active destination or link. Keep the map perimeter crisp. Remove the broad halo, star field and decorative arcs.
- **On reading pages** use paper with ink, muted for supporting text and green for links and primary actions. Separate groups with space or a line. Use wash for a hover or selected row, with a text or icon cue.
- **For comparisons** retain each place’s letter and color on the globe, in the answer and beside the corresponding value. Use gold with dark text. Use copper on paper for the second series where appropriate. Never imply a winner before a guess.
- **For data** preserve the reviewed scales, units, thresholds and missing-value treatment. Color in the interface must never silently change a map category. Always show numbers or a text alternative. Keep zero, missing and out-of-scope distinct.
- **For focus** use a visible 3px ring with 1px offset, gold on night and the focus color on paper. Check focus against each adjacent fill. Aim for at least 4.5:1 contrast for all reading text and 3:1 for meaningful control boundaries and graphics. Thin decorative rules alone cannot identify an input.

## Typography

Use the bundled DM Sans for the interactive reader. Use system sans-serif where the export cannot embed it. Keep all text selectable except labels that the map must draw. Use tabular numerals for comparable figures, with units nearby and decimals localized.

Give the current question or page title the largest type. Start at 40px on desktop and 28px on phones. Let both languages wrap naturally. Keep inputs at 16px or larger. Limit paragraphs to about 65 characters per line. Reserve compact type for short axis labels. Source credits and meaningful qualifications deserve the same reading comfort as supporting text.

## Layout

**Above 940px.** Keep the same collapsible left rail across Home, Learn and World. Preserve its width and link positions when switching sections. At 1440px, give the map roughly 62% of the space beside the rail and the reader the rest. The reader stays wide enough for a pair of values and a complete date. Align all page titles with the first content column.

**At 940px and below.** Keep the three destinations in a single bottom bar. Reserve its height and the device safe area. Use 16px side margins where space allows. Put Topics above the globe on the left and the intact period with arrows on the right. Let the title grow vertically. Keep the map, legend and question together. On short phones let secondary details scroll. Preserve the draggable country sheet.

**Long lists and forms.** Center an open reading column around 680–760px, without a contrasting outer card. On wider screens, Learn, Play and Classroom can use two aligned columns up to about 1064px total. Stack in reading order on phones. A divider starts a new group. A button starts an action. Do not give them the same shape.

## Elevation & Depth

Use the page itself for ordinary content. A dialog may use a dim backdrop and one subtle shadow. A label over the globe needs a solid, high-contrast background and a precise leader line. Keep the line clear of the label and other markers. No blur behind ordinary content.

## Shapes

Keep the Meridian mark and existing outline icons. Use a modest radius on inputs and buttons. Reserve circles for compact map tools and A/B markers. Use full rounding sparingly for the finder and genuinely selectable short filters. Keep article rows, headings, dates and credits unboxed.

## Motion & Micro-interaction

Follow the shared press, panel and reveal timings. Move the globe only to explain a change in location or time. Keep drags interruptible, preserve pointer ownership, stop drawing when idle and show the same final state under reduced motion. A change of language, focus or day must not steal a held drag.

## Voice & Content Strategy

Use concrete verbs and the name of the thing the reader can act on. Drop promotional introductions, repeated section labels and ornamental arrows. Keep links, date qualifications, uncertainty and privacy consequences explicit. Use the existing bilingual dictionaries. Check labels in context with a fluent reader before release.

| Situation               | English                                          | Bahasa Indonesia                                         |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| Optional setup          | Which topics interest you?                       | Topik apa yang kamu minati?                              |
| Search with no matches  | No places found. Try a country code such as IDN. | Wilayah tidak ditemukan. Coba kode negara seperti IDN.   |
| Empty saved list        | Use Save on a story to read it here later.       | Pilih Simpan pada cerita untuk membacanya nanti di sini. |
| No observation          | No data for this year                            | Tidak ada data untuk tahun ini                           |
| Historical reading list | Today’s picks use historical data.               | Pilihan hari ini menggunakan data historis.              |

## Components

### Navigation and search

Keep Home, Learn and World in that order. Place the named profile icon beside the language switch in the header. Open dated briefings from Home and Practice from Learn. The brand opens `#home`, Home opens the dashboard at `#start`, and World resumes the last map in this tab. Keep Visual stories at `#feed`, courses and Play under Learn and My World in the profile. Indicate the current destination with type weight plus an underline or edge marker and `aria-current`. Keep the visible keyboard ring distinct from selection.

Keep button targets at least 44 × 44 CSS pixels. Keep labels for unfamiliar icons. Keep the country finder top-anchored on desktop and full-screen on phones. Only results scroll. Keep the input, Clear and Close still. Show place name, code and useful context. Keep ranks and bars in rankings. Preserve Back, Escape, focus and scroll restoration.

### Feed and personal space

| Surface                    | First thing readers should see                            | Supporting content                                                                                                                              |
| -------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                       | Start Foundations or resume a lesson                      | Offer the course catalog, visual stories, daily quiz and dated historical reading.                                                              |
| First story and interests  | One optional topic question with a visible Skip or Cancel | Group topics separately from place search. Keep advanced preferences folded and session behavior clear.                                         |
| For You and shared stories | One question immediately followed by all choices          | Anchor the map to the same question. After a guess show the answer, both values and the gap. Keep Evidence, Save and Share in stable positions. |
| Following                  | One useful starting action when empty                     | Offer choices in a bounded list. Keep the link to Learn. Never follow automatically.                                                            |
| Today                      | The dated reading list                                    | Present each title once. Keep practice and calendar actions below the list. Preserve the historical-data qualification.                         |
| Learn                      | Search, filter and matching results                       | Use plain rows for stories. Keep courses, Play and Classroom visible without pushing active search feedback off-screen.                         |
| You and My World           | Saved work, follows and progress                          | Group settings by effect. Separate temporary activity from browser storage. Place destructive actions apart from Save. Keep progress opt-in.    |

### Atlas and learning

| Surface                    | Rule                                                                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Globe overview             | Align the two headings 32px below the desktop header. Keep the value, source, trend and five leading countries together across year changes and shared Population links.                   |
| Daily globe                | Keep one question and equally weighted A/B controls in the daily game under Play. Place the source beneath the answers.                                                                    |
| Topic and country          | Lead with place or subject, value, unit, period and source. Avoid repeating the place as a second headline. Never assign a year to an undated profile.                                     |
| Comparison and timeline    | Align values on a common baseline. Label both countries or years. Keep the period picker, arrows, playback and exact observations available.                                               |
| Trade, routes and conflict | Distinguish trade partners from physical routes, scenario inputs from observed values and historical events from live alerts. Put assumptions beside the result.                           |
| Learn and guided stories   | Show the story map and title first. Keep step number, Back and Next stable. Put the edition notice near the footer while retaining date and source information at the point of use.        |
| Play and challenges        | Separate the daily round from practice. One start action per activity. Use actual outlines and maps. Preserve difficulty, progress and clear correct or incorrect feedback.                |
| Classroom                  | Keep lesson inputs beside the ordered questions on wide screens. In presentation mode keep the question and Reveal action together. Retain printable worksheets and answer keys.           |
| Directory, guides and API  | Use a legible article column, aligned data rows and underlined links. Keep code readable on phones. Preserve existing language coverage and deep links.                                    |
| Embedded maps              | Show title, period, unit, map key and source even when used outside Worlens. Keep the accessible list and link back to the globe.                                                          |
| Event demo                 | Use the shared visual language while preserving the separate demo. State the sample dates and scope. Keep place search, event filtering, file import errors and Restore demo easy to find. |

### Dialogs and exceptional states

Start with the task name and a predictable Close control. Preserve any entered query or selections after recoverable errors. A no-results state offers one working example. Explain why an unavailable option cannot be used. Keep source links and methodology readable offline. Never make a sign-in, tracking, background request or storage change part of a visual redesign.

## Do's and Don'ts

- **Keep** real outlines, legible numbers, one clear question, and the source needed to verify the answer.
- **Remove** redundant labels, repeated arrows, decorative star fields, glowing shells, unnecessary card grids and marketing copy.
- **Test** at 320 × 568, 390 × 844 and 1440 × 920 in English and Indonesian. Exercise keyboard, touch, focus, empty and error states, long translated titles, offline use, interrupted motion and reduced motion.
- **Compare** matching routes, language, date, data and viewports. Include the feed entry and `#home` separately. Review the actual comparison values and source labels. Reject any visual change that hides evidence or weakens accessibility.
