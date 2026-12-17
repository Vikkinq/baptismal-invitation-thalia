# Code Plan: Baptism Invitation

Read with `PLAN.md`. Build one phase at a time and stop after each for review.

## Folder structure
```
app/
  layout.tsx              fonts, metadata, noindex
  page.tsx                renders <InvitationFlow /> inside <Suspense>
  globals.css             theme colors
  opengraph-image.jpg     link preview (1200x630)
  api/thank-you/route.ts  Phase 4
components/
  InvitationFlow.tsx      holds the step and answers
  Envelope.tsx
  InviteCard.tsx
  NameStep.tsx
  RsvpQuestions.tsx
  Details.tsx
  Countdown.tsx
  ThankYou.tsx
  MusicToggle.tsx
data/event.ts
lib/supabase.ts
lib/rsvp.ts
remotion/                 Phase 5
public/photos/  public/music.mp3
```

## Event data (`data/event.ts`)
```ts
export const event = {
  childName: "Baby Name",
  date: "2026-12-28T10:00:00+08:00", // replace the time
  rsvpDeadline: "December 23",
  message: "Family message here.",
  attire: "Simple formal. Light colors, preferably a touch of pink.",
  photo: "/photos/main.jpg",
  venues: [
    { label: "Ceremony", name: "Church name", address: "Address", time: "10:00 AM" },
    { label: "Reception", name: "Venue name", address: "Address", time: "12:00 NN" },
  ],
  ninongs: [] as string[],
  ninangs: [] as string[],
};
```

## State (`InvitationFlow.tsx`, client component)
```ts
type Step = "envelope" | "card" | "name" | "questions" | "details" | "thanks";
type Answers = {
  name: string;
  attending: boolean | null;
  guestCount: number;
  message: string;
};
```
- Plain `useState`; no state library.
- Order: envelope → card → name → questions → details → thanks.
- Wrap step changes in Motion's `AnimatePresence`.
- `useSearchParams().get("to")` prefills the name.
- The RSVP is saved after the last question, before showing details.

## Components
| Component | Behavior |
|---|---|
| Envelope | Full screen. Tap opens the flap, starts music, goes to card. |
| InviteCard | Photo (`next/image`), name, message, date, "RSVP" button. |
| NameStep | Required, trimmed, 1 to 80 characters. |
| RsvpQuestions | Attending → guest count (1 to 10) → message (optional, 500 max). Not attending: count is 0 and the count question is skipped. |
| Details | Venue cards with map embed and directions, countdown, attire, sponsors (hide if empty). |
| Countdown | Client only, computed after mount to avoid hydration errors. |
| ThankYou | Fixed message first; AI message in Phase 4. |
| MusicToggle | Floating mute button after the envelope opens. |

Maps, no API key needed:
```ts
const q = encodeURIComponent(`${name}, ${address}`);
const embed = `https://www.google.com/maps?q=${q}&output=embed`;
const directions = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
```

## Saving (`lib/rsvp.ts`)
```ts
import { supabase } from "./supabase";

export async function saveRsvp(a: {
  name: string; attending: boolean; guestCount: number; message: string;
}) {
  const { error } = await supabase.from("rsvps").insert({
    name: a.name.trim(),
    attending: a.attending,
    guest_count: a.attending ? a.guestCount : 0,
    message: a.message.trim() || null,
  });
  if (error) throw error;
  localStorage.setItem("rsvp-sent", "1");
}
```
- Disable the button while saving.
- On error, keep the answers and show "Try again".
- If `rsvp-sent` exists, skip the name and questions, with a "Reply for someone else" link.

## Theme
Define `--color-blush`, `--color-cream` and `--color-gold` in a Tailwind `@theme` block in `globals.css`. Serif font for headings, clean sans for body, both via `next/font`.

## Phases
| Phase | Build | Done when |
|---|---|---|
| 1 (Dec 18) | Data, theme, envelope, card, details | Looks right at 375px width |
| 2 (Dec 19) | Name, questions, Supabase save | A row appears in Supabase |
| 3 (Dec 20) | Metadata, preview image, deploy | Link works inside Messenger |
| 4 (Dec 21–22) | AI thank-you route | Fallback shows if the AI fails |
| 5 (Dec 23–26) | Remotion slides and MP4 | Video downloads |

## Phase 4 notes
`POST /api/thank-you` takes `{ name, message }`, checks lengths, calls the AI with a timeout and returns `{ text }`. The key is `AI_API_KEY`. On any failure, return the fixed message.

## Phase 5 notes
- 1080x1920, 30 fps, about 3 seconds per slide
- Render locally: `npx remotion render remotion/index.ts Wrapped out/wrapped.mp4`
- Upload to a public Supabase Storage bucket and link with `?download`
