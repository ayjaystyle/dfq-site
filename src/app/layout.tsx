import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

// None are preloaded: the first screen has its letters built in (first-screen.css), and the rest load as the page is laid out.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-bricolage", display: "swap", preload: false });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap", preload: false });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap", preload: false });

// The page is built ahead of time, so only the browser knows the time. Runs before React does.
const kanoClock = `for(const t of document.querySelectorAll("[data-kano]"))t.textContent=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Lagos",hour:"2-digit",minute:"2-digit"}).format()`;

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
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <Providers>{children}</Providers>
        <script dangerouslySetInnerHTML={{ __html: kanoClock }} />
      </body>
    </html>
  );
}
