import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import { event } from "@/data/event";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

const previewImage = event.photos.attend;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: `${event.childName}'s Baptism`,
  description: event.message,
  icons: {
    icon: previewImage,
    shortcut: previewImage,
    apple: previewImage,
  },
  openGraph: {
    title: `${event.childName}'s Baptism`,
    description: event.message,
    type: "website",
    images: [
      {
        url: previewImage,
        alt: event.childName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${event.childName}'s Baptism`,
    description: event.message,
    images: [previewImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}