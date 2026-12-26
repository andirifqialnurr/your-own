# Daily modes and Today hierarchy review evidence

## Scope and status

M00-T09 support for P03 Focus, P04 Read, P05 Intake and an opt-in Today hierarchy comparison. [Decision 0037](../../docs/cookbook/decisions/0037-journal-visual-direction.md) selects Warm Neutral + Four Lines as direction only. The [daily-modes packet](review/daily-modes.md) proposed quiet idle at this checkpoint. The later [Decision 0038](../../docs/cookbook/decisions/0038-quiet-idle-and-review-batch.md) selects it for the HTML default only; it does not supply participant/native evidence.

Continue Personal Productivity Journal, Energy 1 / Rhythm 2 / Motion 2. Reduce idle visual weight only in the explicitly opened trial, preserve an active timer's prominence, and retain dated text-led history. No Flutter/API/token, dependency, provider, real-data or milestone checkbox changes.

## Changes and reasons

| Change | Reason and limit |
|---|---|
| Focus title/label omitted when its mode is hidden | Keep a running/paused session operable without showing the task details the owner chose to hide. Records and the association remain intact; showing the mode restores the details. This is display behavior, not authorization. |
| Focus-page buttons get the existing 48px minimum width | The short task Edit action measured just under the project's 48px minimum. Keep its action and semantics; enlarge only the hit area. |
| Quiet-idle query trial | `?today-layout=quiet` removes the idle Today timer surface/padding. Active/paused panels and the Focus overview are unchanged. No query, `panel` or an unrecognized value retains the current panel baseline. This is not a saved preference. |
| Book-removal confirmation | Replace the obsolete claim that no published snapshots exist. The P09 study now permits posts; deletion must not promise recall of separate saved/post/download copies. No deletion logic changes. |
| Native pointer move in the shared browser helper | Remove incidental hover from review captures through actual input, not by suppressing CSS or retouching images. |

## Command and environment

```bash
node prototypes/p01/tests/modes-review-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell" --snapshots
```

Observed macOS, Node 22.23.4 and installed Chromium headless shell 153.0.8010.12. Repository Node pin is 24.18.0. No browser/package installation or app server. This direct browser lane is not full pinned-host, native or hosted-CI verification.

The passing capture checkpoint is `your-own-modes-review-GjNZTo` in the host temporary directory. The final repeat `your-own-modes-review-BHQQiH` also verifies normal `index.html` still selects panel and the explicit query selects quiet; it passes without rewriting the committed capture set. The checked-in test replaces reliance on the historical temporary P03–P05 helpers for its declared cases. Output includes diagnostics and `hierarchy-evidence.json`. Thirteen PNGs are written into `review/` only with `--snapshots` and after all assertions pass. Otherwise outputs stay temporary.

## Actual interaction record

| Action | Observed result |
|---|---|
| Start task-associated stopwatch; pause/resume | Shared timer continues the same session. A test-only ten-second offset while paused leaves the displayed value unchanged; resume works. |
| Hide/show Focus | Controls remain accessible while paused. Task title and label disappear from Today, then return when shown; no record or task is deleted. |
| Focus overview and task draft | Layouts fit; the draft's title/private note survive resize and theme changes. |
| Discard | Requires the second confirmation and records no focus time. |
| Initial timer setup | Actual displayed defaults are 25 / 5 / 15 minutes. The test deliberately changes only focus length to one minute. |
| Countdown completion over a Read draft | The entered page value and keyboard focus survive. No break or next interval starts automatically. |
| Four completed countdowns | Each records exactly 60 seconds in the synthetic clock scenario. A short break is offered after the first; the fourth offers the long break. |
| Start/end a short and a long break | Neither adds focus seconds or completed work sessions. |
| Completed stopwatch save | Adds exactly the paused displayed seconds, excluding another ten-second paused clock offset. Session count increases once. |
| Session metadata edit/delete | Note editing is available with no duration-number field. Deletion restores the preceding totals. Private session memo stays out of Progress detail. |
| Interrupted countdown save | Adds its recorded focused seconds but not a completed-session count; deletion restores prior totals. |
| Task due date versus Today membership | A future-due task can remain off Today, then be pinned independently. Private task note stays off Today. |
| Complete/reopen/delete a task during a session | Completion does not end the timer. Deleting the task clears association/title without ending the session; discard still works. |
| Read 40 → 58, correction to 55 | Recalculates today's advance 18 → 15 instead of adding duplicate progress. |
| Known total 321 / 320 | Rejects 321; saves 320 separately from the completion decision. Keep reading does not finish; explicit completion does. |
| Unknown total and backdated history | No fabricated percentage. Inserting/correcting/deleting an intermediate position recalculates later deltas; removing the sample book removes its contribution. |
| Book-removal warning | Actual dialog names separate copies that cannot be recalled; it no longer claims no posts exist. This test removes an unpublished sample book, not a server-owned publication. |
| Intake failed save/retry | Retains the previous 700 mL total on failure; retry creates one 250 mL entry, total 950 mL. |
| Water correction/date move/delete | Moves a corrected 200 mL entry to October 8, restores today's 700 mL and removes that date's mark when deleted. |
| No reply / simulated sync | Clears the fixture's pending status without adding another entry. No real network guarantee. |
| Coffee and unit round trips | One cup and one shot stay separate from water. Ten mL → US fl oz → mL loops retain the 950 mL water total. |
| Optional effective-dated target | The test's 800 mL target applies on October 12, not October 11. Bar caps at 800 while the label truthfully shows 950. This is not medical guidance. |
| Reminder preview | Produces 09:00/11:00/13:00/15:00, pauses, then turns off. No notification is sent. |
| A/B Today captures | Same serialized tasks and Read/Intake/Money records. Quiet idle has a smaller measured group at 390×844; the phase message, actions and order remain. |
| Trial with paused work | Keeps the full timer panel and controls; only idle appearance differs. |

## Layout and capture coverage

384 cases = eight states × six windows × two root text sizes × two palettes × two explicit themes. States: paused Today in the trial, paused Focus overview, task editor, Read shelf/detail, reading-page editor, Intake overview, water editor and idle Today in the trial. Windows: 320×568, 390×844, 700×900, 900×800, 1250×900, 844×390. Root text: 16px/32px. Palettes: Warm/Zinc; themes: Light/Dark.

Checks cover page/modal horizontal fit, navigation-label fit/48px height and rendered active-page buttons at least 48×48 outside a modal. Draft values are checked separately. Existing labels, focus styles, control meanings and reduced-motion rules remain; no native keyboard inset or screen-reader certification follows.

Thirteen actual captures use Warm, 16px root text and DPR 1. Phone-shaped captures are 390×844; wide views are 1250×900. No iPhone/iPad claim. The script reloads away its test clock before capturing panel/quiet baselines and a freshly paused foreground session. Font/sprite decoding and a neutral native pointer position precede capture. No screenshot is fabricated or retouched.

**Clock limit:** transition tests override `performance.now` only in the disposable browser page. Native interval callbacks still run. This tests arithmetic, state transitions and draft preservation, not real elapsed-minute endurance, verified attention, background execution, device restart or an accepted timer protocol. Production/prototype clock code is not replaced with a fake clock.

## Findings, failures and scope limits

- `your-own-modes-review-m0l4g7` reproduced the hidden-Focus title/label display failure. The existing controls and records were retained; only attached text display is changed.
- `your-own-modes-review-CYMiOu` failed the 48px target check; diagnostics show task Edit controls at 47.765625px width. This is below the project's 48px target, not a claim that it is below WCAG's 44px convention. The Focus-only rule fixes it without enlarging compact calendar cells.
- Copy inspection found the pre-P09 book-removal claim obsolete. The new dialog warning is clicked/asserted, but this does not prove server publication lifecycle behavior.
- Human first-click choices, clarity, comprehension, the panel/quiet decision, mode-layout approval and actual device behavior remain Not observed / Pending as applicable. The preferred palette/calendar direction remains selected; the new trial is not accepted by implication.
- No restored account, durable storage, failed remote-load/sync protocol, concurrent-device conflict, local-midnight split, alerts, real notifications, medical target recommendation, secure retention or production auth/privacy result is supplied.
- Shared regressions pass again: Today/Progress 336 cases (`your-own-today-progress-OIqG8y`), Money/poster 144 (`your-own-money-review-yGWIXD`), P07 144 (`your-own-p07-7Ec2iB`), P08 192 (`your-own-p08-oD1ifS`) and P09 192 (`your-own-p09-0cFkPj`). Application error collections are empty. These are not complete M04/M05/M06/M08 or M00-T09 acceptance.
- The combined command reached a documentation-only failure after all browser/syntax gates passed: the link checker treated `index.html?today-layout=…` as a literal missing filename. The guide now links the existing base file and states the query-address instructions separately. No checker, URL behavior or assertion is weakened.

## Scoped Delivery Gate: PASS for daily-mode review and bounded prototype fixes

| Item | Evidence |
|---|---|
| R-02 / R-15 / R-16 | New copy names actual operations and limits without em dash, buzzwords or fabricated benefit claims. |
| R-03 / R-32 / C-4 | 384 settled layouts, minimum buttons, retained drafts and native Escape. Hidden-mode controls remain reachable; native keyboard/screen-reader questions stay open. |
| R-17 / R-18 / R-36 / R-38 / C-5 | Synthetic records are labeled. Clock simulation, actual captures, source metadata and missing human observations are distinguished. No invented person, testimonial or verified-attention claim. |
| R-23 / R-04 / R-06 | Existing font, licensed semantic sprite and real UI only. No new logo, avatar, illustration or font family. |
| R-24 / R-26 / C-2 | Mode/draft/history/target/reminder actions and guide links have observed effects. Static PNGs are labeled captures. The guide links the real base prototype and gives the query-address instructions; the browser test opens both variants directly. |
| R-25 / R-34 | No new color roles. Existing common-role contrast checks apply in both themes; quiet headings use the canvas pairing rather than leaving a panel-colored patch. No raster/native/whole-app WCAG certification. |
| R-27 | Invalid page, empty/filter behavior, failed save, retry, pending and explicit confirmation states remain. Unimplemented restoration/remote error paths are not simulated into a readiness claim. |
| R-33 / R-35 | Direct source edits, actual browser controls and diagnostics, persistent repeatable test and retained failures. No source/CSS rewriting script. |
| R-37 / Liveliness / R-31 / C-1 / C-3 | Dials stay 1/2/2; the quiet proposal reduces idle weight while preserving active focus and date motif. Panel remains default pending owner choice. |
| R-39 / R-40 | Existing native controls, names, focus/hover/disabled/reduced-motion rules remain; target enlarges without new interaction roles. No third-party script or new app media. Web Vitals not measured. |
| Human/UI/mobile/copy checklists | Scope-specific layout, truthful-copy, draft and display checks pass. Device, assistive-tech and participant results are explicitly not inferred. |

Other Purpose-Gate/Quality Locks remain outside this bounded edit: no palette, typography scale, shell/navigation, new cards/charts, glow/shadow or animation redesign. The quiet variant removes a surface only when inactive; it does not approve a new production component system.

Subsequent checkpoint: Decision 0038 selects quiet idle as the HTML default and retains the panel comparison. Historical default/choice assertions above describe this review's earlier checkpoint, not the current default. Remaining human/native observations and any Flutter/token adoption require their own evidence/scope; M00-T09 remains unchecked.
