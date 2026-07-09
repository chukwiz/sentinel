"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RevealText } from "@/app/components/landing/RevealText";
import { TickerLine } from "@/app/components/landing/TickerLine";

export function CTABand() {
  return (
    <section className="relative overflow-hidden bg-slate-950 px-6 py-24 text-center lg:px-8">
      <TickerLine
        opacity={0.2}
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-16 w-full -translate-y-1/2"
      />

      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          <RevealText
            lines={["Deposit.", "Borrow.", "Stay solvent."]}
            lineClassName="text-4xl font-semibold sm:text-5xl"
          />
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mx-auto mt-4 max-w-md text-sm text-slate-400"
        >
          Deployed on Sepolia testnet — start building your position today.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-8 flex justify-center"
        >
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/app"
              className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-8 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
            >
              Launch App
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
