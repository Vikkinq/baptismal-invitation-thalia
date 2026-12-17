"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Confetti from "@/components/Confetti";
import { event, formatEventDate, formatEventTime } from "@/data/event";

type Props = {
  onRsvp: () => void;
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const TAP_WINDOW_MS = 3000;
const SECRET_TAPS = 3;
const SECRET_MSG_MS = 3000;

export default function InviteCard({ onRsvp }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [bouncePulse, setBouncePulse] = useState(0);
  const [secretMessage, setSecretMessage] = useState(false);
  const [confettiBurstId, setConfettiBurstId] = useState(0);
  const tapTimes = useRef<number[]>([]);
  const secretTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();

  const showPhoto = event.photos.main && !photoFailed;

  useEffect(() => {
    return () => {
      if (secretTimer.current) clearTimeout(secretTimer.current);
    };
  }, []);

  const triggerSecret = () => {
    tapTimes.current = [];
    setConfettiBurstId((id) => id + 1);
    setSecretMessage(true);
    if (secretTimer.current) clearTimeout(secretTimer.current);
    secretTimer.current = setTimeout(() => setSecretMessage(false), SECRET_MSG_MS);
  };

  const handlePhotoTap = () => {
    setBouncePulse((n) => n + 1);
    const now = Date.now();
    tapTimes.current = tapTimes.current.filter((t) => now - t < TAP_WINDOW_MS);
    tapTimes.current.push(now);
    if (tapTimes.current.length >= SECRET_TAPS) {
      triggerSecret();
    }
  };

  return (
    <article className="mx-auto w-full max-w-md px-5 py-8">
      {confettiBurstId > 0 && !reduceMotion ? (
        <Confetti active burstId={confettiBurstId} />
      ) : null}

      <div className="rounded-t-full rounded-b-3xl border border-gold/50 bg-paper p-2 shadow-xl">
        <div className="rounded-t-full rounded-b-2xl border border-gold/30 p-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-xl bg-gradient-to-b from-blush/50 to-cream">
            <motion.button
              type="button"
              aria-label={`Photo of ${event.childName}`}
              onClick={handlePhotoTap}
              className="relative block h-full w-full touch-manipulation cursor-pointer border-0 bg-transparent p-0"
              animate={{ scale: [1, 1.035, 1] }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              key={bouncePulse}
            >
              {showPhoto ? (
                <Image
                  src={event.photos.main}
                  alt=""
                  fill
                  priority
                  className="object-cover pointer-events-none"
                  sizes="(max-width: 448px) 100vw, 448px"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <span className="pointer-events-none flex h-full items-center justify-center font-serif text-7xl text-gold">
                  {event.childName.charAt(0).toUpperCase()}
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {secretMessage ? (
                <motion.p
                  key="secret-msg"
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute inset-x-3 bottom-4 z-20 rounded-xl border border-gold/40 bg-paper/95 px-3 py-2.5 text-center text-sm font-medium text-rose shadow-sm"
                >
                  You found Thalia&rsquo;s secret! 🎀
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          <motion.div
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.15, delayChildren: 0.15 }}
            className="px-3 py-7 text-center"
          >
            <motion.p variants={fadeUp} className="text-xs tracking-[0.3em] text-rose uppercase">
              You are invited to the baptism of
            </motion.p>
            <motion.h1 variants={fadeUp} className="mt-3 font-serif text-4xl leading-tight text-foreground">
              {event.childName}
            </motion.h1>
            <motion.div variants={fadeUp} className="mx-auto my-5 flex items-center justify-center gap-3 text-gold">
              <span className="h-px w-10 bg-gold/50" />
              ✦
              <span className="h-px w-10 bg-gold/50" />
            </motion.div>
            <motion.p variants={fadeUp} className="text-sm leading-relaxed text-foreground/75">
              {event.message}
            </motion.p>
            <motion.p variants={fadeUp} className="mt-5 font-serif text-xl text-rose">
              {formatEventDate(event.date)}
            </motion.p>
            <motion.p variants={fadeUp} className="text-sm text-foreground/70">
              {formatEventTime(event.date)}
            </motion.p>
            <motion.button
              variants={fadeUp}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onRsvp}
              className="mt-6 w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper shadow-md transition-colors hover:bg-rose/90"
            >
              Will you join us?
            </motion.button>
          </motion.div>
        </div>
      </div>
    </article>
  );
}