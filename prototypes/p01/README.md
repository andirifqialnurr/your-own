# P01 and P02: Today and Progress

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

The page references the existing [DM Sans font and OFL](../../apps/mobile/assets/fonts/README.md) and crops the existing [Hugeicons Free Stroke Rounded fixture](../../apps/mobile/test/goldens/README.md) in CSS. Keep the [MIT notice](../../apps/mobile/test/goldens/HUGEICONS-LICENSE.txt) with the fixture. Recheck icon positions if the golden changes.
