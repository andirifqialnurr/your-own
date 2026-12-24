# P08 validation record

## Scope and direction

P08 adds profile/settings and a first-use simulation to the HTML study supporting M00-T09. It does not implement M02 authentication, storage, account isolation or recovery. Flutter/API sources, dependencies, production tokens and milestone checkboxes stay unchanged.

The existing Personal Productivity Journal direction continues with Energy 1 / Rhythm 2 / Motion 2. DM Sans, the two candidate palettes and monochrome controls remain fixed. No avatar, logo or illustration was created.

| Decision | Reason |
|---|---|
| Profile identity beside grouped settings on wide screens | Keep personal identity distinct from routine preferences without dashboard statistics. |
| Single-column forms bounded at 34rem | Keep labels and actions together on tablets while allowing short screens to scroll. |
| Two-column mode choices, one column when text needs more room | Give four modes a balanced order without an orphaned third column. |
| Step labels in secondary text; date accent on You | Preserve the editorial date motif without coloring verification or failure states as achievements. |
| Fresh flow in a separate tab with no seeded records | Let users evaluate first use without destroying the populated comparison fixture. |
| Fixed sample email and no password field | Exercise screen states without inviting real credentials into a non-authenticated prototype. |
| Explicit currency selection and tab-reset confirmation | Keep setup choices and destructive sample actions distinct from normal tracking. |

## Executed checks

Environment: macOS, Node 22.23.4, installed Chromium headless shell 153.0.8010.12. No package/browser installation. These are not the pinned Node 24.18.0/full Windows checks or native-device tests.

```bash
node prototypes/p01/tests/profile-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell"
```

The test uses real Chromium mouse/key events, opens the actual first-use link, and writes screenshots and diagnostics to the printed temporary folder. A representative passing artifact folder is `your-own-p08-MuQPkN` under the host’s temporary directory. Repeated runs use fresh browser profiles. No prior P07 download assertions or timeouts were changed.

| Control or scenario | Observed behavior |
|---|---|
| You > Edit profile | Stores fictional name/username/bio changes in the current tab. Invalid and fixture-unavailable usernames leave the draft open. |
| Bio containing markup | Remains plain text. It is not interpreted as HTML. |
| Private/Public change | Requires an explanation and confirmation. Cancel returns to the same draft. Neither choice publishes records. |
| Profile preview | Shows name and username; bio appears only after explicit inclusion. No bookshelf, calendar, water amount, account name or balance is included. |
| Appearance and header theme | Mirror each other. The preference remains tab-only. |
| Water unit | Updates Intake display. Switching back returns to 700 mL without changing the sample quantity. |
| Timezone | Invalid IANA input stays editable. Asia/Jakarta changes the sample-clock example to 19:00; activity dates do not move. |
| Currency information | Existing monetary records lock IDR. No conversion/relabeling action is offered. |
| Water presets/reminders | Opens the existing Intake controls, not a placeholder action. |
| Review pending samples | Opens the actual dated pending Intake sample. Simulated sync removes its pending status. |
| End sample session | Pending entries block reset. A reset with no pending entries requires explicit acknowledgement and reloads an empty first-use fixture. It is not real sign-out. |
| First-use link | Opens a new tab with no opener. New setup starts without tasks, books, drinks or accounts. The populated tab stays unchanged. |
| Setup access | Tracking navigation stays closed until the simulated verified identity and setup choices are completed. This is a UI gate, not authentication or an authorization boundary. |
| Restore failure | Shows a labeled simulation and a retry path without exposing a journal screen. |
| Sign-in outcomes | Invalid credentials, connection failure and verification-required states have distinct sample feedback. No password is collected. |
| Recovery | Uses the fixed `.invalid` address, generic inbox copy and valid/expired/used reset-link outcomes. No email or password operation occurs. |
| Verification | Expired/used sample links keep setup closed. Resend selects a fresh valid sample outcome; explicit verification then continues. |
| Setup identity | Private is the default. Name and username are required by the study. Availability is a local fixture, not a real lookup. |
| Modes/preferences; Back; Pause/Continue | Preserve non-secret choices in this tab. Currency controls appear only when Money is selected. |
| Read-only setup | Reaches Today with Add book and no old seeded activity, friend requirement, goal requirement or notification prompt. |
| Enabling Money later | Requires explicit sample currency selection. Access from the empty poster-plan screen cannot bypass this choice. |
| First Money transaction | Requests an account, then returns to the transaction editor. Opening balance 1,000 and expense 100 leave a recorded balance of 900 and lock the currency; no populated-fixture accounts appear. |
| Keyboard | Space selects the reset acknowledgement. Escape closes dialogs and returns focus. Native controls retain visible focus. |

Layout checks cover You, profile editor, setup identity and setup mode/preferences at six sizes: 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390. Each runs 16px/32px root text, Warm/Zinc and Light/Dark: 192 combinations. Assertions cover horizontal page overflow, modal overflow and retention of the bio/setup draft. This is not a native keyboard-inset or screen-reader pass.

P07’s 144 poster layout/privacy/export checks and the existing P06/inter-mode regression scripts were repeated. JavaScript syntax, documentation links and whitespace were checked. Application exception/log-error collections are empty in passing runs. The retained macOS headless `CVDisplayLinkCreateWithCGDisplay` diagnostic is not an application exception or native-device proof.

The human skill’s contrast-checker functions recomputed the same 32 text, button and control-boundary pairs used here. Minimum normal-text ratios: Warm Light 4.59, Warm Dark 7.54, Zinc Light 7.03, Zinc Dark 11.99. All required boundaries exceed 3:1. Decorative separators are not control boundaries. These calculations do not certify every native select, rasterized glyph or full WCAG conformance.

### Limits

- All authentication outcomes are selected simulations. No real credential UI, mail, session callback, recovery protocol, server validation or protected storage is integrated.
- A separate tab plus fresh in-memory fixtures is not proof of authenticated account switching or cache/key disposal in production.
- Profile, visibility, timezone and appearance preferences do not survive reload. Timezone affects a labeled example, not historical dates. English and IDR are the bounded prototype choices, not a final language/currency contract.
- The first-use study requires at least one initial mode; later Today settings can hide all modes. This is a prototype interaction choice, not a new product decision.
- Real data export/deletion and social discovery/following are visibly unavailable. No fake buttons promise those operations.
- Visual review moved the first-use link out of the phone header and balanced mode rows. No real-user design acceptance, native permission/IME check, field performance measurement or milestone completion is claimed.

## Delivery Gate: PASS for the P08 HTML slice

### Hard Gate

- R-02 PASS: new copy and comments contain no em dash.
- R-03 PASS: 192 size/text/palette/theme cases have no horizontal overflow. Controls use the existing 48px targets; short-screen forms scroll.
- R-17 PASS: all identities, availability results and records are explicitly sample fixtures, not product statistics.
- R-18 PASS: no testimonials or invented endorsements.
- R-23 PASS: the authorized profile/onboarding direction uses existing type/assets and no new identity image.
- R-24 PASS: You, first-use preview, pending-entry review and Intake links reach implemented destinations.
- R-25 PASS: 32 computed color pairings meet the stated text and essential-boundary thresholds.
- R-26 PASS: the interaction table records actual field updates, navigation, simulation outcomes and tab reset.
- R-27 PASS: empty first-use data, bootstrap/verification progress, failed outcomes and invalid input have visible feedback and a next action.
- R-28 N/A: no FAQ.
- R-32 PASS: native controls, Space, Escape and focus-return checks run; the new heading retains the shared focus indicator.
- R-33 PASS: feature behavior lives in source, not a file-patching helper.
- R-34 PASS: both palettes/themes hold the tested fields and drafts.
- R-35 PASS: Chromium ran the UI; tested controls perform the recorded actions and application error collections are empty.
- R-36 PASS: no credential-security, isolation, persistence, compliance or performance claim is invented.
- R-37 PASS: the established direction and app dials continue; the decision table explains their application.
- R-38 PASS: sample labels and tab-only retention stay visible. The email uses a reserved `.invalid` address.
- R-39 PASS: fields have native labels, controls have names/states and pointer affordances, and existing reduced-motion behavior remains. No new media or icon-only action.
- R-40 PASS: new script is deferred; no third-party request or unsized media. Web Vitals were not measured.

### Purpose-Gate

- R-01 PASS: date accent stays editorial; verification and failures use monochrome feedback.
- R-04 N/A: no new icons.
- R-06 PASS: existing DM Sans hierarchy identifies profile, step and fields without changing typeface.
- R-07 N/A: no patterned background.
- R-08 N/A: no decorative arrows.
- R-09 PASS: the sample/step labels provide context without capsules or fake status dots.
- R-10 N/A: no glass or blur.
- R-12 N/A: no new shadows.
- R-13 N/A: no glow.
- R-14 PASS: settings use rows and whitespace, not repeated feature cards.
- R-19 PASS: only the existing reduced-motion-aware dialog transition moves; no animated progress decoration.
- R-22 N/A: no illustration.

### Liveliness

- PASS: the existing Energy 1 / Rhythm 2 / Motion 2 dials are explicit and retained.
- PASS: the calm setup form and grouped profile/settings support those dials.
- PASS: Create sample account, the current form and the owner identity each provide a focal point in their screen context.
- PASS: whitespace separates identity, mode choices and account controls rather than adding nested boxes.
- PASS: the Warm date label is the deliberate accent; authentication outcomes remain neutral.
- PASS: the dated journal heading and single-font hierarchy connect You to the existing personal modes.
- PASS: the previously agreed Design Read was applied before implementation.

### Craftsmanship and quality locks

- C-1 PASS: the decision table gives each major visual choice a purpose.
- C-2 PASS: no unavailable real-account capability is disguised as a working action.
- C-3 PASS: sections support profile, setup or preferences, not a social dashboard template.
- C-4 PASS within tested scope: empty, failure, validation, theme and resized-draft cases pass; device limits remain explicit.
- C-5 PASS: fixtures are labeled and verification claims are limited to executed tests.
- R-05 PASS: narrow forms and wide profile/settings columns follow the task rather than a dashboard template.
- R-11 PASS: existing control/dialog radii remain; no pill-shaped identity decoration.
- R-15 PASS: actions say Edit profile, Review choices, or Reset sample session rather than generic marketing CTAs.
- R-16 PASS: copy states concrete behaviors and limits without promotional buzzwords.
- R-20 PASS: the journal typography and record-preserving mode choices keep the screen in the product’s visual language.
- R-21 PASS: System/Light/Dark remains a working choice mirrored by You.
- R-29 PASS: neutral colors and one editorial accent only.
- R-30 PASS: no third-party product layout or artwork was copied.
- R-31 PASS: palette, type, grouping, form width, assets and sample boundaries have written reasons.

Next prototype: P09 Circle, still as a bounded social UI study, not a public social release. M00-T09 and M02 retain their current status.
