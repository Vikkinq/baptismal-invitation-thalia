"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

type Reaction = "attend" | "happy" | "sad";

type Props = {
  src: string;
  reaction: Reaction;
  alt: string;
};

export default function ReactionPhoto({ src, reaction, alt }: Props) {
  const bounce = reaction === "happy";
  const fade = reaction === "sad";

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border border-gold/30 bg-cream">
      <AnimatePresence mode="wait">
        <motion.div
          key={src}
          className="relative h-full w-full"
          initial={fade ? { opacity: 0 } : { opacity: 1, scale: 1 }}
          animate={
            bounce
              ? { opacity: 1, scale: [1, 1.06, 0.98, 1] }
              : { opacity: 1, scale: 1 }
          }
          exit={{ opacity: 0 }}
          transition={
            bounce
              ? { duration: 0.55, ease: [0.34, 1.4, 0.64, 1] }
              : fade
                ? { duration: 0.45, ease: "easeOut" }
                : { duration: 0.2 }
          }
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover"
            sizes="220px"
            priority
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}