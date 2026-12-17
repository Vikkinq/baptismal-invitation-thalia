"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { event } from "@/data/event";
import Details from "@/components/Details";
import Envelope from "@/components/Envelope";
import InviteCard from "@/components/InviteCard";
import MusicToggle from "@/components/MusicToggle";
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

const emptyAnswers = (): RsvpAnswers => ({
  name: "",
  attending: null,
  guestCount: 1,
  message: "",
  futureLetter: "",
});

export default function InvitationFlow() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>("envelope");
  const [opening, setOpening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [answers, setAnswers] = useState<RsvpAnswers>(emptyAnswers);
  const [guestName, setGuestName] = useState("");
  const [showReplyLink, setShowReplyLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const prefilled = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
    window.setTimeout(() => setStep("card"), 2400);
  };

  const toggleMute = () => {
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
    if (answers.attending === null) return;
    setSaving(true);
    setSaveError(null);
    try {
      await saveRsvp({
        name: answers.name,
        attending: answers.attending,
        guestCount: answers.guestCount,
        message: answers.message,
        futureLetter: answers.futureLetter,
      });
      setGuestName(answers.name.trim());
      setShowReplyLink(true);
      preloadImages(reactionPhotoUrls());
      setStep("thanks");
    } catch {
      setSaveError("We couldn’t save your reply. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const showMusicToggle = step !== "envelope";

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
        {step === "envelope" ? (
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

        {step === "card" ? (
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

        {step === "name" ? (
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

        {step === "questions" ? (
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

        {step === "thanks" && answers.attending !== null ? (
          <motion.div key="thanks" {...outerTransition}>
            <ThankYou
              guestName={guestName}
              attending={answers.attending}
              onContinue={() => setStep("details")}
            />
          </motion.div>
        ) : null}

        {step === "details" ? (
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