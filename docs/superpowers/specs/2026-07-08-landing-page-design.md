# Sentinel — Marketing Landing Page

Date: 2026-07-08
Status: Approved

## Context

The app was just rebranded from "Apex Lending" to **Sentinel** (project directory, package name, page title, header, RainbowKit `appName` all updated). The dashboard itself (`app/page.tsx`) is a fully working, previously-redesigned lending UI: connect wallet → view collateral/debt/health factor → deposit/withdraw/borrow/repay.

The user's feedback: the app currently "looks nothing like" an Awwwards-winning site, and wants a proper marketing landing page with real design ambition and marketing ideas, not just a polished dashboard. Earlier in this project we deliberately kept everything on one route (no separate marketing page) — this spec reverses that decision at the user's explicit request.

## Goals

1. A real marketing landing page at `/` that competes visually with Awwwards-tier sites: bold typography, animated hero, scroll-revealed sections, motion throughout.
2. Continue the dashboard's existing dark-glass + sky→violet visual language rather than inventing a disconnected identity — pushed further (bigger scale, more motion), not replaced.
3. Institutional-grade-precision copywriting: confident, technical, understated — trust through rigor, not hype.
4. Zero fabricated data. This is a testnet demo protocol with no real TVL/user base — the stats section shows real, verifiable protocol parameters (collateral factor, liquidation bonus, close factor, oracle staleness window) rendered with the same visual weight a live-metrics ticker would have, instead of inventing adoption numbers.
5. The existing dashboard becomes reachable via a "Launch App" CTA, unchanged in logic.

## Non-goals

- No changes to the dashboard's internal logic, contract interactions, or component structure (`MetricCard`, `HealthGauge`, `PositionSummary`, `ActionDialog` etc. are untouched — only their route changes).
- No new heavy dependencies (no WebGL/three.js/canvas libraries) — the hero's abstract motion background is built with CSS gradients/blurred shapes animated via the already-installed framer-motion.
- No fabricated TVL, user count, volume, or any other adoption/usage metric presented as real data anywhere on the page.
- No light theme.
- No new frontend test suite, consistent with the rest of this project (zero JS/TS tests repo-wide) — verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.

## Routing change

- `app/app/page.tsx` — the existing dashboard, moved verbatim from `app/page.tsx` (no logic changes, just relocated so it lives at the `/app` route instead of `/`).
- `app/page.tsx` — replaced with the new marketing landing page.
- Both routes share the existing root `app/layout.tsx` (wagmi/RainbowKit/QueryClient providers, fonts, global Toaster) — no provider duplication, no new layout file needed since the landing page doesn't require its own distinct provider tree.
- Any internal links from the landing page's nav/CTAs to the dashboard use Next.js `Link` to `/app`.

## Visual direction

Same system as the dashboard: `slate-950` background, translucent glass panels (`bg-white/[0.03]` + `backdrop-blur-xl` + `ring-1 ring-white/10`), sky-400→violet-400 accent gradient for interactive/primary elements, tabular numerals on all numeric figures, health-status green/amber/red reserved exclusively for actual health-factor semantics (not used on the marketing page, which has no live position to report). Landing page pushes the scale further than the dashboard: hero headline at a dramatically larger type size than anything in the current UI, more generous section spacing, longer/slower motion choreography (scroll-triggered reveals via framer-motion's `whileInView`).

## Page structure (`/`)

### 1. Nav
Sticky, translucent (matches dashboard header pattern). Logo mark + "Sentinel" wordmark on the left, section anchor links (How it works, Risk, Stats) center/right, "Launch App" button (sky→violet gradient, links to `/app`) on the far right.

### 2. Hero
Full-viewport-height section. Headline (institutional-precision tone, e.g. "Overcollateralized lending, engineered for solvency" — exact final copy written during implementation, this is illustrative) + one-line subheadline explaining the mechanism in plain terms (ETH-backed, health-factor-monitored, liquidation-protected). Primary CTA ("Launch App" → `/app`) + secondary CTA (scroll to "How it works"). Background: layered, slowly-animating blurred gradient blobs (sky/violet/slate, low opacity, `blur-3xl`, framer-motion `animate` on position/scale in a loop) — no WebGL, pure CSS + motion values. This is the "abstract motion/gradient hero" pattern.

### 3. Stats bar
A horizontal row of 4 large animated stat tiles directly below the hero, using the same `useAnimatedNumber` tween hook already built for the dashboard's `MetricCard`. Values are the contract's real, fixed constants — **not fetched from the chain** (they're compile-time constants on `OvercollateralizedLendingPool`, not something that changes), hardcoded as they are in the dashboard's existing "Protocol Parameters" panel:
- **75%** Collateral Factor
- **10%** Liquidation Bonus
- **50%** Close Factor
- **1hr** Oracle Staleness Window

No dollar amounts, no user/position counts, no volume — nothing that implies real-world adoption scale.

### 4. How it works
4-step horizontal sequence (stacks vertically on mobile), each step scroll-revealed (`whileInView`, staggered). Steps: **Deposit** (WETH collateral) → **Borrow** (USDC against your collateral) → **Monitor** (real-time health factor, liquidation buffer) → **Repay** (close your position, or get liquidated if health factor drops below 1.0 — stated plainly, not hidden). Each step gets an icon (lucide-react, matching the icons already used in the dashboard: Wallet-style deposit icon, TrendingUp for borrow, Shield/AlertCircle for monitor, RefreshCw-style for repay), a short headline, and 1-2 sentences of explanation.

### 5. Risk / safety deep-dive
The "institutional-grade precision" section — explains, in plain but technical language, the three real safety mechanisms already implemented in the contract: (a) the health-factor formula and the 1.0 liquidation threshold, (b) the Chainlink oracle staleness check (reverts if the price feed hasn't updated within 1 hour), (c) the close-factor/liquidation-bonus mechanics that cap how much of a position can be liquidated at once. Presented as 3 glass cards or a 3-column layout, each with a short technical explanation — this section is where "institutional-grade" is earned through specificity, not adjectives.

### 6. Final CTA band
Full-width band, larger type, single headline + "Launch App" button, positioned as the page's closing argument before the footer.

### 7. Footer
Minimal: Sentinel wordmark, a short one-line testnet disclaimer ("Currently deployed on Sepolia testnet — not audited, not for use with real funds" or similar, exact wording finalized during implementation), and any relevant links (GitHub if applicable). No fake social links, no fake press logos.

## Component/file plan

- `app/page.tsx` — new landing page, composes the section components below.
- `app/app/page.tsx` — the current dashboard, relocated verbatim (same imports adjusted for the new file depth: `@/app/components/...` paths are absolute via the `@/*` tsconfig alias, so they don't need to change).
- New: `app/components/landing/Nav.tsx`, `Hero.tsx`, `StatsBar.tsx`, `HowItWorks.tsx`, `RiskDeepDive.tsx`, `CTABand.tsx`, `Footer.tsx`.
- `app/layout.tsx` — adds the `Bricolage Grotesque` font import and `--font-display` CSS variable (see Typography addendum below); otherwise unchanged, still wraps all routes.

## Testing / verification

No new test suite (matches project convention). Verification: `pnpm exec tsc --noEmit` (zero errors), `pnpm lint` (zero errors, warnings acceptable per existing project convention), `pnpm build` (succeeds, both `/` and `/app` routes present in the build output), manual browser check of both routes and the nav-to-CTA flow (`/` → "Launch App" → `/app` renders the dashboard as before).

## Typography addendum

Follow-up user feedback: the app should read as an Awwwards-tier site, which requires a distinctive display typeface, not just layout/motion.

- **Display** (new): `Bricolage Grotesque` (variable, via `next/font/google`) — bold geometric grotesk, used exclusively for the landing page's hero headline, section headlines, and the final CTA band headline. Exposed as a third CSS variable (`--font-display`) alongside the existing `--font-geist-sans` / `--font-geist-mono` in `app/layout.tsx`, additive rather than a replacement.
- **Body/UI**: unchanged — `Geist Sans` for landing page copy, nav, and buttons.
- **Numerals/technical**: unchanged — `Geist Mono` (tabular-nums) for the stats bar figures, consistent with the dashboard's existing number treatment.
- The dashboard (`/app`) is unaffected — it continues to use only Geist Sans/Mono, since no dashboard component adopts the new `--font-display` variable. This preserves the spec's non-goal of leaving dashboard components untouched while still letting the landing page carry the bulk of the "Awwwards" visual ambition.

## Execution note

Per explicit instruction, the implementation plan for this spec is executed directly in this session without dispatching subagents.
