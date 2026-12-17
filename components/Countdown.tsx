"use client";

import { useEffect, useState } from "react";

type Props = {
  targetIso: string;
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function computeTimeLeft(target: number): TimeLeft | null {
  const diff = target - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function Countdown({ targetIso }: Props) {
  const target = new Date(targetIso).getTime();
  const [left, setLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const tick = () => setLeft(computeTimeLeft(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  if (left === null) {
    return (
      <p className="text-center font-serif text-lg text-rose">
        See you soon!
      </p>
    );
  }

  const units = [
    { label: "Days", value: left.days },
    { label: "Hours", value: left.hours },
    { label: "Min", value: left.minutes },
    { label: "Sec", value: left.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-xl border border-gold/25 bg-paper px-2 py-3 text-center"
        >
          <p className="font-serif text-2xl tabular-nums text-foreground">
            {u.label === "Days" ? u.value : pad(u.value)}
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-foreground/55">
            {u.label}
          </p>
        </div>
      ))}
    </div>
  );
}