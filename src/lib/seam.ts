/**
 * The shapes of the liquid boundaries. Each is a chain of points along one axis, bending "across" it.
 * The hero seam runs top to bottom on wide screens (`wide`) and left to right on tall ones (`tall`).
 * The others are the membranes between chapters of the page.
 */
export type Shape = "wide" | "tall" | "about" | "work" | "ending";

type Points = readonly (readonly [number, number])[];
type Spec = {
  /** Runs top to bottom. */
  upright?: boolean;
  /** Size it is drawn at on the server; the browser stretches that until the engine takes over. */
  size: readonly [number, number];
  /** Resting curve: [along, across], both as a share of the box. */
  rest: Points;
  /** Contour lines beside it, in layout units: distance, then opacity. */
  contours: Points;
  /** In layout units: the bubble around the pointer, how far it is felt, and the furthest bend each way. */
  radius: number;
  reach: number;
  back: number;
  ahead: number;
};

const HERO = { contours: [[-27, 0.42], [-55, 0.3], [-86, 0.2], [-118, 0.12], [21, 0.34], [45, 0.24], [71, 0.15]], radius: 104, reach: 460, back: 128, ahead: 172 } as const;
const MEMBRANE = { size: [1440, 170], contours: [[-20, 0.3], [-44, 0.18], [22, 0.26], [48, 0.14]], radius: 84, reach: 300, back: 78, ahead: 78 } as const;

export const SHAPES: Record<Shape, Spec> = {
  // Read off the approved mockup.
  wide: { ...HERO, upright: true, size: [1440, 900], rest: [[-0.1, 0.648], [0, 0.625], [0.08, 0.603], [0.16, 0.586], [0.24, 0.5775], [0.36, 0.59], [0.47, 0.61], [0.58, 0.617], [0.7, 0.603], [0.85, 0.5795], [1, 0.588], [1.1, 0.602]] },
  tall: { ...HERO, size: [390, 380], back: 60, ahead: 96, rest: [[-0.1, 0.36], [0, 0.32], [0.16, 0.25], [0.32, 0.25], [0.5, 0.32], [0.66, 0.33], [0.82, 0.24], [1, 0.14], [1.1, 0.11]] },
  // Not far down: the art in the hero ends below it.
  about: { ...MEMBRANE, ahead: 34, rest: [[-0.1, 0.5], [0, 0.56], [0.2, 0.66], [0.42, 0.5], [0.62, 0.4], [0.82, 0.54], [1, 0.62], [1.1, 0.6]] },
  work: { ...MEMBRANE, rest: [[-0.1, 0.42], [0, 0.36], [0.18, 0.3], [0.4, 0.52], [0.6, 0.66], [0.8, 0.5], [1, 0.34], [1.1, 0.3]] },
  ending: { ...MEMBRANE, rest: [[-0.1, 0.66], [0, 0.62], [0.24, 0.42], [0.46, 0.34], [0.68, 0.56], [0.86, 0.66], [1, 0.52], [1.1, 0.44]] },
};

/** The chain starts and ends a little outside the view, so its ends never show. */
export const SPAN = 1.16;
export const along = (i: number, n: number) => -0.08 + (SPAN * i) / (n - 1);

/** Smooth curve through the resting points (Catmull-Rom). */
export function rest(shape: Shape, t: number) {
  const p = SHAPES[shape].rest;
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

export const round = (v: number) => Math.round(v * 10) / 10;

/** A smooth line through points a..b of n. `at(i)` gives the position across; `length` is the size along. */
export function line(upright: boolean, length: number, n: number, at: (i: number) => number, a = 0, b = n - 1) {
  const point = (across: number, down: number) => (upright ? `${round(across)} ${round(down)}` : `${round(down)} ${round(across)}`);
  let x = at(a);
  let y = along(a, n) * length;
  let d = `M${point(x, y)}`;
  for (let i = a + 1; i <= b; i++) {
    const nx = at(i);
    const ny = along(i, n) * length;
    d += `Q${point(x, y)} ${point((x + nx) / 2, (y + ny) / 2)}`;
    x = nx;
    y = ny;
  }
  return `${d}L${point(x, y)}`;
}

/**
 * Closes a line into a whole side. In the hero that is the light side, and it reaches far back,
 * so the opening sweep never shows its other edge. A membrane fills what comes below it.
 * `under` stops short of that, so a layer beneath another does not show along the bottom.
 */
export function side(shape: Shape, length: number, depth: number, edge: string, under = 0) {
  const { upright } = SHAPES[shape];
  const far = round(shape === "wide" || shape === "tall" ? -1.4 * depth : depth + 2 - under);
  const start = round(-0.08 * length);
  const end = round((SPAN - 0.08) * length);
  return upright ? `${edge}L${far} ${end}L${far} ${start}Z` : `${edge}L${end} ${far}L${start} ${far}Z`;
}
