export const event = {
  childName: "Nathaniela Blancaflor",
  date: "2026-12-28T10:00:00+08:00",
  rsvpDeadline: "December 23",
  /** Shown on the time-capsule box (Thalia’s 18th birthday — adjust when you know the date). */
  timeCapsuleOpenOn: "December 28, 2044",
  message:
    "With joyful hearts, we invite you to celebrate the baptism of our little princess. Your presence would mean the world to our family.",
  attire: "Simple formal. Light colors, preferably a touch of pink.",
  photos: {
    main: "/photos/main.jpg",
    attend: "/photos/thalia-cute-3.jpg",
    happy: "/photos/thalia-happy-4.jpg",
    sad: "/photos/thalia-sad-2.jpg",
    /** Optional portrait on the details screen; leave empty to hide. */
    details: "",
  },
  music: "/music.mp3",
  venues: [
    {
      label: "Ceremony",
      name: "Parish Church Name",
      address: "123 Sample Street, City",
      time: "10:00 AM",
    },
    {
      label: "Reception",
      name: "Reception Venue Name",
      address: "456 Celebration Ave, City",
      time: "12:00 NN",
    },
  ],
  ninongs: [] as string[],
  ninangs: [] as string[],
};

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}

export function formatEventTime(iso: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}