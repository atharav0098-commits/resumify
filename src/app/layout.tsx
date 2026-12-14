import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ResumeProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "RESUMIFY — Build a Resume That Gets You Noticed",
  description:
    "Free resume builder. Eight professional templates, live A4 preview, ATS-friendly layouts and high-quality PDF downloads. No account needed; sign in to save your resumes online.",
};

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600;700;800&family=Lora:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={FONT_HREF} rel="stylesheet" />
      </head>
      <body className="antialiased">
        <ResumeProvider>{children}</ResumeProvider>
      </body>
    </html>
  );
}
