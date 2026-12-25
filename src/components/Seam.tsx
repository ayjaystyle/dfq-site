import { along, CONTOURS, line, rest, side, type Dir } from "@/lib/seam";

/* Drawn on the server at this size, then stretched. The engine redraws it in real pixels. */
const SIZE = { wide: [1440, 900], tall: [390, 380] } as const;

/** Wide, faint strokes add up to a glow. A blur filter would have to be worked out again on every frame. */
const GLOW = [[52, 0.03], [44, 0.035], [37, 0.04], [30, 0.05], [24, 0.06], [18, 0.075], [13, 0.1], [9, 0.14], [6, 0.22]] as const;

/** The light side of the hero, with its glowing edge and contour lines. */
export function Seam({ dir }: { dir: Dir }) {
  const [w, h] = SIZE[dir];
  const depth = dir === "wide" ? w : h;
  const size = dir === "wide" ? h : w;
  const at = (i: number) => rest(dir, along(i)) * depth;
  const edge = line(dir, size, at);
  const view = { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none", "aria-hidden": true } as const;

  return (
    <div className={`seam seam-${dir}`} data-dir={dir}>
      <svg {...view} className="seam-side">
        <defs>
          <linearGradient id={`light-${dir}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fcfff4" />
            <stop offset="0.5" stopColor={dir === "wide" ? "#fafff3" : "#e6f8ea"} />
            <stop offset="1" stopColor={dir === "wide" ? "#d9f3e1" : "#d4f2dd"} />
          </linearGradient>
        </defs>
        {GLOW.map(([width, opacity]) => <path key={width} data-seam="edge" d={edge} fill="none" stroke="#aee6c8" strokeWidth={width} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />)}
        <path data-seam="side" d={side(dir, size, depth, edge)} fill={dir === "wide" ? "url(#light-wide)" : "#e2f6e7"} />
        <path data-seam="edge" d={edge} fill="none" stroke="#aee6c8" strokeWidth="5" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
        <path data-seam="edge" d={edge} fill="none" stroke="#eafff2" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg {...view} className="seam-lines" fill="none">
        {CONTOURS.map(([offset, opacity]) => (
          <path
            key={offset}
            data-seam="contour"
            d={line(dir, size, (i) => at(i) + offset)}
            stroke={offset < 0 ? "#153817" : "#aee6c8"}
            strokeOpacity={offset < 0 ? opacity * 0.75 : opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path data-seam="shine" stroke="#fcfff4" strokeWidth="2" strokeLinecap="round" style={{ opacity: 0 }} />
        <g data-seam="reticle" stroke="#153817" style={{ opacity: 0 }}>
          <circle r="32" strokeOpacity="0.22" />
          <circle r="20" strokeOpacity="0.4" />
          <circle r="9" strokeOpacity="0.75" />
          <circle r="2.8" fill="#153817" stroke="none" />
        </g>
      </svg>
    </div>
  );
}
