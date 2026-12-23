# P01–03: Today, Progress and Focus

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

## Assets

The page references the existing [DM Sans font and OFL](../../apps/mobile/assets/fonts/README.md) and crops the existing [Hugeicons Free Stroke Rounded fixture](../../apps/mobile/test/goldens/README.md) in CSS. Keep the [MIT notice](../../apps/mobile/test/goldens/HUGEICONS-LICENSE.txt) with the fixture. Recheck icon positions if the golden changes.
