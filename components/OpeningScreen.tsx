import Image from "next/image";
import { event } from "@/data/event";

const openingStyles = `
.invite-opening {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  width: 100%;
  background: #c97b8a;
  padding: 2rem;
}
.invite-opening p {
  margin: 0;
  color: #fffefb;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.5rem;
  line-height: 1.4;
  text-align: center;
  animation: invite-opening-pulse 1.6s ease-in-out infinite;
}
@keyframes invite-opening-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}
@media (prefers-reduced-motion: reduce) {
  .invite-opening p { animation: none; }
}
`;

export default function OpeningScreen() {
  const photo = event.photos.main; // use any photo key you like
  const initial = event.childName.charAt(0).toUpperCase();

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 bg-cream p-8"
    >
      <span className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-rose shadow-lg ring-4 ring-gold/60 ring-offset-4 ring-offset-cream motion-safe:animate-pulse">
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            priority
            unoptimized
            sizes="112px"
            className="object-cover object-top"
          />
        ) : (
          <span className="font-serif text-4xl text-paper">{initial}</span>
        )}
      </span>
      <p className="font-serif text-lg tracking-wide text-rose motion-safe:animate-pulse">
        Opening your invitation…
      </p>
    </div>
  );
}