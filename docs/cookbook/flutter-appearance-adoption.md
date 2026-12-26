# Flutter appearance adoption: review packet

**Status: Prepared, not approved or implemented. 2026-12-26 UTC.** Task 4 of [Decision 0038](decisions/0038-quiet-idle-and-review-batch.md), following `f9f9b66`. This is a read-only product-source review, not a new implementation/order exception. [The design system](design-system.md) remains the sole design specification; this packet maps its selected direction to existing code and records gaps.

## Recommendation

Request a separately bounded **theme-only migration**, not a rewrite of Today or automatic P01–P09 port. Complete the Warm Neutral semantic state matrix and reviewed host checks first. Keep DM Sans, Hugeicons, System/Light/Dark, existing geometry, navigation identity and unavailable-feature copy. Do not add a production Warm/Zinc preference just because the HTML study has a comparison control.

[Decision 0037](decisions/0037-journal-visual-direction.md) selects palette/calendar direction for review. Decision 0038 selects quiet idle for HTML only. Neither adopts Flutter tokens, certifies human comprehension nor closes [M00-T09](../milestones/00-decisions-and-validation.md#ordered-tasks). Its remaining rights/chart/device/privacy evidence is not replaced by this packet.

## Actual implementation, not assumed parity

| Source inspected | Current behavior and consequence |
|---|---|
| [Token source](../../design/tokens.json), [generator](../../scripts/generate-theme-tokens.mjs), [generated Dart](../../apps/mobile/lib/shared_ui/theme/app_tokens.g.dart) | Zinc Light/Dark roles, shared geometry/type; generated `AppColors` constructor/copyWith/lerp. JSON is the source. Do not edit generated output by hand. |
| [AppTheme](../../apps/mobile/lib/shared_ui/theme/app_theme.dart), [theme tests](../../apps/mobile/test/theme_test.dart) | Explicit scheme, buttons, fields, selected/disabled/error states and system bars. Flutter defines more state roles than the HTML palette's eight variables. Tests require 4.5:1 text/state pairs and 3:1 focus/control boundaries. They were inspected, not run in this task. |
| [AppearanceController](../../apps/mobile/lib/app/appearance/appearance_controller.dart) | Defaults to System, restores preference, coalesces writes and reports actual storage failures. A palette migration must not reset preference or replace the controller/router during rebuilds. |
| [AppShell](../../apps/mobile/lib/app/shell/app_shell.dart), [LayoutPolicy](../../apps/mobile/lib/shared_ui/layout/layout_policy.dart), [BoundedPage](../../apps/mobile/lib/shared_ui/layout/bounded_page.dart) | Stable route slots; 600/840/1200 usable-width classes, <480 short-height fallback; label-fit navigation and bounded scrolling. Do not replace with HTML viewport breakpoints. |
| [Routes](../../apps/mobile/docs/ROUTE_MAP.md), [FoundationPage](../../apps/mobile/lib/features/setup/presentation/foundation_page.dart) | Today/Progress/Circle are honest placeholders; You has appearance. There is no tracker Today composition to restyle into quiet idle. Four development branches do not approve Circle for V1-A. |
| [AppCard](../../apps/mobile/lib/shared_ui/surfaces/app_card.dart) | Static, noninteractive; compact/standard padding 16/24, radii 24/36. Spec candidate padding 20/28 is unresolved. Do not globally remove cards/borders or change padding to imitate the idle timer. |
| [Buttons](../../apps/mobile/lib/shared_ui/controls/app_button.dart), [focus outline](../../apps/mobile/lib/shared_ui/theme/app_focus_outline.dart) | Caller-owned action/focus/busy state; semantic selected state; 48px minimum target; 3px ring plus 2px gap. Retain these contracts, including safe focus after mutations, not the prototype's ordinal DOM helper. |
| [Component index](../../apps/mobile/docs/COMPONENT_CATALOG.md), [golden instructions](../../apps/mobile/test/goldens/README.md) | Synthetic debug catalog and ten Windows-host images; not native screenshots. Existing tests await fonts/SVGs. No blanket golden acceptance, comparator relaxation or Mac overwrite. |

The inspected `lib` tree has no `badge/onBadge` consumer outside generated tokens. That does not make it safe to repurpose them: theme tests preserve neutral primary versus badge. A date role is not a status/badge/action role.

## Candidate role mapping, not a second token file

Values below reference [design-system §3.7](design-system.md#37-warm-neutral-with-monochrome-controls-m00-t09-proposal). They identify decisions that can be carried into a separately approved migration; they are not installed constants.

| Flutter role | Warm Light / Dark candidate | Evidence or unresolved use |
|---|---|---|
| `canvas` | `#F8F7F4` / `#151412` | HTML reading background |
| `surface` | `#FFFFFF` / `#211F1C` | HTML content/control background; does not imply elevated-surface mapping |
| `textHeading`, `textPrimary` | `#242320` / `#F7F5F0` | Shared readable ink; verify all scheme uses, not only body text |
| `textSecondary`, `textMuted`, `icon` | Review `#686660` / `#C5C0B7` | HTML secondary ink is a candidate, not proof on raised/disabled/selected surfaces |
| `controlBorder` | `#79746D` / `#9C978F` | Actual controls, not low-contrast decorative dividers |
| `primary`, `onPrimary` | `#18181B` + `#FFFFFF` / `#FAFAFA` + `#18181B` | Monochrome action pairs; do not assign terracotta to `ColorScheme.primary` |
| Proposed `editorialDate` | `#B65332` / `#EF9B78` | New semantic role if authorized; currently no native date consumer. Opaque date/period label only, initially a labeled catalog fixture, not a fake Today dashboard |
| `raised`, `mutedSurface`, `border`, `link`, `focus`, selection, disabled, hover/pressed, status pairs and fixed/inverse scheme slots | Complete/review before adoption | Do not fill gaps by copying one color into every role or declaring an inherited zinc pair approved without testing |

The HTML `--rule` is a 16% ink mix over its actual background. The JSON generator accepts opaque hex roles, not CSS mixes. Choose/document decorative equivalents for actual backgrounds in the migration; never substitute that divider for `controlBorder`. Retain the current badge/status meaning unless an explicitly reviewed change is necessary. Terracotta must not become error, sync, goal score, action or progress-indicator color.

The font file lacks `tnum`; a future timer/ledger cannot rely on a tabular-figure flag alone. The prototype's aligned digit slots are a study, not a Flutter implementation or verified native reading order. Do not add another font as a shortcut.

## Proposed future task: theme-only migration

**Not started.** Before execution, obtain owner approval for this exact slice and record any required narrow ordering exception. Resolve the available reviewed host lane first; do not silently install tools or treat this Mac as an approved golden/native lane.

1. Reconcile the accepted direction with current spec §3.2–3.4 and [M01-T05](../milestones/01-foundations.md#ordered-tasks), whose criterion still explicitly says zinc. Update current criteria only at an authorized adoption checkpoint; preserve historical zinc results and all task IDs/statuses.
2. Enumerate every `AppColors`/ColorScheme consumer and fill the full candidate matrix, including raised/selection/disabled/error/focus/hover/pressed pairs and both system appearances. Run unrounded contrast checks before rendering. Add a dedicated date role through JSON/generation only if it is included in the approved scope.
3. Regenerate Dart from JSON, retain geometry/type/appearance storage, and add the minimal catalog date fixture if approved. No domain routes, fake timers/logs, additional production settings, API/auth/provider/DB work or dependency changes.
4. Extend actual theme/widget tests for the new roles and preserve 4.5/3:1 thresholds, selected/disabled/busy semantics, safe dialog/trigger focus, appearance error/retry, navigation/draft/scroll stability, 100/200% text and short/narrow/wide layouts. Do not merely rename a zinc test while omitting its state assertions.
5. On an approved pinned host, run generation drift, assets/artwork/design tests, Flutter formatting/analyzer/widget suites and actual reviewed golden comparisons. If intentional differences require regeneration, inspect **every** changed image, retain provenance and rerun without update mode. If the approved lane/tools are unavailable, stop that stage rather than replacing Windows baselines or claiming a pass.
6. Record a bounded implementation result, actual human/native observations separately, and commit/push only intended changes. Native/system-bar/IME/screen-reader/lifecycle and full M00/M01 gates remain open until individually evidenced. No deployment follows.

**Out of that task:** quiet-idle native Today, Four Lines calendar, domain tracking/setup, poster renderer/dimensions, Money data contracts, social/DM, sync, secure storage and charts. Today/Progress need separate domain-backed or clearly isolated preview scope and the relevant roadmap/ordering authorization. Quiet idle is a timer-state composition decision, not an `AppCard` theme flag.

## Verification performed for this packet

Only built-in Node/Python checks and the existing installed Chromium were used. Host Node is **22.23.4**, not pinned **24.18.0**; pnpm **12.8.1**, Flutter **3.38.9** / Dart **3.10.8** are repository pins, not newly verified native tools. [check-local.mjs](../../scripts/check-local.mjs) explicitly refuses non-Windows hosts; it was inspected, not bypassed or run as a false full-lane pass. Dependency exception deadlines are not renewed; a later affected graph/adoption action still needs its fresh review.

Executed on unchanged product source:

- `node scripts/generate-theme-tokens.mjs --check`: generated zinc file matches JSON.
- `node scripts/check-mobile-assets.mjs`: DM Sans/OFL bytes match their existing provenance; not a final-package or all-rights certification.
- `node scripts/check-mobile-ui.mjs`: **31 Dart files** pass the conservative artwork guard; not a rendering proof.
- `node --test scripts/design/*.test.mjs`: **14 entries pass**, including unchanged stale-generation/palette/artwork/asset-corruption controls in temporary fixtures. These are not Flutter widget tests.
- Existing antislop contrast checker, reading actual CSS colors: **36 common HTML pairs** pass, including eight 3:1 control-boundary comparisons. Normal-text minima: Warm Light **4.59**, Warm Dark **7.54**, Zinc Light **7.03**, Zinc Dark **11.99**; boundary minima **4.33 / 5.67 / 4.40 / 6.91** respectively. These do not fill the native state matrix.
- Milestone inventory: **224 unique tasks, seven checked**, M00-T09 unchecked.
- Tracked `apps/`, `design/`, root `scripts/`, package/lock/workspace/policy and pin files have no diff from pre-batch `eb5d1c7`. No Flutter/native/API/provider execution or dependency installation.

Documentation/link and diff-whitespace checks accompany delivery. The final batch browser regression is recorded in Decision 0038, not inherited as Flutter proof.

## Scoped Delivery Gate

PASS for a source-grounded review packet, **not** for adoption: R-24 real source/command links; R-26/R-34/R-35 explicit focus/state/viewport/native prerequisites; R-33 no script-patching or generated-file edits; R-36/R-38/C-5 observed code and executed static checks separated from proposed changes. No new visuals/assets, typography, geometry or motion. The existing personal-journal direction and 1/2/2 dials remain the design source, not a new palette manifesto. Native/accessibility/chart/license/privacy acceptance and full M00-T09 remain pending.
