# Sentinel — Landing Page Redesign v2

Date: 2026-07-08
Status: Approved

## Context

The v1 landing page (implemented and merged) followed the original spec faithfully but reads as generic: every section is the same "grid of rounded glass cards" pattern, the palette is a single flat `slate-950` throughout with no tonal variation, the hero has nothing going on beyond centered text over blurred gradient blobs, and the header (both `/` and `/app`) uses a generic lucide icon (`Zap`) in a gradient box as the brand mark, with `Wallet` iconography on CTA buttons that reads as a cliché "connect wallet" visual. The user's explicit feedback: this doesn't read as an Awwwards-tier site. This spec redesigns the landing page's visual system without touching the dashboard's internal structure (that's a separate, follow-up spec).

## Goals

1. A hero with genuine motion/typographic craft, not decorative background blobs behind static centered text.
2. Structural variety across sections — each section gets a distinct layout pattern instead of the same card-grid repeated four times.
3. Tonal depth — richer per-section card/background tones instead of one flat dark color everywhere.
4. A real brand mark (custom SVG glyph) replacing the generic lucide `Zap`/`Wallet` icons, used consistently in both the landing nav and the dashboard header.
5. A reusable staggered line-reveal text animation, applied consistently to paragraph copy across the page (not just one-off fades).

## Non-goals

- No changes to the dashboard's internal component structure, contract interactions, or logic (`MetricCard`, `HealthGauge`, `PositionSummary`, `ActionDialog`, dashboard layout) — only its header adopts the new brand mark. A full dashboard restructure is a separate follow-up spec.
- No light theme.
- No new heavy dependencies — the ticker-line and reveal animations are built with framer-motion (already installed) and inline SVG; no WebGL/canvas/three.js.
- No new test suite (matches project convention). Verification remains `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.
- No fabricated metrics — the stats section still shows only the same four real fixed protocol constants (75% / 10% / 50% / 1hr), just restyled.

## Brand mark

A custom inline SVG glyph replaces the `Zap`-in-a-box mark everywhere (`Nav.tsx`, `app/app/page.tsx` dashboard header, `Footer.tsx`): an abstract angular monogram built from 2-3 straight strokes with a deliberate open gap (reads as an abstract shield/circuit-break, not a wallet or a generic bolt icon), `stroke="url(#sentinel-mark-gradient)"` using the existing sky-400→violet-400 gradient, ~28px, rendered directly next to the wordmark with no background container/box. Implemented as a small shared component (`app/components/BrandMark.tsx`) so both routes and the footer import the same glyph instead of duplicating SVG markup.

`Wallet` iconography is removed from CTA buttons site-wide on the landing page (nav, hero, CTA band) — these become text-only buttons ("Launch App", no leading icon). The dashboard's own `Wallet` icon usage (in `DisconnectedState`, an internal dashboard state) is unchanged — out of scope per the non-goals above.

## Palette system

Page background stays `slate-950` throughout (single base, per explicit decision — no alternating full-bleed section-background bands). Tonal variety comes from per-section card/surface tinting instead:

- Hero: no cards — background is the page base plus the ticker-line/grain treatment described below.
- Stats: no cards — sits directly on the page base as a ticker strip (see below).
- How it works: step "cards" become `bg-violet-950/30` with `ring-violet-400/10` (warms this section slightly, distinguishes it from risk).
- Risk deep-dive: no boxed cards (manifesto layout, see below) — but the numeral/index treatment uses `text-sky-400/20`-style ghost tone, and the section overall reads cooler via `bg-sky-950/25` applied to the numeral backdrop only.
- CTA band: no cards — page base plus a faint reprise of the hero's ticker line.

## Hero redesign

Full-viewport-height section, replacing the blurred-blob background entirely.

**Typography:** headline splits across three stacked lines mixing weight/size for contrast (kinetic typographic hero):
- Line 1 (thin, `font-display font-light`, smaller): "Overcollateralized"
- Line 2 (bold, `font-display font-black`, dramatically larger — the largest text on the page): "LENDING"
- Line 3 (thin, `font-display font-light`, smaller, back to line-1 scale): "engineered for solvency"

Each line reveals via a clip-path wipe (`clipPath: "inset(0 100% 0 0)"` → `"inset(0 0% 0 0)"`, not a simple opacity/y fade), staggered ~120ms apart via framer-motion `variants` + `staggerChildren` on the parent, triggered on mount (hero is above the fold, so `animate` not `whileInView`).

**Background:** the three blurred gradient blob `motion.div`s are removed. Replaced with:
1. A subtle film-grain/noise texture overlay: a small inline SVG `feTurbulence` filter as a `background-image` data URI, `opacity-[0.03]`, covering the full section — adds texture without a glow.
2. A single thin animated horizontal line positioned near vertical center, built as an SVG `path` following a gentle sine-wave curve across the viewport width, animating its `stroke-dashoffset` continuously (`repeat: Infinity`, slow duration ~8s, `ease: "linear"`) to read as a live ticker/health-feed line. This is implemented as a shared component (`app/components/landing/TickerLine.tsx`) so the CTA band can reuse it.

The subheadline paragraph and the "Launch App" / "How it works" button row keep their existing fade+y entrance, but the subheadline text itself now goes through the new `RevealText` line-stagger component (see below) instead of a single-block fade.

## Shared components

- **`app/components/landing/RevealText.tsx`**: takes a `text` string and a `lines` prop (pre-split array of strings, since CSS-based automatic line splitting is unreliable across viewport widths — callers provide explicit line breaks matching their design intent), renders each line wrapped in a clipping `overflow-hidden` span with an inner `motion.span` that translates from `y: "100%"` to `y: "0%"` with opacity 0→1, staggered via parent `variants`/`staggerChildren`, triggered by `whileInView` (`viewport={{ once: true, amount: 0.6 }}`). Used for: hero subheadline, every how-it-works step description, every risk deep-dive paragraph, and the CTA band headline.
- **`app/components/landing/TickerLine.tsx`**: the animated sine-wave SVG line described above, parameterized by `opacity` and `className` props so the hero (full opacity, full width) and CTA band (lower opacity, reprise) can both use it.
- **`app/components/BrandMark.tsx`**: the custom SVG glyph, parameterized by a `size` prop (defaults to 28), used by `Nav.tsx`, the dashboard header in `app/app/page.tsx`, and `Footer.tsx`.

## Section-by-section redesign

### Stats bar
Drop the 4-card grid. Single horizontal strip (`flex`, wraps on mobile) sitting directly on the page background — numerals separated by thin vertical hairline dividers (`border-l border-white/10`) rather than individual rounded boxes. Each numeral stays `font-mono tabular-nums`, large (`text-4xl sm:text-5xl`), animated via the existing `useAnimatedNumber` hook (unchanged), label beneath in small uppercase tracked text. The "fixed protocol constants" disclaimer line stays, centered beneath the strip.

### How it works
Drop the 4-card equal grid. Horizontal connected-step diagram (stacks vertically on mobile, matching the original spec's mobile behavior): each step shows a large ghost/outline numeral (`01`–`04`, `text-6xl font-display text-white/10`) instead of an icon-in-a-box, with the step title and `RevealText`-driven description beneath. Steps are visually joined by the shared `TickerLine`-style animated connecting line running horizontally behind/between them (a simplified straight-line variant, not the sine wave — a separate lightweight line-draw using `pathLength` animation), which draws itself left-to-right as the section enters the viewport (`whileInView`). Card surfaces use the `violet-950/30` tint described in the palette section, but as a subtle full-width band behind the step row rather than four separate boxes — i.e., one shared background surface, not per-step cards.

### Risk deep-dive
Drop the 3-card grid. Single-column manifesto layout: each of the three entries (health factor threshold, oracle staleness check, bounded liquidations) is a row with a large index numeral (`01`/`02`/`03`, oversized `text-7xl font-display`, tinted per the `sky-950/25`-derived ghost tone) on the left and the headline + `RevealText` paragraph on the right, separated from the next entry by a full-width hairline divider (`border-t border-white/10`) and generous vertical padding (`py-12`) instead of card padding. No rounded boxes, no `backdrop-blur`.

### CTA band
Keeps its large closing headline (now driven through `RevealText`) and single "Launch App" button (text-only, no `Wallet` icon, per the brand mark section), with the `TickerLine` component reprised behind the headline at low opacity (`opacity-20` vs. the hero's full-strength line) — the visual "bookend" tying the page's close back to its open.

### Footer
Unchanged structurally, but the `Zap` icon is replaced with `BrandMark`.

## Component/file plan

- New: `app/components/BrandMark.tsx`
- New: `app/components/landing/RevealText.tsx`
- New: `app/components/landing/TickerLine.tsx`
- Modify: `app/components/landing/Nav.tsx` (swap icon for `BrandMark`, drop `Wallet` icon from CTA, drop icon-in-gradient-box container)
- Modify: `app/components/landing/Hero.tsx` (full rewrite: kinetic type, ticker line, grain texture, drop blob backgrounds, drop `Wallet` icon from CTA)
- Modify: `app/components/landing/StatsBar.tsx` (rewrite: strip layout instead of card grid)
- Modify: `app/components/landing/HowItWorks.tsx` (rewrite: connected-line diagram instead of card grid)
- Modify: `app/components/landing/RiskDeepDive.tsx` (rewrite: manifesto layout instead of card grid)
- Modify: `app/components/landing/CTABand.tsx` (add `RevealText`, `TickerLine` reprise, drop `Wallet` icon)
- Modify: `app/components/landing/Footer.tsx` (swap `Zap` for `BrandMark`)
- Modify: `app/app/page.tsx` (dashboard header only: swap `Zap`-in-gradient-box mark for `BrandMark` — no other changes to this file, per non-goals)

## Testing / verification

No new test suite (matches project convention). Verification: `pnpm exec tsc --noEmit` (zero errors), `pnpm lint` (zero errors, warnings acceptable per existing project convention), `pnpm build` (succeeds), manual browser check of `/` (hero line-reveal + ticker animate correctly, stats strip renders, how-it-works connecting line draws on scroll, risk manifesto layout readable, CTA band reprises the ticker line) and `/app` (header shows the new brand mark, rest of dashboard unchanged).

## Execution note

Per explicit instruction, the implementation plan for this spec is executed directly in this session without dispatching subagents, inside an isolated worktree (per prior session's established preference for this project).
