# Empty journal to first records

**2026-12-26 UTC. Batch task 3 under [Decision 0038](../../docs/cookbook/decisions/0038-quiet-idle-and-review-batch.md). Test-only addition; no application behavior changes.**

## Scope and command

```bash
node prototypes/p01/tests/first-record-smoke.mjs "$chrome"
```

Use the installed executable described in the [prototype README](README.md). No package, browser, provider, storage or auth installation. The test creates a normal synthetic sample tab and a separate no-opener `?first-use=1` tab, then checks the original tab is unchanged. Identity and email steps remain explicitly simulated; the test supplies no password or personal data.

## Executed checks

| Phase | Checked result |
|---|---|
| Before setup | No tasks/accepted days/pending changes; adapters expose no activity fields; no opener |
| Setup validation | Zero modes cannot proceed; Money cannot proceed without explicit IDR; Private is initial visibility |
| Empty Today | All four modes deliberately enabled; quiet-idle default; no sessions, task completions, water target, preset or invented amount |
| Empty Progress | Zero days with entries, including the prior day; compact calendar is inert with date-picker access |
| Empty Focus/Read/Intake/Money | No task/session/book/drink/account/transaction/goal data; meaningful empty copy is present |
| First Money record | Add transaction opens Add account; synthetic opening 1000 locks currency but contributes no activity; returns to the transaction draft; expense 100 yields exact balance 900; Today stays masked |
| First Read record | Unknown-total book begins at Page 0 without percentage/activity; explicit Page 12 adds 12 pages and no completion |
| First Intake record | Zero amount is rejected without changing totals; 200 mL accepted without adding a target or reminder |
| First Focus records | Add task alone does not count; real foreground stopwatch interval saves, then explicit task completion; one contribution for the day |
| Combined review | Four recorded mode marks on Today; one day with entries in Progress; each individual mode filter also has one day; yesterday stays empty |
| Privacy boundary | Profile remains Private; no Circle post or saved poster is created; old sample tab remains unchanged; no pending changes |

**432 layout cases:** nine scenes × six viewports × 16/32px root text × Warm/Zinc × Light/Dark. Scenes are empty Today, Progress and four mode views; first-account dialog with retained draft; first-record Today and Progress. Each checks document overflow. Actual interactive buttons check 48×48px; the dialog checks internal overflow. Calendar cells inside an inert preview are not interactive targets and are excluded from that target test. The existing calendar suite separately checks interactive cell sizing and focus transfer.

Success repeats: `your-own-first-record-ue4QIe` and `your-own-first-record-a1G6sL`. Each contains actual `empty-today.png` and `first-records-today.png` 390×844 Warm Light captures after font/sprite decode, plus final error arrays. Both captures from the first success were inspected, not replaced with a generated mockup. Captures remain temporary evidence, not new committed design assets.

Fresh related regressions pass: P08 **192**, daily modes **384**, mutation focus-return interactions. Browser error arrays are empty; script syntax, documentation/link and diff-whitespace checks pass. The other three suites last passed after the task-2 source change; this task changes only test/documentation files and does not relabel those earlier runs as fresh.

## Preserved harness corrections

Initial attempts are retained, not counted as product defects or expected-red controls:

- `your-own-first-record-uOOpkX`: the currency placeholder's value is the literal `Choose sample currency`, not an empty string. Assert selected index zero, unchanged preference and the actual blocking alert.
- `your-own-first-record-2EpUJx`: target sizing included inert calendar preview cells. Exclude only inert descendants and positively check the accessible picker; interactive target threshold stays 48px.
- `your-own-first-record-alxs8d` / `your-own-first-record-wIDy2g`: empty lists have real explanation paragraphs. Assert no drink rows/account buttons and their empty copy rather than no children.
- `your-own-first-record-IieT4V`: `$()` returns one element, not a NodeList. Use `querySelectorAll` for the exact four recorded marks.

## Delivery Gate and remaining evidence

PASS for this test/evidence scope: R-24 real first-record destinations; R-26 native activation/form-validation checks; R-34/R-35 empty/draft/populated states across the declared layouts; R-36/R-38/C-5 explicit sample and harness limits. No new color, typography, icon, motion or layout technique; journal dials stay 1/2/2. Values are assigned with synthetic input/change events, controls activate through real mouse/keyboard CDP input. Root-text scaling is not browser zoom, device text scaling or IME proof. The short foreground wait proves only a UI integration transition, not productive time, background survival or duration accuracy under lifecycle changes.

No real account isolation, secure authorization, encrypted persistence, network synchronization, notification delivery, screen reader, Android/iOS/iPad/native keyboard, hosted CI or usability acceptance is established. [M00-T09](../../docs/milestones/00-decisions-and-validation.md#ordered-tasks), full M02 and all seven checked-task statuses stay unchanged.
