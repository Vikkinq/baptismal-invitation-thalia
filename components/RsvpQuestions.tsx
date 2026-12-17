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
  futureLetter: string;
};

type QuestionId =
  | "attending"
  | "guestCount"
  | "messageToday"
  | "futureLetter";

type Props = {
  answers: RsvpAnswers;
  onChange: (patch: Partial<RsvpAnswers>) => void;
  onSubmit: () => void;
  saving: boolean;
  saveError: string | null;
};

const MESSAGE_TODAY_MAX = 500;
const FUTURE_LETTER_MAX = 1000;
const ATTENDING_HOLD_MS = 1900;

type AttendPreview = "attend" | "happy" | "sad";

const letterPaperClass =
  "w-full resize-none rounded-sm border border-gold/35 bg-[#fffef8] px-5 py-4 font-serif text-base leading-8 text-foreground shadow-[inset_0_0_0_1px_rgba(201,162,39,0.12)] outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/45 focus:ring-2 focus:ring-blush/35 [background-image:repeating-linear-gradient(transparent,transparent_31px,rgba(201,162,39,0.14)_31px,rgba(201,162,39,0.14)_32px)] [background-position:0_12px]";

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

  const futureLetterEmpty = !answers.futureLetter.trim();

  useEffect(() => {
    preloadImages(reactionPhotoUrls());
    return () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
    };
  }, []);

  const goToMessageToday = () => setQuestion("messageToday");

  const scheduleAfterAttending = (attending: boolean) => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      setAttendLocked(false);
      if (attending) {
        setQuestion("guestCount");
      } else {
        goToMessageToday();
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
    goToMessageToday();
  };

  const finishRsvp = () => {
    if (answers.attending === null || saving || capsuleAnimating) return;
    const letter = answers.futureLetter.trim();
    if (!letter) {
      onSubmit();
      return;
    }
    setCapsuleAnimating(true);
  };

  const handleCapsuleComplete = () => {
    setCapsuleAnimating(false);
    onSubmit();
  };

  const handleMessageTodaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuestion("futureLetter");
  };

  const handleFutureLetterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    finishRsvp();
  };

  const handleSkipFutureLetter = () => {
    finishRsvp();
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

        {question === "messageToday" ? (
          <StepShell key="messageToday" stepKey="messageToday">
            <StepCard>
              <form onSubmit={handleMessageTodaySubmit} className="space-y-6">
                <div className="text-center">
                  <p className="text-xs tracking-[0.3em] text-rose uppercase">
                    For {firstName}
                  </p>
                  <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">
                    A message for {event.childName} today
                  </h2>
                  <p className="mt-2 text-sm text-foreground/65">
                    Optional — for her baptism day.
                  </p>
                </div>

                <label className="block">
                  <span className="sr-only">Message for today</span>
                  <textarea
                    value={answers.message}
                    onChange={(e) =>
                      onChange({
                        message: e.target.value.slice(0, MESSAGE_TODAY_MAX),
                      })
                    }
                    rows={4}
                    maxLength={MESSAGE_TODAY_MAX}
                    placeholder="Your wishes for today…"
                    className="w-full resize-none rounded-xl border border-gold/30 bg-cream/50 px-4 py-3.5 text-base leading-relaxed text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/50 focus:ring-2 focus:ring-blush/40"
                  />
                </label>
                <p className="text-right text-xs text-foreground/45">
                  {answers.message.length}/{MESSAGE_TODAY_MAX}
                </p>

                <button
                  type="submit"
                  className="w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-rose/90"
                >
                  Continue
                </button>
              </form>
            </StepCard>
          </StepShell>
        ) : null}

        {question === "futureLetter" ? (
          <StepShell key="futureLetter" stepKey="futureLetter">
            <StepCard>
              {capsuleAnimating ? (
                <TimeCapsuleAnimation onComplete={handleCapsuleComplete} />
              ) : (
                <form onSubmit={handleFutureLetterSubmit} className="space-y-6">
                  <div className="text-center">
                    <p className="text-xs tracking-[0.3em] text-rose uppercase">
                      Time capsule
                    </p>
                    <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">
                      A letter for {event.childName}&rsquo;s 18th birthday
                    </h2>
                    <p className="mt-2 text-sm text-foreground/65">
                      Optional — sealed until{" "}
                      <span className="text-foreground/80">
                        {event.timeCapsuleOpenOn}
                      </span>
                      .
                    </p>
                  </div>

                  <label className="block">
                    <span className="sr-only">Future letter</span>
                    <textarea
                      value={answers.futureLetter}
                      onChange={(e) =>
                        onChange({
                          futureLetter: e.target.value.slice(
                            0,
                            FUTURE_LETTER_MAX,
                          ),
                        })
                      }
                      rows={7}
                      maxLength={FUTURE_LETTER_MAX}
                      placeholder="Dear Thalia, on your 18th birthday…"
                      className={letterPaperClass}
                    />
                  </label>
                  <p className="text-right font-serif text-xs text-foreground/45">
                    {answers.futureLetter.length}/{FUTURE_LETTER_MAX}
                  </p>

                  {saveError ? (
                    <p className="rounded-xl border border-rose/30 bg-blush/20 px-4 py-3 text-center text-sm text-rose">
                      {saveError}
                    </p>
                  ) : null}

                  <div className="flex flex-col gap-3">
                    {futureLetterEmpty ? (
                      <button
                        type="button"
                        onClick={handleSkipFutureLetter}
                        disabled={saving || answers.attending === null}
                        className="w-full rounded-full border border-gold/40 bg-transparent px-6 py-3.5 text-sm font-medium text-foreground/80 transition-colors enabled:hover:bg-blush/20 disabled:cursor-wait disabled:opacity-60"
                      >
                        {saving ? "Sending…" : saveError ? "Try again" : "Skip"}
                      </button>
                    ) : (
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
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setQuestion("messageToday")}
                    disabled={saving || capsuleAnimating}
                    className="w-full py-1 text-sm text-foreground/55 hover:text-foreground/75 disabled:opacity-40"
                  >
                    Back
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