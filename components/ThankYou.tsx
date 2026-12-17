"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { event } from "@/data/event";
import Confetti from "@/components/Confetti";

type Props = {
  guestName: string;
  attending: boolean;
  onContinue: () => void;
};

export default function ThankYou({ guestName, attending, onContinue }: Props) {
  const firstName =
    guestName.trim().split(/\s+/)[0] || guestName.trim() || "friend";
  const photoSrc = attending ? event.photos.happy : event.photos.sad;

  return (
    <div className="relative mx-auto w-full max-w-md px-5 py-10">
      <Confetti active={attending} />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-gold/30 bg-paper px-6 py-8 text-center shadow-lg"
      >
        <div className="relative mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl border border-gold/30">
          <Image
            src={photoSrc}
            alt={event.childName}
            fill
            className="object-cover"
            sizes="240px"
            priority
          />
        </div>
        <h2 className="mt-6 font-serif text-2xl leading-snug text-foreground">
          {attending ? (
            <>Yay! See you there, {firstName}!</>
          ) : (
            <>Aww, we&rsquo;ll miss you, {firstName}.</>
          )}
        </h2>
        <p className="mt-3 text-sm text-foreground/65">
          {attending
            ? "Here are the details for the big day."
            : "Thank you for letting us know."}
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="mt-8 w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-rose/90"
        >
          View event details
        </button>
      </motion.div>
    </div>
  );
}