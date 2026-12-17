"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { event } from "@/data/event";

type Phase = "letter" | "fold" | "seal" | "drop" | "done";

type Props = {
  onComplete: () => void;
};

const ease = [0.45, 0, 0.2, 1] as const;

export default function TimeCapsuleAnimation({ onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>("letter");
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const steps: { at: number; next: Phase }[] = [
      { at: 500, next: "fold" },
      { at: 1100, next: "seal" },
      { at: 1700, next: "drop" },
      { at: 2600, next: "done" },
    ];
    const timers = steps.map(({ at, next }) =>
      window.setTimeout(() => setPhase(next), at),
    );
    const doneTimer = window.setTimeout(() => onCompleteRef.current(), 2800);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(doneTimer);
    };
  }, []);

  const folded = phase !== "letter";
  const sealed = phase === "seal" || phase === "drop" || phase === "done";
  const dropped = phase === "drop" || phase === "done";

  return (
    <div
      className="flex min-h-[340px] flex-col items-center justify-end pb-2"
      aria-live="polite"
      aria-busy={phase !== "done"}
    >
      <p className="mb-6 text-center text-sm text-foreground/65">
        Sealing your letter for the future&hellip;
      </p>

      <div className="relative flex h-56 w-full max-w-[280px] items-end justify-center">
        <motion.div
          className="absolute bottom-0 w-full rounded-xl border-2 border-gold/50 bg-gradient-to-b from-cream to-blush/30 px-4 pb-4 pt-5 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease }}
        >
          <p className="text-[10px] font-medium tracking-[0.25em] text-rose uppercase">
            Open on
          </p>
          <p className="mt-1 font-serif text-lg text-foreground">
            {event.timeCapsuleOpenOn}
          </p>
          <div className="mx-auto mt-3 h-1.5 w-3/4 rounded-full bg-gold/25" />
        </motion.div>

        <motion.div
          className="absolute z-10 flex flex-col items-center will-change-transform"
          animate={{
            y: dropped ? 72 : 0,
            scale: dropped ? 0.72 : 1,
            opacity: phase === "done" ? 0 : 1,
          }}
          transition={{ duration: 0.65, ease }}
        >
          <motion.div
            className="relative w-36 overflow-hidden rounded-sm border border-gold/40 bg-paper"
            animate={{
              height: folded ? 56 : 96,
              borderRadius: folded ? 6 : 4,
            }}
            transition={{ duration: 0.55, ease }}
          >
            {!folded ? (
              <motion.div
                className="space-y-2 p-3"
                initial={{ opacity: 1 }}
                animate={{ opacity: folded ? 0 : 1 }}
              >
                <div className="h-1 w-full rounded bg-foreground/10" />
                <div className="h-1 w-5/6 rounded bg-foreground/10" />
                <div className="h-1 w-4/6 rounded bg-foreground/10" />
              </motion.div>
            ) : (
              <motion.div
                className="flex h-full flex-col"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className="h-1/2 bg-gradient-to-b from-blush/50 to-paper"
                  style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                />
                <div className="flex flex-1 items-center justify-center border-t border-gold/20 bg-paper text-[10px] tracking-widest text-foreground/40 uppercase">
                  Letter
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            className="absolute top-1/2 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rose ring-2 ring-gold/70"
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: sealed ? 1 : 0,
              opacity: sealed ? 1 : 0,
            }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
          >
            <span className="font-serif text-lg text-paper">T</span>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}