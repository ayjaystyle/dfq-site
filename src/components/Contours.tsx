/** Still contour lines behind a chapter, wandering down the page like the hero's seam. */
export function Contours({ turned = false }: { turned?: boolean }) {
  const id = turned ? "contours-turned" : "contours";
  return (
    <svg aria-hidden className={`contours ${turned ? "-scale-x-100" : ""}`} viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" stroke={`url(#${id})`}>
      {/* Fades in and out with the chapter. A mask this tall would slow down scrolling. */}
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000">
        <stop offset="0" stopColor="#153817" stopOpacity="0" />
        <stop offset="0.08" stopColor="#153817" />
        <stop offset="0.9" stopColor="#153817" />
        <stop offset="1" stopColor="#153817" stopOpacity="0" />
      </linearGradient>
      {[0, 26, 54, 84, 118].map((x, i) => (
        <path key={x} transform={`translate(${-x} 0)`} strokeOpacity={0.2 - i * 0.034} vectorEffect="non-scaling-stroke" d="M930 0C1010 90 1000 190 820 290S480 420 640 560s350 110 310 260-250 110-290 180" />
      ))}
    </svg>
  );
}
