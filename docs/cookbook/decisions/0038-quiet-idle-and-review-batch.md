# Decision 0038: Quiet-idle prototype default and bounded review batch

- **Status:** Quiet idle accepted for the standalone HTML prototype; native/token adoption remains unapproved
- **Approver:** Project owner, contextual answer after `eb5d1c7`, recorded 2026-12-26 UTC
- **Scope:** M00-T09 support only; no full milestone acceptance

## Context and interpretation

The retained conversation context records an explicit recommendation/question about choosing quiet idle for Today, followed by the owner's request to continue several tasks over the next few hours and commit/push each completed task. This is a paraphrase of the contextual exchange, not a claimed full verbatim transcript.

Interpret that continuation as choosing quiet idle for the prototype and requesting a bounded multi-task continuation with separate commits/pushes. It is not a claim that the owner completed a participant walkthrough, nor permission to start the entire technical roadmap or an unattended scheduled service.

## Selection and rationale

Normal `prototypes/p01/index.html` uses quiet idle. `?today-layout=panel` retains the historical comparison; `?today-layout=quiet` explicitly selects the default. Unknown query values use the safe quiet default. Active/paused sessions keep the full panel, one shared timer and reachable controls. No record order, tracking calculation, palette, font, icon or export variant changes.

The inactive timer gets less surface weight while actual work retains emphasis. This follows the journal's Energy 1 / Rhythm 2 / Motion 2 direction and the [A/B evidence](../../../prototypes/p01/review/daily-modes.md), not a measured speed or wellbeing claim. [Decision 0037](0037-journal-visual-direction.md)'s Warm Neutral/Four Lines direction remains selected.

## Four-task batch and stop boundary

1. Record this selection, switch only the HTML default, preserve comparison/capture provenance and verify relevant regressions.
2. Inspect and correct keyboard-focus restoration after prototype mutations, with repeatable browser evidence.
3. Add all-mode first-use/first-record checks using isolated synthetic tabs and the existing simulated setup, not real authentication.
4. Prepare a read-only Flutter appearance-adoption packet from actual token/theme/component source. Recommend a narrow future implementation scope; do not execute it automatically.

Each completed task gets its own checked, normally pushed commit. Stop after these tasks or on a safety/approval prerequisite; do not invent completed tasks or keep going into auth, providers or native implementation. Browser checks use installed tools and synthetic data only. No installation, cloud, email, bank or notification action.

## Limits

- `design/tokens.json`, generated Flutter files, app code, API/S0, dependency/lock/policy files and private configuration stay unchanged in this batch.
- Human comprehension, mode-layout refinements, poster dimensions/default variant, full font/icon/chart/device/native/a11y evidence and M00-T09 remain open. Seven verified task checkboxes remain seven.
- The AppCard padding discrepancy remains a separate design question. Quiet idle does not reset global card padding.
- The first-use model is not an account/guest-access promise. Clock offsets are tests, masking is not encryption and client flags are not authorization.
- The Flutter packet is preparation, not an accepted production mapping, a new source of design tokens or an implementation/order exception.

## Task 1 checkpoint

Direct browser commands pass: `modes-review-smoke.mjs` (384 layouts, default quiet/explicit panel/explicit quiet), `today-progress-smoke.mjs` (336), `profile-smoke.mjs` (192), `money-review-smoke.mjs` (144 plus real exports), `poster-smoke.mjs` (144), and `circle-smoke.mjs` (192). All use the already-installed Chromium headless shell; no capture files are overwritten. The palette-capture phase explicitly requests `panel` to retain historical comparison provenance. Representative artifacts: `your-own-modes-review-Nsz4Lp`, `your-own-today-progress-g79okg`; each helper prints its temporary directory. Documentation/link and diff-whitespace checks pass. These are local HTML checks, not native, durable-data or task acceptance.

## Completed batch and final regression

| Task | Bounded result | Separate commit / evidence |
|---|---|---|
| 1 | Quiet-idle HTML default and retained panel comparison | `e724572`; checkpoint above |
| 2 | Mutation focus restoration and repeatable keyboard checks | `833d0b2`; [finding/fix record](../../../prototypes/p01/FOCUS-RETURN-VALIDATION.md) |
| 3 | Empty all-mode journal through first records, test-only | `f9f9b66`; [432-case evidence](../../../prototypes/p01/FIRST-RECORD-VALIDATION.md) |
| 4 | Source-grounded Flutter appearance packet, no adoption | Fourth batch commit; [review and proposed slice](../flutter-appearance-adoption.md) |

Each task is normally committed/pushed separately. Stop this batch after task 4. Future native/theme work requires its own approval and host prerequisites, not a fifth automatic task. Task 1's initial exchange labeling was corrected in task 2: the retained context is a paraphrase, not a claimed full verbatim quotation.

Final source regression passes all eight permanent browser scripts: daily modes 384, Today/Progress 336, Money 144, P07 144, P08 192, P09 192, first records 432, plus focus-return interaction checks. **1,824 declared HTML layout cases**, not human participants or native tests. Final artifact directories, in the helper's printed temporary location:

- `your-own-modes-review-4NlzP2`
- `your-own-today-progress-3eiwOu`
- `your-own-money-review-gdU5Ls`
- `your-own-p07-1ZQF4l`
- `your-own-p08-i95n3I`
- `your-own-p09-x8zDCL`
- `your-own-focus-return-OP0m7u`
- `your-own-first-record-3gxrIr`

Final application exception/log-error arrays are empty. All prototype JS/MJS syntax checks, docs/links and diff whitespace pass. The appearance packet records the separately executed 14 design-script entries, generated-token/asset/artwork checks and 36 common-color comparisons. No production/native source, dependency graph, policy deadline or milestone checkbox changes; 224 unique tasks and seven checked remain.

## Scoped Delivery Gate

PASS for recording the decision and the HTML-default change only: R-02/R-15/R-16 concrete scope/copy; R-24 real prototype/comparison destinations; R-26/R-34/R-35 browser checks retain both layouts and themes; R-31/R-37 rationale and dials retained; R-36/R-38/C-5 contextual interpretation separated from absent human/native evidence. Direct source edits and documentation checks satisfy R-33. Other visual/interaction systems remain unchanged; full M00-T09 or application-wide sign-off is not implied.
