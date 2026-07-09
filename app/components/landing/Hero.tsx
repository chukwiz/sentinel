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
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-24 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 70% 70% at 50% 50%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 70% at 50% 50%, black, transparent)",
        }}
      />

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
    </section>
  );
}
