"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

const stepMotion = {
  initial: { opacity: 0, x: 28 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -28 },
  transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] as const },
};

type Props = {
  children: ReactNode;
  stepKey: string;
};

export function StepShell({ children, stepKey }: Props) {
  return (
    <motion.div key={stepKey} {...stepMotion} className="w-full">
      {children}
    </motion.div>
  );
}

export function StepCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={`mx-auto w-full max-w-md rounded-2xl border border-gold/30 bg-paper px-6 py-8 shadow-lg ${className}`}
    >
      {children}
    </motion.div>
  );
}