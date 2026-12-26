# Today and Progress owner review

**Status: Warm Neutral + Four Lines selected as the next design direction.** The owner's later “lanjutkan” answered the explicit direction question after `f2b6486`; [Decision 0037](../../../docs/cookbook/decisions/0037-journal-visual-direction.md) records its limited scope. The earlier “silahkan lanjutkan” only authorized this packet. Production tokens, full M00-T09 acceptance and actual participant observations remain open. The [design system](../../../docs/cookbook/design-system.md) remains the design authority.

## Selected direction for the next review

Continue with **Warm Neutral + Four lines** as the selected design direction. Keep DM Sans, Hugeicons Free Stroke Rounded and System/Light/Dark.

Warm Neutral matches the requested personal journal direction: the date gets a restrained editorial accent while actions stay monochrome. Zinc is the more neutral alternative and remains available. The screenshots hold records, type, layout and controls constant; this is a palette comparison, not evidence that either palette improves wellbeing or task performance.

Four lines preserves mode identity in a fixed Focus / Read / Intake / Money order. Two days with two modes can still show different activities. Shaded squares reduces the mark to a count and needs named day detail to recover that distinction. Neither treatment is a productivity score. If readers repeatedly need the legend or interpret missing lines as failed goals, prefer the square instead. No participant study has answered that question yet.

## Compare Today

Each image is an actual 390×844 Chromium viewport, 16px root text, DPR 1, with the same unmodified synthetic fixtures. These palette captures intentionally retain the historical panel layout; Decision 0038's quiet-idle default is shown in the [daily-modes packet](daily-modes.md). Click an image for full size. They are screenshots, not interactive controls.

| A: Zinc Light | B: Warm Light |
|---|---|
| ![Today in Zinc Light, with 700 mL recorded and an idle Focus control](today-zinc-light.png) | ![The identical Today records and layout in Warm Light](today-warm-light.png) |

| A: Zinc Dark | B: Warm Dark |
|---|---|
| ![The same Today records in Zinc Dark](today-zinc-dark.png) | ![The same Today records in Warm Dark](today-warm-dark.png) |

Look at the date, secondary labels and control outlines, not only the background. The idle Focus surface is prominent. Reading and the weekly summary are below the first viewport with all four modes visible. Decide whether that hierarchy fits the intended daily workflow before reducing or rearranging it. This review does not silently redesign Today to resolve a preference question.

The palette and theme controls at the top belong to the comparison tool, not a proposed permanent app header. Circle appears because this shared prototype also hosts P09. The personal-pilot navigation proposal remains Today / Progress / You; these screenshots do not approve social in V1-A.

## Compare Progress

Both treatments below use Warm Neutral, October 2026, All modes and October 12 selected. Only the mark treatment changes within each theme. The named day list and date field remain available in both.

| Four lines Light | Shaded squares Light |
|---|---|
| ![October calendar in Warm Light with positional marks for the four modes](progress-lines-light.png) | ![The identical calendar in Warm Light with shaded mode counts](progress-squares-light.png) |

| Four lines Dark | Shaded squares Dark |
|---|---|
| ![October calendar in Warm Dark with positional marks for the four modes](progress-lines-dark.png) | ![The identical calendar in Warm Dark with shaded mode counts](progress-squares-dark.png) |

At this width the month grid is a noninteractive preview, not a set of undersized touch targets. Choose a date from the list opens full-width day actions. The picker and day detail are below the calendar. In a wide enough pane, the grid gains date targets and arrow-key navigation. Enlarging text can return it to preview mode without losing the selected date.

Square shades are not guaranteed 3:1 apart. Do not use shade alone to read a count; the list/detail provides counts and names. Four-line strokes use the high-contrast foreground, but their small positions still need a real readability check. An overflow test is not that check.

## Try the actual flows

Open [the interactive prototype](../index.html) and use sample values only. Reload between comparisons so both alternatives start with identical records.

| Task | Scripted result to compare with your experience |
|---|---|
| Log the saved 250 mL on Today, then Edit it to 200 mL | One log click changes 700 to 950 mL; correction gives 900 mL. Can you find Edit without prompting? |
| Open Modes, then Read | Reaches the bookshelf without creating a record. Is the overview entry point obvious? |
| Complete a task, then update the first book from 40 to 58 | The sample day has Focus, Read and Intake, three distinct modes. More water/coffee does not add another mode. |
| Open View week | Shows October 6–12 and the same selected-day facts. Direct first access to Progress starts at Month. |
| Compare October 6 and October 8 | The first has Focus and Intake; the second has Read. Can you identify them before opening detail? Do blank line positions feel like missed goals? |
| Select October 11 | Detail identifies the simulated pending Intake entry. This is not a failed goal or a real sync check. |
| Switch to Read-only visibility in You | Today drops the other groups; Progress retains their history. Can you distinguish visibility from a history filter? |
| Narrow the window while a wide-grid date has keyboard focus | Focus moves to Go to date. Choose a date from the list and inspect its named records. |

Keep observations as **Not observed** until an actual owner/participant completes these tasks. Automated script outcomes do not supply first-click choices, readability opinions or mistakes on their behalf.

## Owner choices and remaining review

| Decision | Agent recommendation | Owner response |
|---|---|---|
| Palette direction | Warm Neutral | Accepted as direction only in Decision 0037 |
| Week/month mark direction | Four lines, subject to the legend/gap check above | Accepted as direction only in Decision 0037 |
| Today hierarchy | [Quiet idle](daily-modes.md), retaining an active panel | Accepted for the HTML default in Decision 0038; no native adoption |

The accepted Warm Neutral and Four lines choice selects the direction for subsequent design work only. It does not close M00-T09, approve device support, enable social, authorize real data, or change Flutter tokens automatically. Poster variants and P03–P09 still need their separate review.

## Reproduce the captures

```bash
node prototypes/p01/tests/today-progress-smoke.mjs "/path/to/chrome-headless-shell" --snapshots
```

Run from the repository root with an already-installed Chromium executable. Without `--snapshots`, output stays in a unique temporary directory. With it, the eight checked-in PNGs in this folder are regenerated only after all assertions pass. The test waits for the font and licensed icon fixture to decode, verifies identical source records for all eight frames, and captures real UI rather than drawing a mockup.

The captures reuse the [existing font and icon assets with their notices](../README.md#assets), not new brand artwork.

Continue to the [Money and poster review](money-and-posters.md) and [daily modes/Today hierarchy trial](daily-modes.md) for the remaining representative surfaces. Their layouts, dimensions and actual participant observations remain separate from the accepted two-item direction.

See [technical evidence and scoped Delivery Gate](../P01-P02-VALIDATION.md) for the 336 layout cases, two prototype fixes, harness corrections and unverified native/accessibility gates.
