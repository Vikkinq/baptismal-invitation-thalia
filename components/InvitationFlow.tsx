"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { event } from "@/data/event";
import Details from "@/components/Details";
import Envelope from "@/components/Envelope";
import InviteCard from "@/components/InviteCard";
import MusicToggle from "@/components/MusicToggle";
import OpeningScreen from "@/components/OpeningScreen";
import NameStep from "@/components/NameStep";
import RsvpQuestions, { type RsvpAnswers } from "@/components/RsvpQuestions";
import ThankYou from "@/components/ThankYou";
import { preloadImages } from "@/lib/preload-images";
import { reactionPhotoUrls } from "@/lib/reaction-photos";
import {
  clearStoredRsvp,
  hasStoredRsvp,
  readStoredGuestName,
  saveRsvp,
} from "@/lib/rsvp";

type Step =
  | "envelope"
  | "card"
  | "name"
  | "questions"
  | "thanks"
  | "details";

type HistoryStep = Exclude<Step, "thanks">;

const OPENING_MS = 700;
const SAVE_ERROR_MESSAGE = "Try again. Your answers are still here.";

function guestNameFromTo(to: string | null): string {
  if (!to) return "";
  try {
    return decodeURIComponent(to).trim().slice(0, 80);
  } catch {
    return to.trim().slice(0, 80);
  }
}

function resolveHistoryStep(
  raw: string | null,
  name: string,
  storedRsvp: boolean,
): HistoryStep {
  if (!raw || raw === "envelope") return "envelope";
  if (raw === "card") return "card";
  if (raw === "name") return "name";
  if (raw === "questions") return name.trim() ? "questions" : "name";
  if (raw === "details") return storedRsvp ? "details" : "card";
  return "envelope";
}

function urlForStep(step: HistoryStep) {
  const params = new URLSearchParams(window.location.search);
  if (step === "envelope") params.delete("step");
  else params.set("step", step);
  const qs = params.toString();
  return `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
}

function currentUrl() {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

const emptyAnswers = (): RsvpAnswers => ({
  name: "",
  attending: null,
  guestCount: 1,
  message: "",
  futureLetter: "",
});

export default function InvitationFlow() {
  const searchParams = useSearchParams();
  const [booting, setBooting] = useState(true);
  const [step, setStep] = useState<Step>(() =>
    resolveHistoryStep(
      searchParams.get("step"),
      guestNameFromTo(searchParams.get("to")),
      false,
    ),
  );
  const [opening, setOpening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [answers, setAnswers] = useState<RsvpAnswers>(() => ({
    ...emptyAnswers(),
    name: guestNameFromTo(searchParams.get("to")),
  }));
  const [guestName, setGuestName] = useState("");
  const [showReplyLink, setShowReplyLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const prefilled = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const answersRef = useRef(answers);
  const savingRef = useRef(saving);
  const stepRef = useRef(step);
  const skipHistoryPush = useRef(true);
  const openTimer = useRef<number | null>(null);
  answersRef.current = answers;
  savingRef.current = saving;
  stepRef.current = step;

  useEffect(() => {
    if (skipHistoryPush.current) {
      skipHistoryPush.current = false;
      return;
    }
    if (step === "thanks") return;
    const next = urlForStep(step);
    if (next === currentUrl()) return;
    window.history.pushState({ step }, "", next);
  }, [step]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name =
      answersRef.current.name.trim() || guestNameFromTo(params.get("to"));
    const resolved = resolveHistoryStep(
      params.get("step"),
      name,
      hasStoredRsvp(),
    );
    if (resolved === "details") {
      setGuestName(readStoredGuestName());
      setShowReplyLink(true);
    }
    if (stepRef.current !== resolved) {
      skipHistoryPush.current = true;
      setStep(resolved);
    }
    const next = urlForStep(resolved);
    if (next !== currentUrl()) {
      window.history.replaceState({ step: resolved }, "", next);
    }

    const remaining = Math.max(0, OPENING_MS - performance.now());
    const bootTimer = window.setTimeout(() => setBooting(false), remaining);
    return () => window.clearTimeout(bootTimer);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (openTimer.current) {
        window.clearTimeout(openTimer.current);
        openTimer.current = null;
      }
      setOpening(false);

      if (savingRef.current) {
        window.history.pushState(
          { step: "questions" },
          "",
          urlForStep("questions"),
        );
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const name =
        answersRef.current.name.trim() || guestNameFromTo(params.get("to"));
      const resolved = resolveHistoryStep(
        params.get("step"),
        name,
        hasStoredRsvp(),
      );
      if (resolved === "details") {
        setGuestName(readStoredGuestName() || answersRef.current.name.trim());
        setShowReplyLink(true);
      }
      const next = urlForStep(resolved);
      if (next !== currentUrl()) {
        window.history.replaceState({ step: resolved }, "", next);
      }
      if (stepRef.current !== resolved) {
        skipHistoryPush.current = true;
        setStep(resolved);
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
    };
  }, []);

  useEffect(() => {
    if (prefilled.current) return;
    const to = searchParams.get("to");
    if (!to) return;
    try {
      const decoded = decodeURIComponent(to).trim().slice(0, 80);
      if (decoded) {
        setAnswers((prev) => ({ ...prev, name: decoded }));
        prefilled.current = true;
      }
    } catch {
      const trimmed = to.trim().slice(0, 80);
      if (trimmed) {
        setAnswers((prev) => ({ ...prev, name: trimmed }));
        prefilled.current = true;
      }
    }
  }, [searchParams]);

  const startMusic = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(event.music);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.4;
    }
    const audio = audioRef.current;
    audio.muted = muted;
    void audio.play().catch(() => {
      /* missing or blocked audio */
    });
  }, [muted]);

  const handleOpenEnvelope = () => {
    if (opening) return;
    setOpening(true);
    startMusic();
    openTimer.current = window.setTimeout(() => {
      openTimer.current = null;
      setOpening(false);
      setStep("card");
    }, 2400);
  };

  const toggleMute = () => {
    if (!audioRef.current) {
      startMusic();
      return;
    }
    setMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  };

  const patchAnswers = (patch: Partial<RsvpAnswers>) => {
    setAnswers((prev) => ({ ...prev, ...patch }));
  };

  const handleStartRsvp = () => {
    setSaveError(null);
    if (hasStoredRsvp()) {
      const stored = readStoredGuestName();
      setGuestName(stored);
      setShowReplyLink(true);
      setStep("details");
      return;
    }
    setShowReplyLink(false);
    setStep("name");
  };

  const handleReplyForSomeoneElse = () => {
    clearStoredRsvp();
    setAnswers(emptyAnswers());
    setGuestName("");
    setShowReplyLink(false);
    setSaveError(null);
    prefilled.current = false;
    const to = searchParams.get("to");
    if (to) {
      try {
        const decoded = decodeURIComponent(to).trim().slice(0, 80);
        if (decoded) {
          setAnswers((prev) => ({ ...prev, name: decoded }));
        }
      } catch {
        const trimmed = to.trim().slice(0, 80);
        if (trimmed) {
          setAnswers((prev) => ({ ...prev, name: trimmed }));
        }
      }
    }
    setStep("name");
  };

  const handleSaveRsvp = async () => {
    if (answers.attending === null || saving) return;
    const payload = {
      name: answers.name,
      attending: answers.attending,
      guestCount: answers.guestCount,
      message: answers.message,
      futureLetter: answers.futureLetter,
    };
    setSaving(true);
    setSaveError(null);
    try {
      try {
        await saveRsvp(payload);
      } catch (error) {
        const code =
          error && typeof error === "object" && "code" in error
            ? (error as { code?: string }).code
            : undefined;
        if (code) throw error;
        await saveRsvp(payload);
      }
      setGuestName(payload.name.trim());
      setShowReplyLink(true);
      preloadImages(reactionPhotoUrls());
      setStep("thanks");
    } catch {
      setSaveError(SAVE_ERROR_MESSAGE);
    } finally {
      setSaving(false);
    }
  };

  const showMusicToggle = !booting && step !== "envelope";

  const outerTransition = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -12 },
    transition: { duration: 0.42, ease: [0.4, 0, 0.2, 1] as const },
  };

  return (
    <div className="relative min-h-dvh w-full bg-cream">
      <MusicToggle
        muted={muted}
        onToggle={toggleMute}
        visible={showMusicToggle}
      />

      <AnimatePresence mode="wait">
        {booting ? (
          <motion.div
            key="opening"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <OpeningScreen />
          </motion.div>
        ) : null}

        {!booting && step === "envelope" ? (
          <motion.div
            key="envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          >
            <Envelope
              childName={event.childName}
              onOpen={handleOpenEnvelope}
              opening={opening}
            />
          </motion.div>
        ) : null}

        {!booting && step === "card" ? (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <InviteCard onRsvp={handleStartRsvp} />
          </motion.div>
        ) : null}

        {!booting && step === "name" ? (
          <motion.div key="name" {...outerTransition}>
            <NameStep
              value={answers.name}
              onChange={(name) => patchAnswers({ name })}
              onContinue={(name) => {
                setGuestName(name);
                preloadImages(reactionPhotoUrls());
                setStep("questions");
              }}
            />
          </motion.div>
        ) : null}

        {!booting && step === "questions" ? (
          <motion.div key="questions" {...outerTransition}>
            <RsvpQuestions
              answers={answers}
              onChange={patchAnswers}
              onSubmit={handleSaveRsvp}
              saving={saving}
              saveError={saveError}
            />
          </motion.div>
        ) : null}

        {!booting && step === "thanks" && answers.attending !== null ? (
          <motion.div key="thanks" {...outerTransition}>
            <ThankYou
              guestName={guestName}
              attending={answers.attending === true}
              letterSealed={!!answers.futureLetter.trim()}
              onContinue={() => setStep("details")}
            />
          </motion.div>
        ) : null}

        {!booting && step === "details" ? (
          <motion.div key="details" {...outerTransition}>
            <Details
              guestName={guestName}
              showReplyLink={showReplyLink}
              onReplyForSomeoneElse={handleReplyForSomeoneElse}
              onBack={() => setStep("card")}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}