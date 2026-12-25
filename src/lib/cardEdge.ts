import { join, type Pointer } from "./pool";
import { round } from "./seam";
import { follow, Skin } from "./skin";

const HALO = [13, 6]; // how far the Deep Forest and mint layers come out from behind the card
const OUT = 12;
const IN = 9;

/**
 * Gives a card a liquid rim: the same skin as the seams, closed into a loop. From inside, the pointer
 * presses the nearest rim outward; from outside it dents it. Two layers behind the card trail along.
 */
export function startCardEdge(svg: SVGSVGElement) {
  const card = svg.parentElement!;
  const [forest, mint] = svg.querySelectorAll<SVGPathElement>("[data-rim=halo]");
  const front = svg.querySelector<SVGPathElement>("[data-rim=front]");
  const radius = parseFloat(getComputedStyle(svg).getPropertyValue("--rim")) || 28;

  let n = 0;
  let skin!: Skin;
  let x = new Float32Array(); // home, and which way is out
  let y = x;
  let nx = x;
  let ny = x;
  let heat = [x, x];
  let width = 0;
  let height = 0;
  let px = 0;
  let py = 0;
  let near = false;
  let inside = false;
  let calm = 0;
  let tension = 0;

  const measure = () => {
    if (card.offsetWidth === width && card.offsetHeight === height) return;
    width = card.offsetWidth;
    height = card.offsetHeight;
    if (!width || !height) return void (n = 0);
    const points: number[][] = [];
    const corner = (cx: number, cy: number, from: number) => {
      for (let k = 0; k <= 6; k++) {
        const a = ((from + k * 15) * Math.PI) / 180;
        points.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a), Math.cos(a), Math.sin(a)]);
      }
    };
    const edge = (x0: number, y0: number, x1: number, y1: number, ox: number, oy: number) => {
      const parts = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 16));
      for (let k = 1; k < parts; k++) points.push([x0 + ((x1 - x0) * k) / parts, y0 + ((y1 - y0) * k) / parts, ox, oy]);
    };
    const [r, w, h] = [radius, width, height];
    corner(r, r, 180);
    edge(r, 0, w - r, 0, 0, -1);
    corner(w - r, r, 270);
    edge(w, r, w, h - r, 1, 0);
    corner(w - r, h - r, 0);
    edge(w - r, h, r, h, 0, 1);
    corner(r, h - r, 90);
    edge(0, h - r, 0, r, -1, 0);
    n = points.length;
    [x, y, nx, ny] = [0, 1, 2, 3].map((k) => new Float32Array(points.map((p) => p[k])));
    heat = [new Float32Array(n), new Float32Array(n)];
    skin = new Skin(n, true, 16, 620, 120, 6);
    skin.hi.fill(OUT);
    skin.lo.fill(-IN);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    draw();
    card.dataset.live = "";
  };

  /** A smooth closed line, each point moved out by `off(i)`. */
  const rim = (off: (i: number) => number) => {
    const X = (i: number) => x[i] + nx[i] * off(i);
    const Y = (i: number) => y[i] + ny[i] * off(i);
    let ax = X(n - 1);
    let ay = Y(n - 1);
    let d = "";
    for (let i = 0; i <= n; i++) {
      const bx = X(i % n);
      const by = Y(i % n);
      const mx = round((ax + bx) / 2);
      const my = round((ay + by) / 2);
      d += i ? `Q${round(ax)} ${round(ay)} ${mx} ${my}` : `M${mx} ${my}`;
      ax = bx;
      ay = by;
    }
    return `${d}Z`;
  };

  const draw = () => {
    const { u } = skin;
    front?.setAttribute("d", rim((i) => u[i]));
    // At rest the layers wait just behind the rim, out of sight.
    forest.setAttribute("d", rim((i) => u[i] + heat[0][i] - 1.5));
    mint.setAttribute("d", rim((i) => u[i] + heat[1][i] - 1.5));
  };

  const look = (p: Pointer) => {
    if (!n) return false;
    const r = card.getBoundingClientRect();
    px = p.x - r.left;
    py = p.y - r.top;
    near = p.on && px > -70 && py > -70 && px < width + 70 && py < height + 70;
    const slack = inside ? OUT : 0; // the rim clings a little before it lets go
    inside = near && px > -slack && py > -slack && px < width + slack && py < height + slack;
    return near || tension > 0.4;
  };

  const frame = (seconds: number, p: Pointer) => {
    const { push, want, grip, u } = skin;
    const quick = 1 - Math.exp(-seconds * 12);
    const slow = 1 - Math.exp(-seconds * 5);
    const vx = Math.max(-1500, Math.min(1500, p.vx));
    const vy = Math.max(-1500, Math.min(1500, p.vy));
    let moving = 0;
    for (let i = 0; i < n; i++) {
      const dx = px - x[i];
      const dy = py - y[i];
      const out = dx * nx[i] + dy * ny[i]; // how far the pointer is past the rim here
      const beside = Math.abs(dx * ny[i] - dy * nx[i]);
      const glow = near ? Math.exp(-(dx * dx + dy * dy) / 13000) : 0;
      push[i] = glow * (vx * nx[i] + vy * ny[i]) * 1.6;
      grip[i] = 0;
      if (near && beside < 62 && Math.abs(out) < 66) {
        const bubble = 64 * Math.sqrt(1 - (beside / 64) ** 2);
        grip[i] = inside ? 1 : -1;
        want[i] = inside ? Math.min(OUT, out + bubble) : Math.max(-IN, out - bubble);
      }
      moving = Math.max(moving, follow(heat[0], i, HALO[0] * glow, slow), follow(heat[1], i, HALO[1] * glow, quick));
    }
    const fastest = skin.move(seconds);
    draw();
    calm = fastest < 2 && moving < 0.1 ? calm + 1 : 0;
    tension = skin.bend();
    for (let i = 0; i < n; i++) tension = Math.max(tension, heat[0][i]);
    return calm <= 10;
  };

  const pool = join(card, { look, frame, enter: () => { calm = 0; } });
  const sized = new ResizeObserver(measure);
  sized.observe(card);
  measure();

  return () => {
    sized.disconnect();
    pool.leave();
    delete card.dataset.live;
  };
}
