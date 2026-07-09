"use client";

import { motion } from "framer-motion";

interface Token {
  text: string;
  className?: string;
}

const CODE_LINES: Token[][] = [
  [
    { text: "import", className: "text-violet-400" },
    { text: " { useReadContract } " },
    { text: "from", className: "text-violet-400" },
    { text: " " },
    { text: '"wagmi"', className: "text-emerald-400" },
    { text: ";" },
  ],
  [],
  [
    { text: "const", className: "text-violet-400" },
    { text: " { data: healthFactor } = " },
    { text: "useReadContract", className: "text-sky-400" },
    { text: "({" },
  ],
  [{ text: "  address: LENDING_POOL_ADDRESS," }],
  [{ text: "  abi: LENDING_POOL_ABI," }],
  [
    { text: "  functionName: " },
    { text: '"getHealthFactor"', className: "text-emerald-400" },
    { text: "," },
  ],
  [{ text: "  args: [userAddress]," }],
  [{ text: "});" }],
];

export function CodePanel() {
  return (
    <section id="developers" className="bg-slate-950 px-6 py-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            For Developers
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
            Composable by design
          </h2>
          <p className="mt-4 max-w-md text-sm text-slate-400">
            Every position is readable on-chain through a standard EVM
            interface. Read health factors, collateral, and debt directly
            with wagmi — no proprietary SDK, no indexer required.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/40"
        >
          <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/60 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-red-500/60" />
            <span className="h-3 w-3 rounded-full bg-yellow-500/60" />
            <span className="h-3 w-3 rounded-full bg-green-500/60" />
            <span className="ml-3 text-xs text-slate-500">
              useHealthFactor.tsx
            </span>
          </div>
          <pre className="overflow-x-auto p-6 font-mono text-sm leading-relaxed text-slate-300">
            <code>
              {CODE_LINES.map((line, i) => (
                <div key={i}>
                  {line.length === 0
                    ? " "
                    : line.map((token, j) => (
                        <span key={j} className={token.className}>
                          {token.text}
                        </span>
                      ))}
                </div>
              ))}
            </code>
          </pre>
        </motion.div>
      </div>
    </section>
  );
}
