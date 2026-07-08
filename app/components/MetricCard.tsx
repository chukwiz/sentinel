"use client";

import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricCardProps {
  label: string;
  value: number;
  format: (value: number) => string;
  subtext: string;
  highlight?: boolean;
  loading?: boolean;
}

export function MetricCard({
  label,
  value,
  format,
  subtext,
  highlight,
  loading,
}: MetricCardProps) {
  const animated = useAnimatedNumber(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.3 }}
      className={`rounded-2xl border p-5 backdrop-blur-xl transition-shadow ${
        highlight
          ? "border-emerald-400/30 bg-emerald-400/[0.06] shadow-[0_0_24px_-8px_rgba(52,211,153,0.4)]"
          : "border-white/10 bg-white/[0.03] hover:shadow-[0_0_24px_-12px_rgba(56,189,248,0.5)]"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-28 bg-slate-800" />
      ) : (
        <p
          className={`mt-3 text-2xl font-semibold tabular-nums ${
            highlight ? "text-emerald-400" : "text-slate-50"
          }`}
        >
          {format(animated)}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">{subtext}</p>
    </motion.div>
  );
}
