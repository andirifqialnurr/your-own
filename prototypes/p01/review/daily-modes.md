# Today hierarchy, Focus, Read and Intake review

**Status: quiet idle is selected for the standalone prototype in [Decision 0038](../../../docs/cookbook/decisions/0038-quiet-idle-and-review-batch.md).** The owner's batch continuation answered the explicit quiet-idle question after `eb5d1c7`. Decision 0037's Warm Neutral + Four Lines direction remains selected. Native behavior, production tokens and actual participant observations remain unverified.

The direction stays Personal Productivity Journal, Energy 1 / Rhythm 2 / Motion 2. Keep quick capture visible, make an actual running/paused timer the focal point, and use text-led lists for books and dated records. All values are synthetic fixtures. Real book titles/authors are metadata, not reproduced book content.

## Compare idle Today without changing its records

Open [the interactive prototype](../index.html) from a local checkout, then append one of these query strings to its address:

- A, historical panel comparison: `index.html?today-layout=panel`
- B, selected quiet idle: `index.html?today-layout=quiet`

Normal `index.html` now uses B; A remains reachable explicitly. The query is a review switch, not a saved user preference or a new navigation destination.

| A: panel, Light | B: quiet idle, Light |
|---|---|
| ![Current Today with an idle Focus panel](today-panel-idle-light.png) | ![The same Today fixture with a quieter idle Focus group](today-quiet-idle-light.png) |

| A: panel, Dark | B: quiet idle, Dark |
|---|---|
| ![Current idle Focus panel in Dark](today-panel-idle-dark.png) | ![The same idle actions without the panel in Dark](today-quiet-idle-dark.png) |

The trial removes the idle surface, border and padding, not the Start action, timer choice, phase message or record groups. Controls and data stay in the same order. The measured idle group is shorter in this 390×844 viewport. That does not prove faster logging or better comprehension. Reading and the weekly strip still require scrolling with all modes visible; this is not a claim that everything now fits above the fold.

**Selected direction:** quiet idle gives an unused timer less surface weight while retaining the panel for a running/paused session. This is the selected prototype hierarchy, not a measured improvement in human task performance.

## Active Focus stays prominent

| Trial with a paused session, Light | Trial with a paused session, Dark |
|---|---|
| ![Quiet-idle trial retains a full paused timer panel in Light](today-quiet-paused-light.png) | ![The same paused timer panel in Dark](today-quiet-paused-dark.png) |

The actual captures pause a freshly started foreground timer; no simulated-clock records are used in these screenshots. [Wide Focus](focus-overview-wide.png) places the same timer beside tasks. There is one timer, not a second clock per destination.

The scripted review covers pause/resume, explicit short/long breaks, stopwatch completion, interrupted-session save and discard, task/session independence, and metadata-only history edits. Test-only clock offsets exercise transitions; they are **not evidence of real focused minutes, verified attention or background execution**.

Hiding Focus keeps active-session controls reachable on Today but now omits its task title and label. Showing it again restores those details. This is a local display rule, not an authorization boundary or encrypted retention. A page-update draft also stays open and focused when the countdown completes; a break still needs a deliberate start.

## Read without invented cover art or percentages

| Bookshelf Light | Bookshelf Dark |
|---|---|
| ![Text-led shelf and selected book in Light](read-shelf-light.png) | ![The same shelf in Dark](read-shelf-dark.png) |

[Wide Read](read-shelf-wide.png) keeps the shelf beside the selected book and its dated history. On a narrow pane the detail stacks below the list. Missing totals show a position only, not a fabricated percentage. Long titles wrap.

In the fixture, updating 40 → 58 records 18 pages; correcting that dated entry to 55 leaves 15. A separate book at its known final page stays Reading until explicit completion. Removing a book recalculates records but does not recall saved snapshots, posts or downloads; the confirmation now says so instead of claiming there are no published snapshots.

**Recommendation:** retain the text-led shelf and separate page-save/completion actions for the next review. Whether the stacked detail is easy to find, and whether a reader can locate corrections unaided, remain human observations to collect.

## Intake keeps quantities, targets and sync separate

| Dated records Light | Dated records Dark |
|---|---|
| ![Water, coffee and dated entries in Light](intake-history-light.png) | ![The same Intake view in Dark](intake-history-dark.png) |

[Wide Intake](intake-history-wide.png) shows dated records next to the week summary. A water edit changes that entry, not an extra compensating drink. Moving/deleting it updates both affected days. Cups and espresso shots are separate and never add water. The repeated mL/US fl oz switches preserve canonical fixture quantity.

The optional 800 mL target used in the test is a behavior fixture, **not an intake recommendation**. The bar stops at the target while the displayed amount remains 950 mL. Targets start on their chosen date. Reminder controls preview times only; no notification is sent. Simulated retry/sync controls do not prove real offline persistence or server acceptance.

**Recommendation:** retain the dated list, named units and the adjacent correction action. Keep goals and reminders optional; do not use more coffee or over-target water as a positive score.

## Remaining owner observations

| Walkthrough | Observation status |
|---|---|
| Compare A/B, then log water without starting Focus. Which version makes the next action clearer? | Not observed |
| Start/pause Focus, change mode visibility and find the session again without exposing its task detail. | Not observed |
| Leave a book update open until countdown completion; locate the break choice later. | Not observed |
| Correct a dated reading position and explain why page totals were recalculated rather than added twice. | Not observed |
| Correct a water entry, locate the pending state and distinguish volume from a goal and coffee count. | Not observed |

Palette/calendar and quiet-idle hierarchy directions are selected. Mode-layout refinements, human comprehension, device/keyboard behavior and full M00-T09 acceptance remain open. The comparison captures remain historical evidence, not a participant test result.

## Reproduce

```bash
node prototypes/p01/tests/modes-review-smoke.mjs "/path/to/chrome-headless-shell" --snapshots
```

The checked-in test exercises eight states across 384 layout cases and captures thirteen actual browser views. `--snapshots` regenerates only these named PNGs after all assertions pass; without it, output stays temporary. The test reloads away its clock override before comparison captures and verifies identical source records for A/B. A native pointer move removes incidental hover from captures, not image editing or CSS suppression.

See [evidence and scoped Delivery Gate](../P03-P05-VALIDATION.md), [Today/Progress](README.md), [Money/posters](money-and-posters.md) and the existing [font/icon asset notices](../README.md#assets). Production Flutter/API code is unchanged.
