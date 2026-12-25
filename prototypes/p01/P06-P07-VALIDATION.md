# Money and poster review evidence

## Scope

M00-T09 supporting review of existing P06/P07 HTML studies. [Decision 0037](../../docs/cookbook/decisions/0037-journal-visual-direction.md) selects Warm Neutral + Four Lines as design direction only. The [Money/poster packet](review/money-and-posters.md) does not approve its layouts, export dimensions, production tokens or a native iPad result.

Keep Personal Productivity Journal at Energy 1 / Rhythm 2 / Motion 2. Separate recorded balances from plans/goals, pair transaction history/detail only when space permits, and preserve a selected-field poster boundary. New work is one Money hit-area rule, a durable browser test and review evidence. No ledger math, API/Flutter code, dependency, real account, bank integration or provider changes.

## Executed command and environment

```bash
node prototypes/p01/tests/money-review-smoke.mjs "$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-x64/chrome-headless-shell" --snapshots
```

macOS, Node 22.23.4 and the installed Chromium headless shell 153.0.8010.12. Repository Node pin is 24.18.0. This is a direct browser lane, not the full pinned Windows/native/CI lane. No installation or app server. Passing artifact checkpoint: `your-own-money-review-FHzY5b` in the host temporary directory. It retains six PNG/JSON download pairs, six Money screenshots and diagnostics. A final repeat in `your-own-money-review-UQAkzF` additionally asserts the exact allowed snapshot keys and selected rows for every composition/variant; it passes without rewriting the checked-in captures.

The new checked-in script no longer needs the missing `/tmp/yo-money.2DnYAU` helper. It supplies fresh evidence for the cases below, not a claim that the unavailable old script reran or that full M07 is verified.

## Interaction record

| Action | Observed result |
|---|---|
| Modes → Money | Real overview, initially masked, with an empty transaction list and labeled sample accounts. |
| Reveal | Cash Rp500,000, Bank Rp1,000,000; combined Rp1,500,000. |
| Transfer to same account | Rejected before any balance change. |
| Fail a Bank → Cash Rp200,000 save; retry | Retains the entered amount, leaves both balances unchanged on failure, then creates one record with Cash Rp700,000 and Bank Rp800,000. Income/expense remain zero. |
| Edit transfer to Rp150,000; delete | Derives both sides as Rp650,000/Rp850,000, then restores the opening balances. |
| No sync reply; Simulate retry | Both account views show the one pending transfer. Retry clears the model's pending status without inserting a second record. This is not a real network/idempotency proof. |
| Bank/Cash account filters; edit from filtered history | Both filters reach the same transfer. Rp250,000 then Rp200,000 edits recalculate both accounts; clearing filters retains one row. |
| Expense Rp700,001 from Cash | Warns before changing a balance. Explicit second save permits the accurate negative recorded Cash balance of −Rp1; deleting restores the prior state. No overdraft/banking capability is implied. |
| Income `9007199254740993`; delete | Exact displayed total equals the BigInt sum beyond Number's safe-integer range. Deleting restores Rp1,500,000. |
| Add zero-opening sample wallet; adjust +Rp100 | Opening does not create income/expense. Adjustment changes combined balance to Rp1,500,100 but keeps ordinary flows zero. |
| Delete adjustment; archive/restore/delete eligible empty wallet | Returns to the original combined amount. Archiving retains its row; restore works; eligible empty deletion leaves the two original accounts. |
| Save September plan; copy to October and cancel | Entered copy remains a draft; Escape leaves October without a plan. |
| Copy again and save; Mark as reviewed | Plan saves without changing accounts. Save alone does not add Plan review; explicit review does. |
| Add savings target Rp500,000; contribute Rp200,000 | Goal progress changes while combined accounts stay Rp1,500,000. |
| Withdrawal Rp300,000 / Rp100,000; delete withdrawal | Rejects below-zero progress, accepts Rp100,000 leaving Rp100,000, then deletion restores Rp200,000. Account balances remain unchanged. |
| Hide amounts across overview/history/detail/plan/goal | No rendered rupiah amount or transaction memo appears in Money. Account names remain. Masking is a display preference, not encryption. |
| Unsaved expense draft; resize/text/theme changes | `123456` and the literal test note survive. Typed input remains visible by design. |
| Back to Today; Add transaction; reopen Money | Today has no displayed rupiah amount. The editor opens without exposing balances; Money reopens masked. |
| Savings-history Edit target | Now at least 48×48, with the existing action/semantics unchanged. Other rendered Money buttons meet the same target check. |
| Single entry poster | Selected 40.0% savings snapshot omits goal name, source amounts, accounts and private memo. |
| Weekly recap poster | Selected Read-only 32-page recap omits other modes and day-level graphic. |
| Monthly plan poster | Food/Transport/planned savings are 30.0/20.0/50.0% of allocations, not income; basis is explicit. Exact monetary inputs are absent. |
| Explicit Export files | Warning is visible; six real PNG and six real JSON files arrive through browser download links. PNG signature and 1080×1350 dimensions pass; selected JSON kinds/palette/variants match. |
| Change app theme after preparing a poster | Source URL and accessible text remain identical; the explicit poster variant is not recolored. |
| Private export versus social | Circle still has no post. Neither preparing nor downloading publishes. |

## Layout and capture evidence

144 Money cases: three states × six sizes × two text sizes × two palettes × two themes. States: masked overview, masked overview with transaction draft, and revealed overview/detail. Sizes: 320×568, 390×844, 700×900, 900×800, 1250×900 and 844×390. Root font: 16px/32px. Palettes: Warm/Zinc; themes: Light/Dark. Assertions cover page/modal horizontal fit, navigation-label fit/48px height, and every rendered Money button's 48×48 target outside the modal. Draft values and masking are asserted separately.

Six Money captures use Warm, 16px root text and DPR 1. Wide is 1250×900; narrow is 390×844. They are not Apple-device recordings. Six poster images are actual downloaded 1080×1350 PNGs, not UI screenshots. Font/sprite readiness precedes UI captures. The selected source data is synthetic; no personal finance or messages are used.

`--snapshots` copies only the twelve named PNGs into `review/` after all assertions pass. Without it the test leaves repository assets untouched. Download actions are paced at least 1.1 seconds apart to respect the already-observed Chromium download behavior; no assertion or CSP is weakened.

## Found defect and preserved limits

The first pass `your-own-money-review-q9bMh5` did not yet assert every Money button's width. The added target check failed in `your-own-money-review-OmJLiM` in the revealed state, where the short savings-history Edit action lacked the minimum width. The direct `money.css` rule now gives Money buttons a 48px minimum; the stronger check remains and passes. Ledger behavior is unchanged. This rule is scoped to Money, not the compact calendar preview.

Final application exception/log-error collections are empty. Known macOS headless display-link diagnostics are not native-device proof. Shared-dependent regressions pass again: Today/Progress 336 cases, P07 privacy/overflow/selection 144 cases, P08 setup/currency 192 cases and P09 publication/access 192 cases. The passing temporary folders are `your-own-today-progress-aTFEoE`, `your-own-p07-Z92JlF`, `your-own-p08-LYkT7n` and `your-own-p09-AdXVV8`. Common palette contrast checks remain distinct from rasterized glyph/native-control certification.

Not established by this slice:

- Real iPad/native split view, screen reader, IME/keyboard inset, browser zoom, background/restart or multi-device behavior. Root-font 200% is a reflow test, not native text scaling.
- Durable transaction atomicity, operation IDs, accepted sync receipts, SQL/account ownership, concurrency, currency support beyond this whole-rupiah fixture or complete M07 accounting acceptance.
- Every account/category/date filter combination, all backdated correction/goal-deletion combinations or portability of the unavailable old helper.
- Human comprehension, owner acceptance of Money density, poster legibility at intended feed sizes, final dimensions, font sizes or default poster variant. All actual participant outcomes remain Not observed.
- Real publication, native sharing, private-media delivery, moderation, authenticated identities or secure data retention. Snapshot/author strings are demo inputs.
- Full M00-T09: complete icon/chart/native/privacy/license evidence and the ApexCharts hold remain unchanged. No checkbox advances.

## Scoped Delivery Gate: PASS for the Money/poster review slice

| Rule or block | Evidence |
|---|---|
| R-02 / R-15 / R-16 | New guide and test copy is concrete, without em dash or promotional claims. Actions describe the actual local operation. |
| R-03 / R-32 / C-4 | 144 settled layouts, all rendered Money buttons at least 48×48, native Escape/cancellation and retained drafts. No claim of device keyboard or complete assistive-tech validation. |
| R-17 / R-18 / R-36 / R-38 / C-5 | Values derive from labeled synthetic PRD fixtures and actual actions. Direction acceptance, automated outputs and unobserved owner feedback remain separate. |
| R-23 / R-04 / R-06 | Existing approved-study font/sprite/renderer only. Captures are authorized evidence of the existing prototype, not invented customer/brand assets. |
| R-24 / R-26 / C-2 | The interaction table records real views, model changes and downloaded files. PNG links are real files; static captures are not presented as live controls. |
| R-25 / R-34 | No color/typography change. Both palettes/themes retain common-role contrast checks and tested fit. The target fix does not change focus/hover/disabled styling. |
| R-27 | Empty ledger, invalid account pair, failed save, retry, pending transfer, negative-balance warning and rejected goal withdrawal are exercised. Remote load/sync states are not fabricated or verified. |
| R-33 / R-35 | One direct CSS declaration; checked-in browser test; actual PNG/JSON exports; final error collections empty. No source/CSS rewriting script. |
| R-37 / Liveliness / C-1 / C-3 / R-31 | Existing journal dials 1/2/2, date accent, monetary grouping and poster lead remain fixed. The rule makes a short Edit label usable, not decorative. |
| R-39 / R-40 | Native controls and semantics are unchanged; larger target only. No third-party script or new app media. Captures preserve actual dimensions. Web Vitals not measured. |
| Human/UI/mobile/copy checklists | Scope-specific target, masking, layout, variant and truthful-copy checks pass; full device/a11y/participant acceptance stays explicit. |

Untouched Purpose-Gate/Quality Locks: no new card system, shell, motion, palette, type scale, radius, shadows, charts or illustrations. No product-wide or production sign-off follows.

Next: review these actual Money/poster outputs and the remaining Today/Focus/Read/Intake hierarchy. Any production-token/native implementation must be separately scoped; do not infer it from the direction decision or this packet.
