import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "GemFinder — AI deal finder for Temu",
  description:
    "Tell it what you want. It reads thousands of reviews, compares duplicate listings, and returns the 3 best-quality picks at the lowest price.",
  openGraph: {
    title: "GemFinder — Temu has gems. Most people can't find them.",
    description:
      "AI reads thousands of Temu reviews and returns the 3 best-quality picks at the lowest price.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GemFinder — AI deal finder for Temu",
    description:
      "AI reads thousands of Temu reviews and returns the 3 best-quality picks at the lowest price.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
