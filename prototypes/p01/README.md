# P01: Today comparison

Open [index.html](index.html) from the checkout in a recent Chromium browser. No server or installation is needed. Use sample values only. Reload to discard changes. The timer is a foreground interaction study, not a background alarm.

Compare A (Zinc) and B (Warm Neutral) at the same width and theme. Change the palette mid-task to keep the same records. See the [design proposal](../../docs/cookbook/design-system.md#37-warm-neutral-with-monochrome-controls-m00-t09-proposal). This preview does not change production tokens.

1. Log 250 mL, then edit that entry to 300 mL. The total should move from 700 to 950 to 1,000 mL.
2. Start Focus. Visit Progress and return. Pause, resume or finish early. Completing a task is independent of the clock.
3. Add a sample expense. Reveal it through Modes > Money, close the dialog and reopen it. Amounts should be hidden again.
4. In You, leave only Read visible after finishing the session. Update the page. Restore the other modes and check that their entries remain.
5. Switch themes and resize. Check keyboard focus, dialog dismissal with Escape and legibility of the seven-day strip. Its strokes illustrate sample activity, not production contribution rules.

Local Chromium smoke checks covered horizontal page overflow on all three destinations and the Modes dialog at 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390, with both palettes, light and dark, and 16px and 32px root text. These checks do not establish screen reader, native text scaling, device, sync or M00-T09 acceptance. Progress and You only support this study.

The page references the existing [DM Sans font and OFL](../../apps/mobile/assets/fonts/README.md) and crops the existing [Hugeicons Free Stroke Rounded fixture](../../apps/mobile/test/goldens/README.md) in CSS. Keep the [MIT notice](../../apps/mobile/test/goldens/HUGEICONS-LICENSE.txt) with the fixture. Recheck icon positions if the golden changes.
