"use client";

import { useState } from "react";
import { StepCard } from "@/components/StepShell";

const MIN_LEN = 1;
const MAX_LEN = 80;

type Props = {
  value: string;
  onChange: (name: string) => void;
  onContinue: (trimmedName: string) => void;
};

export default function NameStep({ value, onChange, onContinue }: Props) {
  const [touched, setTouched] = useState(false);
  const trimmed = value.trim();
  const valid =
    trimmed.length >= MIN_LEN && trimmed.length <= MAX_LEN;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    onChange(trimmed);
    onContinue(trimmed);
  };

  return (
    <div className="mx-auto w-full max-w-md px-5 py-10">
      <StepCard>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center">
            <p className="text-xs tracking-[0.3em] text-rose uppercase">
              Your reply
            </p>
            <h2 className="mt-2 font-serif text-2xl text-foreground">
              May we have your name?
            </h2>
            <p className="mt-2 text-sm text-foreground/65">
              So we know who&rsquo;s celebrating with us.
            </p>
          </div>

          <label className="block">
            <span className="sr-only">Your name</span>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onBlur={() => setTouched(true)}
              maxLength={MAX_LEN}
              autoComplete="name"
              placeholder="Your full name"
              className="w-full rounded-xl border border-gold/30 bg-cream/50 px-4 py-3.5 text-base text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/50 focus:ring-2 focus:ring-blush/40"
            />
          </label>

          {touched && !valid ? (
            <p className="text-center text-sm text-rose">
              Please enter a name between {MIN_LEN} and {MAX_LEN} characters.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!valid}
            className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper transition-colors enabled:hover:bg-rose/90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Continue
          </button>
        </form>
      </StepCard>
    </div>
  );
}