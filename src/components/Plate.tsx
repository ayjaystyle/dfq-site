type PlateId = "proposal" | "rush" | "manto" | "migma" | "ferry" | "gravy";

const C = {
  off: "#fcfff4", mint: "#aee6c8", pale: "#d4f2dd", cream: "#d6cdb9",
  silver: "#e6dee8", forest: "#153817", ink: "#081609", olive: "#373629",
};

/** Which plates need light lettering on top. */
export const darkPlates: PlateId[] = ["proposal", "ferry", "gravy"];

/** Ground colour of each plate. Closed blades fade to it behind the label. */
export const plateGround: Record<PlateId, string> = {
  proposal: C.forest, rush: C.mint, manto: C.off, migma: C.pale, ferry: C.forest, gravy: C.olive,
};

/**
 * Drawn stand-ins, one per project, used until the film stills arrive.
 * Flat palette shapes, composed around the centre so they still read in a narrow blade.
 */
export function Plate({ id, className }: { id: PlateId; className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      {art[id]}
    </svg>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const art: Record<PlateId, React.ReactNode> = {
  // One ring, one stone.
  proposal: (
    <>
      <rect width="1600" height="900" fill={C.forest} />
      <circle cx="800" cy="500" r="236" fill="none" stroke={C.cream} strokeWidth="26" />
      <path d="M728 176h144l44 52-116 122-116-122Z" fill={C.mint} />
      <path d="M684 228h232L800 350Z" fill={C.pale} />
    </>
  ),
  // Speed lines, clearing toward the lower edge.
  rush: (
    <>
      <rect width="1600" height="900" fill={C.mint} />
      {range(9).map((i) => {
        const w = 460 + ((i * 397) % 860);
        // Lower lines start past the label a closed row carries on phones.
        const x = Math.max(i > 5 ? 560 : 0, 800 - w * (0.25 + ((i * 53) % 50) / 100));
        return <rect key={i} x={x} y={36 + i * 52} width={w} height={[30, 8, 14][i % 3]} fill={i % 4 === 2 ? C.off : C.forest} />;
      })}
    </>
  ),
  // Folds of cloth: a manto is a mantle.
  manto: (
    <>
      <rect width="1600" height="900" fill={C.cream} />
      {range(9).map((i) => (
        <path
          key={i}
          d={`M${-260 + i * 220} 900C${20 + i * 220} 620 ${-90 + i * 220} 320 ${140 + i * 220} 0h${70 + (i % 3) * 34}C${50 + i * 220} 320 ${150 + i * 220} 620 ${-130 + i * 220} 900Z`}
          fill={i % 2 ? C.silver : C.off}
        />
      ))}
    </>
  ),
  // An envelope, opened flat.
  migma: (
    <>
      <rect width="1600" height="900" fill={C.silver} />
      <path d="M0 0 800 470 1600 0Z" fill={C.forest} />
      <path d="M0 900 640 376 800 470 960 376 1600 900Z" fill={C.pale} />
    </>
  ),
  // The courier's little car on the last road to the water.
  ferry: (
    <>
      <rect width="1600" height="900" fill={C.cream} />
      <circle cx="800" cy="270" r="170" fill={C.off} />
      <rect y="360" width="1600" height="540" fill={C.forest} />
      {range(3).map((i) => (
        <rect key={i} x={800 - (50 + i * 45)} y={386 + i * 26} width={(50 + i * 45) * 2} height="6" fill={C.mint} />
      ))}
      <path d="M738 360v-34h20l16-30h54l18 30h16v34Z" fill={C.ink} />
    </>
  ),
  // A pour.
  gravy: (
    <>
      <rect width="1600" height="900" fill={C.olive} />
      <path d="M724 0h152c0 220-30 300-30 420h-92C754 300 724 220 724 0Z" fill={C.cream} />
      {range(5).map((i) => (
        <ellipse key={i} cx="800" cy={470} rx={560 - i * 108} ry={150 - i * 29} fill={i % 2 ? C.olive : C.cream} />
      ))}
    </>
  ),
};
