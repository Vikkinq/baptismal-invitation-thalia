"use client";

import { motion } from "motion/react";

type Props = {
  childName: string;
  onOpen: () => void;
  opening: boolean;
};

export default function Envelope({ childName, onOpen, opening }: Props) {
  const initial = childName.charAt(0).toUpperCase();

  return (
    <div className="flex min-h-[min(100dvh,900px)] w-full flex-col items-center justify-center px-6 py-12">
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label="Open invitation"
        className="relative w-full max-w-sm touch-manipulation disabled:cursor-default"
        whileTap={opening ? undefined : { scale: 0.98 }}
      >
        <div className="relative aspect-[4/3] w-full">
          <div className="absolute inset-x-0 bottom-0 top-[18%] rounded-b-2xl border border-gold/30 bg-paper shadow-lg">
            <div className="flex h-full flex-col items-center justify-end pb-8">
              <p className="font-serif text-sm tracking-[0.35em] text-rose/80 uppercase">
                Baptism
              </p>
              <p className="mt-2 font-serif text-2xl text-foreground">
                {childName}
              </p>
            </div>
          </div>

          <motion.div
            className="absolute inset-x-0 top-0 z-10 h-[52%] origin-top rounded-t-2xl border border-b-0 border-gold/30 bg-gradient-to-b from-blush/50 to-blush/25"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            }}
            animate={opening ? { rotateX: 160, y: -8 } : { rotateX: 0, y: 0 }}
            transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
          />

          <div className="absolute left-1/2 top-[38%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold/60 bg-paper shadow-md">
            <span className="font-serif text-xl text-gold">{initial}</span>
          </div>
        </div>
      </motion.button>

      <motion.p
        className="mt-8 text-center text-sm tracking-wide text-foreground/60"
        animate={opening ? { opacity: 0 } : { opacity: 1 }}
      >
        Tap to open
      </motion.p>
    </div>
  );
}