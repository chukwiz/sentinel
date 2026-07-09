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
  );
}
