# Your Own — Cross-Platform Design System

- **Version:** 0.10
- **Status:** Standalone design specification; initial Flutter tokens/appearance/adaptive shell implemented and host-tested; full components and native visual-accessibility validation pending
- **Applies to:** Flutter mobile, Next.js user web, separate Next.js admin, and generated progress posters
- **Accepted icon/chart direction:** [Decision 0002](decisions/0002-rounded-icons-and-chart-rendering.md) and [Decision 0004](decisions/0004-toolchain-directions-and-icon-family.md); Hugeicons Free Stroke Rounded, ApexCharts for user web on integration hold pending licensing clarification, native/custom Flutter charts where needed
- **Design provenance:** Initially informed by an Awesomic-inspired light-style reference; adopted values, adaptations, and rationale are recorded here. This is Your Own's system, not an official third-party component library.
- **Related:** [Architecture](architecture.md) · [PRD](../PRD.md) · [Mobile](../MOBILE_TECH_SPEC.md) · [Web](../WEB_PRD.md) · [Admin](../ADMIN_CMS_PRD.md) · [Testing](testing.md) · [Security](security.md)

This document is the standalone source of truth for Your Own's design system and replaces the earlier visual mapping. Your Own now follows **editorial zinc neutrals, generous rounding, hairline card borders, a single geometric sans, neutral primary actions, and sparse orange badge accents**. Orange is not the primary button color. Four rainbow mode themes, blue focus rings, pure-black canvases, and serif headings are not part of this direction.

Light/dark palettes, typography, geometry, component states, adaptive behavior, accessibility requirements, and product workflows are specified below. **System / Light / Dark** appearance is required; System is the proposed default. Exact token values are implementation candidates, not shipped components or an accessibility certification.

**Implementation checkpoint:** [M01-T05](mobile-appearance-foundation.md) adds `design/tokens.json`, its generated Flutter adapter, bundled DM Sans and the local appearance selector. This foundation subset does not complete the full catalog, native/system-bar/persistence checks, web/admin or poster rendering. Token contrast tests are not full accessibility certification. [M01-T06](mobile-adaptive-shell.md) implements the shared width/height policy, stable branch layout, bounded pages and four Free Stroke Rounded navigation aliases. Rail labels are measured with current text scaling; compact navigation scrolls deliberately with a visible scrollbar/semantic hint, and sidebar labels wrap. [M01-T07](mobile-shared-ui.md) subsequently adds the first shared controls/surfaces/dialogs, 28 semantic aliases and a synthetic development catalog with ten reviewed host goldens. Full product icon/component coverage and native visual review remain pending.

**Reference retirement:** The original root `DESIGN.md` is no longer required and can be deleted. Its adopted guidance and the rationale for departures have been incorporated here; implementation and documentation navigation must not depend on that file. Historical comparisons below are explanatory, not instructions to consult another specification.

Use this document together with the linked product/security requirements; older visual references do not override Your Own's accessibility, privacy, tracking semantics, or four-class adaptive policy. A component's presence in this catalog does not introduce a new feature: implement it only for its approved release stage and platform scope.

## Contents

- [1. Experience principles](#1-experience-principles)
- [2. Token model and platform mapping](#2-token-model-and-platform-mapping)
- [3. Typography, color, and visual hierarchy](#3-typography-color-and-visual-hierarchy)
  - M00-T09 proposals: [Warm Neutral](#37-warm-neutral-with-monochrome-controls-m00-t09-proposal), [type and icons](#38-type-and-icons-for-the-comparison), [Today layout](#45-today-layout-study)
- [4. Adaptive layout system](#4-adaptive-layout-system)
- [5. Navigation and core components](#5-navigation-and-core-components)
  - [M00-T09 proposal: opening a mode and recording an activity](#521-opening-a-mode-and-recording-an-activity)
- [6. Forms and data entry](#6-forms-and-data-entry)
  - M00-T09 studies: [sign-in and first use](#631-sign-in-and-first-use), [profile and settings](#632-profile-and-settings)
- [7. Progress and contribution views](#7-progress-and-contribution-views)
  - [M00-T09 study: reading the activity calendar](#711-reading-the-activity-calendar)
  - M00-T09 studies: [Today and Intake](#721-today-and-intake-study), [Focus tasks and timer](#722-focus-tasks-and-timer), [Read bookshelf and page updates](#723-read-bookshelf-and-page-updates), [Money](#724-money-records-and-plans)
- [8. Cards and social interactions](#8-cards-and-social-interactions)
  - M00-T09 studies: [choosing what goes on a poster](#811-choosing-what-goes-on-a-poster), [a short visit to Circle](#821-a-short-visit-to-circle), [reposts and messages](#831-reposts-and-messages)
- [9. State, feedback, and motion](#9-state-feedback-and-motion)
- [10. Privacy and administrative interfaces](#10-privacy-and-administrative-interfaces)
- [11. Accessibility and localization](#11-accessibility-and-localization)
- [12. Governance and design acceptance](#12-governance-and-design-acceptance)

## 1. Experience principles

- **Personal first:** Today and quick capture lead. Social is a destination, not the default attention trap.
- **Calm and encouraging:** Small steps, rest, setbacks, and restarting are valid; no shame-based copy or competitive consumption.
- **Neutral editorial identity:** Strong typography, rounded surfaces, and clear grouping do most of the visual work. Color is punctuation, not decoration everywhere.
- **Useful density:** Larger windows provide meaningful panes/grids, not enlarged phone controls or excessive whitespace around routine logs.
- **Truthful state:** Saved on device, accepted by server, rendering, and published are different states.
- **Privacy visible:** Show what will be shared and with whom. Extra screen space never reveals hidden financial fields.
- **Familiar without copying:** Recognizable likes/comments/shares/reposts/DMs; no reels, autoplay, endless feed, or engagement ranking.
- **One language across platforms:** Shared semantic tokens and interaction contracts, with platform-appropriate widgets and native integrations.
- **Operational restraint:** Admin is precise, accountable, and role-scoped—not an unrestricted private-data viewer.

### 1.1 Source-to-product mapping

| Historical inspiration (summarized here) | Your Own mapping | Decision / reason |
|---|---|---|
| Zinc neutrals, almost achromatic UI | Zinc light/dark foundations; neutral mode identity and charts | Adopt the identity, not a generic multicolor tracker |
| Dark filled primary action `#09090B` | Obsidian/white in Light; near-white/obsidian in Dark | Dark mode needs an equally visible primary action; not literal dark-on-dark copying |
| Ember `#FF5A00` credential/category badge | Optional, sparse editorial highlight badge | No fake credentials, verified status, or YC claims; never general actions/errors/links |
| White text on orange badge | Obsidian text on orange | White/orange is about 3.13:1; too low for ordinary badge text |
| Cosmica; DM Sans substitute | DM Sans implementation default until licensed Cosmica is approved | One family across UI/posters; do not assume supplied font assets or licensing |
| Compact 14–15 body text | 16 body/input baseline; 14 for secondary/dense content | Mobile readability, text scaling, and form usability take priority |
| 56–64 bold display headlines | Marketing/large editorial surfaces only | Do not make every dashboard card a hero section |
| 36 cards, 14 controls, 12 badges | Same default roles; 24 compact cards as explicit adaptation | Protect usable content at 320-wide windows; preserve the rounded character |
| Quick-start generic radii include 6, despite “not below 12” | Named component radii win; small data glyphs/check marks are separate | Avoid contradictory geometry rules copied into components |
| Hairline `#ECECEE` borders; no card shadows | Decorative card borders; stronger interactive boundaries | Decorative borders are not sufficient to identify all controls |
| Transparent email-input border, pale placeholders | Visible label, contrast-safe placeholder and control border | Form accessibility overrides the marketing sample |
| 1200 page max, 28 card padding, 80 section gap | 1200 workspace max; responsive card padding; 80 reserved for marketing | Keep forms/feed bounded and everyday capture compact |
| Dark feature blocks `#18181B` / `#27272A` | Derived dark surfaces ordered by actual lightness | Source “Deep Dark” wording does not make `#27272A` darker than `#18181B` |
| Photographic/category cards and grayscale logos | Real book covers, approved avatars/posters; optional public-page photography | No unrelated media feed, copied logos, fake testimonials, or fabricated metrics |
| Rotating hero words and horizontal showcase | Static by default; explicit navigation if a gallery is used | No required animation, auto-advancing carousel, or hidden essential content |
| Rare magenta decoration | Not adopted initially | One sparse orange accent is enough; avoid a second decorative palette |
| No complete dark theme or breakpoint policy | Sections 3 and 4 define derived behavior | These are Your Own rules, not discovered source measurements |

## 2. Token model and platform mapping

### 2.1 Token layers

Maintain one reviewed platform-neutral token source, with Flutter and web adapters. No generated token package exists yet. React components cannot be imported into Flutter.

1. **Reference primitives:** zinc colors, geometric sans, 4-unit spacing family, named radii.
2. **Semantic tokens:** surface, text, border, action, selection, status, mode, activity; light/dark mappings.
3. **Component tokens:** field, button, navigation, card, chart, table, poster; reference semantics rather than raw colors.

| Family | Examples | Rule |
|---|---|---|
| Surface/text | `surface.canvas`, `surface.default`, `text.primary`, `text.muted` | Every foreground has a known background |
| Interaction | `action.primary.bg`, `focus.ring`, `selection.bg`, `border.control` | Explicit states in both themes |
| Status | `status.error.fg`, `status.warning.bg`, `status.success.icon` | Semantic independence even when colors share neutral values |
| Mode | `mode.focus.icon`, `mode.read.label`, `mode.intake.icon`, `mode.money.label` | Labels/icons, not four hue palettes |
| Activity/chart | `activity.none` … `activity.level4`, `chart.axis`, `chart.grid` | Accessible legends/value access; not a universal success scale |
| Geometry | `space.16`, `radius.control`, `radius.card`, `content.form.max` | Numeric spacing suffix is the design-unit value, not an ordinal |
| Typography/motion | `type.body`, `type.display`, `motion.fast`, `motion.reduced` | Respect accessibility preferences |

### 2.2 Geometry, imagery, and elevation

| Family | Mapped defaults | Use |
|---|---|---|
| App spacing | 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48 | Based on source 4-unit scale |
| Editorial spacing | 64, 68, 80, 120 | Public-page sections only where useful, not routine form gaps |
| Card padding | 20 compact; 28 expanded; 16 for dense nested sections | Do not put a large card inside another large card unnecessarily |
| Radii | Badge/nav item 12; button/input 14; compact panel/card 24; standard card/dialog 36 | Circles for avatars/thumbs; pill 10000 only for appropriate chips/nav CTAs |
| Special imagery | 48/64 section rounding; 40 icon-container rounding | Optional public visual sections, not every small icon |
| Borders | 1 decorative/control; 2 selected marker; 3 keyboard outline | Control boundary uses stronger semantic token |
| Touch targets | At least 48×48; 8 gap between adjacent discrete controls where practical | Grow for text; no overlapping invisible hit areas |
| Content limits | Form 640; feed/reading 720; workspace/marketing 1200 | Maximums, never minimum viewport widths |
| Navigation | Rail 80; sidebar 240 | Fall back when content/height is constrained |
| Pane minima | List 280; detail 360; gap 24 | Baselines, raised for content or larger text |
| Grid minima | Summary card 296; book tile 144 | Useful content width determines column count |
| Motion | Fast 120 ms; standard 180 ms; reduced 0 ms for nonessential movement | No default theme cross-fade or repeated celebration |

- Content cards use **no drop shadow**. Hierarchy comes from surfaces, grouping, typography, and borders. Dark cards use progressively lighter zinc surfaces, not brighter colored glows.
- Primary buttons use a solid accessible fill with a thin border. Any future inset highlight/gradient requires its complete values and contrast evidence to be added here before adoption; do not import an unspecified effect from an external reference.
- Menus/dialogs may use subtle `0 4px 12px rgba(0,0,0,0.04)` in Light if helpful, plus a clear boundary. Dark overlays rely on surface/border contrast. Shadow cannot be the only indication of a control or dialog edge.
- Scrims use obsidian `#09090B` at candidate 40% in Light, 64% in Dark. Test these product-specific defaults on actual underlying content.
- Web layer order: content 0, sticky 10, popover 20, modal backdrop/content 30/40, noninteractive toast 50. A menu opened inside a modal belongs to that modal's overlay layer. Stacking never substitutes for focus containment; Flutter uses equivalent overlay semantics.
- Checkboxes, chart marks, heatmap cells, dividers, and full-window edges are functional glyphs/structure, not rounded content cards. Their geometry can differ; keep checkbox and radio shapes distinguishable.
- Use original media pixels; never grayscale a user's cover/avatar/poster to match the UI. Public-page photography must be licensed, relevant, and nonessential to comprehension. No brand logos/photography are supplied or licensed by this mapping.

### 2.3 Platform adapters

| Concern | Flutter | Next.js user web/admin |
|---|---|---|
| Theme | Explicit `ThemeData`, `ColorScheme`, `ThemeExtension` roles | Semantic CSS variables under resolved root theme |
| Typography | Bundled approved font, `TextTheme`, supported `TextScaler` | Locally hosted font, `rem` sizes, unitless line heights, system fallback |
| Layout | Logical pixels; `LayoutBuilder` and parent constraints | CSS viewport/container constraints; actual available content width |
| Components | Customized Material 3 primitives/shapes/states; explicitly supplied app icons, not built-in glyph defaults | Owned/customized React primitives; no accidental default shadcn colors/radii/icons |
| Icons | Semantic icon adapter using the approved external rounded family | Same family and semantic aliases through a React adapter; no starter-icon fallback |
| Data charts | Native widgets/custom painting where needed, with explicit semantics | ApexCharts for user website; browser-only adapter; admin chart integration needs scope/license review |
| Appearance | `theme`, `darkTheme`, `ThemeMode` | Light/dark tokens plus matching native `color-scheme` |
| Navigation | One route/selection state across shell variants | One URL/selection model across compact/expanded variants |
| Posters | Explicit template-version palette/font | Same canonical rendering contract, not browser theme inheritance |

Do not rely on a seeded Material palette to generate these neutrals. Map primary/onPrimary, surfaces, selected states, and state overlays explicitly. Supporting library versions remain unselected; style examples do not approve a project dependency version.

Illustrative token structure, not an implemented file:

```json
{
  "space": { "4": 4, "8": 8, "12": 12, "16": 16, "20": 20, "24": 24, "28": 28, "32": 32, "36": 36, "40": 40, "48": 48 },
  "radius": { "badge": 12, "control": 14, "compactCard": 24, "card": 36, "pill": 10000 },
  "content": { "formMax": 640, "readingMax": 720, "workspaceMax": 1200 },
  "breakpoints": { "medium": 600, "large": 840, "largest": 1200 },
  "appearance": { "default": "system", "options": ["system", "light", "dark"] },
  "font": { "implementationDefault": "DM Sans", "licensedAlternative": "Cosmica" },
  "type": { "caption": 12, "label": 14, "body": 16, "title": 24, "display": 32 }
}
```

## 3. Typography, color, and visual hierarchy

### 3.1 Typography

**DM Sans** is the implementation default. **Cosmica** may replace it only after licensing, assets, glyph coverage, and mobile/web/poster rendering are approved. Use one chosen family, not different brand fonts on each platform. Web fallback: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; Flutter uses script-appropriate fallbacks. No runtime font download is required for basic rendering.

| Role | Baseline size / line height | Weight | Use |
|---|---|---|---|
| Caption | 12 / 20 | 400 | Supporting timestamps; never sole essential instructions |
| Label / compact body | 14 / 20 | 400; 500/600 strong | Secondary content, table metadata, labels |
| Body / input / button | 16 / 24 | 400 body/input; 500 button | All form factors; no automatic phone shrink |
| Reading emphasis | 18 / 26 | 400 | Optional long-form introductory text |
| Section title | 20 / 30 | 600 | Cards and sections |
| Compact page title | 24 / 32 | 600 | App screens and dialogs |
| Expanded title / metric | 32 / 40; 40 / 52 when useful | 600 | Workspace headers and important totals |
| Focus timer | 48 / 56; 64 / 72 when it fits | 600 | Tabular digits; short-height fallback |
| Marketing display | 40 / 52 compact; 56 / 72 or 64 / 72 expanded | 600; 700 sparingly | Editorial/public hero only |

These are design-unit baselines, not rendered caps. Respect browser font/zoom preferences and Flutter text scaling; allow wrapping/growth. No global scaling clamp or viewport-proportional body text. Letter spacing starts at normal/0. Use tabular figures for timers/Money and right-align numeric columns. Show currency/unit labels and a way to read exact amounts, not only abbreviations.

### 3.2 Light and derived dark palettes

Both palettes below belong to Your Own. Dark mode is derived from the adopted zinc primitives, not an official Awesomic dark theme or a dependency on an external theme file. No pure `#000000`, invert filter, or accidental white modal on a dark screen.

| Semantic token | Light | Dark | Role |
|---|---|---|---|
| `surface.canvas` | `#F4F4F5` | `#09090B` | App/page background |
| `surface.default` | `#FFFFFF` | `#18181B` | Cards, fields, navigation |
| `surface.raised` | `#FFFFFF` | `#27272A` | Floating menus/dialogs |
| `surface.muted` | `#FAFAFA` | `#27272A` | Nested group, neutral hover surface |
| `text.heading` | `#09090B` | `#FAFAFA` | Headings and key metrics |
| `text.primary` | `#18181B` | `#FAFAFA` | Body and labels |
| `text.secondary` | `#52525B` | `#D4D4D8` | Supporting text |
| `text.muted` | `#52525B` | `#A1A1AA` | Placeholder/caption, without added opacity |
| `icon.default` | `#52525B` | `#D4D4D8` | Essential icon strokes |
| `border.default` | `#ECECEE` | `#3F3F46` | Decorative cards/dividers |
| `border.control` | `#71717A` | `#A1A1AA` | Required control/field boundary |
| `link.default` | `#18181B` | `#FAFAFA` | Underlined inline links; no blue accent |
| `focus.ring` | `#09090B` | `#FAFAFA` | Opaque 3-unit outline, 2-unit surface-colored offset |
| `selection.bg` | `#ECECEE` | `#3F3F46` | Selected navigation/tab/list state |
| `selection.fg` | `#18181B` | `#FAFAFA` | Selected text/icon/marker |
| `disabled.bg` | `#F4F4F5` | `#27272A` | Inactive filled control |
| `disabled.fg` | `#52525B` | `#A1A1AA` | Readable disabled label plus semantics |
| `accent.badge.bg` | `#FF5A00` | `#FF5A00` | Sparse optional editorial highlight |
| `accent.badge.fg` | `#09090B` | `#09090B` | Accessible orange-badge text |

`border.default` is decorative, not proof of usable control contrast. Interactive fields and outlined controls use `border.control`. Selected items add a marker/weight and semantic current/selected state. Text inside selected/pressed surfaces uses the paired selected/action foreground; do not reuse muted text on a darker selected fill without testing that pair. An orange badge is not selectable, verified, successful, urgent, or destructive merely because it is orange.

Optional dark editorial feature sections on a Light page use a scoped dark surface/text/action/focus token context, not dark background with inherited dark text. This local context does not change the user's global appearance preference. Images retain their original pixels.

### 3.3 Actions and semantic statuses

| Token | Light | Dark |
|---|---|---|
| `action.primary.bg` | `#09090B` | `#FAFAFA` |
| `action.primary.fg` | `#FFFFFF` | `#09090B` |
| `action.primary.hover` | `#27272A` | `#ECECEE` |
| `action.primary.pressed` | `#3F3F46` | `#D4D4D8` |
| `action.secondary.bg` | `#FFFFFF` | `#18181B` |
| `action.secondary.fg` | `#18181B` | `#FAFAFA` |
| `action.secondary.hover` | `#F4F4F5` | `#27272A` |
| `action.secondary.pressed` | `#ECECEE` | `#3F3F46` |

Ghost/icon actions use primary text on their parent surface, with neutral hover/pressed fills. Loading retains a readable label and spinner; disabled uses dedicated tokens, not a blanket opacity on the entire component. Focus is visible with keyboard and external-keyboard use. Do not layer untested translucency over these pairs.

To preserve Your Own's achromatic identity, **status semantics use neutral paired surfaces, distinct icons, and explicit headings—not red/green/blue fills**:

| Status | Foreground / background in Light | Foreground / background in Dark | Mandatory distinction |
|---|---|---|---|
| Info | `#18181B` / `#F4F4F5` | `#FAFAFA` / `#27272A` | Info icon + context text |
| Success | Same neutral pair | Same neutral pair | Check icon + exact accepted/completed outcome |
| Warning | Same neutral pair | Same neutral pair | Warning icon + consequence/review instruction |
| Error | Same neutral pair | Same neutral pair | Error icon + error title/message; `aria-invalid`/equivalent |
| Destructive | Neutral outlined action; filled primary only at final confirmation | Same role-based policy | Explicit verb/target, destructive icon, consequence text, separate confirmation where needed |

Keep separate status tokens despite shared values so future accessibility findings can be addressed without rewriting components. Do not introduce colored severity fills casually. Admin severity uses text, icons, ordering, and borders—not shade alone. Error fields have a strong boundary, linked error text, and semantic invalid state. More spending, coffee, or water never becomes “greener = better.”

### 3.4 Modes, charts, and activity

| Mode | Neutral identity | Required recognizable content |
|---|---|---|
| Focus | Timer/checklist icon + “Focus” | Tasks, duration, sessions |
| Read | Book icon + “Read” | Cover/title, pages, shelf |
| Intake | Cup/drop icon + “Intake”; separate water/coffee labels | Units, amounts, water target, coffee count |
| Money | Wallet/ledger icon + “Money” | Currency, account, exact values and privacy control |

Mode foregrounds use ordinary text/icon tokens. No separate violet/ochre/blue/green themes. In multiseries charts, use direct labels, different line/point patterns, grouped bars, or separate small charts. An accessible data table/summary remains available; five gray lines without labels are not sufficient.

| Activity token | Light | Dark |
|---|---|---|
| `activity.none` | `#ECECEE` | `#27272A` |
| `activity.level1` | `#D4D4D8` | `#52525B` |
| `activity.level2` | `#A1A1AA` | `#A1A1AA` |
| `activity.level3` | `#52525B` | `#D4D4D8` |
| `activity.level4` | `#18181B` | `#FAFAFA` |

Intensity means **0–4 distinct modes recorded**, not quantity consumed/spent or likes received. Adjacent swatches are not guaranteed 3:1 apart: provide date/count access, legend, selected-day detail, and a non-color list/calendar alternative. Do not use these swatches as arbitrary text backgrounds. `chart.axis` uses secondary text; decorative grid lines use border tokens; essential plotted marks use contrast-tested foregrounds and patterns.

### 3.5 Appearance behavior

- Offer **System / Light / Dark** in mobile, user-web, and admin settings. Default System; explicit choice wins. System alone follows OS/browser changes.
- Persist per installation/browser origin initially. Cross-device synchronization is not implied. User-web and admin preferences remain separate; appearance is not a credential.
- Flutter resolves local preference early and sets `ThemeMode`, including appropriate system-bar contrast. Native launch-screen behavior requires actual-device testing; no dynamic launch assets are claimed implemented.
- Web uses a validated non-sensitive preference such as an allowlisted `system/light/dark` cookie for explicit server-rendered choice. System resolves via `prefers-color-scheme` before first paint. CSS and hydrated state must agree; any bootstrap must comply with CSP. Do not hide mismatches with a blank page or hydration-warning suppression.
- Set native `color-scheme` consistently, including native fields/scrollbars where supported. Admin does not read user-web credentials to obtain a preference.
- Theme the entire component inventory: sheets, dialogs, menus, tooltips, pickers, tables, charts, skeletons, empty/error states, composer, previews, and settings—not just the dashboard.
- Preserve focus, selected records, drafts, scroll, hide-amounts, and timers when appearance changes. No domain write, replayed success animation, or private-screen cross-fade.
- Book covers, avatars, and published images retain original pixels. Viewer theme changes their surround, not their content.
- Poster appearance is an explicit versioned template choice. Viewing a post in Dark never regenerates an existing light poster.

### 3.6 Contrast evidence and limits

Calculated with the WCAG sRGB relative-luminance formula for opaque pairs. Values are rounded for display; test thresholds use unrounded values.

| Pair | Contrast | Result for this pair |
|---|---|---|
| Source white on orange `#FF5A00` | 3.13:1 | Fails ordinary badge text; replaced |
| Source ash `#A1A1AA` on white | 2.56:1 | Fails ordinary placeholder text; replaced in Light |
| Light heading on canvas / body on card | 18.10 / 17.72:1 | Clears ordinary-text threshold |
| Light secondary on muted / muted text on canvas | 7.41 / 7.03:1 | Clears ordinary-text threshold |
| Dark heading on card / secondary on muted / muted text on muted | 16.97 / 10.08 / 5.81:1 | Clears ordinary-text threshold |
| Light primary label: default / hover / pressed | 19.90 / 14.89 / 10.44:1 | Clears ordinary-text threshold |
| Dark primary label: default / hover / pressed | 19.06 / 16.86 / 13.46:1 | Clears ordinary-text threshold |
| Obsidian label on orange badge | 6.36:1 | Clears ordinary-text threshold |
| Light control border on canvas / dark control border on muted | 4.40 / 5.81:1 | Clears 3:1 required non-text contrast for these pairs |
| Light focus ring on canvas / dark focus ring on muted | 18.10 / 14.27:1 | Clears 3:1 for these backgrounds |
| Light / dark selected foreground on selected background | 15.02 / 10.01:1 | Clears ordinary-text threshold |
| Light / dark status foreground on status background | 16.12 / 14.27:1 | Clears ordinary-text threshold |

These calculations do not certify complete UI components. Test real compositing, text, focus adjacency/occlusion, all states, charts, native controls, and images. Normal text targets 4.5:1; qualifying large text and essential non-text boundaries target 3:1. Do not apply the large-text exception to a 16-unit button label. Source descriptions such as “readable gray” are not contrast evidence.

### 3.7 Warm Neutral with monochrome controls (M00-T09 proposal)

The owner prefers minimalist productivity for daily actions and a personal editorial style for reviewing the day. [Decision 0037](decisions/0037-journal-visual-direction.md) selects Warm Neutral + Four Lines as the direction for subsequent design review. The values below remain the prototype palette, not adopted production tokens. Sections 3.2–3.4 and [the Flutter token source](../../design/tokens.json) still define the current zinc implementation; retain the same-data alternatives as comparison evidence. The [Flutter appearance review](flutter-appearance-adoption.md) maps candidate roles to actual code and proposes a separately approved theme-only migration; it does not adopt these values. Direction acceptance does not change the [M00-T09 prerequisites or acceptance criteria](../milestones/00-decisions-and-validation.md#ordered-tasks).

**Design read:** A quiet daily journal for people who log activities quickly and return to review their week. **Energy 1 / Rhythm 2 / Motion 2.** Use a warm canvas for reading and monochrome controls for actions. Repeat a date or period heading across Today, Progress and private recaps so the same day is easy to recognize. Reserve terracotta for one editorial date or period label, never for an action, error, goal score or sync state. Use brief transitions to connect a selection to its detail and skip them with reduced motion.

| Candidate role | Light | Dark | Contrast in Light / Dark |
|---|---|---|---|
| Canvas | `#F8F7F4` | `#151412` | Background |
| Surface | `#FFFFFF` | `#211F1C` | Against canvas: 1.07 / 1.12 |
| Primary text | `#242320` | `#F7F5F0` | 14.67, 15.72 / 16.90, 15.09 |
| Secondary text | `#686660` | `#C5C0B7` | 5.36, 5.74 / 10.17, 9.08 |
| Editorial label | `#B65332` | `#EF9B78` | 4.59, 4.92 / 8.44, 7.54 |
| Control outline | `#79746D` | `#9C978F` | 4.33, 4.63 / 6.34, 5.67 |
| Primary button, label on fill | `#FFFFFF` on `#18181B` | `#18181B` on `#FAFAFA` | 17.72 / 16.97 |

Ratios use the method in §3.6. For each theme, paired values are on canvas, then surface. A surface alone cannot identify a control: use the outline or a contrasting button fill. Keep editorial text opaque on these two backgrounds only. Compare rendered focus, pressed, disabled, selected and error states separately before adopting any values.

| Prototype | Layout decision and reason | What to check |
|---|---|---|
| Today on a small phone | Put an active timer first when present. Otherwise lead with quick capture for enabled modes. Use rows for the current book and tasks so four equally weighted cards never compete for space. | From Today, log a saved water amount in at most two interactions, distinguish pending sync from acceptance and find the correction action. With only Read enabled, show no empty slots for other modes. |
| Money on a large iPad | Align amounts with tabular digits and place transaction detail beside history only when it fits. This keeps related values easy to compare. | Narrow to split view and return without revealing hidden amounts, losing the selected transaction or discarding an edit. |
| Private weekly poster | Lead with the selected period and one chosen activity. Use DM Sans weight and spacing to group the remaining entries without copying app controls into the export. | At reduced size, identify the week and activity. For a percentage-only savings recap, verify that amounts are absent from the image, accessible text and metadata. |

**Owner-review packet:** [Today/Progress comparisons](../../prototypes/p01/review/README.md) show eight same-data captures; the owner subsequently selected Warm Neutral + Four lines as direction only in Decision 0037. The [focused validation record](../../prototypes/p01/P01-P02-VALIDATION.md) preserves the 336 layout cases, System-theme equivalence and compact-grid focus evidence. Quiet idle is subsequently selected for the HTML default in Decision 0038; human comprehension, native acceptance and token adoption remain open.

Use labeled synthetic examples. Compare both themes across all four window classes, including 200% text in the app. Record which action people find first and which values they can read. Keep the existing DM Sans and Hugeicons family fixed during comparison so a typeface or icon change does not obscure the effect of the palette.

### 3.8 Type and icons for the comparison

Use the same [DM Sans styles](../../design/tokens.json) in both versions of §3.7. Let the date anchor the page without competing with a running timer. Keep action labels steady as content changes so people can find the same command again.

| Role | Existing Flutter style (size/line height, weight) | Prototype check |
|---|---|---|
| Day or period | `headlineSmall` (24/32, 600); `headlineMedium` (32/40, 600) when space permits | Use the date once. Allow a long localized date to wrap rather than clipping the year or repeating it in a badge. |
| Section or current book | `titleMedium` (20/30, 600) for a group; `titleSmall` (18/26, 600) for the book | With a long title, move the page update action below it. Keep the title readable without a cover. |
| Task, action and sync state | `bodyLarge` (16/24, 400), `labelLarge` (16/24, 500), `bodySmall` (14/20, 400) respectively | Keep the amount and unit in the action label. Put pending or failed sync beside the affected entry, not in a disappearing message. |
| Poster lead | Compare `displayMedium` (56/72, 600) with `displayLarge` (64/72, 600) in the study | Choose by readability at reduced feed size. These app styles do not set export dimensions or template scale. |

**Digit alignment is unresolved.** The [bundled DM Sans file](../../apps/mobile/assets/fonts/provenance.json) has different default advance widths for `1` and `0` (342 and 656 units per 1,000 em units). Its OpenType GSUB and GPOS feature lists contain no `tnum` tag. Requesting tabular figures alone does not establish §3.1 alignment. In a prototype, compare aligned digit slots measured at the active text scale against plain text. Check `11:00` to `10:59` for moving separators and compare signed Money amounts with the same currency precision. Preserve one readable value for assistive technology, locale separators and the full amount. Reflow the row before shrinking digits. Verify on device before choosing a treatment.

Use the [existing icon adapter](../../apps/mobile/lib/shared_ui/icons/app_icon.dart) at 24 units with stroke width 2 inside a minimum 48×48 action target. Keep text on navigation and common actions. The parent control supplies the accessible name once. Reserve `intake` (droplet) for the mode or water, never as the sole distinction between water and coffee. Pair `pending` with the actual sync state. For Money, name the **next** action (show or hide amounts) without reading out a hidden balance. Omit the icon when the heading already identifies the content.

## 4. Adaptive layout system

### 4.1 Layout policy and authority

Your Own uses a 1200 maximum content width, rounded surfaces, and the four Small/Medium/Large/Largest window classes. Sections 2 and 4 specify the spacing, content constraints, and mobile/tablet/desktop conditions together; no external breakpoint or layout reference is needed.

Classify usable window space, not device identity. A large iPad in split view or a narrow desktop browser may be Small. A 1024-wide tablet is Large, not “desktop” because of a device-name rule. Portrait/landscape alone never selects the layout.

### 4.2 Window and content conditions

`W` is available app-window width after relevant left/right safe insets and before app navigation/page gutters. Flutter uses logical pixels and parent constraints; web/admin use available CSS viewport/container width, accounting for scrollbars/insets. A narrow child pane remains narrow inside a large window.

| Class | Width condition | Typical context, not detection | Default shell | Side gutter / grid gap |
|---|---|---|---|---|
| Small | `W < 600` | Phone, narrow split view/browser | Bottom/compact navigation; one main pane | 16 / 16 |
| Medium | `600 <= W < 840` | Tablet portrait, medium window | 80 rail when height/content fit; otherwise compact | 24 / 16 |
| Large | `840 <= W < 1200` | Tablet landscape/large portrait, laptop window | Rail; 240 sidebar only if content stays usable | 32 / 24 |
| Largest | `W >= 1200` | Large iPad landscape, expanded desktop | 240 sidebar where useful; bounded workspace | 40 / 24 |

**Layout rules:**

- Content width `C = min(1200, W - actual navigation width - 2 × side gutter)`, further reduced by local container constraints. Reduce gutters if accessibility/embedded layouts need room.
- Summary grid columns at baseline size: `max(1, min(3, floor((C + gap) / (296 + gap))))`. If only one card fits, it shrinks to the available width; 296 is not a forced overflow minimum. Raise the minimum or use a list at large text sizes.
- A 1200-wide window with sidebar/gutters may fit only two cards, not three. Read book tiles use their own 144 baseline minimum and title-access rules.
- Two panes require `C >= 280 + 24 + 360` plus useful height and actual content fit. Width class permits panes; it does not guarantee them. Third panels require all local minima or fall back to detail navigation.
- Forms remain within 640; feed/long text within 720; workspace/public content within 1200. Do not fill a large monitor with stretched text, giant controls, or a second feed.
- Available interactive height excludes keyboard and relevant top/bottom insets. Below candidate 480 height, prefer compact navigation and scrollable sequential content. Any retained rail must be scrollable with all destinations reachable.
- Small/short-height editors use scrollable full-screen flows or suitable sheets. Wider windows can use bounded dialogs/side panels with reachable actions. Text scaling can still require full-screen.
- Compact cards use radius 24/padding 20; expanded cards use radius 36/padding 28. Keep card identity while reclaiming usable width. Buttons/fields retain radius 14 and accessible targets at all sizes.
- Preserve selected entity, unsaved data, timer/session, navigation history, and practical scroll context. Reflow cannot duplicate writes, create a second timer, or reveal hidden fields.
- Minimum verification width is 320, not a global forced `min-width: 320`. Support narrower effective reflow without hiding essential features. No accidental whole-page horizontal overflow; intentional chart/table/calendar scrolling is labeled and operable.

### 4.3 Mobile, tablet, and desktop verification matrix

Sizes below are representative viewports before platform-specific insets, not exact guarantees about every device. Actual usable `W` determines the class.

| Condition | Representative viewport(s) | Expected behavior |
|---|---|---|
| Phone portrait | 320×568, 360×800, 390×844, 430×932 | Small; stacked content, quick capture, reachable actions |
| Short phone landscape | 568×320; 844×390 | Small then potentially Large by width; short height still prevents forced tall/two-pane flows |
| Tablet portrait | 768×1024, 820×1180 | Medium before insets; rail/grid only when usable |
| Tablet landscape | 1024×768, 1180×820 | Large; practical list/detail, not mandatory panes |
| Large iPad-style portrait/landscape | 1024×1366, 1366×1024 | Large / Largest; bounded useful workspaces |
| Tablet split/floating windows | 375×1024, 600×1024, 820×1024 | Small / Medium / Medium if these are usable widths |
| Narrow desktop browser | 560×900, 800×900 | Small / Medium despite desktop hardware |
| Laptop / ordinary desktop | 1280×800, 1440×900 | Largest if usable width permits; no stretched feed/forms |
| Large desktop | 1920×1080, 2560×1440 | Largest; content stays max 1200, remaining space intentional |
| Class transitions | 599/600, 839/840, 1199/1200 usable width | Exactly one transition; no gaps/overlap or state reset |
| Short-height transition | 479/480 interactive height | All destinations/actions reachable in either layout |
| Accessibility/input | 200% text; web 400% zoom/reflow where applicable; keyboard visible | Content reflows, focus/Save/Send remain reachable |

Run both Light and Dark, System changes, live resizing, portrait/landscape, touch, pointer, and external keyboard. Physical display resolution/DPR does not define breakpoints. Actual supported-device testing is still required.

### 4.4 Screen-specific adaptation

| Surface | Small / constrained | Medium | Large / Largest when content fits |
|---|---|---|---|
| Today | Priority and quick actions, stacked summaries | One/two-column summaries | Bounded 2–3-column dashboard, not empty decorative cards |
| Focus | Task list and timer/detail sequential | Can remain sequential | Tasks beside timer/detail |
| Read | List/compact cover grid; separate detail | Responsive grid | Grid with optional book-detail pane |
| Intake | Quick log, then summary/history | Grouped capture/history | Capture and summary beside history |
| Money | Overview, history, editor as focused routes | Summary grid and history | Accounts/history/detail only when minima fit; constrained editor |
| Progress | Period and accessible day detail | Stacked/paired calendar and detail | Calendar beside selected-day detail |
| Circle/feed | One readable chronological column | Still one column | One max-720 feed plus optional detail, never multiple feeds |
| DMs | List then thread | Split only when minima/height fit | List beside thread; composer keyboard-safe |
| Settings/onboarding | Grouped sequential sections | Bounded form | Category navigation plus bounded section; no oversized form |
| Poster composer | Sequential choices and fit/zoom preview | Preview and controls if useful | Bounded preview beside controls; fixed export dimensions |
| Admin | Drawer, stacked evidence/cases; intentional table scroll | Rail and compact case views | Table/detail workspace with readable confirmation context |
| Public web | Stacked headline/CTA, authentic visuals | Optional feature pairs | Editorial composition, max 1200, not an app dashboard clone |

### 4.5 Today layout study

For the §3.7 comparison, keep one reading order: date, active Focus session if present, quick actions, then tasks and reading. Keep the weekly summary below daily actions. Omit hidden modes without gaps. If every mode is hidden, lead with the mode selection action instead of showing zero totals. Never reveal Money amounts because a second pane fits.

| Available space | Composition to test |
|---|---|
| Small or short | Stack rows. Let quick actions wrap with 8 units between targets. At 320 usable width, 16-unit side gutters leave 288 units before card padding. Move the action below its label if the row cannot fit. |
| Medium | Keep the timer and capture together. Pair tasks with current reading only if both fit §4.2 at the current text scale. |
| Large and Largest | Keep the current activity and actions in the leading pane; use the second for tasks and reading. If there is only one useful group, bound it to reading width. Retain focus, drafts and timer state when panes collapse. |

Use 4 units between a title and its metadata, 16 between entries and 24 between groups. Test one shared surface for a running timer and its controls. Leave repeated task and book rows unboxed so their titles share a common edge. Use the same composition in both palettes before varying spacing.

**Selected prototype hierarchy:** [Decision 0038](decisions/0038-quiet-idle-and-review-batch.md) selects quiet idle as the HTML default. The [daily-modes comparison](../../prototypes/p01/review/daily-modes.md) retains `?today-layout=panel` as the historical alternative with identical records and action order. Active/paused work keeps the panel. This does not settle the AppCard padding difference below or adopt Flutter tokens.

**Open spacing decision:** [Flutter AppCard](../../apps/mobile/lib/shared_ui/surfaces/app_card.dart) uses 16/24 units of compact/expanded padding; §4.2 specifies 20/28. Compare the two with the same content, palette and window size. At 200% text, record whether the water action wraps, the correction stays reachable and the timer fits. Keep 48×48 targets in both variants. Resolve the difference before changing the component or specification.

## 5. Navigation and core components

### 5.1 Universal component contract

Every component below must specify:

- Semantic purpose, accessible name/role, keyboard/focus behavior, and touch target.
- Light/Dark rendering; default, hover (pointer only), pressed, focus-visible, selected/checked, disabled, read-only, loading/pending, invalid, and unavailable states **where applicable**.
- Small through Largest behavior, short height, long localized content, 200% text, RTL-ready structure where practical, and browser reflow.
- Empty/error/retry/data-unavailable behavior, plus permission/hidden-value behavior where it contains data.
- Safe async behavior: no double submit, truthful outcome, retained input, and focus restoration.

Do not implement unrelated variants just to satisfy a checklist. Static cards do not need a hover effect; links need native link behavior, not a fake disabled-button state. Appearance alone never grants permission.

### 5.2 Navigation and discovery inventory

| Component family | Contract | Adaptive behavior |
|---|---|---|
| `AppShell`, `BoundedPage` | Shared routes, safe insets, current destination, readable width | Bottom/compact → rail/sidebar with same state |
| `BottomNavigation`, `NavigationRail`, `Sidebar`, `NavItem` | Icon + label; current indicator; 48 target; no color-only selection | Same logical destinations; rail/sidebar must scroll if short |
| `PageHeader`, `BackButton`, `PageActions` | Clear title/context, predictable back, ordered primary/overflow actions | Wrap actions; do not truncate the only title/target identifier |
| `Tabs`, `SegmentedControl` | Distinguish navigation tabs from value choices; selected semantics and keyboard pattern | Wrap or labeled deliberate scroll; never tiny compressed segments |
| `Breadcrumbs` | Web/admin hierarchy, links except current item | Collapse ancestors into an accessible menu, not all context |
| `SearchField`, `SearchResults`, `FilterBar`, `FilterChip` | Visible query/filter state, clear action, loading/no-results; accessible suggestions if used | Filters become sheet/dialog; same active filter model |
| `DateRangeFilter`, `SortControl` | Explicit range/order/timezone context where needed | Bounded popover or full-screen picker; no hidden sort reversal |
| `Pagination`, `LoadOlder`, `CaughtUp` | Labeled page/load control, loading state, stable focus/scroll | Server-paginated admin lists; finite social batches, not infinite scroll |
| `StepIndicator` | Progress through onboarding/card creation; back preserves input | Textual current/total on small screens; no arbitrary mandatory steps |
| `NotificationEntry`, `UnreadBadge` | Accessible unread count/description; never flashing or fake urgency | Header entry stays reachable; count has text equivalent |
| `PublicHeader`, `PublicFooter`, `AppLink` | Product/policy/platform links; auth/app availability truthful | Public nav may collapse; app's daily navigation is not hidden behind marketing menus |

#### 5.2.1 Opening a mode and recording an activity

**Mobile prototype proposal for M00-T09.** Test [mode access](../PRD.md#82-mode-access) and [quick capture](../PRD.md#10-today-dashboard) separately. The [development shell](../../apps/mobile/docs/ROUTE_MAP.md) still has four branches and unavailable social screens. This study changes neither the [mobile route proposals](../MOBILE_TECH_SPEC.md#7-navigation-and-deep-links) nor the release order.

For the personal pilot, test **Today, Progress, You** as the primary destinations. Today is for doing, Progress for reviewing a day or period, and You for preferences and account controls. Introduce Circle with social publishing (V1-B) and the Messages entry inside Circle with messaging (V1-C). Keep unavailable social controls out of the pilot so every visible destination has a use.

**Today header.** Place a text button labeled `Modes` beside the date, wrapping below it when space is tight. It opens a list of visible modes in a stable order. Each row has the mode icon, name and a short description of its contents. Selecting a row opens its overview without starting a session or creating a record. This keeps the full bookshelf or ledger reachable even on a day with no entries. Test whether people find an overview in two taps from Today without prompting.

| Modes list | Overview and history | Separate action on Today |
|---|---|---|
| Focus | Tasks, timer and session history | Start a session without requiring a task. For an existing session, show its current controls instead of another start button. |
| Read | Bookshelf and reading history | `Update page` beside the current book opens its editor. With no books, offer `Add book`. |
| Intake | Water and coffee totals with separate histories | Show the saved water amount and unit on the log button. `Log coffee` opens a choice of cups or shots. |
| Money | Manual accounts, transactions, budgets and savings | `Add transaction` opens an editor without showing balances. If setup is incomplete, prompt for the missing currency or account first. |

**Visibility and return paths.** `Manage modes` at the end of the list opens the same visibility settings as `You` > `Settings` > `Modes`. If all modes are hidden, replace the picker with `Choose modes` on Today. Hiding a mode removes its ordinary shortcuts and summaries, never its history or pending writes. Test keeping an ongoing Focus session's controls reachable until it ends, without showing the hidden task title. Restoring a mode should bring back its records without creating a second copy.

**Component behavior to test:**

- Use a scrollable sheet on a phone and a bounded dialog when space permits. Use one labeled 48×48 minimum target per row, with no nested switches. Support keyboard selection, a visible close action, Back and Escape. Dismissal returns focus to the trigger. Choosing a mode closes the picker; Back from its overview returns directly to Today at the prior scroll position.
- Keep the same editor for shortcuts and history corrections. Returning from a record opened in Progress restores the selected day and filter. Preserve the draft and selected record through rotation or split view. Confirm before discarding unsaved changes.
- Keep common actions on Today even when the mode picker is closed. Test [water capture, correction and recovery](#721-today-and-intake-study) without navigating away from a running timer.
- While preferences load, reserve the header space and name what is loading. On failure, offer retry without showing another account's modes. A failed summary leaves other loaded modes usable. Distinguish these states from no entries and all modes hidden.

For a discovery test, show only Read with no current book. Ask someone to find the bookshelf without naming the `Modes` button. Record their first choice and check that no water action remains.

### 5.3 Actions, selection, and surfaces

| Component family | Geometry and treatment | Interaction/state requirements |
|---|---|---|
| `PrimaryButton` | Radius 14, padding at least 12×16 as content needs; min target 48 | Neutral primary pair; one dominant action per task group; pending label/spinner |
| `SecondaryButton`, `GhostButton`, `TextLink` | Neutral surfaces/text; control border where needed; inline links underlined | Visible press/focus; no orange CTA; link stays a link |
| `IconButton`, `OverflowButton` | 48 hit target; 20/24 baseline icon | Accessible name, tooltip where useful; never unlabeled destructive action |
| `DestructiveAction` | Neutral outlined by default, explicit verb/icon | Explain target/effect; final confirmation separate from routine Save |
| `QuickCaptureAction` | Clear icon, label, unit/amount; neutral button | Immediate feedback, correction path, no duplicates; direct mode access remains possible |
| `Checkbox`, `Radio`, `Switch` | Distinguishable checked/radio/on shapes; 48 labeled hit region | Checked/indeterminate/disabled semantics; Space/arrows per platform; no auto-save ambiguity |
| `ChoiceChip`, `Tag`, `StatusBadge`, `AccentBadge` | Radius 12, 4×8 visual padding; interactive hit box grows | Static vs selectable/removable clearly distinguished; orange only optional highlight |
| `Card`, `SummaryCard`, `SectionPanel` | Radius 24 compact / 36 expanded; border, no shadow | Static cards do not pretend to be buttons; nested actions are independently accessible |
| `MetricBlock`, `MetricRow` | Strong number, unit, period, descriptive label | Exact-value access, hidden/unknown states, no fabricated zero |
| `Divider`, `SectionHeading`, `KeyValueList` | Hairline decorative border and clear hierarchy | Reading order and heading levels remain meaningful |
| `Accordion`, `Disclosure` | Neutral outlined/grouped section, explicit expanded state | Keyboard activation; essential error/privacy information not hidden by default |
| `StickyActionBar` | Surface/border separates content; safe-area padding | Cannot obscure fields/errors; scroll/reflow when keyboard or short height intervenes |

Controls grow beyond baseline height as needed. A 16/24 field plus 12 vertical padding already needs 48 before borders; do not hard-clip it to a reference screenshot's height. Dense admin rows reduce whitespace, not touch accessibility.

### 5.4 Overlays, media, and data display

| Component family | Contract | Responsive / safety condition |
|---|---|---|
| `Dialog`, `AlertDialog`, `ConfirmDialog` | Named dialog, meaningful initial focus, focus containment/restoration; clear Cancel | Radius 24/36; bounded on large, full-screen when small/short; don't default focus to destructive confirm |
| `BottomSheet`, `SideSheet`, `Drawer` | Close control, appropriate modal semantics; no drag-only dismissal | Small capture/filters can become bounded panel; preserve draft and selection |
| `Popover`, `DropdownMenu`, `ContextMenu` | Correct menu/listbox/dialog semantics; Escape closes; returns focus | Reposition to fit; essential actions also reachable without right-click/hover |
| `Tooltip`, `HelpDisclosure` | Supplementary description, not sole label/instructions | Keyboard/touch equivalent for required information; no private data in generic tooltip |
| `Avatar`, `AvatarGroup`, `ImageFallback` | Name/initial fallback, appropriate alt text/decorative semantics | No broken-image leak; do not expose unauthorized profile details |
| `BookCover`, `MediaFrame`, `PosterPreview` | Original image pixels, loading/error fallback, aspect ratio | Bounded fit; no cropping essential poster text; zoom has accessible controls |
| `AvatarUpload`, `CoverUpload` | Preview/remove/retry/progress, supported type/size feedback | Only approved upload contexts; no arbitrary social/DM media attachments |
| `HistoryList`, `ListRow`, `Timeline`, `DetailPanel` | Stable identity/order, metadata, current selection, empty state | List/detail collapse preserves selected record; no private fields added on expansion |
| `DataTable`, `TableToolbar`, `RowActions` | Header associations, server sort/filter/page state, focusable actions | Stack meaningful fields or use labeled local scrolling; optional virtualization preserves access |
| `ChartFrame`, `Legend`, `DataSummary`, `ProgressBar`, `ProgressRing` | Label/value/period, unknown/zero states, text alternative, clamped visual goal indicator | Neutral marks with patterns; no color-only meaning or inaccessible hover-only values |
| `Calendar`, `ContributionGrid`, `DayDetail` | Date/count semantics and selection, legend, keyboard/date-list alternative | Compact month/list vs annual overview; tiny cells not sole tap target |

Uploads/cropping are provided only when supported by the approved media flow; do not invent external catalog search, a graphic editor, or arbitrary attachments. Native mobile share sheets require platform-specific placement/anchors, including iPad popovers.

### 5.5 Public and editorial compositions

These compositions apply only where the website's approved content needs them; they are not mandatory new features.

| Composition | Mapping and constraints |
|---|---|
| `HeroSection`, `ProductCTA` | Bold single-family heading, short explanatory copy, truthful platform/download/sign-in action; stacked on Small, optional split composition when content fits |
| `FeatureGrid`, `ImageTopCard` | Radius 24/36, real approved product imagery, title and optional tags; content-fit columns, no unrelated portfolio/video feed |
| `DarkFeaturePanel` | Rounded neutral feature section with scoped dark tokens, labeled list items, and accessible actions; no auto-inverted media |
| `StatsRow` | Metric block plus description and scope/date; only verifiable approved product facts, not invented user counts or claims |
| `LogoStrip`, `QuoteBlock` | Optional only with legitimate permissions and accurate attribution; omit rather than fabricate social proof |
| `PhotoDivider` | Optional licensed static image, appropriate alt/decorative semantics, 48/64 section rounding; not necessary to understand the page |
| `PolicyArticle`, `SupportContent` | Semantic headings, bounded reading width, lists/links, version/date where relevant; readable in both themes, no hidden consent or fake support availability |

Automatic rotating keywords, auto-advancing carousels, and newsletter/email-capture workflows are not implied by this design system. A later approved gallery needs explicit controls, keyboard access, meaningful image alternatives, and reduced-motion handling.

### 5.6 Rounded icon system

Use **Hugeicons Free — Stroke Rounded only**, selected in Decision 0004 across mobile, user web, admin and icon-bearing poster templates. “Rounded” describes the glyph contours, caps and joins, not only its container. The [static review](toolchain-review.md#5-rounded-icons--selected-family-and-coverage-evidence) supports the family choice, not full visual/coverage or distribution-notice verification. Flutter's local `hugeicons 1.2.0` adapter now has 28 core aliases and host contact-sheet checks; React, full product/native coverage and final distribution/poster checks remain unverified. No Pro packs or mixed-style/family fallbacks.

- Cover mode identities, navigation, back/close/menu/chevrons, capture/edit/delete, privacy, sync/status, social/messaging, settings and staff workflows in one visual family. Audit implicit picker/dialog/menu/component icons too.
- Do not use Material Icons/Material Symbols, including Rounded variants, or Flutter's built-in Material/Cupertino icon sets for app-owned iconography. Next.js has no built-in icon family; replace icons copied from starters/shadcn or supplied by component defaults rather than accepting them automatically.
- Define semantic names through `AppIcon`-style Flutter/React adapters and an icon catalog. Features reference meaning, not vendor-specific glyph names scattered through screens. Keep stroke weight, optical size and any selected/unselected variants coherent within the chosen family.
- Review actual glyph coverage and matching source assets/Flutter/React support, license, cost, attribution and poster-output rights. Bundle approved used assets locally; do not require a runtime icon CDN. No silent fallback to another library, emoji or an unlicensed paid asset when a glyph is missing.
- Baseline visual size is 20/24 within the existing minimum 48×48 action target. Preserve contrast, accessible names, meaningful labels and appropriate directional mirroring; decorative icons do not duplicate spoken text.
- This icon-artwork restriction does not prohibit accessible Material widget primitives or Flutter's `Icon` renderer. OS-owned share sheets/keyboards and approved provider brand marks keep their required artwork; they are not app-icon fallback sources.
- Validate a representative icon contact sheet in Light/Dark and at actual sizes, then add source/asset and component checks against prohibited or implicit default glyphs. No particular icon package is approved just by writing this rule.

## 6. Forms and data entry

### 6.1 Form primitives

| Component family | Required behavior |
|---|---|
| `FormSection`, `FieldLabel`, `HelperText`, `FieldError`, `ErrorSummary` | Persistent label, explicit required/optional, programmatic association; summary links to invalid fields |
| `TextField`, `TextArea` | Plain-text entry by default; long content wraps; max-length feedback where limits exist; preserve on failure |
| `EmailField`, `UsernameField` | Correct input mode/autocomplete; validation timing does not interrupt typing; safe availability/error messaging |
| `PasswordField`, `CodeField`, `AuthProviderButton` | Only for selected authentication methods; password-manager/paste support, reveal control, no split-code accessibility trap |
| `Select`, `Combobox`, `MultiSelect` | Label and selected state, keyboard navigation, clear/no-results/loading; native picker or accessible custom equivalent |
| `DatePicker`, `TimePicker`, `DateRangePicker` | Manual-entry alternative where practical; locale-aware input; distinguish date-only from instant/timezone |
| `AmountField`, `CurrencyField`, `UnitField` | Exact string/minor-unit parsing, visible currency/unit; locale formatting cannot change meaning |
| `NumericStepper`, `QuantityPreset` | Explicit bounds/units, keyboard/manual input alternative, reachable ± targets; no rapid accidental duplicate logging |
| `Slider` | Only when approximate selection fits the domain; labeled value and keyboard/manual equivalent; not sole exact Money/page input |
| `CheckGroup`, `RadioGroup`, `AppearancePicker` | Group label, current value, correct selection semantics; System/Light/Dark distinct options |
| `FileField`, `UploadProgress` | Allowed contexts/type/size, progress/error/retry/remove; authenticated upload result is not publication |
| `FormActions`, `PendingSubmit`, `UnsavedChangesGuard` | Reachable Save/Cancel, retained input, idempotent retry; confirm discard only when a real draft would be lost |

### 6.2 Data-entry rules

- Keyboard/input mode assists entry without unsafe numeric parsing. Money does not use floating-point browser `Number` as canonical ledger data.
- Required/optional labels and units remain visible after input. Placeholder is an example, not a label.
- Validate locally for feedback and server-side for authority. Preserve input on conflict, rejection, expired session, and uncertain outcome where safe.
- Submit/Enter must not double-log. Pending UI is not idempotency; retry retains operation identity.
- Save/Send and validation stay reachable with keyboard open, short landscape height, and enlarged text. Return focus meaningfully after picker/dialog close.
- Distinguish disabled (unavailable), read-only (inspect/copy allowed where safe), and loading (being resolved). Explain unavailable actions when useful without leaking permissions/data.
- Date-only records and occurrence instants are distinct; show timezone context where meaningful. Locale display cannot change historical snapshot meaning.
- Undo calls the valid repository/API correction/cancel/delete flow. Removing a row/toast alone does not undo a pending or accepted operation.
- Do not force a wizard for one-field water/page capture. Do not place routine data entry in a decorative marketing card with excessive padding.

### 6.3 Identity, onboarding, and settings compositions

| Composition | Components / states |
|---|---|
| Authentication / recovery | Bounded form, approved provider controls, validation, submitting/error/recovery confirmation; no unapproved auth methods implied |
| Onboarding | Username/profile, account visibility explanation, mode choices, timezone/units, conditional base currency; optional goals/avatar; skip/back preserve data |
| Profile editor | Avatar preview/upload, display name/bio, username rules, save/unsaved state; plain-text handling |
| Appearance / preferences | Appearance picker, language where supported, unit/timezone/currency context, mode visibility; local theme change never writes domain records |
| Notification / device permission settings | Category toggles, contextual permission explanation, denied/permanently-denied/open-system-settings states; no permission wall |
| Account / security / data | Session/account controls supported by backend, sign-out confirmation when needed, export job status, deletion consequences/reauthentication |
| Privacy / blocking | Public/private account setting, DM permission choices, blocked-account list and explicit unblock confirmation where needed |

#### 6.3.1 Sign-in and first use

**Mobile proposal for M00-T09.** Test the shortest path to a useful private Today screen. Follow the [account requirements](../PRD.md#9-account-onboarding-and-settings) and [email verification direction](decisions/0015-auth-methods-and-local-protocol-spike.md#accepted-directions) with the [current provider decision](decisions/0016-framework-auth-and-r2-storage.md). These screens do not establish [M02](../milestones/02-identity-and-data-foundation.md#ordered-tasks) authentication or storage readiness.

**Entry.** While restoring a session, show `Checking your account…` without cached names or records. Open Today only for the matching authorized account with completed setup. If restoration fails, offer retry or sign-in without deleting local work. For a signed-out user, put `Sign in` and `Create account` on the first screen. Use visible email and password labels, password-manager support and a labeled reveal control. Do not lead with a feature carousel, guest access or unimplemented providers.

| Situation | Proposed next step |
|---|---|
| New or unverified account | Explain why email verification is required before personal setup. Offer `Resend verification email` and a way back to correct the address. Opening a link alone never unlocks the dashboard. |
| Sign-in fails | Distinguish a connection problem from invalid credentials without revealing whether the email exists. Keep `Forgot password?` beside the password field. |
| Recovery | After a successful request, say `If this email belongs to an account, check your inbox for a reset link.` An expired or used link offers a fresh request. After a confirmed reset, return to sign-in. |
| Interrupted setup | On the next authenticated visit, resume the same account’s incomplete setup. Keep valid non-secret choices on Back or validation failure. Never put credentials or recovery links in a profile draft. |

**After verification.** Group decisions by what they affect. Keep one bounded form on tablets and let actions scroll above the keyboard on short screens.

1. **Identity and visibility.** Ask for a unique username and display name. Offer Private by default and explain Public before confirmation. In the personal pilot, state that social discovery is not live. Explain which profile fields will be discoverable even on private accounts before enabling discovery. Neither choice publishes a record.
2. **What appears on Today.** Let the user choose Focus, Read, Intake or Money independently. Suggest an editable timezone and units. Show the base currency choice only when Money is enabled. Explain that monetary records lock the currency. Leave goals, photo, bio and reminders for later.
3. **First action.** Open Today after setup succeeds. With only Read selected and no books, offer `Add book`. With Intake selected and no preset, offer `Log water`. Do not ask for notification permissions until the user enables a feature that needs them.

#### 6.3.2 Profile and settings

**Mobile proposal for M00-T09.** Keep `You` useful before [social profiles](../PRD.md#17-profiles-following-and-visibility) launch. In V1-A, lead with the owner’s display name, username and `Edit profile`, followed by grouped settings rows. Leave out follower counters and the empty social grid. In V1-B, distinguish the owner’s controls from the profile another person sees. Visitors see only discoverable fields and posts they can currently open. Never reuse the private Today summary as a public profile.

| Settings group | What the owner can do |
|---|---|
| Modes and preferences | Change Today visibility without deleting history. Adjust water units and presets, timezone and number formats. Show the current value beside each setting so changes are easy to check. |
| Appearance and reminders | Choose System, Light or Dark. Manage optional reminders independently. If device permission is denied, explain how to change it without blocking tracking. |
| Privacy and contact | Explain visibility changes before saving. Going private keeps current followers but restricts public posts. Going public never widens earlier followers-only posts. Add blocked accounts and social notification controls with V1-B, then message permissions with V1-C. |
| Account and data | Separate `Sign out`, `Export my data` and `Delete account`. Put deletion on its own confirmation screen away from routine settings. |

**Leaving an account.** When changes are waiting to sync, offer `Review pending changes` and `Cancel` before sign-out. Explain what will remain on the device under the approved retention policy. Never silently discard records. Follow the [account-switch rules](../MOBILE_TECH_SPEC.md#123-startup-and-logout) before showing another account, including after an interrupted sign-out.

**Data requests.** Distinguish an authenticated [personal export](../PRD.md#23-data-control-and-privacy-lifecycle) from exporting a poster. Show preparing, ready, failed and expired states without promising a delivery time. Before deletion, explain what will be removed, retained or delayed, require reauthentication and explicit confirmation, and distinguish a submitted request from completed deletion. Retention periods and treatment of delivered messages require policy approval before release.

**Walkthrough.** Use synthetic accounts and simulated email states. Start with an expired verification link, recover with a new link, choose Read only and reach `Add book` without a permission prompt. Enable Money later and check when currency becomes required. Attempt sign-out with a pending entry, cancel, then resolve it and switch accounts. Check that no previous name, draft or balance appears. Repeat with keyboard navigation and 200% text in both themes. Test public visibility changes separately from the V1-A path.

**P08 prototype evidence.** The [HTML profile/first-use study](../../prototypes/p01/README.md#p08-profile-and-first-use) exercises sample identity outcomes, Private-by-default setup, a Read-only empty journal, preferences and profile-field-only previews. The fresh preview uses a separate tab without seeded records. Its [validation record](../../prototypes/p01/P08-VALIDATION.md) distinguishes these UI checks from real account isolation, recovery and storage evidence. The later [432-case first-record check](../../prototypes/p01/FIRST-RECORD-VALIDATION.md) adds empty all-mode views and first task/session, book/page, water and account/expense paths, without changing app behavior. M00-T09 and all M02 tasks retain their existing status.

## 7. Progress and contribution views

### 7.1 Shared progress semantics

The proposed 0–4 intensity counts distinct modes with qualifying recorded activity. Label it **activity recorded**, not productivity, health, wealth, or a universal life score. Goals and quantities are separate views.

- Show period, legend, selected date, and accessible day detail. Filters/mode visibility do not delete history.
- Distinguish no-data, scheduled rest/non-goal, and applicable missed-goal states without shame.
- Annual overview can be compact, but tiny cells are never the only access. Provide larger month/day view, period/date picker, keyboard navigation, or day list.
- Avoid hundreds of unstructured screen-reader nodes. Meaningful group summaries and deliberate date navigation are required.
- Charts always have readable value/summary access; grayscale levels alone are insufficient.
- Focus excludes pause/break time; unknown book total is not 0% or 100%; water target visuals stop escalating after attainment; coffee and water remain separate.
- Money shows manual balances, income/expense, plans, and savings status separately. Bigger values do not imply better progress; savings planning does not create assets or move funds.

#### 7.1.1 Reading the activity calendar

**Mobile proposal for M00-T09.** Can someone spot a pattern across a month and find out what they recorded on a particular day? Compare the two treatments below with identical synthetic records, dates, labels and controls. The [PRD contribution rules](../PRD.md#15-shared-progress-and-contribution-calendars) remain proposed. [M08-T02/T03](../milestones/08-personal-experience.md#ordered-tasks) cover calculation and implementation.

**Compare one visual difference at a time.** In the month view, keep the date legible above the mark. Give today a text label and the selected date a separate outline and selected state. Neither changes the activity mark.

| Treatment | What a day shows | What to test |
|---|---|---|
| A. Shaded square | A single square uses the §3.4 activity scale. Include a count beside the mark in the day list. | Can readers distinguish an empty day from one recorded mode without relying on adjacent shades? |
| B. Four lines | Reserve four short horizontal lines in a fixed order, top to bottom: Focus, Read, Intake, Money. Draw a solid stroke only at the position of each recorded mode. The legend labels each position. | Can readers distinguish a Focus and Read day from an Intake and Money day, even though both have two marks? Do gaps look like missed goals? |

[Decision 0037](decisions/0037-journal-visual-direction.md) selects B, Four Lines, for subsequent week/month design review because it preserves which modes contributed; A remains a comparison alternative, not the chosen direction. Keep the marks noninteractive inside a single date target. Never turn missing lines into a checklist to complete. If people need the legend for every date or read the gaps as failures, prefer the simpler square with named activities in day detail. Check essential strokes against both backgrounds at 3:1 or better in each theme.

**From Today to a specific day.** Today shows a compact week summary. Opening it takes the reader to that week in Progress. Test Month as the default for a direct visit. Week, Month and Year share a selected date and mode filter. Year groups the overview by month; choose a month to inspect its dates rather than tapping tiny annual cells. Selecting a day opens details below the calendar or alongside it when both panes fit. Back restores the original period, filter and scroll position.

**Fit and access.** Seven 48-unit targets with six 8-unit gaps need 384 units of content width. With 16-unit gutters on each side that takes 416 usable units before any extra padding. Measure the actual pane and scaled labels. When they do not fit, keep a compact noninteractive overview and offer a dated list with full-width targets and a date picker. Keep the list available at every width. Announce the period summary first, then the selected date, named modes and sync state. Support keyboard date selection and visible focus without requiring a stop on every day of the year.

**Day detail and filters.** Count each qualifying mode once per day. A single-mode filter replaces the four-line mark with presence or absence for that mode. Show the relevant measures in detail:

| Mode | Qualifying event | Day detail |
|---|---|---|
| Focus | Saved positive focus time or a completed task | Focused minutes, sessions and completed tasks separately. Split minutes at local midnight; count the session on completion day. |
| Read | Positive page progress or a confirmed finish | Pages advanced and books finished, recomputed after corrections. |
| Intake | A valid water or coffee entry | Water volume and optional target, cups and shots separately. More drinks never darken the mark. |
| Money | Transaction, savings update or explicit plan review | Activity type with amounts hidden by default. Opening a plan does not count as reviewing it. |

**Keep activity, goals and sync separate.** A scheduled rest day can still contain a log. Show `No entries` only for a loaded day. Show `Rest day` or `Goal not met` only for the applicable goal and effective date, never infer a missed goal from a blank or future date. Label local contributions `Waiting to sync` and include them once. Preserve pending edits on retry. A failed period load offers `Retry` instead of painting an empty year. Hiding a mode on Today does not filter Progress.

**Poster boundary.** Rebuild any weekly motif from only the selected, shareable fields. Omitted modes must not affect the count, shade, line positions, legend or accessible summary. Do not copy the private calendar into the [poster snapshot](../MOBILE_TECH_SPEC.md#171-structured-snapshot).

**Walkthrough.** Use a labeled synthetic day with a completed task, a book update, water and coffee. Expect three contributing modes. Remove the only qualifying book update: two remain. Remove coffee while retaining water: still two. Ask the participant to identify the remaining modes, find the pending entry and distinguish a rest day from an unloaded day. Repeat at 200% text, in Light and Dark, and after a split-view resize. Record mistakes before choosing a motif.

### 7.2 Personal-domain component coverage

| Area / release | Compositions and components | Required edge states |
|---|---|---|
| Today / V1-A | Date header, priority/task list, active-session strip, mode summary, quick-capture tray, currently-reading row, compact week summary | All modes hidden, first-use, partial failure, offline/pending, hidden Money totals |
| Focus tasks / V1-A | Task row/check, task editor, label picker, Today filter, task detail, completion feedback | Long title, completed/reopened, deleted/unsynced, no task selected; no project-management expansion |
| Focus timer / V1-A | Timer display, countdown/count-up choice, start/pause/resume/finish/cancel, active-session strip, session history/detail | Idle/running/paused/break/finished, restart recovery, overlap conflict, background/notification denial; no per-second screen-reader announcement |
| Read / V1-A | Shelf filter, book tile/list, cover fallback, manual book form, page update field, progress indicator, finish confirmation, history/goal summary | Unknown total, long title, missing cover, correction/backdate, finished/reopened; no catalog integration assumed |
| Intake / V1-A | Water/coffee selector, amount presets, unit selector, quantity input, water-target meter/editor, history row/edit, reminder settings | Optional target, over-target without celebration escalation, offline/pending/correction; no inferred caffeine/medical advice |
| Money accounts / V1-A | Account tile/list, account editor, balance row, hide-amounts action, account detail | Manual/unverified label, empty/archived account, hidden amount, exact large/negative value |
| Money transactions / V1-A | Type selector, amount/currency, category/account/date/note, transfer account pair, transaction row/detail/editor | Income/expense/transfer/adjustment explicitly labeled; same-account/invalid amount errors; atomic transfer; no Pay/Connect Bank controls |
| Money plans / V1-A | Month selector, budget category row, planned/actual summary, savings-goal card/editor, contribution history | Plan vs transaction distinction, over/under plan, missing target, withdrawal/correction; no asset duplication |
| Progress / V1-A | Contribution grid, period/mode filters, goal summary, metric chart/table, selected-day timeline, shareable recap entry | Empty/partial/loading, timezone boundary, corrected history, hidden/unavailable values; rest/restart without guilt |

Goal bars/rings show numeric actual/target separately; visual saturation stops at the goal while over-target numbers remain truthful. This does not erase records or turn unlimited spending/intake into achievement.

#### 7.2.1 Today and Intake study

**Mobile proposal for M00-T09.** Test whether someone can record a drink, correct it and tell where the change is saved. Use labeled synthetic data and English pilot copy. [M03](../milestones/03-water-vertical-slice.md#ordered-tasks) covers water first. Coffee, target history and reminders belong to [M06](../milestones/06-intake-mode.md#ordered-tasks). Full Today composition belongs to [M08](../milestones/08-personal-experience.md#ordered-tasks).

**Water on Today.** Keep the daily total, log action and latest entry together in one unboxed group. The total answers how much the user recorded today. The latest entry shows amount and time so they can spot an accidental tap without leaving a running timer.

1. With no preset, `Log water` opens a positive amount field, an explicit unit and an editable date and time. Offer `Save entry` and `Cancel`. A target, reminder or saved preset is never required. With a preset, `Log {amount} {unit}` records it directly. `Other amount` opens the editor without changing the preset. Spell out `US fl oz` when selected.
2. While saving, guard against a second submission. After the local write succeeds, update the total and announce the new entry once without moving focus. Keep `Edit` beside the entry after any brief feedback disappears. Let the user deliberately log another drink even while the first awaits sync.
3. `Edit` opens that record, identified by time and amount. `Save changes` replaces its contribution. Moving the entry across midnight updates both days. `Delete entry` names the amount and date before confirmation; cancel keeps the entry. Never use a negative drink to reverse a log.
4. For an older record, open `Modes` > `Intake` > `Water`, choose the day and select the entry. Keep the selected day when returning from an edit. On a wide window, put the editor beside history only when both fit. At 200% text or with the keyboard open, stack the fields and keep Save and Cancel reachable.

**Feedback belongs to the affected entry.** Apply the [mobile sync proposal](../MOBILE_TECH_SPEC.md#11-offline-synchronization) only within an authorized account. These are copy and interaction candidates, not an offline guarantee.

| Condition | Proposed feedback | Action and effect |
|---|---|---|
| Loading, empty or unavailable | `Loading water entries…`, `No water logged today` or `Couldn’t load water entries` | Show the empty state only after a successful read. Offer retry on failure. Never replace an unknown total with zero. |
| Local write failed | `Couldn’t save on this device` | Keep the draft and previous total. `Try again` retries the local save. |
| Local write succeeded | `Saved on this device. Waiting to sync.` | Include the entry once in the local total. After restart, show the same pending entry when the owner can access it again. |
| Sync in progress or confirmed | `Syncing…` or `Synced` | Only mark the entry synced after acceptance of its latest change. An earlier acknowledgement must not erase a pending edit. |
| No reply after sending | `Saved on this device. Sync not confirmed.` | `Retry sync` resends the same operation within the supported retry window. A correction is a separate change on the same entry, ordered after the original. |
| Another device changed or deleted the entry | `Entry changed on another device` or `Entry deleted on another device` | `Review changes` preserves the local draft for comparison. Do not silently overwrite or restore a deleted entry. |

**Coffee and optional goals.** From Today, `Log coffee` opens separate `Log 1 cup` and `Log 1 espresso shot` actions. `Other amount` allows a positive count, an explicit kind, time and an optional private note. Show cups and shots separately in history. Neither changes the water total. Without a water target, show the total alone. With a target, stop the meter at the goal but keep showing the actual amount. Apply target changes from the chosen effective date. Ask for notification permission only when the user enables water reminders. Denial leaves logging available.

**Prototype walkthrough:** Use the [Intake correction example](../PRD.md#13-intake-mode) as a synthetic fixture, not a suggested serving. Start with no entries today, a saved 250 mL preset and an active Focus session. Ask the participant to log water offline, correct it to 200 mL, reopen Today and find yesterday's entry. Record the first control chosen, interactions to log (at most two), how they find Edit and whether they expect to log again after a lost reply. The expected local total is 200 mL, not 450 mL. Repeat with a failed local save: the prior total must remain unchanged. Check both themes, keyboard and screen-reader access across §4.3. A walkthrough tests understanding; M03 still needs real restart, replay and concurrency evidence.

#### 7.2.2 Focus tasks and timer

**Mobile proposal for M00-T09.** Test whether people can leave the timer, record something else and return to the same session. The [Focus requirements](../PRD.md#11-focus-mode) and [timer defaults](decisions/0003-product-defaults.md#accepted-defaults) govern the behavior. The labels and placements below are candidates for the English pilot.

**Tasks.** Open `Modes` > `Focus` to review Today, upcoming, overdue or completed tasks. `Add task` needs only a title. Keep `Show on Today` separate from the due date so someone can work ahead. Notes and labels are optional. Use a checkbox to complete or reopen a task and a separate action to start a session. Finishing one never finishes the other. If the list is empty, keep both `Add task` and `Start focus` available.

**Timer.** `Start focus` on Today opens the same setup as Focus. Choose `Pomodoro` (time remaining) or `Stopwatch` (time elapsed), optionally attach a task or label, then start explicitly. Give the time and current phase the strongest emphasis. Keep Pause or Resume within reach and separate the destructive action from both.

| Moment | Interaction to test |
|---|---|
| Running or paused | Today shows the current session instead of a second Start action. `Pause` freezes elapsed work; `Resume` continues that session. Back, switching modes and resizing never pause, resume or restart it. |
| Ending a session | `Finish early` on a countdown offers `Save interrupted session`, `Discard session` or a return to the timer. `Finish` completes a stopwatch session. Confirm discard and count no time for it. Closing the prompt never discards work. |
| Countdown ends | Stop at the planned end. Offer `Start short break` after intervals one through three and `Start long break` after the fourth. Editable defaults are 25 minutes of focus, 5 minutes for a short break and 15 for a long one. Neither a break nor the next interval starts automatically. |
| Saving the result fails | Keep the end time fixed. If local saving fails, offer `Retry save` for the same session. If only sync is pending, show `Saved on this device. Waiting to sync.` Retrying must not create another completion. |
| In Read or Intake | Keep the current editor and keyboard focus in place, even at countdown completion. On returning to Today, show the current phase or the completed interval. Never open a completion dialog over a draft. |
| Reopening the app | While restoring, show `Checking your session…` without a new Start action. Restore the running, paused or finished state from saved timing data. If a clock change or reboot makes elapsed time uncertain, offer `Review session` instead of guessing a duration. |
| Another device | Online, offer to return to or end the existing session. For overlapping offline sessions, preserve both for review without counting disputed time twice. The resolution policy remains open. |

**History.** Show focused minutes, completed sessions and completed tasks separately. Exclude pauses and breaks. Split work across local midnight and count the session on its completion day. Allow task, label and private note corrections or session deletion, never manual duration edits or backfilled sessions. Deleting a task preserves its recorded sessions. Keep task titles and notes off recap previews by default.

**Walkthrough.** With labeled synthetic data, start a countdown without a task, log water, pause, reopen the app and resume. Let it expire while editing a reading update. Check that the draft survives and Today shows one completion with no break running. Repeat with alerts denied: a notification is optional, never the time source. Check for shifting digits (§3.8), reachable controls at 200% text, and screen-reader announcements on phase changes rather than every second. The [mobile timer design](../MOBILE_TECH_SPEC.md#15-focus-timer-engineering) still needs [M05](../milestones/05-focus-mode.md#ordered-tasks) device, recovery and concurrency tests after M03.

#### 7.2.3 Read bookshelf and page updates

**Mobile proposal for M00-T09.** Test whether readers can find where they stopped, even without cover art or a known page count. Use the [Read requirements](../PRD.md#12-read-mode) for scope. [M04](../milestones/04-read-mode.md#ordered-tasks) follows M03 and still requires working persistence and sync.

**Bookshelf.** Open `Modes` > `Read` to browse `Reading`, `Want to Read` and `Finished`. Start with a text list, like a table of contents. Align titles on a common left edge, set the author underneath when known and give the current page a consistent position. Place an approved cover at the trailing edge. Without one, let the title use the space. A missing or failed image needs no invented cover, blank tile or repeated book icon. At large text sizes move the page below the title. On wider screens keep the shelf visible beside the selected book when both fit.

| Situation | Proposed interaction |
|---|---|
| First book | Offer `Add book` after the empty library loads. Ask for a title and shelf. Leave author, total pages, dates and private notes optional. If only the Reading shelf is empty, offer the other shelves. A failed load gets `Retry`, not an empty library. |
| Several books in progress | On Today, put `Update page` beside each active title. Include the title in the accessible action name. Open that book directly without asking the reader to pick it again. |
| Page update | Show the previous position separately from the `Current page` field and editable `Reading date`. Reject negative pages and values above a known total without losing input. With no total, show `Page {current}` and omit the percentage and progress bar. |
| Last page | Save the page independently. Ask `Mark as finished?` with `Mark as finished` and `Keep reading`. Offer explicit completion even without a total. Never publish on completion. |
| History | Edit or delete a dated position rather than adding a compensating entry. Recalculate subsequent changes and affected days. Before removing a book with history, explain the effect on totals and any published snapshots, then ask for confirmation. |

**Recovery and privacy.** Preserve the selected book and draft across resize and timer completion. Show pending sync only after local save. If two devices edited the same book from the same version, show both dated positions for review. Do not add the advances together or silently choose the higher page. Keep private notes out of Today and automatic recap fields. In Progress, separate pages advanced, reading days and finished books so each optional goal uses the right measure.

**Walkthrough.** With labeled synthetic books, ask a reader to update the one with a long title, no cover and no known total. Use the [page history example](../BACKEND_TECH_SPEC.md#14-read-service): moving from page 40 to 58 adds 18 pages. Correct that entry to 55 and expect 15 pages advanced. Confirm that the other book stays unchanged and the reader can finish the first book without inventing a total. Repeat in both themes at 200% text and check keyboard and screen-reader access to each book's action.

**P03–P05 review evidence.** The [daily-mode packet](../../prototypes/p01/review/daily-modes.md) and [384-case browser record](../../prototypes/p01/P03-P05-VALIDATION.md) now cover Focus transitions/tasks, reading corrections/explicit completion and Intake recovery/units/targets. Hidden Focus omits attached task/label text while retaining controls; task Edit targets meet 48px; book removal no longer claims separate snapshots/posts do not exist. Decision 0038 subsequently selects quiet idle for the HTML default only. Native persistence/lifecycle and human comprehension remain open.

#### 7.2.4 Money records and plans

**Mobile proposal for M00-T09.** Test whether people can distinguish a change in recorded balances from a change in their plans. All accounts are manual, including Bank and E-wallet. The [Money requirements](../PRD.md#14-money-mode) govern the study. Currency support, precision and [M07 implementation](../milestones/07-money-mode.md#ordered-tasks) remain open.

**Two entry points.** `Add transaction` on Today opens the editor without first exposing balances. `Modes` > `Money` opens the overview. Lead with `Recorded balance` across accounts, followed by a dated income and expense summary. Group recent transactions by date with amounts aligned at the end of each row. Keep `Monthly plan` and `Savings goals` below the account history as separate destinations so neither reads as another account. Show the period on the report, not on the current balance.

**First entry.** If setup is incomplete, ask for one base currency and explain that the user cannot change it once monetary records exist. `Add account` asks for a name, type (Cash, Bank, E-wallet or Other), opening balance and effective date. Return to the original transaction draft. Offer setup only after confirming there are no accounts. While loading or after a failed read, show progress or retry instead of a zero balance or a second setup prompt.

| Editor choice | Inputs and effect |
|---|---|
| `Expense` or `Income` | Show a positive amount with its currency, account, editable category, date and time, and optional note. The type determines direction. If an expense exceeds the recorded balance, explain that the resulting balance will be negative and offer `Save expense` or `Edit amount`. |
| `Transfer` | Label the accounts `From` and `To`. Require different accounts, one positive amount and a date and time. Allow a note. `Record transfer` updates both accounts together without moving real funds. Record any fee as a separate expense. |
| `Adjust balance` in account detail | Show the correction separately from income and expenses, just like the opening balance. Keep history when renaming or archiving. Offer deletion only for an eligible empty account. |

**History and recovery.** Filter by period, account, category or type. Show the expense breakdown by category for the selected period. Editing or deleting a transfer affects both accounts together, including when opened from one account's history. Preserve the selected row and filters on return. If local saving fails, retain input and leave both balances unchanged. After local success, mark pending changes in both views. Retry the same operation after a lost reply. Show competing revisions for review instead of overwriting either amount.

**Monthly plan.** Select a month to open its one saved plan or start a draft. Copying a previous month requires review and confirmation. Compare actual expenses with each category budget. List planned savings separately. Show unallocated income only when the user supplies planned income. Saving changes no balances. Only `Mark as reviewed` records a private dated review.

**Savings goals.** Ask for a name, target amount and optional date. Place `Record contribution` beside the goal history with the explanation `This updates your goal. Your account balances stay the same.` Contributions do not reserve funds or count as expenses. Allow progress above the target without publishing. Reject withdrawals and corrections that would take progress below zero.

**Privacy and layout.** `Hide amounts` masks values in summaries, lists, detail panes, charts and accessibility labels. Use `Amounts hidden` rather than a fake zero. Keep Today and notifications free of amounts by default. On a large iPad, test history beside transaction detail. Narrow to split view with an unsaved edit: retain the draft, keep Save reachable, and never reveal hidden values. A private plan poster must identify the month, planned allocations and percentage denominator. Exclude exact amounts by default and inspect the preview, accessible text and metadata.

**Walkthrough.** Use the PRD's synthetic rupiah example, not a default currency. Start with Rp500,000 in Cash and Rp1,000,000 in Bank. Record Rp200,000 from Bank to Cash. Expect Cash Rp700,000 and Bank Rp800,000, with combined balances still Rp1,500,000 and no income or expense. Record a separate Rp200,000 goal contribution. Ask which figures changed before revealing the totals again. Only goal progress should change. Repeat with a lost transfer acknowledgement. This tests comprehension; [atomicity and exact arithmetic](../BACKEND_TECH_SPEC.md#16-money-service) need real M07 tests.

**P06/P07 review evidence.** The [Money and poster packet](../../prototypes/p01/review/money-and-posters.md) provides masked/revealed wide and narrow browser captures using the selected Warm direction. Its [checked-in browser test and validation](../../prototypes/p01/P06-P07-VALIDATION.md) cover 144 Money layouts, exact fixture transfers/plans/goals, retained drafts and real selected-only exports. A short Edit action now has the 48px minimum target. No native iPad, full M07 or M00-T09 acceptance follows.

### 7.3 Chart rendering and platform ownership

**User website: ApexCharts is selected in principle, with installation/integration on hold pending licensing clarification under Decision 0004.** Core/React-wrapper versions, license/entitlements, Next.js compatibility, browser support and bundle cost must still pass M00-T04/M00-T09 review. Do not substitute a starter's Recharts/Chart.js component without an explicit decision. Admin may reuse this adapter for approved operational charts after scope/license review; this adds no private staff tracking dashboard.

- Keep ApexCharts behind a browser-only entry/adapter. Do not evaluate browser-dependent chart modules during server rendering; if an SSR-disabled dynamic import is needed, place it inside a Client Component. Keep a stable accessible summary/loading/error frame and test actual production build/hydration behavior.
- Load chart code only where a released feature needs it, not on every public page. Use bundled/local approved assets; no hosted chart/embed service receiving private records.
- Override library defaults with semantic light/dark tokens, typography, neutral/patterned series, direct labels and rounded line ends/bar corners where suitable. Rounding must not distort values, stack boundaries or zero/negative meaning. Do not smooth curves into fabricated intermediate measurements.
- Replace any retained toolbar icons with the selected rounded icon family or disable unused controls. Downloads/CSV/image export require explicit feature/privacy review; a library default does not grant that capability.
- Provide keyboard/touch access and readable exact-value summaries/tables independent of hover, color or the chart library's claimed accessibility. Respect reduced motion, all four sizes and local container changes without resetting selection.
- Money calculations and formatted labels/tooltips/tables use exact canonical values. Bounded approximate plotting coordinates are presentation only; handle large/negative/missing values without silently rounding the ledger or reporting false precision. Hide/unmount/redact sensitive series when hidden values could otherwise be exposed; clear chart state on session/account changes.
- Contribution calendars/date navigation and simple progress bars/rings may remain purpose-built semantic components. ApexCharts is the user-web data-chart engine, not a requirement to turn every calendar/control into a chart or a replacement for the versioned poster renderer.

**Flutter: native/custom where needed.** Use widgets and, where needed, `CustomPainter` behind reusable chart contracts. Supply explicit semantics/data alternatives, hit testing and selection when interactive, constraint-aware layout, text scaling, reduced motion and bounded repaint cost. A painted chart without accessible values is incomplete. No Flutter chart library is selected; any dependency requires review, and an ApexCharts WebView is not implied.

## 8. Cards and social interactions

### 8.1 Progress poster contract

A template defines type/version, approved font/assets, fixed export dimensions, fields, units/period, attribution, accessible text, and safe overflow. Candidate portrait 1080×1350 may be evaluated; final dimensions remain unselected. Output never depends on screen size/DPR.

- Curated templates, not a full graphic editor or arbitrary post creator.
- Only selected snapshot fields enter rendering; CSS hiding is not privacy.
- Exact canonical preview before explicit publication. Rendering completion is not publishing.
- Missing/hidden data is not replaced with invented achievements. Plans say “plan”; self-entered records are not “verified”; omitted amounts stay omitted.
- Setbacks/restarts attach to supported recaps/plans, not standalone-post loopholes.
- Apply the chosen single-font hierarchy, zinc surfaces, generous card geometry, and sparse badge accents. No fake button/credential decoration in posters.
- Optional Light/Dark poster variants are explicit versioned choices captured with the template. Viewer theme cannot recolor an existing publication.
- Test the actual image at export and reduced feed size, with long localized content. A UI palette check does not prove poster legibility.
- External export warns that downloaded images/screenshots cannot be recalled.

#### 8.1.1 Choosing what goes on a poster

**M00-T09 proposal.** Test whether the author can predict what another person will see. Use a small set of layouts for the [CARD-07 outputs](../PRD.md#card-07--initial-template-coverage). The names below describe compositions for comparison, not a final template catalog.

| Composition | What leads and why | Supported examples |
|---|---|---|
| Single entry | Give one selected result the most space. Keep its unit or completion label beside it so the meaning survives a small preview. | Focus task or session milestone, reading page update, finished book, savings milestone. |
| Period recap | Lead with the period, then the chosen activity. Align related measures as short rows so the reader can compare them without a wall of cards. | Daily or weekly Focus, water or coffee summaries, reading recaps, selected monthly Money recap, daily or weekly combined recap. |
| Monthly plan | Put `Planned allocations` and the month above the categories. Label the percentage basis beside the figures so a plan cannot be mistaken for actual spending. | Saved monthly Money plan. Distinguish planned savings from expense budgets. Say whether the denominator includes all allocations or only the selected categories. |

Keep author attribution and the period visible in each layout. Try the §3.7 date treatment as the shared motif. Let a long book title wrap in place of a cover. If a layout cannot fit essential content, offer another layout or fewer optional fields before export. A reflection can accompany a recap or plan even when no goal was reached.

**Adapting Four Lines.** In a weekly recap, offer a day-by-day graphic only when the author selects that detail. Selecting a weekly total does not disclose which days were active. Unlike the private calendar, use one labeled row per included mode and seven dated columns. Pack rows together without gaps for omitted modes. With only a weekly total selected, omit the graphic. Give each visible mark a text equivalent derived from the same selection.

**Private flow (V1-A).** Open `Create recap` from Progress or an eligible record. Choose the period and sources, then review included fields before choosing a layout. Start with no exact Money amounts, account details, task titles or notes. Keep image preview and accessible text available together. Use separate `Save privately` and `Export image` actions. Before external export, explain that the app cannot recall copies. Cancellation returns to the draft. Neither action publishes a post.

**Publication (V1-B only).** Default to followers. Offer public visibility only for eligible public accounts. Show the chosen audience beside the exact [server preview](../MOBILE_TECH_SPEC.md#173-published-card-flow). If required records are pending, explain what must sync. If rendering fails, preserve the draft and offer retry. A change to the source, selection, audience or template invalidates the old confirmation. Require a fresh preview and explicit `Publish`. Later source edits never silently rewrite an existing post.

**Comparison tests for [M08-T04–T07](../milestones/08-personal-experience.md#ordered-tasks):**

- Use two synthetic weeks with identical selected Focus and Read activity but different unselected Intake and Money histories. Compare the rendered image, labels and accessible text. No difference should reveal an omitted mode. Repeat with identical weekly totals but different active days and the graphic off.
- Export a percentage-only savings milestone. Check that neither the target nor the contribution amount enters the renderer input, image, accessible text or metadata. Repeat for public data and link previews when V1-B exists.
- At normal feed size, ask a reader to identify the author, period and whether the figures are planned or recorded. At 200% app text, check that preview controls remain reachable without changing the export dimensions. Verify that switching app themes leaves the selected poster variant intact.

**P07 prototype evidence.** The [HTML study](../../prototypes/p01/README.md#p07-private-progress-posters) now exercises these three compositions with selected in-memory sources, explicit poster variants, accessible text and private PNG/text/JSON downloads. See its [validation record](../../prototypes/p01/P07-VALIDATION.md). Candidate dimensions and version tags are local fixture choices, not approved production templates. M00-T09 and M08-T04–T07 remain unchecked; native export, persistence and publication are not implemented by this study.

**Subsequent owner-review packet.** [Actual Light/Dark exports for all three compositions](../../prototypes/p01/review/money-and-posters.md#private-poster-compositions) now accompany the wide Money review. The [new evidence](../../prototypes/p01/P06-P07-VALIDATION.md) verifies six PNG/JSON export pairs without source amounts/notes, and unchanged previews on app-theme changes. These explicitly Warm examples do not choose a production default variant, final dimensions or all template geometry. Owner/participant legibility observations remain Not observed.

### 8.2 Publishing and social inventory

| Component family / release | Contract |
|---|---|
| `CardSourcePicker`, `TemplatePicker` / V1-A preview, V1-B publish | Supported records/plans only, current source eligibility, curated preview, empty/unavailable state |
| `FieldSelection`, `AmountOmission`, `AudiencePicker` / appropriate stage | Explain exact included fields and allowed audience together; privacy defaults are explicit |
| `PosterComposer`, `CanonicalPreview`, `RenderStatus` / V1-A/B | Preserve draft; preparing/failed/ready distinct; preview data/image match; no publish while unauthorized/unready |
| `ExportAction`, `PublishConfirmation` / V1-A/B | Export vs publication clearly separate; native-share/download progress/error, audience confirmation, stable operation identity |
| `ProfileHeader`, `ProfileStats`, `PublishedCardGrid` / V1-B | Published projection only; public/private state, own edit action, unpublished trackers never surfaced |
| `FollowButton`, `FollowRequestRow`, `PeopleResult` / V1-B | Follow/requested/following/accept/decline/unavailable states; safe discovery and removal/block behavior |
| `FeedPost`, `PostHeader`, `PostActions`, `PostDetail` / V1-B | Author, period, accessible poster text, audience where appropriate; one finite chronological feed |
| `LikeAction`, `LikeCount`, `CommentList`, `CommentComposer` / V1-B | Clear toggled/submit states, counts/limits, delete/report options where allowed; failure rollback and draft retention |
| `ShareMenu`, `CopyLink`, `ReportDialog`, `BlockAction` / V1-B | Share preserves source audience; native/app/copy paths explicit; report reason and safe confirmation |
| `RepostAction`, `RepostAttribution`, `UnavailableSource` / V1-C | Repost is a source reference, not copied private content; unavailable source removes old title/metrics/image |
| `NotificationList`, `NotificationRow`, `NotificationPreferences` / V1-B/C | Category/read status, safe preview, authorized target resolution, unavailable target state |

The feed uses finite batches, deliberate Load Older, and a caught-up ending. New content does not jump the scroll position. Likes/comments do not affect personal heatmaps or rank whose progress matters. Share sends a link/reference; repost publishes a source reference to followers. Neither can widen source permissions.

#### 8.2.1 A short visit to Circle

**Mobile proposal for M00-T09, not part of the personal pilot.** Test whether someone can find a friend, respond to a progress card and return to Today without losing their place. [V1-B](../milestones/13-mobile-social-v1b.md#ordered-tasks) requires [A0 moderation](../milestones/12-admin-safety-a0.md#exit-gate), approved policies and named operators before public launch.

**One reading column.** Put `Find people` and `Notifications` in the Circle header. Lead each post with the author and publication time. Let the poster carry the activity period: a recap published today may describe last week. Follow it with the optional caption and labeled Like, Comment and Share controls. Separate posts with space rather than putting another card around the poster. On wide screens, open the selected discussion beside the feed when it fits. Back returns to the same post or the nearest available one if access changed.

| Moment | Proposed response |
|---|---|
| First visit | Load only the viewer’s own posts and permitted posts from followed accounts, newest first. If the result is empty, offer `Find people` and `Back to Today`. Never fill gaps with suggested posts. |
| Reading | New arrivals make `Show new posts` available without moving the current post. A like or comment never changes the order. Keep the reading position when retrying a failed page. |
| End of a batch | If unseen posts remain, offer `Show more`. Show `You’re caught up` only after reaching the previous visit boundary with no newer posts waiting. Offer `Back to Today` and, if available, `Load older posts`. A failed load offers `Retry` instead. Batch size and the visit boundary still need validation. |
| Responding | Toggle one like per viewer. Restore the previous state on a rejected change. Keep a failed comment draft while access remains valid. Allow one reply level. Authors can edit or delete their own comments; post owners can remove comments on their posts. |
| Sharing | Explain that copying a link keeps the original audience. Only the author can export an image. Use a generic preview for restricted links. Omit repost and message actions until V1-C. |

**Finding people.** Search by username or display name. A private result shows only discoverable profile fields. `Request to follow` changes to `Requested` when confirmed and offers cancellation. The owner can approve or decline. Pending requests never unlock thumbnails, counts or comments. Public accounts support direct follow. Explain that removing a follower revokes followers-only access but does not hide public posts.

**Safety and notifications.** Put `Report` on the relevant post, comment or profile. Identify the item and reason before submission. Explain separately that `Block` removes the follow relationship and stops new contact. Keep notification previews generic. On opening a notification, check current access before displaying media or accessible text. Replace revoked content with `Post unavailable` and a way back, without briefly showing cached details.

**Walkthrough.** With labeled synthetic posts, open a discussion, receive a newer post, reply and return. Check that the reader stays at the original post. Ask them to finish reading new posts and return to Today without opening older ones. Repeat with a failed page and a revoked notification target. Check both themes, 200% text, keyboard focus and screen-reader announcements across §4.3.

**P09 prototype evidence.** The [local Circle study](../../prototypes/p01/README.md#p09-a-short-visit-to-circle) connects an explicitly reviewed P07 snapshot to a tab-only feed and exercises finite batches, audience projections, reactions, reports and access revocation. Its [validation record](../../prototypes/p01/P09-VALIDATION.md) separates UI behavior from authorization and moderation readiness. The shared client-side fixtures are not private delivery. M00-T09, M12 and M13 remain open; no production social or V1-C capability is enabled.

### 8.3 Messaging inventory — V1-C / web W3

| Component family | Contract |
|---|---|
| `ConversationList`, `ConversationRow`, `ThreadHeader` | Safe last-message preview, unread marker, current contact/block state; list/thread adaptation preserves selection |
| `MessageBubble`, `MessageGroup`, `DateSeparator` | Plain-text content, author/time semantics, long-word wrapping; no arbitrary HTML/attachments |
| `MessageComposer`, `SendAction`, `DraftIndicator` | Keyboard-safe input, explicit send behavior, preserved draft, no send on resize/theme switch |
| `MessageDeliveryState`, `RetrySend`, `HistoryLoadControl` | Pending/accepted/failed/unknown distinguishable; server acceptance is not recipient reading; stable message identity on retry |
| `MessageRequestPanel` | Accept/decline/block/report actions and contact-policy explanation; no composer that bypasses request rules |
| `SharedCardMessage`, `UnavailableCardMessage` | Source reauthorized on view; removed access clears stale image/title/amount/alt text |
| `ConversationSafetyMenu` | Authorized block/report controls, explicit effect, safe navigation after revocation |

No group chat, calls, voice/video, arbitrary uploads, or unapproved read receipts/typing indicators are introduced by this catalog. Keyboard behavior respects IME composition; Send is not triggered by every Enter key event indiscriminately.

#### 8.3.1 Reposts and messages

**Later study for [M17](../milestones/17-reposts-and-messaging.md#ordered-tasks).** `Repost` offers an attributed reference to a currently public card with `Undo repost`. `Send in message` shares a reference privately. Neither action grants access. Keep a public card’s author and source visible while authorized. Suppress the repost if the source becomes private, even if the viewer can still see the original as a follower.

Open `Messages` from Circle with an accessible unread count. Separate conversations from requests. Offer Accept, Decline, Block and Report before a request becomes a conversation. Follow approval does not grant messaging consent. Contact defaults remain open. A conversation supports text and permitted cards only. Preserve the draft when the keyboard opens or the window narrows. Show pending, sent, failed or unconfirmed delivery. Retry with the same message identity and recheck contact permission. `Sent` does not mean read.

**Revocation test.** Send a followers-only card to an approved follower, then remove that follower. Reopen the thread after reconnecting. The card must read `Card unavailable` with no stale thumbnail, title, amount or accessible description. Block the sender and retry a pending send: no new message or request should arrive. Reporting submits only the messages deliberately selected for review. These are test expectations, not evidence of delivery or moderation readiness.

## 9. State, feedback, and motion

| State / component | Presentation and behavior |
|---|---|
| `Skeleton`, `LoadingIndicator`, `ProgressStatus` | Neutral stable geometry, busy semantics, readable loading label; shimmer optional and reduced-motion aware |
| `RefreshIndicator` | Retain permitted useful data and input; subtle refresh state |
| `EmptyState`, `NoResults` | Explain next useful action or clear filters; no fake records/illustrative private data |
| `OfflineBanner`, `SyncStatus` | Distinguish cached, saved-on-device, pending, retrying, accepted; web offline scope not falsely equal to mobile |
| `InlineAlert`, `FormError`, `PageError` | Explicit error title/cause/action; retained input; status icon plus text, not color |
| `Toast`, `Snackbar`, `UndoAction` | Short non-sensitive feedback; important actionable information persists elsewhere; meaningful screen-reader announcement |
| `ConflictPanel` | Current/local mismatch and explicit resolution, preserved draft; avoid silently discarding newer accepted data |
| `UnknownOutcome`, `RetryAction` | Do not claim failed commit; retry preserves operation ID and avoids duplicate effect |
| `RenderProgress`, `ExportJobStatus` | Preparing/ready/failed/expired state; generated output is not automatically published |
| `SessionExpired`, `PermissionDenied`, `UnavailableState` | Safe reauthentication/back/retry path; no stale private title, metric, thumbnail, or evidence |
| `PermissionPrompt`, `PermissionDeniedHelp` | In-context explanation, continue without optional permission, route to settings when appropriate |

Animations orient or acknowledge; they do not capture attention. No autoplay videos, flashing achievements, animated orange confetti, or escalating notification patterns. Screen readers do not announce a countdown every second. Theme/size changes must not replay success, submit again, or restart a timer.

## 10. Privacy and administrative interfaces

### 10.1 Privacy patterns

- Separate private tracking from published follower/public content with labels and preview—not an ambiguous lock icon alone.
- Show selected fields and intended audience together before sharing. Hide-amounts removes values from visible and accessible presentation; it is not encryption or authorization.
- Expanded panes and theme changes cannot reveal hidden amounts, unpublished records, or revoked source previews.
- DM/feed previews reauthorize; unavailable content must not retain cached private image/title/alt text.
- Admin shows environment, exact target/effect, required reason, current assurance/permission, and accepted audit reference.
- Hidden/disabled controls are not security boundaries. NestJS decides access; staff receive safe scope, not everyone's private dashboard.

### 10.2 Admin component coverage

Admin uses the same font, zinc tokens, neutral actions, and dark-mode rules, with compact 24-radius panels and fewer decorative cards. Evidence and operational density matter more than marketing styling.

| Area / stage | Components | Safety / states |
|---|---|---|
| Staff entry / A0 | Staff auth, required MFA/assurance challenge using the selected provider, session-expiry view, environment banner | Approved staff only; unsupported assurance blocks the affected operation rather than bypassing it; safe reauth and no normal-user session reuse |
| Operations overview / A0–A1 | Status metric, queue summary, health/incident notice, scoped shortcut | No fabricated live metrics; loading/stale/denied visible |
| Report queue / A0 | Filter/search bar, server-paginated table, severity/type badge, assignee/status | Distinguish severity with words/icons, not orange; no unapproved bulk actions |
| Case/evidence / A0 | Case header, scoped evidence viewer, safe excerpt/media, audit timeline | Report scope only; missing/revoked/redacted evidence explicit; no general DM/finance viewer |
| Moderation decision / A0 | Action picker, reason field, target/effect summary, confirmation, conflict notice | Current revision/permission/MFA checked; failure can mean unknown outcome; audit reference shown |
| Appeal review / approved stage | Appeal summary, prior decision context, review form, result timeline | No unreviewed policy automation; distinguish current and historical state |
| User/support lookup / A1 | Minimal account search/result, lifecycle status, allowed support action | Scoped fields only; no private tracking drilldown by default |
| Data requests / A1 | Export/deletion request status, identity/assurance context, safe job timeline | No routine staff download of user exports; retention/deletion consequences clear |
| Jobs / A1 | Job table, attempts/detail, safe payload summary, eligible retry/cancel confirmation | No replay of financial commands or automatic publication; no secret payload display |
| Staff/access / A1 | Staff list, grant editor, assurance/revocation status, audit search/detail | Separate grants, least privilege, no self-escalation; reason/confirmation required |
| Editorial/configuration / optional A2 | Structured editor, asset picker, preview, version comparison, publish/rollback confirmation | Only if approved; sanitized content, allowlisted configuration, audited change; not arbitrary database/HTML editing |

Phone/tablet staff workflows remain usable, with stacked evidence and deliberate table scrolling. Destructive confirmation keeps environment/target/effect visible even when keyboard is open. Export/table tools and batch selection appear only when the corresponding permission/feature is approved.

## 11. Accessibility and localization

Target applicable WCAG 2.2 AA through actual testing, not source appearance or calculated swatches alone.

- Semantic headings/landmarks, skip links on web, correct widget roles, labels, errors, focus order, modal containment/restoration, and keyboard operation.
- At least 48×48 logical/CSS-unit touch boxes for discrete controls. Inline text links use readable text and adequate separation rather than square line boxes. Never overlapping hit areas.
- Text/zoom/reflow, safe/keyboard insets, pointer/touch, external keyboard, reduced motion, and non-color alternatives. No display-size guesses or global text-scale clamps.
- Test Light, Dark, System changes, browser forced-colors/high-contrast modes, 200% text, and applicable 400% web zoom. Do not suppress OS contrast/focus overrides to preserve brand colors.
- Disabled/placeholder styling cannot make required information unreadable. Neutral error/success styling still needs explicit icons, titles, and programmatic states.
- Tables/charts/calendars have text/value access. Virtualization must preserve meaningful keyboard/screen-reader navigation or offer an accessible alternative.
- Tooltips are supplementary. Drag/swipe/reorder gestures, if introduced for approved flows, require equivalent explicit controls; no hover-only or gesture-only primary action.
- Respect password-manager/autofill/paste and IME composition. No inaccessible custom control merely to reproduce the marketing sample.
- [Decision 0003](decisions/0003-product-defaults.md) accepts an English-first Android pilot with localizable strings; Indonesian remains a later candidate. Use the accepted Focus/Read/Intake/Money/Circle labels and stable mode keys. Format dates/numbers/currency without changing stored units or snapshot meaning.
- Test long titles/names, translated controls, large/negative Money values, and missing glyphs. Truncation requires access to the full essential value; privacy-hidden values stay hidden everywhere.

## 12. Governance and design acceptance

### 12.1 Scope and ownership

- This standalone file owns Your Own's design tokens, rationale, light/dark themes, adaptive rules, and component contracts. The retired visual-inspiration file is not a dependency; record future design changes here rather than restoring that dependency.
- Record approved font/icon licenses, assets, chart integrations and token changes; exact values remain candidates until visual/device validation. Do not maintain a second ad hoc palette or component system in admin/mobile.
- Build a synthetic component/state catalog with the section 5 contract, then test real Flutter/web/admin adapters. Screenshots alone do not prove semantics or authorization.
- Version poster templates independently from app theme updates; old publications do not silently change.
- Add visual, keyboard, screen-reader, privacy, resize, theme persistence, and first-paint checks with components. See [Testing](testing.md#8-adaptive-ui-and-accessibility).

### 12.2 Coverage and release ownership

| Surface | Shared catalog coverage | Implementation scope |
|---|---|---|
| Auth, onboarding, profile/settings | Sections 5–6, 9–11 | V1-A / web W1; actual auth methods only |
| Today, Focus, Read, Intake, Money, Progress | Sections 5–7, 9, 11 | V1-A / web W1 |
| Private poster preview/export | Sections 5, 8–9, 11 | V1-A; user-web stage per web PRD |
| Profiles, follow lifecycle, posts/feed/comments, reporting, notifications | Sections 5, 8–11 | V1-B / web W2; admin A0 ready first |
| Reposts, DMs, message requests | Sections 5, 8–11 | V1-C / web W3 |
| Public product/policy/app-link pages | Sections 2–5, 11 | Web W0; no fake testimonials/logos/metrics |
| Staff moderation/support/operations | Sections 5–6, 9–11 | A0 safety, then A1 operations |
| Editorial/configuration editor | Sections 6, 10 | Optional A2 only after approval |

The inventory covers current planned component families, not every speculative future widget. Command palettes, arbitrary rich-text editors, date schedulers, charts requiring new domain metrics, bulk moderation, public galleries, and extra social attachments are not implied. Add missing approved components through the same contract before implementation.

### 12.3 Design acceptance checklist

- [ ] All screens in the current release stage have component/state coverage, including first-use, offline/pending, failures, permission denial, and revoked content.
- [ ] Small/Medium/Large/Largest, phone/tablet/desktop, short height, split-screen, keyboard, and live resize are covered in both themes.
- [ ] Zinc surfaces, neutral CTAs, 12/14/24/36 role geometry, single-font hierarchy, and sparse orange badges match this mapping; no old palette/radius rules remain.
- [ ] Approved font and fallback scripts are bundled/hosted appropriately and legible, including poster rendering.
- [ ] One licensed rounded icon family covers app-owned explicit and implicit glyphs; no Material/built-in/starter fallback icons remain.
- [ ] User-web ApexCharts loading/license/theme/privacy checks pass; Flutter custom charts have tested semantics, exact-value alternatives and resize/performance behavior.
- [ ] System/Light/Dark persists locally; explicit choice wins; System responds to OS changes; web first paint/hydration agree.
- [ ] Fields, dialogs, native controls, tooltips, charts, tables, skeletons, and error states work in Dark—not only page backgrounds.
- [ ] Real component contrast, status recognition, focus visibility, keyboard/screen-reader interaction, and text scaling pass testing.
- [ ] Resizing/theme changes preserve drafts/timers/selection/scroll and privacy; no duplicate mutation or hidden-value reveal.
- [ ] Canonical poster preview and fixed/versioned export are independent of viewer theme/window and contain only selected fields.
- [ ] Manual Money, truthful states, finite feeds, and staff permission boundaries remain intact.

This update produces documentation and selected color calculations only. No application components, generated tokens, final visual assets, live-device tests, or accessibility certification are claimed.
