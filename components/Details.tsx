"use client";

import { event } from "@/data/event";
import { mapUrls } from "@/lib/maps";
import Countdown from "@/components/Countdown";

type Props = {
  onBack?: () => void;
};

export default function Details({ onBack }: Props) {
  const showSponsors =
    event.ninongs.length > 0 || event.ninangs.length > 0;

  return (
    <div className="mx-auto w-full max-w-md px-5 py-8 pb-16">
      <header className="mb-8 text-center">
        <p className="text-xs tracking-[0.3em] text-rose uppercase">
          Event details
        </p>
        <h2 className="mt-2 font-serif text-2xl text-foreground">
          Join us on the day
        </h2>
        <p className="mt-2 text-sm text-foreground/65">
          Kindly RSVP by {event.rsvpDeadline}, 2026.
        </p>
      </header>

      <section className="mb-8">
        <h3 className="mb-3 text-center font-serif text-lg text-foreground">
          Countdown
        </h3>
        <Countdown targetIso={event.date} />
      </section>

      <section className="mb-8 space-y-6">
        {event.venues.map((venue) => {
          const { embed, directions } = mapUrls(venue.name, venue.address);
          return (
            <article
              key={venue.label}
              className="overflow-hidden rounded-2xl border border-gold/25 bg-paper shadow-sm"
            >
              <div className="border-b border-gold/15 px-5 py-4">
                <p className="text-xs font-medium tracking-wider text-rose uppercase">
                  {venue.label}
                </p>
                <h3 className="mt-1 font-serif text-xl text-foreground">
                  {venue.name}
                </h3>
                <p className="mt-1 text-sm text-foreground/70">
                  {venue.time}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                  {venue.address}
                </p>
              </div>
              <div className="relative aspect-video w-full bg-blush/20">
                <iframe
                  title={`Map of ${venue.name}`}
                  src={embed}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border-t border-gold/15 px-5 py-3.5 text-sm font-medium text-rose transition-colors hover:bg-blush/15"
              >
                Get directions
                <span aria-hidden>&rarr;</span>
              </a>
            </article>
          );
        })}
      </section>

      <section className="mb-8 rounded-2xl border border-gold/25 bg-paper px-5 py-6 text-center shadow-sm">
        <h3 className="font-serif text-lg text-foreground">Attire</h3>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          {event.attire}
        </p>
      </section>

      {showSponsors ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {event.ninongs.length > 0 ? (
            <SponsorList title="Ninong" names={event.ninongs} />
          ) : null}
          {event.ninangs.length > 0 ? (
            <SponsorList title="Ninang" names={event.ninangs} />
          ) : null}
        </section>
      ) : null}

      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="mt-8 w-full rounded-full border border-gold/40 bg-transparent py-3 text-sm text-foreground/70 transition-colors hover:bg-blush/20"
        >
          Back to invitation
        </button>
      ) : null}
    </div>
  );
}

function SponsorList({ title, names }: { title: string; names: string[] }) {
  return (
    <div className="rounded-2xl border border-gold/25 bg-paper px-5 py-5">
      <h3 className="font-serif text-lg text-foreground">{title}</h3>
      <ul className="mt-3 space-y-1 text-sm text-foreground/75">
        {names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}