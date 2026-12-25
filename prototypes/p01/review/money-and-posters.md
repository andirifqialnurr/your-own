# Money and poster review

**Status: review prepared, not owner acceptance of these layouts or export dimensions.** [Decision 0037](../../../docs/cookbook/decisions/0037-journal-visual-direction.md) selects Warm Neutral + Four Lines as the next design direction only. This packet continues M00-T09 with two representative surfaces: a wide Money view and private posters. Native iPad, complete accessibility and production adoption remain open.

Direction stays Personal Productivity Journal, Energy 1 / Rhythm 2 / Motion 2. Keep Money's recorded values separate from planning. Give each poster one lead result or period rather than copying the private ledger into an image.

## Money on a wide viewport

These are actual 1250×900 Chromium captures, not iPad screenshots. The selected transaction appears beside its history when there is enough width. Plans and savings remain separate sections below the ledger. The fictional fixture starts with Cash Rp500,000 and Bank Rp1,000,000, then transfers Rp200,000 from Bank to Cash. No bank is connected.

![Warm Light wide Money with masked balances and a selected transfer](money-masked-wide-light.png)

Compare [the same masked view in Dark](money-masked-wide-dark.png) and [the deliberately revealed fixture](money-revealed-wide.png). The latter includes synthetic amounts and the literal test note “Private sample memo”; neither is personal financial data.

The revealed capture shows Cash Rp700,000, Bank Rp800,000 and Rp1,500,000 combined. Income and expenses stay zero. A separate Rp200,000 savings contribution and the saved monthly plan do not increase the balance. These are observed script results, not evidence that a participant understood the distinction.

**Recommendation for the next review:** retain the wide history/detail pairing, one recorded-balance lead and separate plan/goal sections. Do not add an assets total that includes savings-goal progress. Do not assume that enough width permits revealing money.

## Narrow Money and an unsaved draft

| Masked Light, 390×844 | Masked Dark, 390×844 |
|---|---|
| ![Narrow Warm Light Money, balances remain hidden](money-masked-phone-light.png) | ![The same narrow Money layout in Warm Dark](money-masked-phone-dark.png) |

The view stacks on narrow panes. Transactions and planning need scrolling; this is not a promise that every section fits the first viewport. Inspect whether the account summary takes the right amount of space for the intended workflow.

[The draft capture](money-draft-phone.png) shows the retained test amount `123456` and a fictional note after resizing/theme changes. **Masking does not hide what the owner types in an editor, redact account names or encrypt memory.** It hides rendered recorded amounts and the transaction note in Money views. Reopening Money starts masked again. No real on-screen keyboard or keyboard inset is tested by these captures.

The new target-size check found the savings-history Edit action too narrow. Its hit area now has the existing 48px minimum without changing the ledger or history.

## Private poster compositions

These are actual exported PNG files, not screenshots drawn to resemble exports. They use the existing renderer, explicit Warm palette and explicit Light/Dark variant. The size is **1080×1350 as a candidate**, not an owner-approved production dimension.

The three compositions serve different jobs. They are not alternatives where choosing one removes the other two.

### Single entry: percentage-only savings

| Light | Dark |
|---|---|
| ![Sample savings snapshot, 40.0 percent of target, Light](poster-entry-light.png) | ![The same percentage-only savings snapshot, Dark](poster-entry-dark.png) |

The underlying test target is Rp500,000 and its contribution is Rp200,000. Neither amount, the goal name, account names nor the private note enters these selected snapshots. The exported value is 40.0%, not an added asset or verified/held funds. The app explains that goal entries do not reserve money.

### Period recap: selected Read total

| Light | Dark |
|---|---|
| ![A sample weekly recap containing only 32 Read pages, Light](poster-recap-light.png) | ![The same selected Read recap, Dark](poster-recap-dark.png) |

The fixture has 32 pages advanced during October 6–12. No Money, Intake or Focus field is selected, even though those domains have private fixture records. The graphic is off: choosing a weekly total does not automatically disclose active dates. Selecting Four Lines for the app does not opt a poster into day-level activity.

### Monthly plan: percentages, not actual spending

| Light | Dark |
|---|---|
| ![Sample October planned allocations of 30, 20 and 50 percent, Light](poster-plan-light.png) | ![The same planned allocations and basis label, Dark](poster-plan-dark.png) |

The fixture allocates Food Rp300,000, Transport Rp200,000 and planned savings Rp500,000. The poster shows 30.0%, 20.0%, 50.0%, using the Rp1,000,000 allocation total, not the separate Rp1,500,000 planned-income reference. The basis stays visible. Exact figures and account details stay out of the PNG/selected JSON. Saving or exporting the plan does not create a social post.

**Recommendation for the next review:** retain these curated single-entry, recap and plan compositions with explicit variants. Keep units, periods, author attribution and the plan's denominator. There is no evidence yet to approve final type sizes, dimension, default variant or small-feed legibility. App theme changes must not recolor a prepared or saved poster.

## Owner walkthrough still needed

Use [the live prototype](../index.html), synthetic values only. No owner/participant outcome is supplied by this packet.

| Task | Observation status |
|---|---|
| Transfer Bank → Cash, then record a savings contribution. Explain which totals changed before revealing them. | Not observed |
| Open a transaction, narrow the window and return. Locate its selected detail and Save without losing the draft. | Not observed |
| Hide amounts and describe what remains visible, including account names and typed editor values. | Not observed |
| Read each poster at full size, then at the intended feed size. Identify period, author and planned versus recorded content. | Not observed |
| Predict the fields leaving the journal, then compare image, accessible text and selected JSON. | Not observed |

Remaining choices: Money density/hierarchy, poster composition refinements, default variant and production export dimensions. Warm Neutral/Four Lines direction is already recorded separately; it is not necessary to reselect it here.

## Reproduce

```bash
node prototypes/p01/tests/money-review-smoke.mjs "/path/to/chrome-headless-shell" --snapshots
```

The checked-in test replaces reliance on the missing temporary Money helper for the cases it covers. It tests 144 Money layouts, manual records/plans/goals, masking/drafts and six real PNG/JSON export pairs. This is not complete M07 accounting, server transaction, persistence or conflict verification. Without `--snapshots`, outputs remain in the test's temporary directory; with it, the twelve named review PNGs are regenerated after all assertions pass.

The subsequent [daily-modes review](daily-modes.md) covers Focus, Read, Intake and an opt-in Today hierarchy comparison; it does not change the selected palette/calendar direction.

See [executed evidence and scoped Delivery Gate](../P06-P07-VALIDATION.md), the [earlier P07 projection/overflow tests](../P07-VALIDATION.md), [asset notices](../README.md#assets) and [Today/Progress direction packet](README.md).
