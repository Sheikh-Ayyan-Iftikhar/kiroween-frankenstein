import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/layout/Toaster";
import { Awakening } from "@/components/Awakening";
import { BloodVeil } from "@/components/BloodVeil";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Frankenstein: every meeting leaves a trace",
  description:
    "A frontend prototype of an AI meeting platform: transcripts, summaries, action items and spoken recaps. Built for Kiroween 2026.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="software" className={`${cinzel.variable} ${inter.variable}`}>
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
        <link rel="preload" as="image" href="/assets/horror/ghosts/ghost-woman.webp" />
        <link rel="preload" as="image" href="/assets/horror/ghosts/ghost-another-woman.webp" />
        <link rel="preload" as="image" href="/assets/horror/ghosts/victorian-elder.webp" />
        <link rel="preload" as="image" href="/assets/horror/ghosts/horror-doll.webp" />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-elevated focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Awakening />
        <BloodVeil />
        <main id="main">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}