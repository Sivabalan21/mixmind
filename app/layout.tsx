import type { Metadata } from "next";
import "./globals.css";

// No next/font/google: Codex cloud sandboxes have no internet at build time.
export const metadata: Metadata = {
  title: "MixMind — low-carbon concrete copilot",
  description:
    "Explore concrete carbon estimates, transparent assumptions, and lower-carbon scenarios for engineering review.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
