# Prototype mutation focus-return validation

**2026-12-26 UTC. Batch task 2 under [Decision 0038](../../docs/cookbook/decisions/0038-quiet-idle-and-review-batch.md). Local HTML result only.**

## Finding and bounded fix

Saving a renamed Focus task rebuilt the opener and left native keyboard focus on `body`. Reproduced before changes in `your-own-focus-return-Ki0NaZ/failure-state.json`; the browser assertion expecting `Edit Renamed sample task` failed. This was an application finding, not a waived test assertion.

`today.js` now exposes a small DOM-only `retainFocus` helper. Focus task/history and Money account/goal redraws capture the focused position among visible enabled controls, then restore its rebuilt equivalent or a remaining neighbor. Empty task/session/account/goal lists use the appropriate filter/start/add action. Hidden task-start buttons are excluded from both ordinal calculations. The helper never moves an already-connected focus target, takes focus from another live element, or overrides an open dialog. It changes no domain calculations or stored records.

Money transaction mutations restore the named, already-focusable details region instead of another Delete button. When the final transaction disappears, focus returns to Add transaction. `Tab` then `Enter` continues from details into Edit transaction. Existing modal cancel/close behavior remains native.

## Repeatable command and cases

```bash
node prototypes/p01/tests/focus-return-smoke.mjs "$chrome"
```

Use the installed Chromium path documented in the [prototype README](README.md). The new script uses actual mouse, Tab, Enter and Escape input through the existing CDP helper, synthetic values and disposable tabs. Successful original and extended repeats: `your-own-focus-return-9F4R9s`, `your-own-focus-return-mtgj9n`.

| Interaction | Asserted outcome |
|---|---|
| Rename task; edit due date that changes the active filter | Focus returns to the edited task's new Edit name; existing All tasks fallback is retained |
| Edit second task of three during a stopwatch session | Focus returns to that task, not a later checkbox when Start controls are hidden |
| Delete all tasks | Focus reaches task filter; timer survives |
| Save session metadata, then delete last session | Edit session returns; empty history falls back to Start focus; totals recalculate |
| Rename account | Rebuilt account button is focused |
| Save transaction edit | Named details region is focused with corrected amount |
| Keyboard continuation and cancel | Tab/Enter opens Edit transaction; Escape closes it |
| Delete final transaction | Add transaction is focused, no details remain |
| Add, edit, delete savings contribution | Focus stays in the corresponding rebuilt goal controls |
| Account edit at 320×568 and 1250×900, Light/Dark | Correct visible focus target and no document horizontal overflow |

The brief stopwatch wait uses real foreground time only, not accelerated production behavior or a claim of focused work. No screenshots are committed for this interaction-only fix.

## Regression and limits

All six existing suites pass after the fix: daily modes **384**, Today/Progress **336**, Money **144**, P07 **144**, P08 **192**, P09 **192** layout cases plus their declared interaction/export assertions. Final error arrays are empty. All prototype JS/MJS syntax, documentation/link and diff-whitespace checks pass. No dependency/toolchain/platform check, native keyboard/IME, screen reader, lifecycle/durable data or full accessibility acceptance is implied.

The helper relies on these prototype lists retaining their DOM control order. It is not an identity-based Flutter focus implementation. Filter/delete fallback is a logical nearby control, not a promise to focus a deleted item. Other application surfaces are not newly certified by this targeted test.

## Scoped Delivery Gate

PASS for this DOM-focus fix: R-24 working controls; R-26 keyboard continuation; R-34/R-35 narrow/wide Light/Dark and existing 32px-root regressions; R-33 direct source edits; R-36/R-38/C-5 retained failing evidence and bounded claims. No palette, typography, motion, asset or content hierarchy is added, so existing 1/2/2 design direction and previously recorded contrast results are retained, not claimed as newly measured. M00-T09/native/platform gates and all seven checked-task statuses remain unchanged.
