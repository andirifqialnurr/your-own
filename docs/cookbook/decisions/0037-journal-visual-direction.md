# Decision 0037: Warm Neutral and Four Lines design direction

- **Status:** Accepted as the direction for subsequent design review only; production adoption and full M00-T09 remain open
- **Approver:** Project owner, contextual reply “lanjutkan” after `f2b6486`, recorded 2026-12-25 UTC
- **Scope:** M00-T09 visual direction, not a completed milestone or a production implementation order

## Exact question and answer

The assistant asked:

> Apakah Anda menyetujui Warm Neutral + Four Lines sebagai arah desain berikutnya, atau ingin memilih alternatifnya?

The owner replied:

> lanjutkan

This directly answers the offered direction choice. Record acceptance of **Warm Neutral + Four Lines** for the next design work, not a fabricated review session or an assertion that the owner tested the screenshots. The earlier “silahkan lanjutkan” authorized preparing the [P01/P02 packet](../../../prototypes/p01/review/README.md); it did not select a palette at that earlier checkpoint.

## Selected direction

- Continue Personal Productivity Journal with **Energy 1 / Rhythm 2 / Motion 2**.
- Use **Warm Neutral** as the preferred app direction in subsequent prototypes. Keep monochrome actions and the sparse terracotta date/period accent described in the [design system](../design-system.md#37-warm-neutral-with-monochrome-controls-m00-t09-proposal).
- Prefer **Four Lines** for combined week/month activity. Preserve the fixed Focus / Read / Intake / Money order, named day detail, keyboard access and narrow-pane day-list alternative. A single-mode presence mark and annual month summaries are unchanged.
- Keep the already-selected DM Sans and Hugeicons Free Stroke Rounded directions, and System/Light/Dark support. This reply does not settle their remaining distribution/native coverage evidence.
- Retain Zinc and Shaded Squares as labeled research alternatives for historical comparison. Do not silently remove evidence or turn the palette comparison control into a product setting.

## Reasons

Warm Neutral connects the date motif to the requested personal editorial journal while leaving daily actions monochrome. Four Lines preserves which modes contributed; a count-only square cannot distinguish two days with different pairs of modes. These are design reasons, not measured readability, wellbeing or performance outcomes.

## Explicit limits

- The production source `design/tokens.json`, generated Flutter adapter and app code do not change under this decision. Exact native token/component adoption needs a separately bounded implementation task and its checks.
- M00-T09 stays unchecked. Its representative native/device, complete font/icon/chart coverage, licensing, accessible values, privacy and full acceptance evidence remain required. The ApexCharts hold is unchanged.
- Today hierarchy, first-click/participant observations, poster compositions, export dimensions and P03–P09 review choices are not approved by this two-item answer. In particular, 1080×1350 stays a candidate export size.
- Poster palettes/Light/Dark variants remain explicit snapshot choices. Choosing the app direction does not recolor a saved/exported/published poster or widen source permissions.
- No provider, auth/database, real-data, social-launch, policy, dependency, device-support, deployment or release decision is made. No additional task checkbox becomes verified.

## Scoped Delivery Gate: PASS for recording the direction

- R-02 / R-15 / R-16: new copy uses concrete scope and contains no em dash or promotional claim.
- R-24 / R-31: local links connect the decision, design authority and comparison evidence; the reasons above explain the two choices.
- R-36 / R-37 / R-38 / C-5: the exact contextual question/reply is preserved, with direction approval separated from unobserved human/device results.
- R-33 / R-35: documentation is edited directly and checked with `node scripts/check-docs.mjs` and `git diff --check`; those checks do not prove runtime behavior.
- Untouched blocks: UI, assets, interaction, color values, layouts, motion, production code and runtime validation are outside this decision-record change.

## Next bounded review

Continue the existing standalone Money and poster studies: inspect a large browser viewport and a narrow reflow, masked values and preserved drafts, exact manual-transfer/plan/savings behavior, and selected-only poster outputs. Use synthetic fixtures and the already-installed browser. Browser dimensions do not prove a real iPad/native result. Keep remaining owner choices explicit rather than treating this acceptance as approval of all P01–P09.
