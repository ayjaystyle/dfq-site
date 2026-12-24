export const site = {
  name: "Ayjay",
  handle: "@ayjaystyle",
  role: "Creative Director, AI video and motion graphics",
  email: "dfqcreative@gmail.com",
  /**
   * Full showreel with audio, e.g. "https://media.example.com/reel-full.mp4".
   * While this is null the Play Reel window shows a short notice instead.
   */
  reel: null as string | null,
  socials: [
    { label: "X", href: "https://x.com/ayjaystyle" },
    { label: "Instagram", href: "https://www.instagram.com/ayjay.dfq" },
    { label: "Telegram", href: "https://t.me/ayjayxbt" },
  ],
} as const;
