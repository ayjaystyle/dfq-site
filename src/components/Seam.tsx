import { along, line, rest, SHAPES, side, type Shape } from "@/lib/seam";

/** Wide, faint strokes add up to a glow. A blur filter would have to be worked out again on every frame. */
const GLOW = [[52, 0.03], [44, 0.035], [37, 0.04], [30, 0.05], [24, 0.06], [18, 0.075], [13, 0.1], [9, 0.14], [6, 0.22]] as const;
const N = 64;

function drawn(shape: Shape) {
  const { size: [w, h], upright = false } = SHAPES[shape];
  const depth = upright ? w : h;
  const length = upright ? h : w;
  const at = (i: number) => rest(shape, along(i, N)) * depth;
  const edge = line(upright, length, N, at);
  return {
    edge,
    whole: side(shape, length, depth, edge),
    under: side(shape, length, depth, edge, 6),
    contours: SHAPES[shape].contours.map(([offset, opacity]) => ({ offset, opacity, d: line(upright, length, N, (i) => at(i) + offset) })),
    view: { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none", "aria-hidden": true } as const,
  };
}
const still = { fill: "none", vectorEffect: "non-scaling-stroke" } as const;

/** The light side of the hero, with its glowing edge and contour lines. */
export function Seam({ shape }: { shape: "wide" | "tall" }) {
  const { edge, whole, contours, view } = drawn(shape);
  return (
    <div className={`seam seam-${shape}`}>
      <svg {...view} className="seam-side">
        <defs>
          <linearGradient id="light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fcfff4" />
            <stop offset="0.5" stopColor="#fafff3" />
            <stop offset="1" stopColor="#d9f3e1" />
          </linearGradient>
        </defs>
        {GLOW.map(([width, opacity]) => <path key={width} data-seam="edge" d={edge} stroke="#aee6c8" strokeWidth={width} strokeOpacity={opacity} {...still} />)}
        <path data-seam="side" d={whole} fill={shape === "wide" ? "url(#light)" : "#e2f6e7"} />
        <path data-seam="edge" d={edge} stroke="#aee6c8" strokeWidth="5" strokeOpacity="0.55" {...still} />
        <path data-seam="edge" d={edge} stroke="#eafff2" strokeWidth="1.75" {...still} />
      </svg>
      <svg {...view} className="seam-lines">
        {contours.map(({ offset, opacity, d }) => <path key={offset} data-seam="contour" d={d} stroke={offset < 0 ? "#153817" : "#aee6c8"} strokeOpacity={offset < 0 ? opacity * 0.75 : opacity} {...still} />)}
        <path data-seam="shine" stroke="#fcfff4" strokeWidth="2" strokeLinecap="round" fill="none" style={{ opacity: 0 }} />
        <g data-seam="reticle" stroke="#153817" fill="none" style={{ opacity: 0 }}>
          <circle r="32" strokeOpacity="0.22" />
          <circle r="20" strokeOpacity="0.4" />
          <circle r="9" strokeOpacity="0.75" />
          <circle r="2.8" fill="#153817" stroke="none" />
        </g>
      </svg>
    </div>
  );
}

/** The drawing of a membrane: what comes next, rising over what came before. */
export function MembraneDrawing({ shape, fill }: { shape: Shape; fill: string }) {
  const { edge, whole, under, contours, view } = drawn(shape);
  return (
    <svg {...view}>
      <path data-seam="halo" d={under} fill="#0d250f" />
      <path data-seam="halo" d={under} fill="#aee6c8" />
      <path data-seam="side" d={whole} fill={fill} />
      {[[16, 0.14], [9, 0.24], [4, 0.6]].map(([width, opacity]) => <path key={width} data-seam="edge" d={edge} stroke="#aee6c8" strokeWidth={width} strokeOpacity={opacity} {...still} />)}
      <path data-seam="edge" d={edge} stroke="#153817" strokeOpacity="0.5" {...still} />
      {contours.map(({ offset, opacity, d }) => <path key={offset} data-seam="contour" d={d} stroke="#153817" strokeOpacity={opacity} {...still} />)}
    </svg>
  );
}
