"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { event } from "@/data/event";
import ReactionPhoto from "@/components/ReactionPhoto";
import { StepCard, StepShell } from "@/components/StepShell";
import TimeCapsuleAnimation from "@/components/TimeCapsuleAnimation";
import { preloadImages } from "@/lib/preload-images";
import { reactionPhotoUrls } from "@/lib/reaction-photos";

export type RsvpAnswers = {
  name: string;
  attending: boolean | null;
  guestCount: number;
  message: string;
};

type QuestionId = "attending" | "guestCount" | "message";

type Props = {
  answers: RsvpAnswers;
  onChange: (patch: Partial<RsvpAnswers>) => void;
  onSubmit: () => void;
  saving: boolean;
  saveError: string | null;
};

const MESSAGE_MAX = 500;
const ATTENDING_HOLD_MS = 1900;

type AttendPreview = "attend" | "happy" | "sad";

export default function RsvpQuestions({
  answers,
  onChange,
  onSubmit,
  saving,
  saveError,
}: Props) {
  const [question, setQuestion] = useState<QuestionId>("attending");
  const [attendPreview, setAttendPreview] = useState<AttendPreview>("attend");
  const [attendLocked, setAttendLocked] = useState(false);
  const [capsuleAnimating, setCapsuleAnimating] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const firstName = useMemo(
    () => answers.name.trim().split(/\s+/)[0] || answers.name.trim(),
    [answers.name],
  );

  useEffect(() => {
    preloadImages(reactionPhotoUrls());
    return () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
    };
  }, []);

  const goToMessage = () => setQuestion("message");

  const scheduleAfterAttending = (attending: boolean) => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      setAttendLocked(false);
      if (attending) {
        setQuestion("guestCount");
      } else {
        goToMessage();
      }
    }, ATTENDING_HOLD_MS);
  };

  const handleAttending = (attending: boolean) => {
    if (attendLocked) return;
    setAttendLocked(true);
    setAttendPreview(attending ? "happy" : "sad");
    onChange({
      attending,
      guestCount: attending ? Math.max(1, answers.guestCount) : 0,
    });
    scheduleAfterAttending(attending);
  };

  const handleGuestCountContinue = () => {
    goToMessage();
  };

  const handleMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answers.attending === null || saving || capsuleAnimating) return;
    if (!answers.message.trim()) {
      onSubmit();
      return;
    }
    setCapsuleAnimating(true);
  };

  const handleCapsuleComplete = () => {
    setCapsuleAnimating(false);
    onSubmit();
  };

  const attendPhotoSrc =
    attendPreview === "happy"
      ? event.photos.happy
      : attendPreview === "sad"
        ? event.photos.sad
        : event.photos.attend;

  return (
    <div className="mx-auto w-full max-w-md px-5 py-10">
      <AnimatePresence mode="wait">
        {question === "attending" ? (
          <StepShell key="attending" stepKey="attending">
            <StepCard className="text-center">
              <ReactionPhoto
                src={attendPhotoSrc}
                reaction={attendPreview}
                alt={`${event.childName} — ${attendPreview}`}
              />
              <p className="mt-6 text-xs tracking-[0.3em] text-rose uppercase">
                Hello, {firstName}
              </p>
              <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">
                Will you be joining us for {event.childName}&rsquo;s baptism?
              </h2>
              <div className="mt-8 flex flex-col gap-3">
                <button
                  type="button"
                  disabled={attendLocked}
                  onClick={() => handleAttending(true)}
                  className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium text-paper transition-colors enabled:hover:bg-rose/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Yes, I&rsquo;ll be there
                </button>
                <button
                  type="button"
                  disabled={attendLocked}
                  onClick={() => handleAttending(false)}
                  className="w-full rounded-full border border-gold/40 bg-transparent px-6 py-3.5 text-sm font-medium text-foreground/80 transition-colors enabled:hover:bg-blush/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  I can&rsquo;t make it
                </button>
              </div>
            </StepCard>
          </StepShell>
        ) : null}

        {question === "guestCount" ? (
          <StepShell key="guestCount" stepKey="guestCount">
            <StepCard>
              <div className="text-center">
                <p className="text-xs tracking-[0.3em] text-rose uppercase">
                  Thanks, {firstName}
                </p>
                <h2 className="mt-3 font-serif text-2xl text-foreground">
                  How many are coming with you?
                </h2>
                <p className="mt-2 text-sm text-foreground/65">
                  Include yourself in the total.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  aria-label="Decrease guest count"
                  disabled={answers.guestCount <= 1}
                  onClick={() =>
                    onChange({
                      guestCount: Math.max(1, answers.guestCount - 1),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-xl text-foreground transition-colors enabled:hover:bg-blush/20 disabled:opacity-35"
                >
                  &minus;
                </button>
                <span className="min-w-[3ch] font-serif text-4xl tabular-nums text-rose">
                  {answers.guestCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase guest count"
                  disabled={answers.guestCount >= 10}
                  onClick={() =>
                    onChange({
                      guestCount: Math.min(10, answers.guestCount + 1),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-xl text-foreground transition-colors enabled:hover:bg-blush/20 disabled:opacity-35"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleGuestCountContinue}
                className="mt-8 w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-rose/90"
              >
                Continue
              </button>
            </StepCard>
          </StepShell>
        ) : null}

        {question === "message" ? (
          <StepShell key="message" stepKey="message">
            <StepCard>
              {capsuleAnimating ? (
                <TimeCapsuleAnimation onComplete={handleCapsuleComplete} />
              ) : (
                <form onSubmit={handleMessageSubmit} className="space-y-6">
                  <div className="text-center">
                    <p className="text-xs tracking-[0.3em] text-rose uppercase">
                      Time capsule, {firstName}
                    </p>
                    <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">
                      Write a letter {event.childName} will open on her 18th
                      birthday
                    </h2>
                    <p className="mt-2 text-sm text-foreground/65">
                      Optional — we&rsquo;ll keep it safe until then.
                    </p>
                  </div>

                  <label className="block">
                    <span className="sr-only">Letter for Thalia</span>
                    <textarea
                      value={answers.message}
                      onChange={(e) =>
                        onChange({
                          message: e.target.value.slice(0, MESSAGE_MAX),
                        })
                      }
                      rows={5}
                      maxLength={MESSAGE_MAX}
                      placeholder="Dear Thalia, on your 18th birthday…"
                      className="w-full resize-none rounded-xl border border-gold/30 bg-cream/50 px-4 py-3.5 text-base leading-relaxed text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/50 focus:ring-2 focus:ring-blush/40"
                    />
                  </label>
                  <p className="text-right text-xs text-foreground/45">
                    {answers.message.length}/{MESSAGE_MAX}
                  </p>

                  {saveError ? (
                    <p className="rounded-xl border border-rose/30 bg-blush/20 px-4 py-3 text-center text-sm text-rose">
                      {saveError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={saving || answers.attending === null}
                    className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium text-paper transition-colors enabled:hover:bg-rose/90 disabled:cursor-wait disabled:opacity-60"
                  >
                    {saving
                      ? "Sending…"
                      : saveError
                        ? "Try again"
                        : "Send my reply"}
                  </button>
                </form>
              )}
            </StepCard>
          </StepShell>
        ) : null}
      </AnimatePresence>
    </div>
  );
}