"use client";

type Props = {
  muted: boolean;
  onToggle: () => void;
  visible: boolean;
};

export default function MusicToggle({ muted, onToggle, visible }: Props) {
  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? "Unmute music" : "Mute music"}
      className="fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-paper/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-blush/30"
    >
      {muted ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="h-5 w-5"
          aria-hidden
        >
          <path d="M11 5 6 9H3v6h3l5 4V5z" />
          <path d="m22 9-6 6M16 9l6 6" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="h-5 w-5"
          aria-hidden
        >
          <path d="M11 5 6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14" />
        </svg>
      )}
    </button>
  );
}