# Sentinel Landing Page v3 Web3-SaaS Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the landing page into a "web3 SaaS product page" per the approved spec: alternating dark section bands, a framed dashboard mockup in the hero, an honest "built with" tech bar, eyebrow labels, expanded stats/how-it-works copy, a real code panel, and an expanded footer.

**Architecture:** Two new section components (`BuiltWith`, `CodePanel`) join the existing five landing sections. Every section component now owns its own full-bleed background color (`bg-slate-950` or `bg-slate-900`) instead of inheriting a flat page-level background — `app/page.tsx`'s wrapper drops its `bg-slate-950` and the fixed radial-gradient wash (superseded by the opaque band system; flat alternating blocks read cleaner than a cross-band gradient wash, matching how the Altius reference actually does it).

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, framer-motion, existing `RevealText`/`TickerLine`/`BrandMark` primitives (unchanged).

## Global Constraints

- No changes to `/app` (dashboard shell or internals) — separate follow-up spec.
- No light/white theme anywhere — bands alternate only between `bg-slate-950` (`#020617`) and `bg-slate-900` (`#0f172a`).
- No fabricated trust signals — the "Built With" bar lists only real dependencies verified in `package.json` (`wagmi`, `@rainbow-me/rainbowkit`) and real integrations (`Chainlink` via `PRICE_FEED_ABI`, `Ethereum`/`Foundry` per `foundry.toml`). No fake logos, no invented stats, no invented case studies.
- No third-party trademarked logo image assets — tech names render as styled text wordmarks only.
- No new heavy dependencies — no syntax-highlighting library. The code panel uses manually-applied color spans on a small token array.
- The code panel's snippet must match the real ABI (`lib/abis.ts`'s `getHealthFactor` entry) and the real usage pattern already in `app/app/page.tsx`.
- No new test suite (matches project convention). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.

---

### Task 1: Hero — framed dashboard mockup + explicit band

**Files:**
- Modify: `app/components/landing/Hero.tsx`

- [ ] **Step 1: Add `bg-slate-950` to the section and a framed dashboard mockup below the CTA row**

In `app/components/landing/Hero.tsx`, change the section's className to add the explicit band color (it previously inherited a flat background from the page wrapper, which is being removed in Task 9):

```tsx
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-24 text-center">
```

Add this block immediately after the existing CTA `motion.div` (the one containing the "Launch App" / "How it works" links), before the closing `</section>`:

```tsx
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mt-16 w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/40 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/60 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-500/60" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/60" />
          <span className="h-3 w-3 rounded-full bg-green-500/60" />
          <span className="ml-3 text-xs text-slate-500">sentinel.app/app</span>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Collateral
            </p>
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-slate-50">
              2.500 WETH
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Debt
            </p>
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-slate-50">
              $3,200.00
            </p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Health Factor
            </p>
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-emerald-400">
              1.85
            </p>
          </div>
        </div>
      </motion.div>
```

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/Hero.tsx
git commit -m "feat: add framed dashboard mockup to hero"
```

---

### Task 2: Built-with bar (new)

**Files:**
- Create: `app/components/landing/BuiltWith.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create `app/components/landing/BuiltWith.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";

const TECHNOLOGIES = ["Chainlink", "Ethereum", "Foundry", "RainbowKit", "wagmi"];

export function BuiltWith() {
  return (
    <section className="bg-slate-900 px-6 py-16 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Built With
        </p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
        >
          {TECHNOLOGIES.map((tech) => (
            <span
              key={tech}
              className="font-display text-2xl font-semibold text-slate-500"
            >
              {tech}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Wire `BuiltWith` into `app/page.tsx`**

Add the import and place it directly after `<Hero />`:

```tsx
import { BuiltWith } from "@/app/components/landing/BuiltWith";
```

```tsx
      <Hero />
      <BuiltWith />
```

(This is an intermediate edit — `app/page.tsx` gets its final full rewrite in Task 9. For now just add the import and this one line so the page composes correctly at each step.)

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/BuiltWith.tsx app/page.tsx
git commit -m "feat: add built-with tech bar"
```

---

### Task 3: Stats bar — descriptions, eyebrow, explicit band

**Files:**
- Modify: `app/components/landing/StatsBar.tsx`

- [ ] **Step 1: Rewrite `app/components/landing/StatsBar.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";

interface Stat {
  value: number;
  format: (value: number) => string;
  label: string;
  description: string;
}

const STATS: Stat[] = [
  {
    value: 75,
    format: (v) => `${v.toFixed(0)}%`,
    label: "Collateral Factor",
    description: "Maximum borrowing power against deposited collateral.",
  },
  {
    value: 10,
    format: (v) => `${v.toFixed(0)}%`,
    label: "Liquidation Bonus",
    description: "Incentive paid to liquidators for closing unsafe positions.",
  },
  {
    value: 50,
    format: (v) => `${v.toFixed(0)}%`,
    label: "Close Factor",
    description: "Maximum portion of a position liquidated in one transaction.",
  },
  {
    value: 1,
    format: (v) => `${v.toFixed(0)}hr`,
    label: "Oracle Staleness Window",
    description: "Price feed must update within this window or transactions revert.",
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
      <p className="mt-2 max-w-[16rem] text-xs text-slate-500">
        {stat.description}
      </p>
    </motion.div>
  );
}

export function StatsBar() {
  return (
    <section id="stats" className="bg-slate-950 px-6 py-20 lg:px-8">
      <p className="text-center text-xs font-semibold uppercase tracking-widest text-sky-400">
        By The Numbers
      </p>
      <div className="mx-auto mt-8 flex max-w-6xl flex-col divide-y divide-white/10 sm:flex-row sm:divide-y-0">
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
git commit -m "feat: expand stats bar with per-stat descriptions"
```

---

### Task 4: How it works — eyebrow, expanded copy, explicit band

**Files:**
- Modify: `app/components/landing/HowItWorks.tsx`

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
    lines: [
      "Deposit WETH as collateral into the pool. Your collateral is held",
      "in a dedicated smart contract position, fully on-chain and",
      "verifiable at any time.",
    ],
  },
  {
    number: "02",
    title: "Borrow",
    lines: [
      "Borrow USDC against your deposited collateral, up to the",
      "protocol's 75% collateral factor. Funds arrive directly in your",
      "wallet with no intermediary custody.",
    ],
  },
  {
    number: "03",
    title: "Monitor",
    lines: [
      "Track your real-time health factor and liquidation buffer from",
      "the dashboard. Price data is sourced from Chainlink and",
      "refreshed continuously.",
    ],
  },
  {
    number: "04",
    title: "Repay",
    lines: [
      "Repay at any time to close your position and reclaim your",
      "collateral, or risk liquidation if your health factor drops",
      "below 1.0.",
    ],
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative bg-slate-900 px-6 py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-sky-400">
          The Process
        </p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="font-display mt-3 text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
        >
          How it works
        </motion.h2>

        <div className="relative mt-16 rounded-3xl bg-white/[0.07] p-8 ring-1 ring-white/10 sm:p-12">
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
git commit -m "feat: add eyebrow label and expand how-it-works copy"
```

---

### Task 5: Code panel (new)

**Files:**
- Create: `app/components/landing/CodePanel.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create `app/components/landing/CodePanel.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";

interface Token {
  text: string;
  className?: string;
}

const CODE_LINES: Token[][] = [
  [
    { text: "import", className: "text-violet-400" },
    { text: " { useReadContract } " },
    { text: "from", className: "text-violet-400" },
    { text: " " },
    { text: '"wagmi"', className: "text-emerald-400" },
    { text: ";" },
  ],
  [],
  [
    { text: "const", className: "text-violet-400" },
    { text: " { data: healthFactor } = " },
    { text: "useReadContract", className: "text-sky-400" },
    { text: "({" },
  ],
  [{ text: "  address: LENDING_POOL_ADDRESS," }],
  [{ text: "  abi: LENDING_POOL_ABI," }],
  [
    { text: "  functionName: " },
    { text: '"getHealthFactor"', className: "text-emerald-400" },
    { text: "," },
  ],
  [{ text: "  args: [userAddress]," }],
  [{ text: "});" }],
];

export function CodePanel() {
  return (
    <section id="developers" className="bg-slate-950 px-6 py-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            For Developers
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
            Composable by design
          </h2>
          <p className="mt-4 max-w-md text-sm text-slate-400">
            Every position is readable on-chain through a standard EVM
            interface. Read health factors, collateral, and debt directly
            with wagmi — no proprietary SDK, no indexer required.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/40"
        >
          <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/60 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-red-500/60" />
            <span className="h-3 w-3 rounded-full bg-yellow-500/60" />
            <span className="h-3 w-3 rounded-full bg-green-500/60" />
            <span className="ml-3 text-xs text-slate-500">
              useHealthFactor.tsx
            </span>
          </div>
          <pre className="overflow-x-auto p-6 font-mono text-sm leading-relaxed text-slate-300">
            <code>
              {CODE_LINES.map((line, i) => (
                <div key={i}>
                  {line.length === 0
                    ? " "
                    : line.map((token, j) => (
                        <span key={j} className={token.className}>
                          {token.text}
                        </span>
                      ))}
                </div>
              ))}
            </code>
          </pre>
        </motion.div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Wire `CodePanel` into `app/page.tsx`**

Add the import and place it directly after `<HowItWorks />`:

```tsx
import { CodePanel } from "@/app/components/landing/CodePanel";
```

```tsx
      <HowItWorks />
      <CodePanel />
```

(Intermediate edit, same as Task 2 — final full rewrite is Task 9.)

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/components/landing/CodePanel.tsx app/page.tsx
git commit -m "feat: add developer code panel"
```

---

### Task 6: Risk deep-dive — eyebrow, explicit band

**Files:**
- Modify: `app/components/landing/RiskDeepDive.tsx`

- [ ] **Step 1: Update `app/components/landing/RiskDeepDive.tsx`**

Replace the section's opening and headline block:

```tsx
    <section id="risk" className="bg-slate-900 px-6 py-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-sky-400">
          Safety Mechanisms
        </p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="font-display mt-3 text-center text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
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
      </div>
    </section>
```

(This replaces the entire `<section>...</section>` block; the `ENTRIES` array and imports above it are unchanged.)

- [ ] **Step 2: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add app/components/landing/RiskDeepDive.tsx
git commit -m "feat: add eyebrow label to risk deep-dive, explicit band color"
```

---

### Task 7: CTA band — supporting line, explicit band

**Files:**
- Modify: `app/components/landing/CTABand.tsx`

- [ ] **Step 1: Rewrite `app/components/landing/CTABand.tsx`**

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RevealText } from "@/app/components/landing/RevealText";
import { TickerLine } from "@/app/components/landing/TickerLine";

export function CTABand() {
  return (
    <section className="relative overflow-hidden bg-slate-950 px-6 py-24 text-center lg:px-8">
      <TickerLine
        opacity={0.2}
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-16 w-full -translate-y-1/2"
      />

      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          <RevealText
            lines={["Deposit.", "Borrow.", "Stay solvent."]}
            lineClassName="text-4xl font-semibold sm:text-5xl"
          />
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mx-auto mt-4 max-w-md text-sm text-slate-400"
        >
          Deployed on Sepolia testnet — start building your position today.
        </motion.p>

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
git add app/components/landing/CTABand.tsx
git commit -m "feat: add supporting line to CTA band, explicit band color"
```

---

### Task 8: Footer — three-column expansion

**Files:**
- Modify: `app/components/landing/Footer.tsx`

- [ ] **Step 1: Rewrite `app/components/landing/Footer.tsx`**

```tsx
import { BrandMark } from "@/app/components/BrandMark";

const PRODUCT_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#risk", label: "Risk" },
  { href: "#stats", label: "Stats" },
  { href: "#developers", label: "For developers" },
];

export function Footer() {
  return (
    <footer className="bg-slate-900 px-6 py-16 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <BrandMark size={20} />
            <span className="text-sm font-semibold text-slate-50">
              Sentinel
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs text-slate-500">
            Overcollateralized lending, engineered for solvency.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Product
          </p>
          <ul className="mt-4 space-y-2">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-slate-400 transition hover:text-slate-50"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Protocol
          </p>
          <p className="mt-4 text-sm text-slate-400">Sepolia Testnet</p>
          <p className="mt-2 text-xs text-slate-500">
            Deployed on Sepolia testnet. Not audited, not for use with real
            funds.
          </p>
        </div>
      </div>
    </footer>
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
git add app/components/landing/Footer.tsx
git commit -m "feat: expand footer to three-column layout"
```

---

### Task 9: Page composition cleanup

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Rewrite `app/page.tsx` to its final form**

Remove the flat `bg-slate-950` wrapper class and the fixed radial-gradient overlay div (superseded by each section's own explicit band color from Tasks 1-8), and confirm the final section order:

```tsx
import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { BuiltWith } from "@/app/components/landing/BuiltWith";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";
import { CodePanel } from "@/app/components/landing/CodePanel";
import { RiskDeepDive } from "@/app/components/landing/RiskDeepDive";
import { CTABand } from "@/app/components/landing/CTABand";
import { Footer } from "@/app/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen text-slate-50">
      <Nav />
      <Hero />
      <BuiltWith />
      <StatsBar />
      <HowItWorks />
      <CodePanel />
      <RiskDeepDive />
      <CTABand />
      <Footer />
    </div>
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
git add app/page.tsx
git commit -m "refactor: drop flat page background in favor of per-section bands"
```

---

### Task 10: Whole-page verification

**Files:** none (verification only)

- [ ] **Step 1: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm lint`
Expected: zero errors (warnings acceptable per existing project convention — pre-existing `ActionDialog.tsx` warnings unrelated to this work).

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: build succeeds; route list includes both `/` and `/app`.

- [ ] **Step 3: Manual browser check**

Run `pnpm start` in the background, then check `/`:
- The alternating band rhythm is visible scrolling top to bottom: hero (`slate-950`) → built-with (`slate-900`) → stats (`slate-950`) → how-it-works (`slate-900`) → code panel (`slate-950`) → risk (`slate-900`) → CTA (`slate-950`) → footer (`slate-900`).
- The hero's framed dashboard mockup renders below the CTA buttons, clearly static (fixed numbers, no wallet connection UI).
- The built-with bar shows five text wordmarks: Chainlink, Ethereum, Foundry, RainbowKit, wagmi.
- Each of the four stats now shows a one-line description beneath its label.
- How-it-works steps show fuller 3-line descriptions.
- The code panel shows the `useReadContract` snippet with `getHealthFactor`, syntax-colored.
- The risk section shows the "Safety Mechanisms" eyebrow label above its headline.
- The CTA band shows the new supporting line above the button.
- The footer shows three columns (Brand / Product / Protocol), and each Product link (`#how-it-works`, `#risk`, `#stats`, `#developers`) scrolls to its matching section.
- `/app` is unaffected — dashboard renders exactly as before this plan.

- [ ] **Step 4: Stop the server**

```bash
pkill -f "next start"
```
