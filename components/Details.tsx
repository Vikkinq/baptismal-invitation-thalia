"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { event, formatEventDate } from "@/data/event";
import { mapUrls } from "@/lib/maps";
import Countdown from "@/components/Countdown";

type Props = {
  guestName?: string;
  showReplyLink?: boolean;
  onReplyForSomeoneElse?: () => void;
  onBack?: () => void;
};

function calendarUrl() {
  const start = new Date(event.date);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.childName}'s Baptism`,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: event.venues[0].name,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function Reveal({ children }: { children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mt-10"
    >
      {children}
    </motion.section>
  );
}

export default function Details({
  guestName,
  showReplyLink,
  onReplyForSomeoneElse,
  onBack,
}: Props) {
  const firstName = guestName?.trim();
  const sponsors = [
    { title: "Ninong", names: event.ninongs },
    { title: "Ninang", names: event.ninangs },
  ].filter((group) => group.names.length > 0);

  return (
    <div className="mx-auto w-full max-w-md px-5 pt-8 pb-16 text-center">
      <header>
        {event.photos.details ? (
          <div className="mx-auto w-56 rounded-t-full rounded-b-3xl border border-gold/50 bg-paper p-2 shadow-xl">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-blush/30">
              <Image
                src={event.photos.details}
                alt={event.childName}
                fill
                unoptimized
                className="object-cover object-top"
              />
            </div>
          </div>
        ) : null}

        <p className="mt-6 text-xs tracking-[0.3em] text-rose uppercase">
          Save the date
        </p>
        <h2 className="mt-2 font-serif text-3xl text-foreground">
          {formatEventDate(event.date)}
        </h2>

        {firstName ? (
          <p className="mt-2 text-sm text-foreground/65">
            Thank you, {firstName}! Here&rsquo;s everything you need.
          </p>
        ) : null}

        {!showReplyLink ? (
          <p className="mt-2 text-sm text-foreground/65">
            Please reply by {event.rsvpDeadline}.
          </p>
        ) : null}

        <a
          href={calendarUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block rounded-full bg-rose px-6 py-3 text-sm font-medium text-paper shadow-md"
        >
          Add to calendar
        </a>
      </header>

      <Reveal>
        <Countdown targetIso={event.date} />
      </Reveal>

      <Reveal>
        <h3 className="mb-5 font-serif text-xl text-foreground">The day</h3>
        <ol className="ml-2 border-l border-gold/40 text-left">
          {event.venues.map((venue, index) => {
            const { embed, directions } = mapUrls(
              venue.name,
              venue.address,
              venue.coords,
            );
            const note = (venue as { note?: string }).note;

            return (
              <li key={venue.label}>
                {index > 0 ? (
                  <p className="py-4 pl-6 text-xs text-foreground/50 italic">
                    ✦ Then, join us for the celebration
                  </p>
                ) : null}

                <div className="relative pl-6">
                  <span className="absolute top-5 -left-[7px] h-3.5 w-3.5 rounded-full border-2 border-gold bg-cream" />
                  <div className="rounded-2xl border border-gold/30 bg-paper p-5 shadow-sm">
                    <p className="text-xs tracking-widest text-rose uppercase">
                      {venue.label} &middot; {venue.time}
                    </p>
                    <h4 className="mt-2 font-serif text-xl text-foreground">
                      {venue.name}
                    </h4>
                    <p className="mt-1 text-sm text-foreground/60">
                      {venue.address}
                    </p>
                    {note ? (
                      <p className="mt-2 text-xs text-foreground/55 italic">
                        {note}
                      </p>
                    ) : null}

                    <details className="mt-3">
                      <summary className="cursor-pointer py-1 text-sm text-rose">
                        Show map
                      </summary>
                      <iframe
                        title={`Map of ${venue.name}`}
                        src={embed}
                        loading="lazy"
                        className="mt-2 aspect-video w-full rounded-xl border-0"
                      />
                    </details>
                    <a
                      href={directions}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block rounded-full border border-gold/50 py-2.5 text-center text-sm font-medium text-rose"
                    >
                      Get directions &rarr;
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>

      <Reveal>
        <h3 className="font-serif text-xl text-foreground">What to wear</h3>
        <div className="mt-4 flex justify-center gap-3" aria-hidden>
          {["#f4b6c2", "#f9d9df", "#fff7ee", "#d4af6a"].map((color) => (
            <span
              key={color}
              className="h-10 w-10 rounded-full border border-gold/40 shadow-sm"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-foreground/75">
          {event.attire}
        </p>
      </Reveal>

      {sponsors.length > 0 ? (
        <Reveal>
          <div className="grid grid-cols-2 gap-3">
            {sponsors.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-gold/30 bg-paper p-4"
              >
                <h3 className="font-serif text-lg text-foreground">
                  {group.title}
                </h3>
                <ul className="mt-2 space-y-1 text-sm text-foreground/75">
                  {group.names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* closing */}
      <Reveal>
        <div className="flex flex-col items-center">
          {event.photos.family ? (
            <div className="relative aspect-[4/3] w-full max-w-xs overflow-hidden rounded-2xl border-2 border-gold/60 bg-blush/30 shadow-md">
              <Image
                src={event.photos.family}
                alt={event.childName}
                fill
                unoptimized
                className="object-cover object-top"
              />
            </div>
          ) : null}
          <p className="mt-4 font-serif text-xl text-foreground">
            We can&rsquo;t wait to celebrate with you 🎀
          </p>
          <p className="mt-1 text-sm text-foreground/60">
            With love, {event.childName}&rsquo;s family
          </p>
        </div>
      </Reveal>

      {showReplyLink && onReplyForSomeoneElse ? (
        <button
          type="button"
          onClick={onReplyForSomeoneElse}
          className="mt-10 w-full py-2 text-sm text-rose underline-offset-2 hover:underline"
        >
          Reply for someone else
        </button>
      ) : null}

      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="mt-3 w-full rounded-full border border-gold/40 py-3 text-sm text-foreground/70"
        >
          Replay the invitation
        </button>
      ) : null}
    </div>
  );
}