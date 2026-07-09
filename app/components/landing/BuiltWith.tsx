"use client";

import { motion } from "framer-motion";

const TECHNOLOGIES = ["Chainlink", "Ethereum", "Foundry", "RainbowKit", "wagmi"];

export function BuiltWith() {
  return (
    <section className="bg-slate-900 px-6 py-16 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Built With
        </p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
        >
          {TECHNOLOGIES.map((tech) => (
            <span
              key={tech}
              className="font-display text-2xl font-semibold text-slate-500"
            >
              {tech}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
