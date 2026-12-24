# P07 validation record

## Scope and direction

P07 is an HTML interaction study supporting M00-T09, not completion of M00-T09 or M08-T04–T07. No Flutter source, production token, dependency, provider or milestone checkbox changed.

Design read: a private journal export for people choosing which records to show, using the existing DM Sans and Warm Neutral/Zinc comparison. Editor dials: Energy 1 / Rhythm 2 / Motion 2, retaining the existing reduced-motion dialog transition. Poster dials: Energy 2 / Rhythm 2 / Motion 1. The poster itself is static.

| Decision | Reason |
|---|---|
| One text-led result, recap rows, or plan allocation list | Each composition answers a different question without dashboard tiles. |
| DM Sans, large values and a dated heading | Carry the journal identity into an export that can be read at reduced size. |
| Terracotta on the period only in Warm Neutral | Link the date to Today without making water or spending look like a success score. Zinc remains the monochrome control. |
| Narrow stack, intermediate two-column field groups, wide editor beside preview | Keep controls usable while letting a wide window compare choices with the output. |
| Collapsible mode groups | Let the author inspect fields without scrolling through every unchecked measure. |
| No new icons, illustrations, logos or avatars | The selected records and typography supply the composition. Attribution is an editable sample label. |
| Fixed 1080×1350 export | Test one candidate portrait format without coupling output to screen size or DPR. Dimensions remain unapproved. |
| Tab-only saves and separate download links | Make the prototype’s retention limits and external-copy boundary visible. |

## Executed checks

Environment: macOS, Node 22.23.4 and the already-installed Chromium headless shell 153.0.8010.12. This is not the repository’s pinned Node 24.18.0/full Windows lane. No package or browser was installed.

```bash
node prototypes/p01/tests/poster-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell"
```

The checked-in test uses Chromium’s debugging pipe and actual mouse/key events. It leaves sample PNGs, downloaded text/JSON, screenshots and browser diagnostics in the printed temporary artifact folder. Successful representative run: `your-own-p07-SVScOh` under the host’s temporary directory. Repeated runs use fresh profiles. The final run is identified by the command output, not by an assumed permanent `/tmp` path.

| Control or scenario | Observed result |
|---|---|
| Progress > Create recap; Back to Progress | Opens the composer and returns to the existing calendar selection. The Progress navigation item remains current. |
| Mode disclosure; checkbox with Space; Tab | Opens the group, changes inclusion, and advances focus. Visible labels describe each field. |
| Day, Week, Month; date; composition; entry picker | Changes the available selection and invalidates the draft preview. A period without supporting entries cannot become a standalone reflection. |
| Empty selection; empty plan catalog | Explanatory state; Open Money reaches the plan editor. |
| Author and reflection | Selected text enters the snapshot. A change requires a new preview. |
| Prepare preview | Shows a preparing state, disables repeat preparation, then produces one 1080×1350 image and its accessible text. |
| Fail the next preview; Retry preview | Failure retains choices and text; retry renders them. |
| Long text overflow | Renderer refuses an overfull composition instead of truncating content. |
| Poster palette and variant | Explicit choices change output. Changing the app theme or palette does not recolor a prepared image. |
| Dates of activity off | Equal selected totals with different active dates yield byte-identical PNGs. |
| Dates of activity on | Image and accessible text disclose only dates for the selected fields/modes. |
| Unselected Intake and Money changes | Preparing again with changed unselected measures/dates yields byte-identical Read output. |
| Selected Read change | Clears the image, accessible text and current export actions; closes an open draft-export confirmation without closing an unrelated editor. The saved snapshot stays unchanged. |
| Focus session and task title | An interrupted session exports its recorded time and status. A task title stays omitted until its checkbox is selected. A selected title change invalidates the preview. |
| Savings progress | Shows 20.0% for the sample goal without exporting its target, contribution amount or omitted name. |
| Plan category choices and denominator | Percentages distinguish all planned allocations from the selected subset. Planned savings have their own label. |
| Save in this tab; View snapshot; Remove from tab | Stores a separate image/snapshot, opens it without regeneration, and removes it. Reload retention is explicitly absent. |
| Export files; three download links | Shows the cannot-recall warning. Actual PNG, UTF-8 text and selected-snapshot JSON files arrive in the test’s download folder. Nothing publishes. |
| Escape in dialogs | Closes the dialog and returns focus to the trigger. |
| Draft changed during preparation | Discards the in-flight result; a later preparation uses the new reflection. |
| PNG size and metadata | Fixed 1080×1350; tested PNG has no text or EXIF chunks. Text/JSON exports omit source Money amounts and unselected fields. |

The layout check covers all three compositions at 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390, each with 16px/32px root text, Warm/Zinc and Light/Dark: 144 combinations. It asserts no horizontal page overflow and unchanged intrinsic image dimensions. It is not native text scaling, real keyboard-inset or screen-reader certification.

The P06 transfer, correction, account, goal, plan-copy, failed-save and retry scripts were repeated against this revision, including Today water, Focus pause, Read update and Progress interactions. Their form lookup was changed to `#dialog-form` because P07 introduces a second form; their behavioral assertions stayed unchanged. JavaScript syntax and documentation/link/whitespace checks also ran.

Contrast was recomputed using the human skill’s `contrast-check.py` functions: 32 text, control-boundary and primary-button pairings. Minimum normal-text ratios across canvas and panel: Warm Light 4.59, Warm Dark 7.54, Zinc Light 7.03, Zinc Dark 11.99. All control boundaries exceeded 3:1. These numbers do not certify native controls, rendered glyph anti-aliasing or full WCAG compliance.

### Earlier harness outcomes retained

- The initial PNG-inspection helper used `fetch(blob:)`. The page’s `default-src 'none'` correctly blocked that connection; the helper timed out. The test now inspects actual downloads instead. No `connect-src` permission or CSP bypass was added.
- Unpaced automated consecutive download clicks produced a PNG but no text download. A later repeat also missed a PNG action placed too close to a preceding preview download. The repeatable test now spaces all separate file actions by at least 1.1 seconds; PNG, text and JSON then arrive. No assertion or timeout was relaxed. This does not establish the cause of browser download throttling or cross-browser download support.
- Headless Chromium prints a macOS `CVDisplayLinkCreateWithCGDisplay` diagnostic. Final application exception/log-error collections are empty; no device rendering claim follows.

## Delivery Gate: PASS for the P07 HTML slice

The following gate concerns this prototype and its new controls. Unchanged production clients, real authentication/storage, native sharing, system keyboard insets, screen readers and field performance measurements are outside this slice and remain unverified.

### Hard Gate

- R-02 PASS: new UI, comments and documentation contain no em dash.
- R-03 PASS: 144 layout combinations have no horizontal page overflow; 48px controls and wrapping field groups remain in the narrow stack.
- R-17 PASS: records and exports visibly say Sample data; values derive from the existing synthetic sources.
- R-18 PASS: no testimonials or invented people.
- R-23 PASS: the owner authorized the three compositions; no new identity or illustration asset was generated.
- R-24 PASS: the added navigation reaches the composer, calendar or Money screen.
- R-25 PASS: the 32 computed color pairings meet text/control thresholds in both palettes and themes.
- R-26 PASS: selection, preparation, retry, save/view/remove and download controls perform the recorded actions above.
- R-27 PASS: empty selection/source, preparing, ready, stale and failed-preview states have text and a next action.
- R-28 N/A: no FAQ.
- R-32 PASS: native controls, visible focus, Space/Tab checks and Escape/focus-return checks run in Chromium.
- R-33 PASS: edits live in source files; no patch-generating script implements the feature.
- R-34 PASS: both app themes and both explicit poster variants were exercised without losing dimensions or selections.
- R-35 PASS: Chromium ran the page, real links downloaded files, and final application error collections are empty.
- R-36 PASS: no security, certification, health or performance claim is added.
- R-37 PASS: the journal direction and dials were declared before the new UI was built.
- R-38 PASS: sample data and tab-only retention remain labeled in the editor and output.
- R-39 PASS: fields have visible labels, actions use native buttons/links, images have dimensions and selected-field alt text, and the existing reduced-motion dialog rule remains in force.
- R-40 PASS: scripts are deferred, no third-party script is added, images have fixed intrinsic dimensions. Web Vitals were not measured.

### Purpose-Gate

- R-01 PASS: the written palette reason confines the accent to the date; no gradients.
- R-04 N/A: no new iconography.
- R-06 PASS: DM Sans and stronger result typography follow the existing journal direction.
- R-07 N/A: no background texture or grid.
- R-08 N/A: no decorative arrows.
- R-09 N/A: no capsule badges or fake status dots.
- R-10 N/A: no glass or blur.
- R-12 N/A: no new shadow elevation.
- R-13 N/A: no glow.
- R-14 PASS: the output is one content-led poster, not repeated feature cards.
- R-19 PASS: only the existing dialog transition moves; exports are static and reduced motion is respected.
- R-22 N/A: no illustration.

### Liveliness

- PASS: explicit editor/poster dials appear above.
- PASS: the editor stays calm; large values and differentiated compositions carry the poster’s extra emphasis.
- PASS: the preview/result is the focal point; sparse recaps enlarge their chosen values.
- PASS: whitespace groups attribution, period, result and reflection instead of adding containers.
- PASS: Warm Neutral uses the period accent; Zinc is the intentional monochrome comparison.
- PASS: the repeated date treatment and DM Sans hierarchy connect all three compositions to Today.
- PASS: the Design Read precedes implementation.

### Craftsmanship and quality locks

- C-1 PASS: the decision table states the purpose of each major visual choice.
- C-2 PASS: the control record covers actual state changes and downloaded files.
- C-3 PASS: every section supports source choice, preview, retention or export.
- C-4 PASS within tested scope: empty, error, loading, theme and viewport cases pass; native/device limits remain explicit.
- C-5 PASS: no fabricated product or user claim.
- R-05 PASS: stacked/wide composer layouts follow the selection task, not a dashboard template.
- R-11 PASS: existing control radii remain; the poster is a flat portrait, not a nested rounded card.
- R-15 PASS: controls name actions such as Prepare preview and Download PNG.
- R-16 PASS: copy describes actual behavior without promotional buzzwords.
- R-20 PASS: dated journal typography, selected mode measures and explicit plan percentages give the output its product context.
- R-21 PASS: System/Light/Dark app choice remains separate from explicit poster variants.
- R-29 PASS: neutral canvases plus at most one editorial accent.
- R-30 PASS: no third-party product visual was copied.
- R-31 PASS: reasons for layout, palette, typography, assets and retention are recorded above.

The next prototype is P08: Profile and Onboarding. Production template approval and M00-T09 acceptance require separate owner/device evidence.
