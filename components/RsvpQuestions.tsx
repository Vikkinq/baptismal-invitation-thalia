"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { event } from "@/data/event";
import ReactionPhoto from "@/components/ReactionPhoto";
import { StepShell } from "@/components/StepShell";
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
  "w-full resize-none rounded-sm border border-gold/40 bg-[#fffef8] px-5 py-4 font-serif text-base leading-8 text-foreground shadow-inner outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/50 focus:ring-2 focus:ring-blush/35 [background-image:repeating-linear-gradient(transparent,transparent_31px,rgba(201,162,39,0.14)_31px,rgba(201,162,39,0.14)_32px)] [background-position:0_12px]";

const primaryBtn =
  "w-full rounded-full bg-rose px-6 py-3.5 text-sm font-medium tracking-wide text-paper shadow-md transition-colors enabled:hover:bg-rose/90 disabled:cursor-wait disabled:opacity-60";

const ghostBtn =
  "w-full rounded-full border border-gold/50 bg-transparent px-6 py-3.5 text-sm font-medium text-foreground/80 transition-colors enabled:hover:bg-blush/20 disabled:cursor-not-allowed disabled:opacity-50";

function Heading({
  eyebrow,
  title,
  hint,
}: {
  eyebrow: string;
  title: string;
  hint?: React.ReactNode;
}) {
  return (
    <div className="text-center">
      <p className="text-xs tracking-[0.3em] text-rose uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">
        {title}
      </h2>
      {hint ? <p className="mt-2 text-sm text-foreground/65">{hint}</p> : null}
    </div>
  );
}

function Progress({ total, current }: { total: number; current: number }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-2" aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-500 ${
            i === current
              ? "w-6 bg-rose"
              : i < current
                ? "w-1.5 bg-gold"
                : "w-1.5 bg-gold/30"
          }`}
        />
      ))}
    </div>
  );
}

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

  const order: QuestionId[] =
    answers.attending === false
      ? ["attending", "messageToday", "futureLetter"]
      : ["attending", "guestCount", "messageToday", "futureLetter"];
  const progressIndex = Math.max(0, order.indexOf(question));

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
    if (!letter || saveError) {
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
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 py-8">
      {!capsuleAnimating ? (
        <Progress total={order.length} current={progressIndex} />
      ) : null}

      <AnimatePresence mode="wait">
        {question === "attending" ? (
          <StepShell key="attending" stepKey="attending">
            <div className="flex w-full flex-col items-center text-center">
              <ReactionPhoto
                src={attendPhotoSrc}
                reaction={attendPreview}
                alt={`${event.childName} — ${attendPreview}`}
              />

              <div className="mt-6 w-full">
                <Heading
                  eyebrow={`Hello, ${firstName}`}
                  title={`Will you be joining us for ${event.childName}’s baptism?`}
                />
              </div>

              <div className="mt-8 flex w-full flex-col gap-3">
                <button
                  type="button"
                  disabled={attendLocked}
                  onClick={() => handleAttending(true)}
                  className={primaryBtn}
                >
                  Yes, I&rsquo;ll be there 🎉
                </button>
                <button
                  type="button"
                  disabled={attendLocked}
                  onClick={() => handleAttending(false)}
                  className={ghostBtn}
                >
                  I can&rsquo;t make it
                </button>
              </div>
            </div>
          </StepShell>
        ) : null}

        {question === "guestCount" ? (
          <StepShell key="guestCount" stepKey="guestCount">
            <div className="w-full">
              <Heading
                eyebrow={`Yay, ${firstName}!`}
                title="How many are coming with you?"
                hint="Include yourself in the total."
              />

              <div className="mt-8 flex items-center justify-center gap-6">
                <button
                  type="button"
                  aria-label="Decrease guest count"
                  disabled={answers.guestCount <= 1}
                  onClick={() =>
                    onChange({
                      guestCount: Math.max(1, answers.guestCount - 1),
                    })
                  }
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold/50 text-2xl text-foreground transition-colors enabled:hover:bg-blush/20 enabled:active:scale-95 disabled:opacity-35"
                >
                  &minus;
                </button>

                <div className="min-w-[4ch] text-center">
                  <motion.span
                    key={answers.guestCount}
                    initial={{ scale: 1.25, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    className="block font-serif text-6xl tabular-nums text-rose"
                  >
                    {answers.guestCount}
                  </motion.span>
                </div>

                <button
                  type="button"
                  aria-label="Increase guest count"
                  disabled={answers.guestCount >= 10}
                  onClick={() =>
                    onChange({
                      guestCount: Math.min(10, answers.guestCount + 1),
                    })
                  }
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold/50 text-2xl text-foreground transition-colors enabled:hover:bg-blush/20 enabled:active:scale-95 disabled:opacity-35"
                >
                  +
                </button>
              </div>

              <p className="mt-3 text-center text-sm text-foreground/60">
                {answers.guestCount === 1 ? "Just you" : `You and ${answers.guestCount - 1} more`}
              </p>

              <button
                type="button"
                onClick={handleGuestCountContinue}
                className={`${primaryBtn} mt-8`}
              >
                Continue
              </button>
            </div>
          </StepShell>
        ) : null}

        {question === "messageToday" ? (
          <StepShell key="messageToday" stepKey="messageToday">
            <form onSubmit={handleMessageTodaySubmit} className="w-full space-y-5">
              <Heading
                eyebrow={`For ${event.childName}`}
                title={`A message for ${event.childName} today`}
                hint="Optional. Your wishes for her baptism day."
              />

              <label className="block">
                <span className="sr-only">Message for today</span>
                <textarea
                  value={answers.message}
                  onChange={(e) =>
                    onChange({
                      message: e.target.value.slice(0, MESSAGE_TODAY_MAX),
                    })
                  }
                  rows={5}
                  maxLength={MESSAGE_TODAY_MAX}
                  placeholder="Your wishes for today…"
                  className="w-full resize-none rounded-2xl border border-gold/40 bg-paper px-5 py-4 text-base leading-relaxed text-foreground shadow-sm outline-none transition-colors placeholder:text-foreground/35 focus:border-rose/50 focus:ring-2 focus:ring-blush/40"
                />
              </label>
              <p className="text-right text-xs text-foreground/45">
                {answers.message.length}/{MESSAGE_TODAY_MAX}
              </p>

              <button type="submit" className={primaryBtn}>
                {answers.message.trim() ? "Continue" : "Skip for now"}
              </button>
            </form>
          </StepShell>
        ) : null}

        {question === "futureLetter" ? (
          <StepShell key="futureLetter" stepKey="futureLetter">
            <div className="w-full">
              {capsuleAnimating ? (
                <TimeCapsuleAnimation onComplete={handleCapsuleComplete} />
              ) : (
                <form onSubmit={handleFutureLetterSubmit} className="space-y-5">
                  <Heading
                    eyebrow="💌 Time capsule"
                    title={`A letter for ${event.childName}’s 18th birthday`}
                    hint={
                      <>
                        Optional. Sealed until{" "}
                        <span className="text-foreground/80">
                          {event.timeCapsuleOpenOn}
                        </span>
                        .
                      </>
                    }
                  />

                  <div className="relative">
                    <span aria-hidden className="absolute -top-2 left-3 z-10 text-gold">❀</span>
                    <span aria-hidden className="absolute -top-2 right-3 z-10 text-gold">❀</span>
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
                        placeholder={`Dear ${event.childName}, on your 18th birthday…`}
                        className={letterPaperClass}
                      />
                    </label>
                  </div>
                  <p className="text-right font-serif text-xs text-foreground/45">
                    {answers.futureLetter.length}/{FUTURE_LETTER_MAX}
                  </p>

                  {saveError ? (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose/30 bg-blush/20 px-4 py-3 text-center text-sm text-rose"
                    >
                      {saveError}
                    </p>
                  ) : null}

                  <div className="flex flex-col gap-3">
                    {futureLetterEmpty ? (
                      <button
                        type="button"
                        onClick={handleSkipFutureLetter}
                        disabled={saving || answers.attending === null}
                        className={ghostBtn}
                      >
                        {saving ? "Sending…" : saveError ? "Try again" : "Skip and send my reply"}
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={saving || answers.attending === null}
                        className={primaryBtn}
                      >
                        {saving
                          ? "Sending…"
                          : saveError
                            ? "Try again"
                            : "Seal the letter and send 💌"}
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
            </div>
          </StepShell>
        ) : null}
      </AnimatePresence>
    </div>
  );
}