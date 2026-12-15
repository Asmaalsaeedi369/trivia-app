import type { Metadata, Viewport } from "next";
import { Baloo_Bhaijaan_2, Cairo, Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const display = Fredoka({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Nunito({ subsets: ["latin"], variable: "--font-body", display: "swap" });

// Arabic fonts: not preloaded, so they only download when someone switches to Arabic.
const displayAr = Baloo_Bhaijaan_2({
  subsets: ["arabic"],
  variable: "--font-display-ar",
  display: "swap",
  preload: false,
});
const bodyAr = Cairo({ subsets: ["arabic"], variable: "--font-body-ar", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "AI Trivia",
  description: "A 5-question trivia quiz: live Science & Nature questions, or an AI quiz on any topic you type. In English and Arabic.",
};

export const viewport: Viewport = { themeColor: "#5b21b6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${displayAr.variable} ${bodyAr.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
