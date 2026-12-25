export type Resource = {
  title: string;
  /** Short facts, set in mono. */
  meta: string[];
  cta: string;
  href: string;
  /** The lead resource gets the large card and the primary button. */
  lead?: boolean;
};

/** Remove or swap an entry freely: the layout adapts to one, two or three cards. */
export const resources: Resource[] = [
  {
    title: "AI Film Production Pipeline Skill",
    meta: ["31.2K views", "853 bookmarks"],
    cta: "Get Skill",
    href: "https://x.com/ayjaystyle/status/2134644924804964683",
    lead: true,
  },
  // REMOVE OR SWAP AFTER FEB 20, 2027: credit claims close that day.
  {
    title: "30k AI Credits Guide",
    meta: ["Claims close Feb 20, 2027"],
    cta: "Open Guide",
    href: "https://ayjay-30k-credits.deed.page/",
  },
  {
    title: "LAST FERRY Breakdown",
    meta: ["Film breakdown"],
    cta: "Read Breakdown",
    href: "https://ayjay-last-ferry.deed.page/",
  },
];

export type Program = { name: string; program: string };

/** Creator programs Ayjay was accepted into in December 2026. They link to Ayjay's X profile. */
export const programs: Program[] = [
  { name: "Recraft", program: "Creator Partner Program" },
  { name: "Vivago.ai", program: "Creator Program" },
  { name: "NadouPro / iQIYI", program: "CPP" },
  { name: "Nuvvi", program: "Creator Partnership Program" },
];
