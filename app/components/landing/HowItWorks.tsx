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
