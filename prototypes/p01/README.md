# P01–05: Today, Progress, Focus, Read and Intake

Open [index.html](index.html) from the checkout in a recent Chromium browser. No server or installation is needed. Use sample values only. Reload to discard changes. The timer is a foreground interaction study, not a background alarm.

Compare A (Zinc) and B (Warm Neutral) at the same width and theme. Change the palette mid-task to keep the same records. See the [design proposal](../../docs/cookbook/design-system.md#37-warm-neutral-with-monochrome-controls-m00-t09-proposal). This preview does not change production tokens.

1. Log 250 mL, then edit that entry to 300 mL. The total should move from 700 to 950 to 1,000 mL.
2. Start Focus. Visit Progress and return. Pause, resume or finish early. Completing a task is independent of the clock.
3. Add a sample expense. Reveal it through Modes > Money, close the dialog and reopen it. Amounts should be hidden again.
4. In You, leave only Read visible after finishing the session. Update the page. Restore the other modes and check that their entries remain.
5. Switch themes and resize. Check keyboard focus, dialog dismissal with Escape and legibility of the seven-day strip. Its strokes illustrate sample activity, not production contribution rules.

Local Chromium smoke checks covered horizontal page overflow on all three destinations and the Modes dialog at 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390, with both palettes, light and dark, and 16px and 32px root text. These checks do not establish screen reader, native text scaling, device, sync or M00-T09 acceptance. You only supports the mode visibility study.

## P02: Reading the calendar

Open Progress directly for the month, or use Today > View week for the seven days ending on the sample date. Compare Four lines and Shaded squares under Marks with All modes selected. The [calendar study](../../docs/cookbook/design-system.md#711-reading-the-activity-calendar) describes the proposed semantics. One mode contributes at most once a day. A single-mode filter shows presence only. The sample covers January 1 through October 12, 2026. Weeks run backwards in seven-day blocks from October 12, with a shorter first block.

- Compare October 6 (Focus and Intake) with October 8 (Read only). October 11 has a simulated pending Intake entry. No syncing occurs.
- Use the arrow keys within a wide grid. On narrow screens the grid is a preview. Use the date field or the day list. Select Year, open a month and use Back to year to restore the overview.
- Log more water on Today. The volume changes, but the day count does not increase. Hide Intake in You and verify that its history remains in Progress.

The local Chromium overflow check repeated the six viewport sizes, two root text sizes, two palettes and two themes above for Week, Month and Year (144 combinations). This is a layout check, not a readability or assistive technology sign-off.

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

## Assets

The page references the existing [DM Sans font and OFL](../../apps/mobile/assets/fonts/README.md) and crops the existing [Hugeicons Free Stroke Rounded fixture](../../apps/mobile/test/goldens/README.md) in CSS. Keep the [MIT notice](../../apps/mobile/test/goldens/HUGEICONS-LICENSE.txt) with the fixture. Recheck icon positions if the golden changes.
