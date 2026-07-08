"use client";

import { motion, type Variants } from "framer-motion";

interface RevealTextProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
}

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const line: Variants = {
  hidden: { y: "100%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function RevealText({ lines, className, lineClassName }: RevealTextProps) {
  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      variants={container}
      className={`block ${className ?? ""}`}
    >
      {lines.map((text, index) => (
        <span key={index} className="block overflow-hidden">
          <motion.span variants={line} className={`block ${lineClassName ?? ""}`}>
            {text}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
