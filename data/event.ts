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
    curious: "/photos/thalia-curious-5.jpg",
    joy: "/photos/thalia-joy-6.jpg",
    family: "/photos/thalia-family.jpeg",
    /** Optional portrait on the details screen; leave empty to hide. */
    details: "/photos/thalia-happy-4.jpg",
  },
  music: "/music/music.mp3",
  venues: [
    {
      label: "Ceremony",
      name: "Saint Isidore Parish Church",
      address: "Tacas Pontevedra, Capiz",
      time: "10:00 AM",
      coords: { lat: 11.4787275, lng: 122.83196 },
    },
    {
      label: "Reception",
      name: "Blancaflor Residence",
      note: "Look for Pikoy's Fried Chicken. Our home is right here.",
      address: "G. Benliro St. Tacas Pontevedra, Capiz",
      time: "12:00 NN",
      coords: { lat: 11.4784886, lng: 122.8332308 },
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