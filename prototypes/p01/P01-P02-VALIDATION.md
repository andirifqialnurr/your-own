# Today and Progress review evidence

## Scope and status

M00-T09 support: prepare an owner-review packet for P01 Today and P02 Progress, inspect actual rendered alternatives and correct bounded technical defects. Direction remains Personal Productivity Journal, Energy 1 / Rhythm 2 / Motion 2. No new palette, navigation direction, font, icon family or production token is adopted. At this technical-review checkpoint the [owner packet](review/README.md) recommended Warm Neutral + Four lines with choices Pending. The later [Decision 0037](../../docs/cookbook/decisions/0037-journal-visual-direction.md) accepts those two directions only; it does not retroactively supply human observations or native evidence.

The owner's continuation authorized this review, not self-approval of the design. Full M00-T09 still requires its stated assets, representative native/device, chart, privacy and acceptance evidence. The ApexCharts license hold is unchanged.

## Changes with reasons

| Change | Reason and boundary |
|---|---|
| Move wide-grid keyboard focus to Go to date before applying `inert` | A focused date must not disappear into a noninteractive preview during resize or text reflow. Only focus already inside that grid moves; unrelated controls keep focus. The picker scrolls into view above the phone navigation; selection and source records stay unchanged. |
| Match System Dark icon compositing to explicit Dark | Both choices represent the same theme. Reuse the existing background/blend/filter treatment instead of giving System a different glyph tint. The licensed bitmap and color tokens stay unchanged. |
| Add media emulation and a complete Enter key event to the existing CDP helper | Test real System/reduced-motion CSS. Chromium needs Enter's carriage-return text to generate the native keypress/click; do not replace a native control with a custom key handler. |
| Capture eight real, same-record screens | Let the owner inspect palette and calendar alternatives without relying on prose or a fabricated mockup. Keep type, dimensions and fixtures constant. |

## Environment and reproduction

Observed host: macOS, Node 22.23.4, installed Chromium headless shell 153.0.8010.12. The repository pins Node 24.18.0; this direct local browser lane is not the full pinned Windows verification lane. No installation, server, provider, cloud, native build or personal dataset is involved.

```bash
node prototypes/p01/tests/today-progress-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell" --snapshots
```

Passing capture checkpoint: temporary folder `your-own-today-progress-ag9NDs`. It contains theme/focus evidence, identical-record comparison evidence, screenshots and application diagnostics. `--snapshots` regenerates the eight [review PNGs](review/README.md) only after all assertions pass. Without the flag the repository captures are not written. Captures use 390×844 CSS pixels, 16px root text and DPR 1; they are not native phone recordings.

## Executed interaction record

| Element or scenario | Observed result |
|---|---|
| Theme: explicit Light/Dark versus System under both simulated OS schemes | All visible navigation/Today glyph background, blend, filter and compositing values match the corresponding explicit theme in both palettes. |
| Resize or change root text 16px → 32px while a grid date has focus | The grid becomes inert/compact; focus reaches the unchanged date field, visible within the window. The phone check also confirms the full field is above bottom navigation instead of falling to the document body. |
| Today layout and Modes dialog | Fit the tested windows and text sizes. Escape closes the dialog and restores Modes focus. |
| Modes with native Enter; Read; Back | Enter opens the native dialog, Read reaches the real bookshelf without a record, Back returns to Today. |
| Reduced motion | The shared dialog has no entrance animation under the simulated reduced-motion preference. |
| Log 250 mL; Edit to 200 mL | 700 → 950 → 900 mL. The day still has one Intake contribution. |
| Complete a task; update first book 40 → 58 | Two then three distinct contributing modes. No incomparable quantities are summed into a score. |
| Log a cup; remove the new reading history entry; remove the cup | Counts stay three after coffee, become two after removing Read, and remain two with water retained. |
| View week | Opens October 6–12 and current selected-day facts. |
| Week/Month, each mark treatment; Year | Responsive grids, navigation and controls fit. Interactive calendar targets are at least 48×48; compact previews are inert rather than undersized date controls. |
| Year: February; Back to year | Preserves the Read filter, restores the saved scroll position and focuses the month button. |
| Date: October 11; Read filter | Intake detail says Waiting to sync. The Read-only loaded day says No Read entries, not a failed goal. |
| First/last dates, Previous/Next, future input | January 1 disables Previous; October 12 disables Next; an invalid future date restores the previous valid date. |
| Narrow preview: Choose a date from the list; October 8 | Opens the day list, focuses the selected row, then updates the picker/detail for the chosen day. |
| Wide grid: right/up arrows | Changes October 8 → 9 → 2 with the selected date and keyboard focus in agreement. |
| Hide all modes; Choose modes; show Read only | Today offers the chooser, then only Reading. All 285 dated history projections retain the same serialization as the pre-hide baseline. |
| Eight review captures | Reloaded baseline fixtures remain identical in every palette/theme/mark image. Font and licensed sprite decoding precede capture. |

The layout matrix is seven states × six windows × two root text sizes × two palettes × two explicit themes = **336 cases**. States: Today, Modes, Week/Four lines, Week/Shaded squares, Month/Four lines, Month/Shaded squares and Year. Windows: 320×568, 390×844, 700×900, 900×800, 1250×900, 844×390. Root text: 16px/32px. Assertions cover page/modal horizontal overflow, navigation-label fit, 48px navigation height and 48×48 interactive calendar targets. System/reduced-motion and focus behavior are separate assertions, not extra layout cases.

P07/P08/P09 regressions pass again for the shared style/helper changes, including P08's first-account Money flow. The old P06/inter-mode helper under `/tmp/yo-money.2DnYAU` is no longer available: the combined command stopped with MODULE_NOT_FOUND before running that helper or its following syntax stage. The historical P06 passes are not erased, but they are not reported as repeated here. The new checked-in Today/Progress test replaces reliance on temporary helpers for this slice; full P06 ledger regression is Not run in this review. The subsequent [Money/poster review](P06-P07-VALIDATION.md) supplies fresh checked-in tests for its declared P06/P07 cases, not a retroactive pass of the missing helper. Syntax checks are then run separately. Common text/button/boundary contrast uses the unchanged palette and the human skill's checker, not an eye-only judgment. Normal-text minima across the checked common roles: Warm Light 4.59, Warm Dark 7.54, Zinc Light 7.03, Zinc Dark 11.99. Required checked boundaries exceed 3:1. This does not certify square shade separation, native controls or rasterized glyph contrast.

## Retained failures and capture corrections

- `your-own-today-progress-snvuwZ`: the new focus assertion reproduced body focus after compacting. Its theme evidence also records different System Dark compositing. The two prototype fixes address these findings; assertions remain.
- `your-own-today-progress-muUWdr`: native Enter did not open Modes because the helper emitted keydown/keyup without a keypress. The separate `your-own-review-key-g8qs1a` event trace records no click before adding the character payload and an actual native keypress/click afterward. This was a harness defect, not an app-button defect.
- `your-own-today-progress-onCltp`: target assertions ran before the responsive observer settled after emulation changes. The matrix now waits two animation frames before measuring, without relaxing the 48px assertion.
- The first passing capture set, `your-own-today-progress-hnYwuj`, exposed an undecoded sprite in its first Zinc Light screenshot during visual inspection. The final capture path explicitly decodes the existing local sprite before painting; all eight images were regenerated. It is not evidence that Zinc lacks icons.
- Final application exception/log-error collections are empty. The known macOS headless display-link stderr diagnostic remains distinct from an application error or device-rendering proof.

## Limits and acceptance still needed

- Owner/participant observations and first-click choices remain Not observed, not invented from automated checks. The later palette/calendar direction acceptance in Decision 0037 is a decision, not a usability result. The idle Focus hierarchy and below-fold Reading/weekly section need a workflow preference.
- Root text at 200% is a reflow probe, not native text scaling, real browser zoom, keyboard-inset or screen-reader validation. No Android, iPhone or iPad acceptance is supplied here.
- Progress is a loaded, synchronous in-memory projection. A boot preparation message, existing failed-save flows and pending fixtures do not validate remote calendar loading/error/retry, persistence, restart, conflicts or timezones.
- Named day/list detail supplies a non-shade alternative. The square scale is not claimed to meet adjacent-swatch 3:1. Four-line position comprehension also remains a human readability question.
- The screenshots show the P01–P09 research shell. They do not approve Circle for the personal pilot or make the comparison toolbar an app feature.
- No raw Money balances are exposed in this packet. Production authenticated ownership, media permissions, durable storage, chart-library adoption and complete M00-T09 remain outside this slice.

## Scoped Delivery Gate: PASS for review preparation and two prototype fixes

| Applicable item | Evidence |
|---|---|
| R-02 / R-15 / R-16 | New copy has no em dash or promotional claims; actions name actual tasks. |
| R-03 / R-32 / C-4 | 336 settled layouts, minimum interactive targets, real Enter/Escape/arrows, and focus transfer under compacting pass. Native keyboard/assistive-tech proof remains explicitly unverified. |
| R-17 / R-18 / R-36 / R-38 / C-5 | All captures show labeled sample fixtures. Script results, aesthetic recommendations and missing human observations are distinguished. No customer, security, usability-rate or performance claim. |
| R-23 / R-04 / R-06 / R-31 / C-1 | Authorized screenshots of the existing UI; existing licensed font/sprite only. The decision table states why each edit exists. No new logo, portrait or icon family. |
| R-24 / R-26 / C-2 | Modes, Read, Back, week/day navigation and guide links reach real views/files. Static screenshots are identified as screenshots. |
| R-25 / R-34 | Common palette roles retain their checked contrast. System Light/Dark matches explicit glyph treatments in both palettes; the eight rendered alternatives were inspected. No blanket WCAG claim. |
| R-27 | First-use, all-hidden and pending states remain exercised; P07/P09 failure/retry flows pass. No data-loading model changes here, and the limits distinguish these from unimplemented remote calendar states. No fake network loader was added. |
| R-33 / R-35 | Direct source edits, real installed Chromium interactions, actual captures and final empty application error arrays. Harness/capture failures are retained above. |
| R-37 / Liveliness / C-3 | Journal direction and 1/2/2 dials remain explicit. Date accent, reading order, whitespace and the existing hierarchy stay fixed so the alternatives are comparable. |
| R-39 / R-40 | Native controls and focus styles remain; no new UI controls/media/script dependency. New captures preserve actual dimensions; the test waits for font/sprite readiness. Web Vitals were not measured. |
| UI/human/layoutmobile/copy checklists | Theme, reflow, target, focus, reduced-motion and same-record checks above cover the changed surfaces. Real-device/inset/screen-reader questions remain open, not reported as passes. |

Untouched blocks outside this edit: no new gradients, glass, shadows, badges, cards, animation language, typography scale, radius system, chart palette or application shell redesign. Other Purpose-Gate/Quality Locks are unchanged, not an application-wide sign-off.

Subsequent direction checkpoint: the owner's contextual “lanjutkan” accepts Warm Neutral + Four Lines under Decision 0037. Next: continue the remaining bounded design reviews and evidence, including Money/posters. Do not adopt Flutter tokens or check M00-T09 from this packet alone.
