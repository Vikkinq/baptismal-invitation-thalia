"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { event } from "@/data/event";
import Details from "@/components/Details";
import Envelope from "@/components/Envelope";
import InviteCard from "@/components/InviteCard";
import MusicToggle from "@/components/MusicToggle";

type Step = "envelope" | "card" | "details";

export default function InvitationFlow() {
  const [step, setStep] = useState<Step>("envelope");
  const [opening, setOpening] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
    window.setTimeout(() => setStep("card"), 700);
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

  const showMusicToggle = step !== "envelope";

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
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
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
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
          >
            <InviteCard onRsvp={() => setStep("details")} />
          </motion.div>
        ) : null}

        {step === "details" ? (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Details onBack={() => setStep("card")} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}