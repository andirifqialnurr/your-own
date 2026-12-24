# P09 validation record

## Scope and direction

P09 is a local Circle UI study supporting M00-T09. M12/A0 moderation, M13 publication, production authorization and delivery remain unimplemented and unchecked. No Flutter/API source, token, dependency, provider or release setting changes.

Continue the journal direction at Energy 1 / Rhythm 2 / Motion 2. Use one reading column, fixed poster images and a discussion pane only where it fits. The owner authorized this prototype, not real social operations. Profiles A/B, their posts, approval outcomes and reactions are explicitly labeled fixtures, not real people or testimonials.

| Decision | Reason |
|---|---|
| Poster-led feed with whitespace between posts | Put the selected progress content before engagement controls without nesting another card around the poster. |
| Date accent and DM Sans | Connect Circle to the same dated journal language as Today and the posters. |
| Fixed reading width; discussion alongside on wide panes | Preserve poster legibility while keeping replies reachable. Narrow panes stack. |
| Collapsed viewer tools | Keep simulation controls from dominating the first phone viewport. |
| Shared primary-action slot for Choose a poster / Show new posts | Announce a queued arrival without inserting a new row above the reader. |
| Four-line/metric data stays in the selected snapshot | Circle receives the exact P07 image/text, not private source records. |
| Existing Hugeicons UserGroup glyph | Mark the new Circle destination using the licensed family already used by Flutter. |
| Four destinations reflow to two rows at large text | Keep navigation labels and targets usable on narrow screens. |
| Generic local references and notifications | Avoid copying source titles, private amounts or filesystem paths into references. |

## Executed checks

Environment: macOS, Node 22.23.4 and the installed Chromium headless shell 153.0.8010.12. No package or browser installation. This is not the pinned Node 24.18.0/full Windows lane, native device validation or hosted CI.

```bash
node prototypes/p01/tests/circle-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell"
```

A representative passing artifact folder is `your-own-p09-1PoaYj` in the host’s temporary directory. The checked-in test writes screenshots, application diagnostics and a downloaded own-post PNG. It uses actual mouse/key events, plus explicitly injected fixture arrivals/revocations to model asynchronous changes without moving the mouse or overwriting the system clipboard.

| Control or scenario | Observed result |
|---|---|
| Circle; Back to Today; return | Empty initial feed, correct active destination and retained finite feed state on return. No recommendations appear automatically. |
| Private save/export | Does not create a feed post. Only Review for Circle opens publication review. |
| Publication review | Exact P07 image/alt text, Followers default and explicit tab-only confirmation. A forced Public selection on a private profile is rejected in code as well as disabled in the UI. |
| Fail next publication; retry | Preserves the same preview/audience and creates one post only after retry. |
| Pending selected mode | Pending Intake samples block a selected Intake recap; pending Intake does not block a Read-only recap. |
| Changed source/profile | Invalidates the open confirmation and removes its old image. Existing posts remain snapshots; owners see a warning when their original preview is no longer current. |
| Viewer preview | Private posts appear to the simulated approved follower, not the other reader. Removing approval removes the affected content. Responses are disabled in viewer previews. |
| Profile visibility | Going Public does not widen an existing followers-only post. A new Public choice is explicit. Going Private narrows existing sample posts. |
| Own image export | An explicit warning precedes a real own-post PNG download. The file is 1080×1350. Other people’s cards offer no image download. |
| People search | Filters username/display name, handles no matches, and shows discovery fields without restricted posters. |
| Follow/request/cancel/approve/revoke | Public follow is direct. A private request alone does not reveal content. A separate simulated approval makes it available; revocation removes it. |
| Finite feed | Two records per batch, deliberate older-page action, a caught-up ending, no automatic infinite loading. Removing access does not fill its slot with an unseen older record. |
| Page failure | Keeps existing cards; Retry older posts loads the next batch. |
| New arrival | Leaves existing post IDs/order, scroll offset, selected card position, comment draft and keyboard focus unchanged. Show new posts inserts the queued records only when chosen. |
| Like/unlike; failed like | One toggled sample reaction, rollback on failure, no chronological reorder or personal calendar change. |
| Comment/retry | Failed submit retains the draft. Theme/resize retain it. Successful retry adds one comment. |
| Reply/edit/delete | One reply level only. Edits are plain text; deleting the root removes its sample replies. |
| Report post/comment | Requires a reason, retains it on a failed attempt, and stores only selected evidence in this tab. Receipts show type/reason, not private evidence or a fake moderation case ID. |
| Local share/copy | Uses only a `#circle-post=…` fragment. Clipboard-denial fallback selects the reference for manual copy. The successful operating-system clipboard path is not asserted by this test. |
| Local reference and notification opening | Rechecks the current model. Revoked/deleted targets show Post unavailable without stale image/alt text or a discussion draft. Notification previews are generic. |
| Block/unblock | Block removes the relationship and feed access. Unblock does not restore following; the user follows again intentionally. |
| Personal totals | Baseline Read, Intake, Money, task and Focus values stay identical after publication, reactions, reporting and deletion. |

The layout matrix covers empty Circle with viewer controls, publication review, people search and feed/discussion: six sizes × two root text sizes × two palettes × two themes = 192 cases. Sizes: 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390. Root text: 16px/32px. Assertions cover horizontal page/modal overflow, navigation-label fit and 48px navigation targets. Draft retention is checked separately. This is not native text scaling, screen-reader certification or system-keyboard testing.

A harness run retained as `your-own-p09-mcatuo` tried Unlike while the optimistic like was still pending and its button correctly disabled. Waiting for both the expected pressed state and re-enabled control fixes the test synchronization. The final test verifies settled like → unlike → like states; no state assertion was removed.

P07’s 144 poster cases, P08’s 192 profile/setup cases and the P06/inter-mode regression scripts were repeated. Syntax and documentation/link/whitespace checks ran. Passing application exception/log-error collections are empty. The retained macOS headless display-link diagnostic is not an application exception or device-rendering proof.

The palette is unchanged. The human skill’s contrast-checker functions verified 32 text, button and boundary pairs: minimum normal-text ratios Warm Light 4.59, Warm Dark 7.54, Zinc Light 7.03, Zinc Dark 11.99; required boundaries exceed 3:1. This does not certify every native control or rasterized glyph.

## Limits

- All fixture data, including the private sample, exists in the same client process. A closed variable, viewer flag, follow boolean or DOM removal is **not authorization or private delivery**. Do not use this model in production.
- Publication, follow outcomes, report submission, notifications and failures are local simulations. No user, operator, mail service, push service or social backend is contacted.
- Only the current actor writes comments. Multi-client concurrency, abuse controls, staff processing, appeals, real follower permissions and cache invalidation require separate implementation/evidence.
- Publication conservatively checks pending state across each selected mode, not a finalized source-revision/sync protocol. Snapshot ownership and author attribution are sample inputs, not verified identities.
- The caught-up boundary is the current local fixture visit. There is no durable server cursor or validated previous-visit algorithm. Six active own publications are a study limit, not an approved product limit or a total memory bound.
- Local references stop working after reload and do not work on another device. Copying them never grants access. App links, public web previews, native sharing, reposts and DMs are absent.
- Choosing another viewer intentionally clears discussion drafts. Revocation also clears the affected draft. Normal theme/resize and incoming queued posts preserve it.
- P01–P09 are available for owner review. Palette/token adoption, representative devices, A0 readiness and full M00-T09 acceptance remain open.

## Delivery Gate: PASS for the P09 HTML slice

### Hard Gate

- R-02 PASS: new copy/comments contain no em dash.
- R-03 PASS: 192 layout cases fit; four navigation labels fit at large text and use at least 48px height.
- R-17 PASS: fixture progress is marked Sample data; reaction and queue counts derive from tab actions, not invented adoption statistics.
- R-18 PASS: no testimonials, real-looking fictional people or avatars.
- R-23 PASS: the authorized Circle study reuses existing poster templates, font and licensed icon artwork.
- R-24 PASS: Circle, discussions, people search, poster choice and local references reach implemented views.
- R-25 PASS: unchanged palette pairings meet the computed text/boundary thresholds.
- R-26 PASS: the interaction table records actual local state changes and a real PNG download; no pretend remote submission.
- R-27 PASS: empty, preparing, failed/retry, pending, blocked and unavailable states have visible text and next actions.
- R-28 N/A: no FAQ.
- R-32 PASS: native controls, Escape/focus handling and keyboard access retain the shared focus styles. Arrival preserves the focused draft.
- R-33 PASS: feature edits are in source, not a patching script.
- R-34 PASS: both palettes/themes and fixed poster variants hold their tested layouts.
- R-35 PASS: Chromium ran the page and interactions; final application error collections are empty.
- R-36 PASS: no claim of secure authorization, delivered reports, connected users, verified progress or performance.
- R-37 PASS: journal direction and Energy 1 / Rhythm 2 / Motion 2 were stated before implementation.
- R-38 PASS: fixture identities and local outcomes are explicit; empty feeds are not filled with disguised recommendations.
- R-39 PASS: visible field labels, named actions, semantic images/alt text, meaningful disabled states and reduced-motion behavior remain. No icon-only engagement controls.
- R-40 PASS: deferred scripts, fixed image dimensions, eager first poster and lazy later posters, no third-party script. Web Vitals were not measured.

### Purpose-Gate

- R-01 PASS: a sparse date accent, not colors that score activity or engagement.
- R-04 PASS: the UserGroup glyph identifies Circle and matches the existing semantic Flutter alias.
- R-06 PASS: DM Sans keeps the single-font journal hierarchy; poster figures remain the focal content.
- R-07 N/A: no decorative background pattern.
- R-08 N/A: no decorative arrows.
- R-09 PASS: audience/sample labels carry real model context without capsules or pulsing dots.
- R-10 N/A: no blur/glass.
- R-12 N/A: no new shadow elevation.
- R-13 N/A: no glow.
- R-14 PASS: one poster per article with whitespace, not repeated feature-card decoration.
- R-19 PASS: existing dialog transition only, with reduced motion; no animated feed, confetti or autoplay.
- R-22 N/A: no illustration.

### Liveliness

- PASS: dials are explicit and retained.
- PASS: quiet controls and an asymmetric feed/discussion composition follow the dials.
- PASS: the poster leads; engagement controls follow it.
- PASS: spacing separates publication time, activity period and discussion rather than adding nested surfaces.
- PASS: the date is the deliberate accent; reactions remain monochrome.
- PASS: dated headings, DM Sans and the same poster compositions connect Circle to the personal journal.
- PASS: the Design Read preceded implementation.

### Craftsmanship and quality locks

- C-1 PASS: the decision table states the purpose of major visual choices.
- C-2 PASS: every offered action changes the local model or reaches a real view/file; absent production operations are not disguised.
- C-3 PASS: the structure supports a short visit and a return to tracking rather than engagement ranking.
- C-4 PASS within tested scope: empty, failure, revocation, theme, resize and queued-arrival cases pass; native/server limits remain explicit.
- C-5 PASS: sample data and test outcomes are labeled; no fabricated customer or security claim.
- R-05 PASS: a reading column and optional discussion pane, not a dashboard template or recommendation grid.
- R-11 PASS: existing control/dialog radii; the poster has no extra nested card shell.
- R-15 PASS: actions name their effect, such as Load older posts and Store sample report.
- R-16 PASS: copy describes concrete operations and limits without promotional buzzwords.
- R-20 PASS: the journal’s actual output, periods and units provide identity instead of generic social metrics.
- R-21 PASS: System/Light/Dark stays selectable; a published sample image keeps its explicit variant.
- R-29 PASS: neutral roles and one editorial accent.
- R-30 PASS: no third-party social interface or artwork copied.
- R-31 PASS: layout, type, spacing, icon choice, fixture labels and reference boundaries have written reasons.

Next: owner-led visual review across P01–P09 and selection of the design direction before changing production Flutter tokens or marking M00-T09 verified.
