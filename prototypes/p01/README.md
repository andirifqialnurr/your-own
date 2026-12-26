# P01–09: Personal journal prototype

Open [index.html](index.html) from the checkout in a recent Chromium browser. No server or installation is needed. Use sample values only. Reload to discard changes. The timer is a foreground interaction study, not a background alarm.

Compare A (Zinc) and B (Warm Neutral) at the same width and theme. Change the palette mid-task to keep the same records. See the [design proposal](../../docs/cookbook/design-system.md#37-warm-neutral-with-monochrome-controls-m00-t09-proposal). This preview does not change production tokens. Start the [Today/Progress owner-review packet](review/README.md) for eight same-data comparison screenshots, a recommendation and the decisions still awaiting your answer. See [P01/P02 technical evidence](P01-P02-VALIDATION.md) for the focused review checks and remaining gates.

1. Log 250 mL, then edit that entry to 300 mL. The total should move from 700 to 950 to 1,000 mL.
2. Start Focus. Visit Progress and return. Pause, resume or finish early. Completing a task is independent of the clock.
3. Choose Add transaction and enter a sample expense. Reveal it through Modes > Money > Show amounts. Return to Today and reopen Money. Amounts should be hidden again.
4. In You, leave only Read visible after finishing the session. Update the page. Restore the other modes and check that their entries remain.
5. Switch themes and resize. Check keyboard focus, dialog dismissal with Escape and legibility of the seven-day strip. Its strokes illustrate sample activity, not production contribution rules.

Local Chromium smoke checks covered horizontal page overflow on all three destinations and the Modes dialog at 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390, with both palettes, light and dark, and 16px and 32px root text. These checks do not establish screen reader, native text scaling, device, sync or M00-T09 acceptance. You now includes the P08 profile/settings study described below.

## P02: Reading the calendar

Open Progress directly for the month, or use Today > View week for the seven days ending on the sample date. Compare Four lines and Shaded squares under Marks with All modes selected. The [calendar study](../../docs/cookbook/design-system.md#711-reading-the-activity-calendar) describes the proposed semantics. One mode contributes at most once a day. A single-mode filter shows presence only. The sample covers January 1 through October 12, 2026. Weeks run backwards in seven-day blocks from October 12, with a shorter first block.

- Compare October 6 (Focus and Intake) with October 8 (Read only). October 11 has a simulated pending Intake entry. No syncing occurs.
- Use the arrow keys within a wide grid. On narrow screens the grid is a preview. Use the date field or the day list. Select Year, open a month and use Back to year to restore the overview.
- Log more water on Today. The volume changes, but the day count does not increase. Hide Intake in You and verify that its history remains in Progress.

The local Chromium overflow check repeated the six viewport sizes, two root text sizes, two palettes and two themes above for Week, Month and Year (144 combinations). This is a layout check, not a readability or assistive technology sign-off.

Run the focused Today/Progress checks with an already-installed browser:

```bash
node prototypes/p01/tests/today-progress-smoke.mjs "/path/to/chrome-headless-shell"
```

Add `--snapshots` to regenerate the eight review PNGs after the 336 layout/interaction cases pass. System scheme, reduced motion, compact-grid keyboard focus, corrections and unchanged hidden-mode history are checked separately from human comprehension.

## P03: Focus and tasks

Open Modes > Focus or All tasks and sessions. Today and Focus share one timer. Use only fictional task titles, labels and notes.

1. Set a one-minute Pomodoro. Leave its task blank or start from a task. Pause and resume. Go back to Today, log water, then leave a page update open until the timer finishes. The page draft should keep focus. A break needs an explicit start. The fourth completed Pomodoro offers a long break.
2. Compare an interrupted countdown with a completed stopwatch. Time in either saved record contributes to focused time, but only completed sessions increase the completion count. Discard requires confirmation. Durations are recorded in whole seconds. Pauses and breaks do not count.
3. Change a task’s due date independently of Show on Today. Check Upcoming and Overdue against October 12, 2026. Completing a task never ends its timer. Deleting a task removes its association, not the session. Expand Session history to change a label, task or private note, or delete a session.

Local Chromium checks used a temporary clock offset for countdown, break and stopwatch transitions, and a real-time pause check. The 48 P01 display combinations were repeated for active Focus and the task editor. Session metadata, deletion, filters and narrow setup were checked separately. This [interaction study](../../docs/cookbook/design-system.md#722-focus-tasks-and-timer) stays on one simulated day. It does not test restart recovery, midnight splitting, alerts, device conflicts, persistence or native accessibility.

## P04: Bookshelf and reading history

Open Modes > Read or Today > Bookshelf. Each Reading title also has its own Update page action on Today. The book titles and authors identify real works; the positions, dates and edition lengths are synthetic. No catalog or cover service is involved.

1. Update The Wind in the Willows from 40 to 58. Progress on October 12 should show 18 pages advanced. In Bookshelf, edit the October 12 entry to 55. Expect 15 pages, not 33. The other book stays at 32. A book with no total has no percentage and can still be marked finished.
2. For The Adventures of Sherlock Holmes, try 321, then 320. The first value is outside the sample edition. The second saves the position but leaves completion to you. Choose Keep reading to leave the book on Today.
3. Add a book with a private note. Check that Today and Progress omit the note. Add a dated position between two entries and check both days. The preview keeps positions in nondecreasing order, using entry order for same-day ties. Edit the original entry to correct a mistake. Removing a book removes its contributions.
4. Leave either goal blank to disable it. The seven-day reading summary uses October 6–12, matching the Today strip. Dates in this preview are limited to January 1 through October 12, 2026. A finish without a specified date uses the sample day.

Local Chromium checks covered the correction, known maximum, explicit completion, backdated entries, deletion, note visibility, goal display and preserving an open page draft across the 48 P01 display combinations. The [Read study](../../docs/cookbook/design-system.md#723-read-bookshelf-and-page-updates) does not validate persistence, multi-device conflicts, screen readers or native layouts.

## P05: Water and coffee

Open Modes > Intake or Today > Intake history. The sample day starts with 700 mL. Quick actions use 14:30 on the selected sample date. Choose Edit to change the time or move an entry to another date.

1. Log 250 mL and correct it to 200 mL. The total moves from 700 to 950 to 900 mL. Move that record to October 8. Expect 700 mL on October 12 and 200 mL on October 8. Delete it and check that the October 8 Intake mark disappears.
2. Change the preset and optional target under Preset and target. Clear the preset for manual entry. Targets apply from the selected date until the next target change. The meter stops at the target while the total continues to show the recorded amount.
3. Switch between mL and US fl oz. This sample stores whole microlitres and rounds display values to three decimals. It does not establish a production conversion contract. Coffee cups and espresso shots have separate totals. Notes appear only in the private entry list.
4. Open Test a sample save and choose Fail once. Retry the same entry without changing the amount. Try No sync reply, then Simulate sync. Neither action should duplicate the entry. Water reminders only preview times within a single day. Pause or turn off the preview without changing records.

Local Chromium checks covered correction, deletion, day changes, coffee-only activity, target dates, ten unit round trips, simulated failures and retries, a running Focus timer, reminder controls and a water draft across the 48 P01 display combinations. The [Intake study](../../docs/cookbook/design-system.md#721-today-and-intake-study) uses in-memory records. No real notifications, offline storage, remote sync, conflicting devices or native accessibility checks are included.

### Repeatable P03–P05 and hierarchy review

The [daily-modes owner packet](review/daily-modes.md) compares the existing Today panel with a **quiet-idle variant**, now selected as the HTML default in [Decision 0038](../../docs/cookbook/decisions/0038-quiet-idle-and-review-batch.md), and captures Focus, Read and Intake in both themes. `?today-layout=panel` retains the historical comparison; `?today-layout=quiet` explicitly selects the default without saving a preference. Flutter tokens and native adoption are unchanged.

```bash
node prototypes/p01/tests/modes-review-smoke.mjs "/path/to/chrome-headless-shell"
```

Add `--snapshots` to regenerate its thirteen named PNGs after 384 layout cases and the declared interactions pass. The [validation record](P03-P05-VALIDATION.md) distinguishes test-only clock transitions from actual foreground screenshots, native/device proof and owner observations. It also records the hidden-Focus detail fix, minimum task Edit target and accurate book-removal warning.

### Mutation focus return

The [focus-return record](FOCUS-RETURN-VALIDATION.md) covers rebuilt Focus task/session and Money account/transaction/goal controls, empty-list fallbacks and native keyboard continuation. It is not a screen-reader/native-device certification.

```bash
node prototypes/p01/tests/focus-return-smoke.mjs "/path/to/chrome-headless-shell"
```

## P06: Money records and plans

Open Modes > Money. Use only synthetic data. This [Money study](../../docs/cookbook/design-system.md#724-money-records-and-plans) starts after setup with two sample accounts and whole rupiah (IDR, zero decimal places). Amount fields accept digits without separators. The preview uses `BigInt` for ledger arithmetic. It neither selects a production default currency nor connects to a bank.

1. Reveal amounts. Start with Cash Rp500,000 and Bank Rp1,000,000. Transfer Rp200,000 from Bank to Cash. Expect Cash Rp700,000 and Bank Rp800,000, with combined balances still Rp1,500,000 and zero income and expenses. Edit or delete the transfer from either account’s filtered history. Both views should change together.
2. Select an account to rename, archive or adjust it. Opening balances and adjustments stay out of income and expenses. Archived balances remain in the total. Keep at least one active account. An expense above the recorded balance needs a second confirmation.
3. Choose a report month. Filters affect the transaction list, not monthly totals. Save a plan with an income reference, expense budgets and planned savings. Copy it to the next month, then confirm the new draft. Only Mark as reviewed adds a plan activity to Progress on the sample day.
4. Add a savings goal. Record a contribution and check that the account total stays unchanged. Edit the contribution or record a withdrawal. The dated history must never go below zero. Savings are not reserved funds.
5. Under Test a sample transaction, choose Fail once or No sync reply. With the latter, check the pending transfer in both accounts. Simulate retry clears the status without adding another row. This does not exercise real storage or networking.

Local Chromium smoke checks covered the transfer example, corrections, filtering, account adjustments and archiving, an over-balance warning, plan copy and review, goal history, a large integer beyond JavaScript’s safe Number range, failed saves and retries. The 48 P01 display combinations were checked for horizontal overflow and preservation of a masked overview with an open transaction draft. Masking is a display preference, not encryption. It does not hide what you type in the editor or redact names. Device, screen-reader, multi-device conflict and production accounting validation remain open.

The later [Money/poster owner packet](review/money-and-posters.md) and [new validation record](P06-P07-VALIDATION.md) add a checked-in repeatable test, replacing reliance on the missing temporary helper for its covered cases:

```bash
node prototypes/p01/tests/money-review-smoke.mjs "/path/to/chrome-headless-shell"
```

Add `--snapshots` to regenerate the twelve Money/poster review PNGs after its 144 layout cases, ledger/planning interactions and six real PNG/JSON export pairs pass. These are browser/fixture checks, not native iPad or full M07 acceptance.

## P07: Private progress posters

Open Progress > Create recap. Nothing here publishes a post. [The poster study](../../docs/cookbook/design-system.md#811-choosing-what-goes-on-a-poster) remains a proposal, not an approved template catalog or M08 implementation.

- **Single entry:** choose an existing Focus session/task, reading update/finished book, or savings progress. Task titles and goal names start omitted. Private notes and source Money amounts are not offered.
- **Period recap:** choose a day, week or month and up to six fields. Start with the Read group to use the existing sample page history. Dates of activity enter the snapshot only when explicitly enabled for a weekly recap. Money offers logging-day counts, not account totals.
- **Monthly plan:** first save a plan in Money. Select categories and choose whether percentages use all planned allocations or the selected subset. Planned savings remain separate from expense budgets. Percentages round down to one decimal place.

Choose the author label, optional reflection, poster palette and Light/Dark variant. Prepare preview creates one selected-field snapshot, a PNG and matching accessible text. Changing a selected field or its source invalidates the current preview; saved snapshots stay unchanged. App themes and viewport changes do not recolor or resize the chosen export. Overflow gets an error rather than clipped text.

Save in this tab retains up to six snapshots until reload. Export files opens an external-copy warning followed by separate PNG, text and selected-snapshot JSON download links. The candidate export size is 1080×1350, independent of viewport and DPR. It is not a final product dimension. This browser study does not validate native sharing, protected local storage, server authorization or publication.

Run the repeatable browser check with an already-installed Chromium headless executable:

```bash
node prototypes/p01/tests/poster-smoke.mjs "/path/to/chrome-headless-shell"
```

No browser or package is installed. The test writes sample downloads, screenshots and diagnostics to its own temporary folder. See [P07 validation and Delivery Gate](P07-VALIDATION.md) for the tested controls, privacy comparisons, environment, earlier harness failures and remaining limits.

## P08: Profile and first use

Open You for the existing sample profile. Edit its name, username, visibility or optional bio. Profile preview includes only the profile fields, and omits the bio until you explicitly include it. It never contains journal records. Appearance mirrors the header theme control. Water units change the Intake display without rewriting quantities. The timezone control changes a labeled sample clock; fixed activity dates do not move.

Choose You > Account and data > First-use preview in a new tab for an empty journal. The populated tab stays unchanged. This is a visual simulation, not a second real account or a guest-access implementation.

1. Try the restore-failure preview or sign-in outcomes. Recovery uses a fixed `demo@example.invalid` identity and collects no password. No email or reset request leaves the browser.
2. Simulate an expired verification link, resend a sample link, then continue. Enter a fictional display name and username. `taken_example` is the deliberately unavailable fixture. The 3–24-character username check is a prototype rule, not a finalized server contract.
3. Choose Read only, pause setup, then resume. Keep the Private default and open Today without adding friends, goals or granting permissions. The empty bookshelf offers Add book. No old sample books, tasks or Money accounts are seeded into this tab.
4. Enable Money later. The prototype asks for explicit currency selection before showing it, including access from the poster composer. Only whole-rupiah IDR is implemented. Add an account before the first transaction; the account editor returns to that transaction draft. Monetary records lock the currency.
5. Review pending sample entries before ending a sample session. Resolve their simulated sync states, then explicitly confirm a reset. This reloads an empty first-use preview and discards only that tab’s records and drafts. It is not real sign-out, account deletion or a retention policy.

All profile/setup preferences are tab-only and reset on reload. Real credential UI, email delivery, session restoration, encrypted storage, personal-data export/deletion, native permissions and social operations remain outside this study. The [design proposal](../../docs/cookbook/design-system.md#63-identity-onboarding-and-settings-compositions) and M02/M00 gates are unchanged.

```bash
node prototypes/p01/tests/profile-smoke.mjs "/path/to/chrome-headless-shell"
```

The test uses an already-installed browser, opens two isolated sample tabs and writes its screenshots/diagnostics to a temporary directory. See [P08 validation and Delivery Gate](P08-VALIDATION.md) for the 192 layout cases, interaction record and limits.

### Empty all-mode journal and first records

The [first-record validation](FIRST-RECORD-VALIDATION.md) starts a separate synthetic first-use tab, explicitly chooses all four modes/IDR, checks empty views, then records the first task/session, book/page, water and manual account/expense. Its 432 layout cases complement P08's existing Read-only and Money-enable flows; they do not implement auth or durable storage.

```bash
node prototypes/p01/tests/first-record-smoke.mjs "/path/to/chrome-headless-shell"
```

## P09: A short visit to Circle

Open Circle for an empty, tab-only social study. It does not enable production social features or contact anyone. The [Circle proposal](../../docs/cookbook/design-system.md#821-a-short-visit-to-circle), M13 and the A0 moderation gate remain unchanged. Reposts and messages are not included.

1. From Progress, prepare a poster. Private save/export does not create a post. Choose Review for Circle (sample), inspect the exact image/text, then explicitly Publish to this tab. Followers is the default even for a public sample profile. A private profile cannot choose Public. The simulation conservatively requires no pending sample changes in any selected mode.
2. Compare the Me, follower and other-reader contexts under Viewer preview. Remove follower approval to test revocation. Changing You to Public never widens an existing followers-only post. Changing it to Private narrows existing sample posts; changing back does not automatically widen them.
3. Use Find sample people to filter two explicitly fictional profiles. Public A can be followed directly. Private B requires a request and a separate simulated approval under Test sample social states. Requests alone reveal no poster. Load a sample following feed is an explicit fixture action, not recommendations filling an empty feed.
4. Read a two-post batch. Load older posts deliberately. Simulate a new post while a discussion draft is open: it waits behind Show new posts instead of shifting the current feed. Likes and comments never rank posts or change the personal calendar.
5. Try failures for likes, comments, publication, paging or reports. Failed comments keep their draft while access remains. A reply has one level; own comments can be edited/deleted. Access loss clears the affected discussion and its draft.
6. Share a local reference, such as `#circle-post=sample-a1`. It contains no filesystem path, grants no access and is not portable to another tab/device. The clipboard can fall back to manual selection. Only your own snapshot offers a PNG download, with an external-copy warning.
7. Report a selected post/comment to a local receipt, then block a sample profile. No operator receives the report. Blocking removes the follow relationship; unblocking does not restore it. Notifications contain generic references and recheck simulated access when opened.

All fixtures live in the same JavaScript process. Viewer flags and DOM removal are **not authorization** and are not safe substitutes for server checks or private-media delivery. Source changes leave published sample snapshots unchanged, with an owner warning when their original preview is no longer current. Real accounts, publication, moderation, push, app links and secure cache invalidation remain unimplemented.

```bash
node prototypes/p01/tests/circle-smoke.mjs "/path/to/chrome-headless-shell"
```

The test writes sample screenshots and an own-post PNG download to its temporary directory. It also exercises privacy projections, 192 layout cases and unchanged personal totals. See [P09 validation and Delivery Gate](P09-VALIDATION.md). P01–P09 are now available for visual review; they are not nine completed production features or M00-T09 acceptance.

## After this prototype batch

The [Flutter appearance packet](../../docs/cookbook/flutter-appearance-adoption.md) records actual token/theme/component gaps and a proposed theme-only follow-up. It does not port these HTML modules or change production defaults. Decision 0038's four-task batch stops after that review.

## Assets

The page references the existing [DM Sans font and OFL](../../apps/mobile/assets/fonts/README.md) and crops the existing [Hugeicons Free Stroke Rounded fixture](../../apps/mobile/test/goldens/README.md) in CSS. Keep the [MIT notice](../../apps/mobile/test/goldens/HUGEICONS-LICENSE.txt) with the fixture. Recheck icon positions if the golden changes.
