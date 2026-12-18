"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { event, formatEventDate } from "@/data/event";
import Confetti from "@/components/Confetti";

type Props = {
  guestName: string;
  attending: boolean;
  letterSealed?: boolean;
  onContinue: () => void;
};

function calendarUrl() {
  const start = new Date(event.date);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.childName}'s Baptism`,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: `${event.venues[0].name}, ${event.venues[0].address}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export default function ThankYou({
  guestName,
  attending,
  letterSealed,
  onContinue,
}: Props) {
  const firstName =
    guestName.trim().split(/\s+/)[0] || guestName.trim() || "friend";
  const photoSrc = attending ? event.photos.happy : event.photos.sad;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 py-8 text-center">
      <Confetti active={attending} />

      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 14 }}
        className="w-48 rounded-t-full rounded-b-3xl border border-gold/50 bg-paper p-2 shadow-xl sm:w-56"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-blush/30">
          <Image
            src={photoSrc}
            alt={event.childName}
            fill
            priority
            unoptimized
            className="object-cover object-top"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mt-7 w-full"
      >
        <p className="text-xs tracking-[0.3em] text-rose uppercase">
          {attending ? "See you soon" : "Thank you"}
        </p>
        <h2 className="mt-3 font-serif text-3xl leading-snug text-foreground">
          {attending ? (
            <>Yay! See you there, {firstName}! 🎀</>
          ) : (
            <>Aww, we&rsquo;ll miss you, {firstName}.</>
          )}
        </h2>

        {attending ? (
          <div className="mx-auto mt-4 inline-block rounded-full border border-gold/40 bg-paper px-5 py-2 font-serif text-rose shadow-sm">
            {formatEventDate(event.date)}
          </div>
        ) : (
          <p className="mt-3 text-sm text-foreground/65">
            Thank you for letting us know.
          </p>
        )}

        {letterSealed ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="mt-4 text-sm text-foreground/70"
          >
            💌 Your letter is sealed. {event.childName} will read it one day.
          </motion.p>
        ) : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="mt-8 flex w-full flex-col gap-3"
      >
        <button
          type="button"
          onClick={onContinue}
          className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper shadow-md transition-colors hover:bg-rose/90"
        >
          View event details
        </button>
        {attending ? (
          <a
            href={calendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-full border border-gold/50 px-6 py-3.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-blush/20"
          >
            Add to calendar
          </a>
        ) : null}
      </motion.div>
    </div>
  );
}