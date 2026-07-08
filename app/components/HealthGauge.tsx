"use client";

import { motion } from "framer-motion";

interface HealthGaugeProps {
  healthFactor: number;
  maxDisplay?: number;
}

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function colorForHealthFactor(hf: number): string {
  if (hf >= 1.3) return "#34d399";
  if (hf >= 1.0) return "#facc15";
  return "#f87171";
}

export function HealthGauge({ healthFactor, maxDisplay = 2 }: HealthGaugeProps) {
  const clamped = Math.min(Math.max(healthFactor, 0), maxDisplay);
  const progress = clamped / maxDisplay;
  const offset = CIRCUMFERENCE * (1 - progress);
  const color = colorForHealthFactor(healthFactor);

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg width={160} height={160} viewBox="0 0 160 160" className="-rotate-90">
        <circle
          cx={80}
          cy={80}
          r={RADIUS}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={12}
          fill="none"
        />
        <motion.circle
          cx={80}
          cy={80}
          r={RADIUS}
          stroke={color}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-semibold tabular-nums text-slate-50">
          {Number.isFinite(healthFactor) ? healthFactor.toFixed(2) : "∞"}
        </span>
        <span className="text-xs uppercase tracking-wider text-slate-400">
          Health Factor
        </span>
      </div>
    </div>
  );
}
