export type Category = "Brand Promos" | "AI Films" | "Motion & 3D";
export type Label = "Paid Partnership" | "Ambassador" | "Solo" | "Contest";

export const filters = ["All", "Brand Promos", "AI Films", "Motion & 3D"] as const;
export type Filter = (typeof filters)[number];

type Entry = {
  slug: string;
  title: string;
  /** Shorter name for a closed blade, when the title is too long for it. */
  short?: string;
  /** Who the work was for. Left out for personal films. */
  brand?: string;
  label: Label;
  categories: Category[];
  /** One sentence, shown under the blades. Left out, one is made from the label and brand. */
  note?: string;
  runtime?: string;
  views?: string;
  /** Full film with audio, streamed from X. */
  full: string;
  tweetUrl: string;
  /** Portrait film. Never used as a blade, because blades are 16:9. */
  portrait?: boolean;
};

export type Project = Entry & {
  /** Six-second muted loop. */
  loop: string;
  /** Still shown before the loop plays. */
  poster: string;
};

const BLADES = 5;
const video = (path: string) => `https://video.twimg.com/amplify_video/${path}`;
const tweet = (id: string) => `https://x.com/ayjaystyle/status/${id}`;

/**
 * The first five are the blades under "All"; the rest sit under More work.
 * Every Cuddler.ai film is a Paid Partnership.
 */
const entries: Entry[] = [
  {
    slug: "the-proposal",
    title: "THE PROPOSAL",
    brand: "Cuddler.ai",
    label: "Paid Partnership",
    categories: ["AI Films"],
    note: "Original narrative short, directed and edited from first prompt to final cut.",
    runtime: "01:38",
    full: video("2128277318854475776/vid/avc1/1920x1080/TbpSanr0V32xocx_.mp4"),
    tweetUrl: tweet("2128364859154907334"),
  },
  {
    slug: "manto-ai",
    title: "MANTO AI / HappyWan",
    short: "MANTO AI",
    brand: "Manto",
    label: "Paid Partnership",
    categories: ["Brand Promos"],
    note: "Commercial brand promo that cuts product visuals to cinema pacing.",
    views: "13.4K views",
    runtime: "00:45",
    full: video("2133836380019007488/vid/avc1/1280x720/zVsJJqsLwpTIcn50.mp4"),
    tweetUrl: tweet("2133836663587516492"),
  },
  {
    slug: "migma-ai",
    title: "MIGMA AI",
    brand: "Migma AI",
    label: "Ambassador",
    categories: ["Brand Promos"],
    note: "Brand film for Migma AI.",
    runtime: "01:28",
    full: video("2125100919213760512/vid/avc1/1920x1080/o-EZWL8h_HZ-lQFf.mp4"),
    tweetUrl: tweet("2125101882028728488"),
  },
  {
    slug: "rush",
    title: "RUSH",
    label: "Solo",
    categories: ["AI Films", "Motion & 3D"],
    note: "High-velocity short film and a study in rhythmic motion.",
    runtime: "01:25",
    full: video("2131891747156312064/vid/avc1/1280x720/bN14pVcdh5GowHxx.mp4"),
    tweetUrl: tweet("2131992764804190467"),
  },
  {
    slug: "last-ferry",
    title: "LAST FERRY",
    label: "Solo",
    categories: ["AI Films"],
    note: "Hand-painted animated car film, made in one take from a single text prompt.",
    runtime: "00:45",
    full: video("2135753577989554176/vid/avc1/848x480/qJ7JCW-Y-Uo6hsH3.mp4"),
    tweetUrl: tweet("2135771162227744825"),
  },
  {
    slug: "migma-motion-graphics",
    title: "Migma AI Motion Piece",
    brand: "Migma AI",
    label: "Ambassador",
    categories: ["Motion & 3D", "Brand Promos"],
    runtime: "00:56",
    full: video("2121023505009438720/vid/avc1/3840x2160/vv9x7hj7vOMIFGAQ.mp4"),
    tweetUrl: tweet("2121097724217168306"),
  },
  {
    slug: "bedtime-story",
    title: "BEDTIME STORY",
    brand: "Cuddler.ai",
    label: "Paid Partnership",
    categories: ["AI Films"],
    runtime: "01:01",
    full: video("2126068860457451520/vid/avc1/3840x2160/8HOFyP0eygXDqBvU.mp4"),
    tweetUrl: tweet("2126180214497812561"),
  },
  {
    slug: "cuddler-dec17",
    title: "Cuddler Film (Dec 17)",
    brand: "Cuddler.ai",
    label: "Paid Partnership",
    categories: ["AI Films", "Motion & 3D"],
    runtime: "01:40",
    full: video("2133591636332498944/vid/avc1/2560x1440/-BHRDrnsORrzA_yy.mp4"),
    tweetUrl: tweet("2133596371580293466"),
  },
  {
    slug: "the-weekend",
    title: "THE WEEKEND",
    brand: "Cuddler.ai",
    label: "Paid Partnership",
    categories: ["AI Films"],
    runtime: "01:45",
    full: video("2113872322427834368/vid/avc1/854x480/y94Izm0COkot9q5u.mp4"),
    tweetUrl: tweet("2113872772392693930"),
  },
  {
    slug: "r3venge",
    title: "R3VENGE",
    brand: "Cuddler.ai",
    label: "Paid Partnership",
    categories: ["AI Films"],
    runtime: "01:17",
    full: video("2123661455144660992/vid/avc1/1920x1080/Q_u0pmO6gEB_XvEf.mp4"),
    tweetUrl: tweet("2123661706349920557"),
  },
  {
    slug: "moove-walkthrough",
    title: "Moove App Walkthrough",
    brand: "moove.xyz",
    label: "Paid Partnership",
    categories: ["Brand Promos"],
    runtime: "02:00",
    full: video("2126611095439785984/vid/avc1/1920x1080/uELd85w83pZxSUFA.mp4"),
    tweetUrl: tweet("2126612251691872721"),
  },
  {
    slug: "mysubwallet",
    title: "mySubwallet Promo",
    brand: "MySubwallet.ng",
    label: "Paid Partnership",
    categories: ["Brand Promos"],
    portrait: true,
    runtime: "01:00",
    full: video("2134318001599967232/vid/avc1/1080x1440/Lscq0zQ8zq7MtCt3.mp4"),
    tweetUrl: tweet("2134318293171277935"),
  },
  {
    slug: "undelivered",
    title: "UNDELIVERED",
    brand: "AZ8",
    label: "Contest",
    categories: ["AI Films"],
    runtime: "02:52",
    full: video("2135524389131026432/vid/avc1/1920x1080/A39cK0JomDZ2bv4V.mp4"),
    tweetUrl: tweet("2135524693671305303"),
  },
  {
    slug: "askdodo",
    title: "askDodo AI Video",
    brand: "askDodo",
    label: "Contest",
    categories: ["Brand Promos"],
    runtime: "00:30",
    full: video("2132829726867673088/vid/avc1/1920x1080/qTRC29A1BGLf6tyG.mp4"),
    tweetUrl: tweet("2132829801027076487"),
  },
  {
    slug: "monica-i-only-have-crypto",
    title: "\"I ONLY HAVE CRYPTO.\"",
    brand: "Monica.cash",
    label: "Contest",
    categories: ["Brand Promos", "AI Films"],
    runtime: "02:08",
    full: video("2129264897712152576/vid/avc1/1920x1080/JjfeGFqSm39z2u0X.mp4"),
    tweetUrl: tweet("2129265753215959482"),
  },
  {
    slug: "dope-ai-challenge",
    title: "DOPE AI Challenge",
    brand: "DOPE AI",
    label: "Contest",
    categories: ["Brand Promos"],
    runtime: "02:05",
    full: video("2116582996132220928/vid/avc1/1280x720/L8t88Ahfpd2jOhpX.mp4"),
    tweetUrl: tweet("2116583100700643422"),
  },
  {
    slug: "midnight-parade-nemo",
    title: "MIDNIGHT PARADE",
    brand: "NemoVideo",
    label: "Contest",
    categories: ["AI Films"],
    runtime: "01:49",
    full: video("2114592938759974912/vid/avc1/1920x1080/LC38iKpChcZFyXSO.mp4"),
    tweetUrl: tweet("2114593202678157424"),
  },
  {
    slug: "pass-the-gravy",
    title: "PASS THE GRAVY",
    label: "Solo",
    categories: ["AI Films"],
    note: "Stylized narrative short film.",
    runtime: "01:01",
    full: video("2128200604803620864/vid/avc1/1280x720/DMENyZOBsf71-DjQ.mp4"),
    tweetUrl: tweet("2128200963685032304"),
  },
  {
    slug: "solo-cartoon-animation",
    title: "45s Weekend Cartoon",
    label: "Solo",
    categories: ["AI Films", "Motion & 3D"],
    runtime: "00:46",
    full: video("2121392466737709056/vid/avc1/1920x1080/6LakJgF0QJNZ_S6J.mp4"),
    tweetUrl: tweet("2121467661859324023"),
  },
  {
    slug: "spare-trailer",
    title: "SPARE (Trailer)",
    label: "Solo",
    categories: ["AI Films"],
    runtime: "00:18",
    full: video("2131436684596183040/vid/avc1/1920x1080/bxPhGmmqm-4BQ1Cc.mp4"),
    tweetUrl: tweet("2131438177617342473"),
  },
];

export const projects: Project[] = entries.map((p) => ({
  ...p,
  loop: `/videos/${p.slug}-loop.mp4`,
  poster: `/videos/${p.slug}-poster.webp`,
}));

/**
 * The first five landscape matches become blades, so every filter keeps a full shutter.
 * Everything else that matches is listed under More work.
 */
export function projectsFor(filter: Filter): { blades: Project[]; more: Project[] } {
  const matches = filter === "All" ? projects : projects.filter((p) => p.categories.includes(filter));
  const blades = matches.filter((p) => !p.portrait).slice(0, BLADES);
  return { blades, more: matches.filter((p) => !blades.includes(p)) };
}

export function noteFor(p: Project): string {
  if (p.note) return p.note;
  if (!p.brand) return "Personal film.";
  if (p.label === "Contest") return `Contest entry for ${p.brand}.`;
  return `${p.categories[0] === "AI Films" ? "AI film" : p.categories[0] === "Motion & 3D" ? "Motion piece" : "Brand promo"} for ${p.brand}.`;
}

export const factsFor = (p: Project) => [p.brand, p.runtime, p.views].filter(Boolean).join(" · ");
