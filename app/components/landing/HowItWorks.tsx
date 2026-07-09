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
