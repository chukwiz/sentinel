"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Wallet } from "lucide-react";

export function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
          animate={{
            x: [0, 60, -40, 0],
            y: [0, -50, 30, 0],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-1/4 top-1/3 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl"
          animate={{
            x: [0, -70, 40, 0],
            y: [0, 40, -30, 0],
            scale: [1, 0.9, 1.2, 1],
          }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 left-1/3 h-80 w-80 rounded-full bg-slate-400/10 blur-3xl"
          animate={{
            x: [0, 40, -60, 0],
            y: [0, -30, 20, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="font-display max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-slate-50 sm:text-7xl"
      >
        Overcollateralized lending,
        <br />
        engineered for solvency
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        className="mt-6 max-w-xl text-lg text-slate-400"
      >
        Deposit ETH, borrow USDC against it, and track your position&apos;s
        health factor in real time — liquidation-protected by design.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
        className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
      >
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            <Wallet className="h-4 w-4" />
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
    </section>
  );
}
