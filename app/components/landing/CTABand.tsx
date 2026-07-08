"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Wallet } from "lucide-react";

export function CTABand() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 text-center lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl"
      >
        Deposit. Borrow. Stay solvent.
      </motion.h2>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-8 flex justify-center"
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
      </motion.div>
    </section>
  );
}
