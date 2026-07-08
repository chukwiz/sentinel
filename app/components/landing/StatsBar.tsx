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
