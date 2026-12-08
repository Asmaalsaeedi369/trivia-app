import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trivia · Science & Nature",
  description: "A 5-question Science & Nature trivia quiz",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
