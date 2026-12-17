import { supabase } from "./supabase";

export const RSVP_SENT_KEY = "rsvp-sent";
export const RSVP_NAME_KEY = "rsvp-name";

export type RsvpPayload = {
  name: string;
  attending: boolean;
  guestCount: number;
  message: string;
  futureLetter: string;
};

export async function saveRsvp(payload: RsvpPayload) {
  const { error } = await supabase.from("rsvps").insert({
    name: payload.name.trim(),
    attending: payload.attending,
    guest_count: payload.attending ? payload.guestCount : 0,
    message: payload.message.trim() || null,
    future_letter: payload.futureLetter.trim() || null,
  });

  if (error) {
    throw error;
  }

  localStorage.setItem(RSVP_SENT_KEY, "1");
  localStorage.setItem(RSVP_NAME_KEY, payload.name.trim());
}

export function clearStoredRsvp() {
  localStorage.removeItem(RSVP_SENT_KEY);
  localStorage.removeItem(RSVP_NAME_KEY);
}

export function readStoredGuestName(): string {
  return localStorage.getItem(RSVP_NAME_KEY) ?? "";
}

export function hasStoredRsvp(): boolean {
  return localStorage.getItem(RSVP_SENT_KEY) === "1";
}