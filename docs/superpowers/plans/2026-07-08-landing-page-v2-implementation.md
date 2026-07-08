# Sentinel Landing Page v2 Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the landing page's visual system per user feedback: a kinetic-typography hero with a ticker-line motif, structurally distinct section layouts instead of repeated card grids, a custom brand mark replacing generic lucide icons (on both `/` and `/app`), and a reusable staggered line-reveal text animation applied consistently across the page.

**Architecture:** Two new shared primitives (`RevealText`, `TickerLine`) under `app/components/landing/`, plus one shared brand glyph (`BrandMark`) under `app/components/` (used by both the landing nav/footer and the dashboard header). Each landing section component (`Hero`, `StatsBar`, `HowItWorks`, `RiskDeepDive`, `CTABand`) is rewritten in place — same component names/zero props, so `app/page.tsx` needs no changes. The dashboard (`app/app/page.tsx`) gets a single targeted edit: swap its header icon for `BrandMark`, nothing else.

**Tech Stack:** Next.js 16 (Turbopack), React 19, Tailwind CSS v4, framer-motion (`Variants`, `whileInView`, `clipPath`/`strokeDashoffset` animation), lucide-react.

## Global Constraints

- No dashboard component logic, contract interactions, or internal structure changes — only `app/app/page.tsx`'s header icon changes. `MetricCard`, `HealthGauge`, `PositionSummary`, `ActionDialog`, `DisconnectedState` (including its own `Wallet` icon usage) are untouched.
- No light theme. Page background stays `slate-950` throughout (single base, per approved spec) — tonal variety comes from per-section surface tints, not full-bleed background bands.
- No new heavy dependencies — animations use framer-motion (already installed) and inline SVG only.
- No fabricated metrics — stats bar still shows only the same four real fixed protocol constants (75% / 10% / 50% / 1hr).
- `Wallet` icon is removed from all landing-page CTA buttons (nav, hero, CTA band) — these become text-only. The dashboard's own `Wallet` icon usage in `DisconnectedState` is out of scope and unchanged.
- No new test suite (matches project convention). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.

---

### Task 1: Brand mark — replace lucide icons on both routes

**Files:**
- Create: `app/components/BrandMark.tsx`
- Modify: `app/components/landing/Nav.tsx`
- Modify: `app/components/landing/Footer.tsx`
- Modify: `app/app/page.tsx` (header only)

**Interfaces:**
- Produces: `BrandMark({ size?: number; className?: string })` — a self-contained SVG component with no external state, importable from `@/app/components/BrandMark`.

- [ ] **Step 1: Create `app/components/BrandMark.tsx`**

```tsx
interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 28, className }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient
          id="sentinel-mark-gradient"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
        >
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <path
        d="M5 9 H27 M5 16 H19 M13 23 H27"
        stroke="url(#sentinel-mark-gradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
```

- [ ] **Step 2: Update `app/components/landing/Nav.tsx`**

Replace the `Zap` import and icon-in-a-box container with `BrandMark`:

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrandMark } from "@/app/components/BrandMark";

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
          <BrandMark />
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

- [ ] **Step 3: Update `app/components/landing/Footer.tsx`**

```tsx
import { BrandMark } from "@/app/components/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2">
          <BrandMark size={20} />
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

- [ ] **Step 4: Update the dashboard header in `app/app/page.tsx`**

In the import line, drop `Zap` (keep the rest — `AlertCircle`, `ShieldAlert`, `Wallet` are still used elsewhere in this file, unchanged):

```tsx
import { AlertCircle, ShieldAlert, Wallet } from "lucide-react";
```

Add the import:

```tsx
import { BrandMark } from "@/app/components/BrandMark";
```

Replace the header's icon-in-a-box block:

```tsx
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 ring-1 ring-sky-400/30">
              <Zap className="h-5 w-5 text-sky-400" />
            </div>
            <div>
```

with:

```tsx
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
```

- [ ] **Step 5: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors (confirms `Zap` is fully removed from both files with no dangling references).

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 6: Commit**

```bash
git add app/components/BrandMark.tsx app/components/landing/Nav.tsx app/components/landing/Footer.tsx app/app/page.tsx
git commit -m "feat: replace lucide icon brand mark with custom SVG glyph"
```

---

### Task 2: Shared motion primitives — RevealText and TickerLine

**Files:**
- Create: `app/components/landing/RevealText.tsx`
- Create: `app/components/landing/TickerLine.tsx`

**Interfaces:**
- Produces: `RevealText({ lines: string[]; className?: string; lineClassName?: string })` — renders each line of `lines` in its own `overflow-hidden` wrapper with a `motion.span` that slides up from `y: "100%"`/`opacity: 0` to `y: "0%"`/`opacity: 1`, staggered by 0.12s per line, triggered by `whileInView`.
- Produces: `TickerLine({ className?: string; opacity?: number })` — an SVG with a continuously animated dashed wave path, used by Hero (Task 3) and CTABand (Task 7).

- [ ] **Step 1: Create `app/components/landing/RevealText.tsx`**

```tsx
"use client";

import { motion, type Variants } from "framer-motion";

interface RevealTextProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
}

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const line: Variants = {
  hidden: { y: "100%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function RevealText({ lines, className, lineClassName }: RevealTextProps) {
  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      variants={container}
      className={`block ${className ?? ""}`}
    >
      {lines.map((text, index) => (
        <span key={index} className="block overflow-hidden">
          <motion.span variants={line} className={`block ${lineClassName ?? ""}`}>
            {text}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
```

- [ ] **Step 2: Create `app/components/landing/TickerLine.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";

interface TickerLineProps {
  className?: string;
  opacity?: number;
}

export function TickerLine({ className, opacity = 1 }: TickerLineProps) {
  return (
    <svg
      viewBox="0 0 800 60"
      preserveAspectRatio="none"
      className={className}
      style={{ opacity }}
      aria-hidden
    >
      <defs>
        <linearGradient id="ticker-gradient" x1="0" y1="0" x2="800" y2="0">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d="M0 30 Q 50 5, 100 30 T 200 30 T 300 30 T 400 30 T 500 30 T 600 30 T 700 30 T 800 30"
        fill="none"
        stroke="url(#ticker-gradient)"
        strokeWidth="1.5"
        strokeDasharray="8 6"
        animate={{ strokeDashoffset: [0, -28] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
    </svg>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors. (These components have no consumers yet — Tasks 3 and 7 wire them in. `tsc` confirms they compile standalone with correct types.)

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/RevealText.tsx app/components/landing/TickerLine.tsx
git commit -m "feat: add RevealText and TickerLine shared motion primitives"
```

---

### Task 3: Hero rewrite — kinetic typography + ticker line

**Files:**
- Modify: `app/components/landing/Hero.tsx`

**Interfaces:**
- Consumes: `TickerLine` and `RevealText` from Task 2.
- Produces: no change to `Hero`'s external API (still a zero-prop component) — `app/page.tsx` needs no changes.

- [ ] **Step 1: Rewrite `app/components/landing/Hero.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { TickerLine } from "@/app/components/landing/TickerLine";
import { RevealText } from "@/app/components/landing/RevealText";

const lineContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const lineWipe: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  visible: {
    clipPath: "inset(0 0% 0 0)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <TickerLine className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-16 w-full -translate-y-1/2" />

      <motion.h1
        initial="hidden"
        animate="visible"
        variants={lineContainer}
        className="font-display max-w-4xl leading-[1.05] tracking-tight text-slate-50"
      >
        <span className="block overflow-hidden">
          <motion.span
            variants={lineWipe}
            className="block text-3xl font-light sm:text-4xl"
          >
            Overcollateralized
          </motion.span>
        </span>
        <span className="block overflow-hidden">
          <motion.span
            variants={lineWipe}
            className="block text-6xl font-black sm:text-8xl"
          >
            LENDING
          </motion.span>
        </span>
        <span className="block overflow-hidden">
          <motion.span
            variants={lineWipe}
            className="block text-3xl font-light sm:text-4xl"
          >
            engineered for solvency
          </motion.span>
        </span>
      </motion.h1>

      <RevealText
        lines={[
          "Deposit ETH, borrow USDC against it, and track your position's",
          "health factor in real time — liquidation-protected by design.",
        ]}
        className="mt-8 max-w-xl text-lg text-slate-400"
        lineClassName="text-lg text-slate-400"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.9, ease: "easeOut" }}
        className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
      >
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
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

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/Hero.tsx
git commit -m "feat: rewrite hero with kinetic typography and ticker line"
```

---

### Task 4: Stats bar rewrite — ticker strip

**Files:**
- Modify: `app/components/landing/StatsBar.tsx`

**Interfaces:** no change to external API.

- [ ] **Step 1: Rewrite `app/components/landing/StatsBar.tsx`**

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

function StatEntry({ stat, index }: { stat: Stat; index: number }) {
  const animated = useAnimatedNumber(stat.value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`flex flex-1 flex-col items-center px-6 py-4 text-center ${
        index > 0 ? "sm:border-l sm:border-white/10" : ""
      }`}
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
      <div className="flex flex-col divide-y divide-white/10 sm:flex-row sm:divide-y-0">
        {STATS.map((stat, index) => (
          <StatEntry key={stat.label} stat={stat} index={index} />
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">
        Fixed protocol constants, not live market data.
      </p>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/StatsBar.tsx
git commit -m "feat: rewrite stats bar as a divided ticker strip"
```

---

### Task 5: How it works rewrite — connected-line diagram

**Files:**
- Modify: `app/components/landing/HowItWorks.tsx`

**Interfaces:**
- Consumes: `RevealText` from Task 2.

- [ ] **Step 1: Rewrite `app/components/landing/HowItWorks.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { RevealText } from "@/app/components/landing/RevealText";

interface Step {
  number: string;
  title: string;
  lines: string[];
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Deposit",
    lines: ["Deposit WETH as collateral into the pool."],
  },
  {
    number: "02",
    title: "Borrow",
    lines: [
      "Borrow USDC against your collateral,",
      "up to the 75% collateral factor.",
    ],
  },
  {
    number: "03",
    title: "Monitor",
    lines: ["Track your real-time health factor", "and liquidation buffer."],
  },
  {
    number: "04",
    title: "Repay",
    lines: [
      "Repay to close your position, or risk liquidation",
      "if your health factor drops below 1.0.",
    ],
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative mx-auto max-w-6xl px-6 py-24 lg:px-8"
    >
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
      >
        How it works
      </motion.h2>

      <div className="relative mt-16 rounded-3xl bg-violet-950/30 p-8 ring-1 ring-violet-400/10 sm:p-12">
        <motion.div
          aria-hidden
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute left-12 right-12 top-[52px] hidden h-px origin-left bg-gradient-to-r from-sky-400/40 to-violet-400/40 md:block"
        />

        <div className="grid gap-10 md:grid-cols-4">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.15 }}
              className="relative"
            >
              <p className="font-display text-6xl text-white/10">
                {step.number}
              </p>
              <h3 className="mt-2 text-sm font-semibold text-slate-50">
                {step.title}
              </h3>
              <RevealText
                lines={step.lines}
                className="mt-2 text-sm text-slate-400"
                lineClassName="text-sm text-slate-400"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/HowItWorks.tsx
git commit -m "feat: rewrite how-it-works as a connected-line diagram"
```

---

### Task 6: Risk deep-dive rewrite — manifesto layout

**Files:**
- Modify: `app/components/landing/RiskDeepDive.tsx`

**Interfaces:**
- Consumes: `RevealText` from Task 2.

- [ ] **Step 1: Rewrite `app/components/landing/RiskDeepDive.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { RevealText } from "@/app/components/landing/RevealText";

interface RiskEntry {
  number: string;
  title: string;
  lines: string[];
}

const ENTRIES: RiskEntry[] = [
  {
    number: "01",
    title: "Health factor threshold",
    lines: [
      "Health factor is (collateral value × collateral factor) ÷ debt.",
      "It must stay at or above 1.0 — drop below that and the",
      "position becomes eligible for liquidation.",
    ],
  },
  {
    number: "02",
    title: "Oracle staleness check",
    lines: [
      "Every price read validates the Chainlink feed's last update",
      "against a 1-hour staleness window. Stale prices revert the",
      "transaction instead of pricing collateral incorrectly.",
    ],
  },
  {
    number: "03",
    title: "Bounded liquidations",
    lines: [
      "A 50% close factor caps how much of a position can be",
      "liquidated in a single transaction, and a 10% liquidation",
      "bonus compensates liquidators without over-penalizing borrowers.",
    ],
  },
];

export function RiskDeepDive() {
  return (
    <section id="risk" className="mx-auto max-w-5xl px-6 py-24 lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
      >
        Built for solvency, not speculation
      </motion.h2>

      <div className="mt-16 divide-y divide-white/10">
        {ENTRIES.map((entry, index) => (
          <motion.div
            key={entry.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="flex flex-col gap-4 py-12 sm:flex-row sm:gap-10"
          >
            <p className="font-display shrink-0 bg-gradient-to-b from-sky-400/30 to-sky-950/10 bg-clip-text text-7xl font-black text-transparent">
              {entry.number}
            </p>
            <div>
              <h3 className="text-lg font-semibold text-slate-50">
                {entry.title}
              </h3>
              <RevealText
                lines={entry.lines}
                className="mt-3 max-w-2xl text-sm text-slate-400"
                lineClassName="text-sm text-slate-400"
              />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/RiskDeepDive.tsx
git commit -m "feat: rewrite risk deep-dive as a manifesto layout"
```

---

### Task 7: CTA band rewrite — RevealText headline + ticker reprise

**Files:**
- Modify: `app/components/landing/CTABand.tsx`

**Interfaces:**
- Consumes: `RevealText` and `TickerLine` from Task 2.

- [ ] **Step 1: Rewrite `app/components/landing/CTABand.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RevealText } from "@/app/components/landing/RevealText";
import { TickerLine } from "@/app/components/landing/TickerLine";

export function CTABand() {
  return (
    <section className="relative mx-auto max-w-5xl overflow-hidden px-6 py-24 text-center lg:px-8">
      <TickerLine
        opacity={0.2}
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-16 w-full -translate-y-1/2"
      />

      <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
        <RevealText
          lines={["Deposit.", "Borrow.", "Stay solvent."]}
          lineClassName="text-4xl font-semibold sm:text-5xl"
        />
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mt-8 flex justify-center"
      >
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            Launch App
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/CTABand.tsx
git commit -m "feat: rewrite CTA band with staggered headline and ticker reprise"
```

---

### Task 8: Whole-page verification

**Files:** none (verification only)

- [ ] **Step 1: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm lint`
Expected: zero errors (warnings acceptable per existing project convention — the pre-existing `ActionDialog.tsx` warnings are unrelated to this work).

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: build succeeds; route list includes both `/` and `/app`.

- [ ] **Step 3: Manual browser check**

Run `pnpm start` in the background, then check:
- `/`: hero's three headline lines wipe in with staggered clip-path reveal, the ticker line animates continuously behind the headline, the subheadline's two lines slide up in sequence on scroll into view. Stats strip shows four numerals separated by hairline dividers (no card boxes). How-it-works shows large ghost numerals with a connecting line that draws itself left-to-right on scroll, step descriptions reveal line-by-line. Risk section shows the manifesto layout (numeral + headline + paragraph rows, no boxes) with paragraphs revealing line-by-line. CTA band's three-word headline reveals staggered, with a faint ticker line behind it. Nav, hero, and CTA "Launch App" buttons are text-only (no icon) and all link to `/app`.
- `/app`: header shows the new `BrandMark` glyph (no `Zap` icon-in-box), rest of the dashboard unchanged from before this redesign.

- [ ] **Step 4: Stop the server**

```bash
pkill -f "next start"
```
