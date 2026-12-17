import { event } from "@/data/event";

/** Paths to warm the browser cache for the attending question + thank-you. */
export function reactionPhotoUrls(): string[] {
  const { attend, happy, sad } = event.photos;
  return [attend, happy, sad];
}