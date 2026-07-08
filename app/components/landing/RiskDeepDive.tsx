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
