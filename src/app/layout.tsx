import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
// Only the end card headline uses it, far down the page, so it is not preloaded.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Ayjay, creative director for AI video and motion graphics", template: "%s | Ayjay" },
  description: "Selected AI films, brand promos and motion graphics by Ayjay (@ayjaystyle).",
  // X refuses to serve its videos to pages on other sites, and <video> has no referrerPolicy
  // of its own. Without this every film fails with a 403.
  referrer: "same-origin",
  twitter: { card: "summary_large_image", creator: "@ayjaystyle" },
};

export const viewport: Viewport = { themeColor: "#fcfff4", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
