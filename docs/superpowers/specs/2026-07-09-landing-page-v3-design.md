# Sentinel — Landing Page v3: Web3 SaaS Redesign

Date: 2026-07-09
Status: Approved

## Context

The v2 redesign (kinetic-typography hero, manifesto-style risk section, ticker-line motif) shipped and was well-received structurally, but the user wants the landing page to read as a real **web3 SaaS product page** — closer to how Chutes, Altius, and Privy present themselves — rather than a minimal art-directed single-page site. Reference research (screenshots + text extraction from all three sites) surfaced recurring patterns: alternating full-bleed section background bands, a real embedded product screenshot in the hero (not just abstract type/motion), a "trusted by"/"built with" logo bar, dense numbered feature cards with eyebrow micro-labels, big stat bands, and a code-snippet panel for developer credibility. The user also explicitly asked for more text, detail, and section variety than the current page has.

This spec covers the **landing page only**. The `/app` dashboard shell and internal dashboard restructuring are explicitly out of scope — a separate spec follows once this ships.

## Goals

1. Adopt alternating dark background bands (`#020617` near-black ↔ `#0f172a` lighter slate) across sections for the "distinct product sections" rhythm seen in all three references — while staying fully dark-theme (no light/white bands, preserving the existing non-negotiable).
2. Replace the hero's purely abstract/typographic treatment with a concrete addition: a framed, non-interactive mockup of the real dashboard UI (health gauge + metric cards), styled like Privy's embedded product screenshot.
3. Add a "Built with" bar showing the protocol's real technical integrations (Chainlink, Ethereum, Foundry, RainbowKit, wagmi) as text wordmarks — the honest equivalent of Altius/Privy's "trusted by" logo bar, with zero fabricated claims.
4. Expand copy depth and section count: eyebrow micro-labels before every section headline (Altius pattern), fuller descriptive copy per how-it-works step, a new "For developers" code-panel section showing a real, accurate wagmi snippet against this protocol's actual `getHealthFactor` ABI function.
5. Expand the stats section from a thin ticker strip into a fuller "by the numbers" band with a one-line explanation under each of the four real protocol constants (Privy stat-band pattern).
6. Expand the footer from a single line to a multi-column layout (Product / Protocol / Brand), using only real in-page anchors — no invented external links (no blog, no docs site, no social links that don't exist).

## Non-goals

- No changes to `/app` (dashboard shell or internals) — separate follow-up spec.
- No light/white theme anywhere — all new bands stay dark, varying only between `#020617` and `#0f172a`.
- No fabricated trust signals: no fake investor logos, no fake user/adoption numbers, no invented case studies or testimonials. The "Built with" bar lists only technologies actually used in this codebase (verified against `package.json` and `lib/abis.ts`).
- No third-party trademarked logo image assets (SVG/PNG logos for Chainlink, Ethereum, etc.) — rendered as styled text wordmarks only, avoiding both a licensing question and a missing-asset problem.
- No new heavy dependencies — same constraint as v1/v2 (framer-motion + inline SVG/CSS only, no syntax-highlighting library for the code panel — the snippet is styled monospace text with manually-applied color spans for a handful of tokens, not a full highlighter).
- The code panel's snippet must be accurate to the real ABI (`lib/abis.ts`) and real dashboard usage pattern (`app/app/page.tsx`'s `useReadContract` call) — not illustrative pseudocode.
- No new test suite (matches project convention). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.

## Band system

Two dark tones alternate section-by-section (page background itself switches, not just card surfaces — the key structural difference from v2):

| Section | Background |
|---|---|
| Hero | `#020617` (near-black) |
| Built with | `#0f172a` (lighter slate) |
| By the numbers | `#020617` |
| How it works | `#0f172a` |
| For developers | `#020617` |
| Risk deep-dive | `#0f172a` |
| Final CTA | `#020617` |
| Footer | `#0f172a` |

Implemented as each section's own `<section className="bg-[...]">` wrapper (not the page-level wrapper), so `app/page.tsx`'s outer div drops its flat `bg-slate-950` in favor of each child section owning its band color; the outer div keeps only the ambient radial-gradient wash (already shipped) layered above the flat bands via a `fixed` overlay.

## Eyebrow label pattern

New shared convention (not a separate component — a consistent className pattern applied inline at each call site, since it's just a styled span, not reusable logic): small uppercase tracked text, `text-xs font-semibold uppercase tracking-widest text-sky-400`, positioned above each section's `h2`. Labels: "Built With" (bar), "By The Numbers" (stats), "The Process" (how it works), "For Developers" (code panel), "Safety Mechanisms" (risk).

## Section-by-section detail

### 1. Hero
Unchanged: kinetic three-line headline, ticker line, grid pattern background, RevealText subheadline, CTAs. **Addition**: below the CTA row, a framed dashboard mockup — a static, non-interactive recreation using the same visual language as the real `MetricCard`/`HealthGauge` components (rounded glass panels, tabular-nums, health-status green ring) inside a browser-chrome frame (three dot traffic-light circles top-left, matching macOS/browser window styling), `whileInView` fade+scale-in. This is clearly a mockup (static numbers, no wallet connection), not a live embed — avoiding any implication of fabricated live data.

### 2. Built with (new)
Eyebrow "Built With" + row of text wordmarks for: Chainlink, Ethereum, Foundry, RainbowKit, wagmi — `text-2xl font-display font-semibold text-slate-500`, evenly spaced, grayscale/muted (not full-color branding, since these are text wordmarks not logos), on the `#0f172a` band.

### 3. By the numbers (stats, expanded)
Eyebrow "By The Numbers" + the same four real constants (75% / 10% / 50% / 1hr), each now with a one-line explanation beneath the label:
- **75% Collateral Factor** — "Maximum borrowing power against deposited collateral."
- **10% Liquidation Bonus** — "Incentive paid to liquidators for closing unsafe positions."
- **50% Close Factor** — "Maximum portion of a position liquidated in one transaction."
- **1hr Oracle Staleness Window** — "Price feed must update within this window or transactions revert."

Layout stays the divided-strip pattern from v2 (no boxed cards), just larger vertical rhythm to accommodate the extra line.

### 4. How it works (expanded copy)
Eyebrow "The Process" added above the existing headline. Each step's `RevealText` lines expand from the current 1-2 short lines to a fuller 2-3 sentence explanation (still using `RevealText`, more lines per step). Layout (ghost numerals, connected diagram — sans the removed connecting line per the prior tweak) unchanged.

### 5. For developers (new)
Eyebrow "For Developers" + headline ("Composable by design") + one paragraph on EVM-standard integration, paired with a code panel: dark editor-styled `<pre>` block (`bg-slate-900`, rounded, `ring-1 ring-white/10`, macOS-style traffic-light dots in a header bar) showing:

```tsx
import { useReadContract } from "wagmi";

const { data: healthFactor } = useReadContract({
  address: LENDING_POOL_ADDRESS,
  abi: LENDING_POOL_ABI,
  functionName: "getHealthFactor",
  args: [userAddress],
});
```

This is the real pattern already used in `app/app/page.tsx` against the real `getHealthFactor` ABI entry in `lib/abis.ts` — not illustrative pseudocode. A handful of tokens (keywords, string literals) get manually-applied color spans (`text-violet-400` for keywords, `text-emerald-400` for strings) for a "syntax highlighted" look without a highlighting library.

### 6. Risk deep-dive
Eyebrow "Safety Mechanisms" added above the existing headline. Layout and copy otherwise unchanged from v2 (already substantial).

### 7. Final CTA
Unchanged structurally (RevealText three-line headline, ticker-line reprise), with one added supporting line of body text beneath the headline before the button: "Deployed on Sepolia testnet — start building your position today."

### 8. Footer (expanded)
Three columns replacing the current single row:
- **Product**: in-page anchors — How it works, Risk, Stats, For Developers (all real `#id` links already on the page).
- **Protocol**: "Sepolia Testnet", the existing disclaimer text.
- **Brand**: `BrandMark` + "Sentinel" + one-line tagline (e.g. "Overcollateralized lending, engineered for solvency" — echoing the hero).

No external links are added (no blog/docs/social — none of those exist for this project; adding them would be fabricated).

## Component/file plan

- Modify: `app/page.tsx` — outer wrapper drops flat `bg-slate-950` (bands now live per-section), section order gains two new components.
- Modify: `app/components/landing/Hero.tsx` — add the framed dashboard mockup below the CTA row.
- New: `app/components/landing/BuiltWith.tsx`
- Modify: `app/components/landing/StatsBar.tsx` — add per-stat description line; rename internal band color to `#020617` (`bg-slate-950` — already the default, no change needed there, but section explicitly sets it rather than inheriting).
- Modify: `app/components/landing/HowItWorks.tsx` — add eyebrow label, expand step copy, set section band to `#0f172a` (`bg-slate-900`, closest Tailwind token to `#0f172a`).
- New: `app/components/landing/CodePanel.tsx`
- Modify: `app/components/landing/RiskDeepDive.tsx` — add eyebrow label, set band to `#0f172a`.
- Modify: `app/components/landing/CTABand.tsx` — add supporting line, band stays `#020617`.
- Modify: `app/components/landing/Footer.tsx` — three-column layout, band `#0f172a`.

Tailwind's `slate-950` (`#020617`) and `slate-900` (`#0f172a`) are the exact default-palette matches for the two band colors, so implementation uses `bg-slate-950` / `bg-slate-900` utility classes directly rather than arbitrary hex values.

## Testing / verification

No new test suite (matches project convention). Verification: `pnpm exec tsc --noEmit` (zero errors), `pnpm lint` (zero errors, warnings acceptable per existing project convention — pre-existing `ActionDialog.tsx` warnings unrelated), `pnpm build` (succeeds), manual browser check confirming the alternating band rhythm reads correctly, the hero mockup renders as clearly-static (no confusion with live data), the code panel snippet matches the real ABI, and the footer's in-page anchors all scroll to their matching sections.

## Execution note

Per established pattern in this project, the implementation plan for this spec is executed inline in this session (not via subagents), inside an isolated worktree.
