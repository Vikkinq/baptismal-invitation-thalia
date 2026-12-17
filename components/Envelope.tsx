"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { event, formatEventDate } from "@/data/event";

type Props = {
  childName: string;
  onOpen: () => void;
  opening: boolean;
};

const glide = [0.33, 0, 0.15, 1] as const;

export default function Envelope({ childName, onOpen, opening }: Props) {
  const initial = childName.charAt(0).toUpperCase();

  // the flap changes layer based on its real angle, not a timer
  const rotate = useMotionValue(0);
  const flapZ = useTransform(rotate, (r) => (r < 90 ? 30 : 5));
  const insideOpacity = useTransform(rotate, (r) => (r < 90 ? 0 : 1));

  function Floating({ active, children }: { active: boolean; children: React.ReactNode }) {
    const loop = (duration: number) => ({
      duration,
      repeat: Infinity,
      ease: "easeInOut" as const,
    });
  
    return (
      <div className="w-full max-w-sm">
        <motion.div
          style={{ transformPerspective: 900 }}
          animate={
            active
              ? {
                  y: [0, -14, 0],
                  z: [0, 30, 0],
                  rotateX: [6, -4, 6],
                  rotateY: [-8, 8, -8],
                  rotateZ: [-1.5, 1.5, -1.5],
                }
              : { y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0 }
          }
          transition={
            active
              ? { y: loop(4), z: loop(5), rotateX: loop(6), rotateY: loop(7), rotateZ: loop(5.5) }
              : { duration: 0.6, ease: "easeOut" }
          }
        >
          {children}
        </motion.div>
  
        {/* shadow on the "floor" */}
        <motion.div
          aria-hidden
          className="mx-auto mt-6 h-3 w-3/5 rounded-full bg-rose/30 blur-md"
          animate={
            active
              ? { scale: [1, 0.8, 1], opacity: [0.8, 0.4, 0.8] }
              : { opacity: 0 }
          }
          transition={active ? loop(4) : { duration: 0.4 }}
        />
      </div>
    );
  }

  useEffect(() => {
    if (!opening) {
      rotate.set(0);
      return;
    }
    const controls = animate(rotate, 180, {
      delay: 0.15,
      duration: 1,
      ease: [0.45, 0, 0.55, 1],
    });
    return () => controls.stop();
  }, [opening, rotate]);

  return (
    <div className="flex min-h-[min(100dvh,900px)] w-full flex-col items-center justify-center px-6 py-12">
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label="Open invitation"
        className="w-full max-w-sm touch-manipulation disabled:cursor-default"
        initial={false}
        animate={{ y: opening ? 80 : 0 }}
        transition={{ delay: opening ? 0.9 : 0, duration: 1.4, ease: glide }}
        whileTap={opening ? undefined : { scale: 0.98 }}
      >
        <div className="relative aspect-[4/3] w-full rounded-2xl shadow-xl">
          <div className="absolute inset-0 rounded-2xl bg-blush/70" />

          {/* letter */}
          <motion.div
            className="absolute inset-x-7 top-3 bottom-3 z-10 rounded-xl border-2 border-gold/70 bg-paper p-1.5 shadow-md will-change-transform"
            initial={false}
            animate={{ y: opening ? "-50%" : "0%" }}
            transition={{ delay: opening ? 0.9 : 0, duration: 1.4, ease: glide }}
          >
            <div className="relative h-full rounded-lg border border-gold/40 px-3 pt-3 text-center">
              <span aria-hidden className="absolute top-1 left-2 text-gold">❀</span>
              <span aria-hidden className="absolute top-1 right-2 text-gold">❀</span>

              <p className="text-[10px] tracking-[0.3em] text-rose uppercase">
                With joyful hearts
              </p>
              <p className="mt-1 text-xs text-foreground/70">
                we invite you to the baptism of
              </p>
              <p className="mt-1 font-serif text-3xl text-foreground">{childName}</p>

              <div aria-hidden className="my-1.5 flex items-center justify-center gap-2 text-gold">
                <span className="h-px w-8 bg-gold/60" />
                ✦
                <span className="h-px w-8 bg-gold/60" />
              </div>

              <p className="font-serif text-sm text-rose">{formatEventDate(event.date)}</p>
              <p className="mt-1 text-[11px] text-foreground/60 italic">
                Come celebrate with us 🎀
              </p>
            </div>
          </motion.div>

          {/* front pocket */}
          <div
            className="absolute inset-0 z-20 flex flex-col items-center justify-end rounded-2xl bg-gradient-to-t from-paper to-cream pb-6"
            style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }}
          >
            <p className="font-serif text-xs font-semibold tracking-[0.35em] text-rose uppercase">
              Baptism
            </p>
            <p className="mt-1 font-serif text-2xl text-foreground">{childName}</p>
          </div>

          {/* fold lines and outline */}
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-[25] h-full w-full fill-none stroke-gold"
          >
            <path d="M0 0 L50 55 L100 0" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d="M2 98 L38 43 M98 98 L62 43" strokeWidth="1" opacity="0.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="pointer-events-none absolute inset-0 z-[25] rounded-2xl border-x-2 border-b-2 border-gold/70" />

          {/* flap */}
          <motion.div
            className="absolute inset-x-0 top-0 h-[58%] origin-top"
            style={{ rotateX: rotate, zIndex: flapZ, transformPerspective: 900 }}
          >
            <div
              className="h-full w-full rounded-t-2xl bg-gradient-to-b from-blush to-blush/80"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
            />
            {/* inner side, visible once the flap is open */}
            <motion.div
              className="absolute inset-0 rounded-t-2xl bg-cream"
              style={{
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                opacity: insideOpacity,
              }}
            />
            <svg
              aria-hidden
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full fill-none stroke-gold"
            >
              <path d="M1 1 L50 99 L99 1 Z" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
          </motion.div>

          {/* wax seal */}
          <motion.div
            className="absolute top-[56%] left-1/2 z-40 -mt-8 -ml-8 flex h-16 w-16 items-center justify-center rounded-full bg-rose shadow-md ring-4 ring-gold/60"
            initial={false}
            animate={{ scale: opening ? 1.15 : 1, opacity: opening ? 0 : 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <span className="font-serif text-2xl text-paper">{initial}</span>
          </motion.div>
        </div>
      </motion.button>

      <motion.p
        className="mt-10 text-center text-sm font-medium tracking-wide text-rose"
        animate={{ opacity: opening ? 0 : [1, 0.4, 1] }}
        transition={
          opening
            ? { duration: 0.4 }
            : { duration: 2, repeat: Infinity, ease: "easeInOut" }
        }
      >
        Tap to open
      </motion.p>
    </div>
  );
}