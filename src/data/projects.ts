export type Category = "Brand Promos" | "AI Films" | "Motion & 3D";

export const filters = ["All", "Brand Promos", "AI Films", "Motion & 3D"] as const;
export type Filter = (typeof filters)[number];

export type PlateId = "proposal" | "rush" | "manto" | "migma" | "ferry" | "gravy";

export type Project = {
  slug: string;
  title: string;
  /** Shorter name for a closed blade, when the title is too long for it. */
  short?: string;
  categories: Category[];
  /** One sentence, shown under the blades while this project is open. */
  note: string;
  /** Two short facts, set in mono. */
  stats: [string, string];
  /** Drawn stand-in, used until `poster` and `loop` exist. */
  plate: PlateId;
  /** Six-second muted loop, 1280 wide, under 1.5 MB: "/videos/<slug>-loop.mp4" */
  loop?: string;
  /** First-paint still: "/videos/<slug>-poster.webp" */
  poster?: string;
  /** Full film with audio, hosted on R2 */
  full?: string;
  /** Left out of the five blades under "All"; still listed under its filters. */
  archive?: boolean;
};

export const projects: Project[] = [
  {
    slug: "the-proposal",
    title: "THE PROPOSAL",
    categories: ["AI Films"],
    note: "Original narrative short, directed and edited from first prompt to final cut.",
    stats: ["01:08", "AI Short Film"],
    plate: "proposal",
  },
  {
    slug: "rush",
    title: "RUSH",
    categories: ["AI Films", "Motion & 3D"],
    note: "High-velocity short film and a study in rhythmic motion.",
    stats: ["AI Short Film", "Motion"],
    plate: "rush",
  },
  {
    slug: "manto-ai",
    title: "MANTO AI / HappyWan",
    short: "MANTO AI",
    categories: ["Brand Promos"],
    note: "Commercial brand promo that cuts product visuals to cinema pacing.",
    stats: ["13.4K views", "Brand Promo"],
    plate: "manto",
  },
  {
    slug: "migma-ai",
    title: "MIGMA AI",
    categories: ["Brand Promos", "Motion & 3D"],
    note: "Brand film and motion graphics piece for Migma AI.",
    stats: ["Brand Film", "Motion Graphics"],
    plate: "migma",
  },
  {
    slug: "last-ferry",
    title: "LAST FERRY",
    categories: ["AI Films"],
    note: "Hand-painted animated car film, made in one take from a single text prompt.",
    stats: ["00:45", "AI Short Film"],
    plate: "ferry",
  },
  {
    slug: "pass-the-gravy",
    title: "PASS THE GRAVY",
    categories: ["AI Films"],
    note: "Stylized narrative short film.",
    stats: ["AI Short Film", "Narrative"],
    plate: "gravy",
    archive: true,
  },
];

export function projectsFor(filter: Filter): Project[] {
  if (filter === "All") return projects.filter((p) => !p.archive);
  return projects.filter((p) => p.categories.includes(filter));
}
