"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { event } from "@/data/event";

const MIN_LEN = 1;
const MAX_LEN = 80;
const JOY_DELAY_MS = 1800;

type Props = {
  value: string;
  onChange: (name: string) => void;
  onContinue: (trimmedName: string) => void;
};

export default function NameStep({ value, onChange, onContinue }: Props) {
  const [touched, setTouched] = useState(false);
  const [joyful, setJoyful] = useState(false);
  const timer = useRef<number | null>(null);

  const trimmed = value.trim();
  const firstName = trimmed.split(/\s+/)[0];
  const valid = trimmed.length >= MIN_LEN && trimmed.length <= MAX_LEN;

  const curious = event.photos.curious;
  const joy = event.photos.joy || curious;
  const photo = joyful ? joy : curious;

  // preload the joy photo so the swap is instant
  useEffect(() => {
    if (!event.photos.joy) return;
    const img = new window.Image();
    img.src = event.photos.joy;
  }, []);

  // clear the timer if the step is left early
  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (joyful) return;
    setTouched(true);
    if (!valid) return;
    onChange(trimmed);
    setJoyful(true);
    timer.current = window.setTimeout(() => onContinue(trimmed), JOY_DELAY_MS);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 py-8">
      {photo ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={
            joyful
              ? { opacity: 1, scale: [1, 1.1, 0.97, 1], rotate: [0, -3, 3, 0] }
              : { opacity: 1, scale: 1, rotate: 0 }
          }
          transition={
            joyful
              ? { duration: 0.8, ease: "easeOut" }
              : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          }
          className="w-44 rounded-t-full rounded-b-3xl border border-gold/50 bg-paper p-2 shadow-xl sm:w-52"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-blush/30">
            <AnimatePresence initial={false}>
              <motion.div
                key={photo}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <Image
                  src={photo}
                  alt={event.childName}
                  fill
                  priority
                  unoptimized
                  className="object-cover object-top"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      ) : null}

      {/* speech bubble */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="relative mt-6 rounded-2xl border border-gold/40 bg-paper px-5 py-3 text-center shadow-sm"
      >
        <span
          aria-hidden
          className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-t border-l border-gold/40 bg-paper"
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={joyful ? "joy" : "hello"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {joyful ? (
              <>
                <p className="font-serif text-lg text-foreground">
                  Yay! Nice to meet you, {firstName}! 💖
                </p>
                <p className="text-sm text-foreground/65">I&rsquo;m so happy you&rsquo;re here</p>
              </>
            ) : (
              <>
                <p className="font-serif text-lg text-foreground">
                  Hi! I&rsquo;m {event.childName} 👋
                </p>
                <p className="text-sm text-foreground/65">What&rsquo;s your name?</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5 }}
        className="mt-7 w-full space-y-5"
      >
        <label className="block">
          <span className="sr-only">Your name</span>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => setTouched(true)}
            maxLength={MAX_LEN}
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Type your name"
            disabled={joyful}
            className="w-full border-0 border-b-2 border-gold/50 bg-transparent px-2 py-3 text-center font-serif text-2xl text-foreground outline-none transition-colors placeholder:text-foreground/30 focus:border-rose disabled:opacity-70"
          />
        </label>

        {touched && !valid && !joyful ? (
          <p className="text-center text-sm text-rose">
            Please enter a name between {MIN_LEN} and {MAX_LEN} characters.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!valid || joyful}
          className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper shadow-md transition-colors enabled:hover:bg-rose/90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {joyful ? "💖" : trimmed ? `Nice to meet you, ${firstName} →` : "Continue"}
        </button>
      </motion.form>
    </div>
  );
}