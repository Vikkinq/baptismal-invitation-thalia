"use client";

import Image from "next/image";
import { useState } from "react";
import {
  event,
  formatEventDate,
  formatEventTime,
} from "@/data/event";

type Props = {
  onRsvp: () => void;
};

export default function InviteCard({ onRsvp }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const initial = event.childName.charAt(0).toUpperCase();
  const showPhoto = event.photo && !photoFailed;

  return (
    <article className="mx-auto w-full max-w-md px-5 py-10">
      <div className="overflow-hidden rounded-2xl border border-gold/30 bg-paper shadow-lg">
        <div className="relative aspect-[4/5] w-full bg-gradient-to-b from-blush/40 to-cream">
          {showPhoto ? (
            <Image
              src={event.photo}
              alt={event.childName}
              fill
              className="object-cover"
              sizes="(max-width: 448px) 100vw, 448px"
              priority
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <span className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-gold/50 bg-paper font-serif text-4xl text-gold">
                {initial}
              </span>
              <p className="text-xs tracking-widest text-foreground/50 uppercase">
                Photo coming soon
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 border-t border-gold/20 px-6 py-8 text-center">
          <p className="text-xs tracking-[0.3em] text-rose uppercase">
            You are invited
          </p>
          <h1 className="font-serif text-3xl leading-tight text-foreground">
            {event.childName}&rsquo;s Baptism
          </h1>
          <div className="mx-auto h-px w-12 bg-gold/50" />
          <p className="text-sm leading-relaxed text-foreground/75">
            {event.message}
          </p>
          <p className="font-serif text-lg text-rose">
            {formatEventDate(event.date)}
          </p>
          <p className="text-sm text-foreground/70">
            {formatEventTime(event.date)} &middot; Philippines
          </p>
          <button
            type="button"
            onClick={onRsvp}
            className="mt-4 w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-rose/90"
          >
            RSVP
          </button>
        </div>
      </div>
    </article>
  );
}