"use client";

import { motion } from "framer-motion";

interface TickerLineProps {
  className?: string;
  opacity?: number;
}

export function TickerLine({ className, opacity = 1 }: TickerLineProps) {
  return (
    <svg
      viewBox="0 0 800 60"
      preserveAspectRatio="none"
      className={className}
      style={{ opacity }}
      aria-hidden
    >
      <defs>
        <linearGradient id="ticker-gradient" x1="0" y1="0" x2="800" y2="0">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d="M0 30 Q 50 5, 100 30 T 200 30 T 300 30 T 400 30 T 500 30 T 600 30 T 700 30 T 800 30"
        fill="none"
        stroke="url(#ticker-gradient)"
        strokeWidth="1.5"
        strokeDasharray="8 6"
        animate={{ strokeDashoffset: [0, -28] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
    </svg>
  );
}
