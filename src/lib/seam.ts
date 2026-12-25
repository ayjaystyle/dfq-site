/**
 * The seam between the light side and the domain: a chain of points along one axis.
 * "across" is the direction it bends in. In the wide layout the seam runs top to bottom
 * and bends sideways; in the tall layout it runs left to right and bends up and down.
 */
export type Dir = "wide" | "tall";

export const NODES = 88;
/** The chain starts and ends a little outside the view, so its ends never show. */
const FROM = -0.08;
const SPAN = 1.16;
export const along = (i: number) => FROM + (SPAN * i) / (NODES - 1);

/** Contour lines beside the seam, in layout units: distance, then opacity. Minus is the light side. */
export const CONTOURS = [
  [-27, 0.42], [-55, 0.3], [-86, 0.2], [-118, 0.12],
  [21, 0.34], [45, 0.24], [71, 0.15],
] as const;

/* Resting curve, read off the approved mockup: [along, across], both as a share of the hero. */
const REST: Record<Dir, readonly (readonly [number, number])[]> = {
  wide: [[-0.1, 0.648], [0, 0.625], [0.08, 0.603], [0.16, 0.586], [0.24, 0.5775], [0.36, 0.59], [0.47, 0.61], [0.58, 0.617], [0.7, 0.603], [0.85, 0.5795], [1, 0.588], [1.1, 0.602]],
  tall: [[-0.1, 0.36], [0, 0.32], [0.16, 0.25], [0.32, 0.25], [0.5, 0.32], [0.66, 0.33], [0.82, 0.24], [1, 0.14], [1.1, 0.11]],
};

/** Smooth curve through the points above (Catmull-Rom). */
export function rest(dir: Dir, t: number) {
  const p = REST[dir];
  let i = 0;
  while (i < p.length - 2 && t > p[i + 1][0]) i++;
  const [x0, y0] = p[i];
  const [x1, y1] = p[i + 1];
  const before = p[Math.max(0, i - 1)];
  const after = p[Math.min(p.length - 1, i + 2)];
  const w = x1 - x0;
  const m0 = ((y1 - before[1]) / (x1 - before[0])) * w;
  const m1 = ((after[1] - y0) / (after[0] - x0)) * w;
  const k = Math.min(1, Math.max(0, (t - x0) / w));
  const k2 = k * k;
  const k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * y0 + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * y1 + (k3 - k2) * m1;
}

const n = (v: number) => Math.round(v * 10) / 10;

/** A smooth line through points a..b. `at(i)` gives the position across; `size` is the length along. */
export function line(dir: Dir, size: number, at: (i: number) => number, a = 0, b = NODES - 1) {
  const wide = dir === "wide";
  const point = (across: number, down: number) => (wide ? `${n(across)} ${n(down)}` : `${n(down)} ${n(across)}`);
  let x = at(a);
  let y = along(a) * size;
  let d = `M${point(x, y)}`;
  for (let i = a + 1; i <= b; i++) {
    const nx = at(i);
    const ny = along(i) * size;
    d += `Q${point(x, y)} ${point((x + nx) / 2, (y + ny) / 2)}`;
    x = nx;
    y = ny;
  }
  return `${d}L${point(x, y)}`;
}

/** Closes a seam into the whole light side. It reaches far back, so the opening sweep never shows its other edge. */
export function side(dir: Dir, size: number, depth: number, edge: string) {
  const far = -1.4 * depth;
  const start = along(0) * size;
  const end = along(NODES - 1) * size;
  return dir === "wide" ? `${edge}L${n(far)} ${n(end)}L${n(far)} ${n(start)}Z` : `${edge}L${n(end)} ${n(far)}L${n(start)} ${n(far)}Z`;
}
