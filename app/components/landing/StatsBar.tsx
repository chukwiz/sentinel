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
