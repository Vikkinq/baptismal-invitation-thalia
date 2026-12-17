# Baptism Invitation Website: Plan

## Goal
A mobile-first invitation site for my little sister's baptism on **December 28, 2026**, with RSVP and a "Wrapped"-style story.

## Stack
- Next.js (App Router, TypeScript), Tailwind, Motion
- Supabase (database and storage)
- Remotion (story slides and MP4)
- Vercel (hosting)

## Guest flow
1. Envelope cover: tap to open, music starts, mute button available
2. Invitation card: her photo, family message, date and time
3. Name prompt (prefilled from `?to=Name`)
4. Questions, one at a time: attending? how many? message for her? (skip headcount if not attending)
5. Details: ceremony and reception, map embeds, "Get directions", countdown, dress code, ninong and ninang
6. Thank you: short AI-written message
7. Wrapped story: tap-through slides with a "Download MP4" button

## Data
Table `rsvps`: `id`, `name`, `attending` (boolean), `guest_count` (int), `message`, `created_at`

- Enable Row Level Security with a public insert-only policy. No public reads.
- View the headcount in the Supabase table editor.
- Validate input, disable the button while submitting, and remember replies in the browser.

## AI thank-you
- Server route only, with the API key in an environment variable
- Limit message length and repeat requests
- Show a fixed thank-you if the call fails

## Design
- Pink, cream or white, with a little gold
- Attire text: "Simple formal. Light colors, preferably a touch of pink."

## Content (keep in `data/event.ts`)
- Her name and photos
- Ceremony and reception times, venues, map links
- Ninong and ninang names (optional)
- Family message (placeholder for now)
- RSVP deadline: December 23

## Build order
| Date | Task |
|---|---|
| Dec 18 (Fri) | Project setup, theme, envelope, invitation card, details screen |
| Dec 19 (Sat) | Name prompt, questions, Supabase RSVP |
| Dec 20 (Sun) | Link preview image, `noindex`, deploy, test on a phone, **send the link** |
| Dec 21–22 | AI thank-you |
| Dec 23–26 | Wrapped slides, render MP4, upload, download button |

If time runs short, drop Wrapped first, then the AI message.

## Done when
- [ ] Works on a phone, including inside Messenger
- [ ] An RSVP shows up in Supabase
- [ ] The public cannot read the RSVPs
- [ ] Map links open the right venues
- [ ] MP4 downloads (or an "Open in browser" hint appears)

## First prompt for the coding assistant
> Read PLAN.md. Build only the Dec 18 tasks, using placeholder content in `data/event.ts`. Stop when done so I can review.
