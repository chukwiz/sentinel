# Sentinel Marketing Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the app into a real Awwwards-tier marketing landing page at `/` and the existing dashboard (relocated verbatim) at `/app`, with a new display typeface carrying the landing page's visual ambition.

**Architecture:** Next.js App Router. The dashboard moves from `app/page.tsx` to `app/app/page.tsx` (a route segment literally named `app`, producing the `/app` URL) with zero logic changes. `app/page.tsx` becomes a new landing page composed of section components under `app/components/landing/`. All routes continue to share the existing root `app/layout.tsx` (wagmi/RainbowKit/QueryClient providers).

**Tech Stack:** Next.js 16 (Turbopack), React 19, Tailwind CSS v4 (CSS-variable theme in `app/globals.css`, no `tailwind.config.js`), framer-motion, lucide-react, `next/font/google`.

## Global Constraints

- No new heavy dependencies — no WebGL/three.js/canvas. Motion background uses CSS gradients/blurred shapes animated with framer-motion, already installed.
- No fabricated TVL, user count, volume, or adoption metrics anywhere on the landing page. Stats bar shows only the protocol's real, fixed constants: 75% Collateral Factor, 10% Liquidation Bonus, 50% Close Factor, 1hr Oracle Staleness Window.
- No light theme — `slate-950` background, dark-glass panels (`bg-white/[0.03]` + `backdrop-blur-xl` + `ring-1 ring-white/10`) throughout, matching the dashboard's existing visual language.
- Sky-400→violet-400 gradient reserved for interactive/primary elements (CTA buttons, icon badges). Health-status green/amber/red reserved exclusively for actual health-factor semantics — never used on the landing page.
- Tabular numerals (`tabular-nums`, `font-mono` for the stats bar) on all numeric figures, matching the dashboard's `MetricCard`/`HealthGauge` convention.
- No dashboard component logic, contract interactions, or internal component structure changes — `MetricCard`, `HealthGauge`, `PositionSummary`, `ActionDialog` are untouched, only their route changes.
- No new test suite (matches project convention — zero JS/TS tests repo-wide). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser/curl check.
- Display typeface (`Bricolage Grotesque`) is scoped exclusively to the landing page's headlines — the dashboard continues using only Geist Sans/Mono.

---

### Task 1: Add the display typeface

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: a `font-display` Tailwind utility class (via the `--font-display` CSS variable), usable by any landing component from Task 2 onward.

- [ ] **Step 1: Add the `Bricolage_Grotesque` font import and variable to `app/layout.tsx`**

In `app/layout.tsx`, add the import and font instance alongside the existing `Geist`/`Geist_Mono`:

```tsx
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
```

```tsx
const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});
```

Add `bricolageGrotesque.variable` to the `<html>` className, next to the two existing font variables:

```tsx
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolageGrotesque.variable} h-full dark antialiased`}
    >
```

- [ ] **Step 2: Register the `--font-display` theme variable in `app/globals.css`**

In the `@theme inline { ... }` block, add a new line directly below the existing `--font-mono` line:

```css
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  --font-display: var(--font-bricolage);
```

- [ ] **Step 3: Verify the font is bundled**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds. Confirm the font was bundled:

```bash
find .next/static/media -iname "*bricolage*"
```

Expected: at least one `.woff2` file matching `bricolage`.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "feat: add Bricolage Grotesque display typeface for landing page"
```

---

### Task 2: Relocate the dashboard to `/app` and stand up the landing page shell (Nav + Hero)

**Files:**
- Move: `app/page.tsx` → `app/app/page.tsx` (verbatim, no content changes)
- Create: `app/components/landing/Nav.tsx`
- Create: `app/components/landing/Hero.tsx`
- Create: `app/page.tsx` (new landing page)

**Interfaces:**
- Consumes: `font-display` utility from Task 1.
- Produces: `Nav` and `Hero` components, composed by `app/page.tsx`. Later tasks (3-6) import and append further section components to this same file.

- [ ] **Step 1: Relocate the dashboard**

```bash
mkdir -p app/app
git mv app/page.tsx app/app/page.tsx
```

No content changes — the file's `@/app/components/...` and `@/lib/...` imports are already absolute via the `@/*` tsconfig alias, so they resolve identically from the new path.

- [ ] **Step 2: Create `app/components/landing/Nav.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";

const SECTIONS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#risk", label: "Risk" },
  { href: "#stats", label: "Stats" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 ring-1 ring-sky-400/30">
            <Zap className="h-5 w-5 text-sky-400" />
          </div>
          <p className="font-display text-lg font-semibold tracking-tight text-slate-50">
            Sentinel
          </p>
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="text-sm text-slate-400 transition hover:text-slate-50"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            Launch App
          </Link>
        </motion.div>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Create `app/components/landing/Hero.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Wallet } from "lucide-react";

export function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
          animate={{
            x: [0, 60, -40, 0],
            y: [0, -50, 30, 0],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-1/4 top-1/3 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl"
          animate={{
            x: [0, -70, 40, 0],
            y: [0, 40, -30, 0],
            scale: [1, 0.9, 1.2, 1],
          }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 left-1/3 h-80 w-80 rounded-full bg-slate-400/10 blur-3xl"
          animate={{
            x: [0, 40, -60, 0],
            y: [0, -30, 20, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="font-display max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-slate-50 sm:text-7xl"
      >
        Overcollateralized lending,
        <br />
        engineered for solvency
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        className="mt-6 max-w-xl text-lg text-slate-400"
      >
        Deposit ETH, borrow USDC against it, and track your position&apos;s
        health factor in real time — liquidation-protected by design.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
        className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
      >
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            <Wallet className="h-4 w-4" />
            Launch App
          </Link>
        </motion.div>
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-8 py-3 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:text-slate-50"
        >
          <ArrowDown className="h-4 w-4" />
          How it works
        </a>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 4: Create the new `app/page.tsx`**

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
    </div>
  );
}
```

- [ ] **Step 5: Verify both routes build and render**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds; the route list printed includes both `/` and `/app`.

Run:
```bash
(pnpm start > /tmp/sentinel-verify.log 2>&1 &)
sleep 2
curl -s -o /dev/null -w "/ -> %{http_code}\n" http://localhost:3000/
curl -s -o /dev/null -w "/app -> %{http_code}\n" http://localhost:3000/app
pkill -f "next start"
```
Expected: both print `200`.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/app/page.tsx app/components/landing/Nav.tsx app/components/landing/Hero.tsx
git commit -m "feat: relocate dashboard to /app, add landing page nav and hero"
```

---

### Task 3: Stats bar section

**Files:**
- Create: `app/components/landing/StatsBar.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `useAnimatedNumber(target: number, duration?: number): number` from `@/lib/hooks/useAnimatedNumber` (existing hook, used identically to `MetricCard`).
- Produces: `StatsBar` component, appended to `app/page.tsx` after `<Hero />`.

- [ ] **Step 1: Create `app/components/landing/StatsBar.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";

interface Stat {
  value: number;
  format: (value: number) => string;
  label: string;
}

const STATS: Stat[] = [
  { value: 75, format: (v) => `${v.toFixed(0)}%`, label: "Collateral Factor" },
  { value: 10, format: (v) => `${v.toFixed(0)}%`, label: "Liquidation Bonus" },
  { value: 50, format: (v) => `${v.toFixed(0)}%`, label: "Close Factor" },
  {
    value: 1,
    format: (v) => `${v.toFixed(0)}hr`,
    label: "Oracle Staleness Window",
  },
];

function StatTile({ stat, index }: { stat: Stat; index: number }) {
  const animated = useAnimatedNumber(stat.value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur-xl"
    >
      <p className="font-mono text-4xl font-semibold tabular-nums text-slate-50 sm:text-5xl">
        {stat.format(animated)}
      </p>
      <p className="mt-3 text-xs uppercase tracking-wider text-slate-400">
        {stat.label}
      </p>
    </motion.div>
  );
}

export function StatsBar() {
  return (
    <section id="stats" className="mx-auto max-w-6xl px-6 py-20 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, index) => (
          <StatTile key={stat.label} stat={stat} index={index} />
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">
        Fixed protocol constants, not live market data.
      </p>
    </section>
  );
}
```

- [ ] **Step 2: Wire `StatsBar` into `app/page.tsx`**

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { StatsBar } from "@/app/components/landing/StatsBar";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
      <StatsBar />
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/StatsBar.tsx app/page.tsx
git commit -m "feat: add landing page stats bar"
```

---

### Task 4: How it works section

**Files:**
- Create: `app/components/landing/HowItWorks.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Produces: `HowItWorks` component, appended to `app/page.tsx` after `<StatsBar />`. Provides the `#how-it-works` anchor target that `Nav` already links to.

- [ ] **Step 1: Create `app/components/landing/HowItWorks.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { RefreshCw, Shield, TrendingUp, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Step {
  icon: LucideIcon;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  {
    icon: Wallet,
    title: "Deposit",
    description: "Deposit WETH as collateral into the pool.",
  },
  {
    icon: TrendingUp,
    title: "Borrow",
    description:
      "Borrow USDC against your collateral, up to the 75% collateral factor.",
  },
  {
    icon: Shield,
    title: "Monitor",
    description:
      "Track your real-time health factor and liquidation buffer.",
  },
  {
    icon: RefreshCw,
    title: "Repay",
    description:
      "Repay to close your position, or risk liquidation if your health factor drops below 1.0.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
      >
        How it works
      </motion.h2>

      <div className="mt-14 grid gap-6 md:grid-cols-4">
        {STEPS.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, delay: index * 0.12 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 ring-1 ring-sky-400/30">
              <step.icon className="h-5 w-5 text-sky-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-50">
              {step.title}
            </h3>
            <p className="mt-2 text-sm text-slate-400">{step.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Wire `HowItWorks` into `app/page.tsx`**

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
      <StatsBar />
      <HowItWorks />
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/HowItWorks.tsx app/page.tsx
git commit -m "feat: add landing page how-it-works section"
```

---

### Task 5: Risk deep-dive section

**Files:**
- Create: `app/components/landing/RiskDeepDive.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Produces: `RiskDeepDive` component, appended to `app/page.tsx` after `<HowItWorks />`. Provides the `#risk` anchor target that `Nav` already links to.

- [ ] **Step 1: Create `app/components/landing/RiskDeepDive.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Clock, Scale } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface RiskCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

const CARDS: RiskCard[] = [
  {
    icon: AlertTriangle,
    title: "Health factor threshold",
    description:
      "Health factor is (collateral value × collateral factor) ÷ debt. It must stay at or above 1.0 — drop below that and the position becomes eligible for liquidation.",
  },
  {
    icon: Clock,
    title: "Oracle staleness check",
    description:
      "Every price read validates the Chainlink feed's last update against a 1-hour staleness window. Stale prices revert the transaction instead of pricing collateral incorrectly.",
  },
  {
    icon: Scale,
    title: "Bounded liquidations",
    description:
      "A 50% close factor caps how much of a position can be liquidated in a single transaction, and a 10% liquidation bonus compensates liquidators without over-penalizing borrowers.",
  },
];

export function RiskDeepDive() {
  return (
    <section id="risk" className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
      >
        Built for solvency, not speculation
      </motion.h2>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {CARDS.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, delay: index * 0.12 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 ring-1 ring-sky-400/30">
              <card.icon className="h-5 w-5 text-sky-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-50">
              {card.title}
            </h3>
            <p className="mt-2 text-sm text-slate-400">{card.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Wire `RiskDeepDive` into `app/page.tsx`**

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";
import { RiskDeepDive } from "@/app/components/landing/RiskDeepDive";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
      <StatsBar />
      <HowItWorks />
      <RiskDeepDive />
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/RiskDeepDive.tsx app/page.tsx
git commit -m "feat: add landing page risk deep-dive section"
```

---

### Task 6: Final CTA band and footer

**Files:**
- Create: `app/components/landing/CTABand.tsx`
- Create: `app/components/landing/Footer.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Produces: `CTABand` and `Footer` components, appended to `app/page.tsx` after `<RiskDeepDive />`, completing the landing page composition.

- [ ] **Step 1: Create `app/components/landing/CTABand.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Wallet } from "lucide-react";

export function CTABand() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 text-center lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl"
      >
        Deposit. Borrow. Stay solvent.
      </motion.h2>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-8 flex justify-center"
      >
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            <Wallet className="h-4 w-4" />
            Launch App
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 2: Create `app/components/landing/Footer.tsx`**

```tsx
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-sky-400" />
          <span className="text-sm font-semibold text-slate-50">Sentinel</span>
        </div>
        <p className="text-xs text-slate-500">
          Deployed on Sepolia testnet. Not audited, not for use with real
          funds.
        </p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Wire `CTABand` and `Footer` into `app/page.tsx`**

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";
import { RiskDeepDive } from "@/app/components/landing/RiskDeepDive";
import { CTABand } from "@/app/components/landing/CTABand";
import { Footer } from "@/app/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
      <StatsBar />
      <HowItWorks />
      <RiskDeepDive />
      <CTABand />
      <Footer />
    </div>
  );
}
```

- [ ] **Step 4: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 5: Commit**

```bash
git add app/components/landing/CTABand.tsx app/components/landing/Footer.tsx app/page.tsx
git commit -m "feat: add landing page CTA band and footer"
```

---

### Task 7: Whole-page verification

**Files:** none (verification only)

- [ ] **Step 1: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm lint`
Expected: zero errors (warnings acceptable per existing project convention).

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: build succeeds; route list includes both `/` and `/app`.

- [ ] **Step 3: Manual browser check**

Run: `pnpm start` in the background, then in a browser (or via the `browse` tool):
- Visit `/` — confirm hero renders with the animated gradient background and `font-display` headline, stats bar values count up, `How it works` / `Risk` sections reveal on scroll.
- Click each nav anchor link (`How it works`, `Risk`, `Stats`) — confirm the page scrolls to the matching section.
- Click "Launch App" in the nav, hero, and CTA band — confirm each navigates to `/app` and the dashboard renders exactly as before (unchanged connect-wallet flow, metric cards, health gauge).

- [ ] **Step 4: Stop the server**

```bash
pkill -f "next start"
```
