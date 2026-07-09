# Sentinel — Dashboard Restructure

Date: 2026-07-09
Status: Approved

## Context

The landing page (`/`) has been redesigned twice now (kinetic-typography v2, web3-SaaS v3), but the dashboard (`/app`) still uses its original layout: a 4-card metric grid, a 2/3+1/3 split with an "Account Health" card (small gauge tucked in a corner) and a "Protocol Parameters" card on the left, and a `PositionSummary` card with tabs on the right. This is functional but generic, and "Protocol Parameters" now duplicates the landing page's "By the numbers" section. The user explicitly asked for the dashboard to be "structured differently and more creatively," referencing the same web3-SaaS inspiration (Chutes/Altius/Privy) used for the landing page — particularly Privy's pattern of a large hero number/visual at the top of the app view.

This spec covers the dashboard's **presentation and layout only**. All contract interaction logic, hooks, ABI calls, and the `ActionDialog`'s transaction flow are unchanged — this is a restyle/restructure of `app/app/page.tsx` and its direct children, not a rewrite of how the app talks to the chain.

## Goals

1. Replace the 4-card metric grid with a large hero band: the health gauge (enlarged) paired with a big hero number (collateral value in USD) and the account status badge — the dashboard's visual anchor, echoing Privy's "total assets" hero pattern.
2. Reflow the four key metrics (Collateral, Debt, Health Factor, ETH Price) into a divided ticker-strip row (no boxed cards), visually consistent with the landing page's `StatsBar`.
3. Combine position detail rows and the deposit/withdraw/borrow/repay action bar into a single wide panel below the ticker strip (detail rows left, actions right), replacing the current 2/3+1/3 grid split.
4. Remove the "Protocol Parameters" card entirely — that information now lives on the landing page; the dashboard becomes exclusively about the connected user's own position.
5. Restyle the disconnected-wallet empty state to drop the generic `Wallet` icon in favor of the `BrandMark`, with a text-only gradient CTA button matching the landing page's button style.
6. Give the "not deployed" banner a visual pass consistent with the refreshed tone (keeping its `ShieldAlert` icon, which is a legitimate warning glyph, not wallet-cliché iconography).

## Non-goals

- No changes to any contract read/write logic, hook usage, ABI calls, or the `ActionDialog`'s approval/transaction flow — `handleApprove`, `handleSubmit`, allowance checks, and receipt watching are all unchanged.
- No changes to `MetricCard.tsx` or `HealthGauge.tsx` as components — `HealthGauge` is reused as-is (just rendered larger via its existing `maxDisplay`/sizing, no prop API changes); `MetricCard` is no longer used on the dashboard (superseded by the ticker-strip pattern) but the file itself is not deleted (it may still be referenced elsewhere, and deleting unused-but-harmless files is out of scope for a restructure spec).
- No changes to the landing page (`/`) — this spec is `/app` only.
- No new dependencies.
- No new test suite (matches project convention). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.

## Layout detail

### Hero band (new)
Full-width panel directly below the header, replacing the old 4-card grid's position in the layout:
- Large `HealthGauge` (same component, rendered at its existing size — visually the largest element in the band by virtue of being paired with less competing content around it).
- Beside it: a hero number showing collateral value in USD (`font-display`, large, tabular-nums — e.g. `text-5xl sm:text-6xl`), labeled "Collateral Value," with the status badge (Healthy/Warning/At Risk — same three-tier logic as today) positioned near the number.
- Buffer-to-liquidation percentage (currently a secondary figure inside the old "Account Health" card) shown as a smaller supporting stat beneath the hero number.

### Metrics ticker strip (replaces 4-card grid)
Divided flex row (`divide-x` on desktop, stacked with `divide-y` on mobile — same pattern as the landing page's `StatsBar`), showing Collateral (WETH), Debt (USD), Health Factor, and ETH Price. No card boxes, no `backdrop-blur` panels — sits directly on the page background.

### Risk banners
Unchanged — same conditional rendering (`healthFactor < 1.2 && >= 1.0` warning, `< 1.0` danger), same copy, same placement (directly below the ticker strip).

### Position panel (new, single wide card)
One `rounded-2xl border border-white/10 bg-white/[0.03]` panel spanning full width, laid out as two columns on desktop (`sm:grid-cols-2`), stacked on mobile:
- **Left**: the existing position detail rows (Collateral, Debt, Utilization, Available to Borrow) — same `SummaryRow` pattern currently in `PositionSummary.tsx`.
- **Right**: the action bar — four buttons (Deposit / Withdraw / Borrow / Repay) in a `2x2` grid, larger and more visually prominent than the current `Tabs`/`TabsList` treatment, each opening the same `ActionDialog` modal on click (identical trigger mechanism — `setOpenAction(actionType)` — just a different visual component for the trigger).

### Protocol Parameters
Removed. No replacement content — the freed space simply isn't backfilled; the dashboard is allowed to be shorter/more focused than before.

### Disconnected state
- The centered `Wallet` icon is replaced with the `BrandMark` (rendered large, e.g. `size={48}`).
- Copy unchanged ("Connect Your Wallet" / supporting sentence).
- The CTA button changes from the current bordered `border-sky-500/30 bg-sky-500/10` small button with a `Wallet` icon prefix, to a text-only `bg-gradient-to-r from-sky-400 to-violet-400` button matching the landing page's "Launch App" button style exactly (same classes, same hover/tap motion).

### Not-deployed banner
Structurally unchanged (still an amber warning banner with `ShieldAlert`), copy unchanged. This item is intentionally low-effort in the plan — "consistent visual pass" means confirming its existing amber/glass treatment still reads correctly next to the new hero band, not a rewrite.

## Component/file plan

- Modify: `app/app/page.tsx` — the hero band, ticker strip, and position panel are composed directly in this file (matching the existing pattern where `MetricCard`/`ParamCard`-equivalent markup lives inline, not as extracted components, since these are single-use layout blocks specific to this page). `DisconnectedState` and `NotDeployedBanner` (both already local functions in this file) are updated in place.
- No changes to `app/components/MetricCard.tsx`, `app/components/HealthGauge.tsx`, `app/components/PositionSummary.tsx`, or `app/components/ActionDialog.tsx` as files — `PositionSummary.tsx`'s `SummaryRow` pattern is replicated inline in `app/app/page.tsx` for the new position panel's left column (since the new panel's shape — detail rows + inline action buttons — no longer matches `PositionSummary`'s original one-column-with-tabs shape closely enough to keep it as a shared component without forcing an awkward prop API). `PositionSummary.tsx` and its export become unused after this change; per project convention, truly unused files should be deleted rather than kept as dead code — this is called out explicitly as a required implementation step, not left ambiguous.

## Testing / verification

No new test suite (matches project convention). Verification: `pnpm exec tsc --noEmit` (zero errors), `pnpm lint` (zero errors, warnings acceptable per existing project convention — pre-existing `ActionDialog.tsx` warnings unrelated), `pnpm build` (succeeds), manual browser check of `/app` in both the disconnected state (new `BrandMark` + gradient button) and — to the extent verifiable without a funded testnet wallet — the connected-state layout structure (hero band, ticker strip, position panel) via the existing `NotDeployedBanner`/loading-skeleton paths, confirming no console errors and no broken contract-read wiring.

## Execution note

Per established pattern in this project, the implementation plan for this spec is executed inline in this session (not via subagents), inside an isolated worktree.
