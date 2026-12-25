import { join, type Pointer } from "./pool";
import { along, line, rest, side, SHAPES, SPAN, type Shape } from "./seam";
import { follow, Skin } from "./skin";

type Options = {
  /** Shows the pointer position, in the hero. */
  readout?: HTMLElement | null;
  /** Called once, the first time the visitor bends it. */
  onBend?: () => void;
  /** Wait this long before the first splash, and then let a drop fall now and then until someone joins in. */
  invite?: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pad = (v: number) => String(Math.max(0, Math.round(v))).padStart(4, "0");

/**
 * Brings a boundary to life. The pointer stands on one side and pushes the skin ahead of it; pushed
 * too far, the skin slips past, springs back and ripples. Moving nearby stirs it without touching.
 */
export function startLiquid(box: HTMLElement, shape: Shape, { readout, onBend, invite }: Options = {}) {
  const spec = SHAPES[shape];
  const upright = !!spec.upright;
  const paths = (name: string) => [...box.querySelectorAll<SVGPathElement>(`[data-seam="${name}"]`)];
  const svgs = [...box.querySelectorAll("svg")];
  const [fill] = paths("side");
  const halos = paths("halo"); // Deep Forest, then mint: the crescent that trails the pointer on a membrane
  const edges = paths("edge");
  const contours = paths("contour");
  const [shine] = paths("shine");
  const [reticle] = box.querySelectorAll<SVGGElement>("[data-seam=reticle]");

  let length = 0; // along the boundary
  let depth = 0; // across it
  let unit = 1;
  let n = 0;
  let skin!: Skin;
  let home!: Float32Array;
  let echo: Float32Array[] = []; // each contour trails the one inside it
  let heat: Float32Array[] = []; // how strongly each halo shows

  const at = { x: 0, y: 0, on: false }; // the pointer, inside the box
  let across = 0;
  let down = 0;
  let sideOf = 1;
  let bent = false;
  let calm = 0;
  let shown = "";
  let tension = 0;

  const measure = () => {
    const width = box.offsetWidth;
    const height = box.offsetHeight;
    if (!width || !height) return;
    length = upright ? height : width;
    depth = upright ? width : height;
    unit = clamp(Math.min(width / 1440, window.innerHeight / 900), 0.74, 1.3);
    n = clamp(Math.round((length * SPAN) / 12), 36, 128);
    skin = new Skin(n, false, (length * SPAN) / (n - 1), 960 * unit);
    home = new Float32Array(n).map((_, i) => rest(shape, along(i, n)) * depth);
    echo = contours.map(() => new Float32Array(n));
    heat = halos.map(() => new Float32Array(n));
    for (let i = 0; i < n; i++) {
      skin.hi[i] = spec.ahead * unit;
      skin.lo[i] = -spec.back * unit;
      // The dark side must not reach the header links, and a membrane must stay inside its box.
      if (upright && along(i, n) * length < 150 * unit) skin.lo[i] = -32 * unit;
      if (halos.length) skin.hi[i] = Math.min(skin.hi[i], depth * 0.97 - home[i]);
    }
    for (const svg of svgs) svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    draw();
  };

  const index = (t: number) => clamp(((t / length + 0.08) / SPAN) * (n - 1), 0, n - 1.001);
  const where = (t: number) => {
    const f = index(t);
    const i = Math.floor(f);
    return home[i] + skin.u[i] + (home[i + 1] + skin.u[i + 1] - home[i] - skin.u[i]) * (f - i);
  };

  const draw = () => {
    const { u } = skin;
    const edge = line(upright, length, n, (i) => home[i] + u[i]);
    fill.setAttribute("d", side(shape, length, depth, edge));
    for (const p of edges) p.setAttribute("d", edge);
    for (let k = 0; k < halos.length; k++) {
      const h = heat[k];
      halos[k].setAttribute("d", side(shape, length, depth, line(upright, length, n, (i) => home[i] + u[i] - h[i]), 6));
    }
    for (let k = 0; k < contours.length; k++) {
      const e = echo[k];
      contours[k].setAttribute("d", line(upright, length, n, (i) => home[i] + spec.contours[k][0] * unit + e[i]));
    }
    if (!shine) return;
    // Light catches the front of the bulge.
    const f = index(down);
    const push = at.on ? Math.abs(u[Math.round(f)]) / (80 * unit) : 0;
    const lit = clamp(push * 1.4 - 0.25, 0, 1);
    shine.style.opacity = String(Math.round(lit * 90) / 100);
    if (lit > 0) {
      const reach = (spec.radius * 0.95 * unit * (n - 1)) / (length * SPAN);
      const a = Math.max(0, Math.round(f - reach));
      const b = Math.min(n - 1, Math.round(f + reach));
      if (b > a) shine.setAttribute("d", line(upright, length, n, (i) => home[i] + u[i] + 7 * unit * sideOf, a, b));
    }
    if (!at.on) {
      reticle.style.opacity = "0";
      return;
    }
    const gap = Math.abs(across - where(down));
    reticle.style.opacity = touching ? "0" : String(Math.round(clamp(2.1 - gap / (95 * unit), 0, 1) * 100) / 100);
    reticle.setAttribute("transform", `translate(${Math.round(at.x * 10) / 10} ${Math.round(at.y * 10) / 10}) scale(${unit})`);
    const text = `X ${pad(at.x)} Y ${pad(at.y)}`;
    if (readout && text !== shown) readout.textContent = shown = text;
  };
  let touching = false;

  const look = (p: Pointer) => {
    if (!n) return false;
    const r = box.getBoundingClientRect();
    at.x = p.x - r.left;
    at.y = p.y - r.top;
    across = upright ? at.x : at.y;
    down = upright ? at.y : at.x;
    touching = p.touch;
    const within = down > -80 && down < length + 80;
    const gap = across - where(down);
    const was = at.on;
    at.on = p.on && within && Math.abs(gap) < spec.reach * unit;
    if (at.on && !was) sideOf = gap < 0 ? 1 : -1;
    if (at.on && !bent && Math.abs(gap) < spec.radius * unit) {
      bent = true;
      onBend?.();
    }
    return at.on || was || tension > 0.5;
  };

  const frame = (seconds: number, p: Pointer) => {
    const { push, want, grip, u, lo, hi } = skin;
    const radius = spec.radius * unit;
    const f = Math.round(index(down));
    if (at.on) {
      const wanted = across + sideOf * radius - home[f];
      // Past its limit the skin gives way, and the pointer is on the other side.
      if (sideOf > 0 ? wanted > hi[f] + radius * 0.5 : wanted < lo[f] - radius * 0.5) sideOf = -sideOf;
    }
    // At the limit the whole bubble stops, so its front stays round.
    const tip = clamp(across + sideOf * radius, home[f] + lo[f], home[f] + hi[f]);
    // Movement near the skin drags it along, and drives it away when passing beside it, like a hand through water.
    const near = at.on ? Math.exp(-(((across - home[f] - u[f]) / (250 * unit)) ** 2)) : 0;
    const drag = clamp(upright ? p.vx : p.vy, -1700, 1700);
    const pass = clamp(Math.abs(upright ? p.vy : p.vx), 0, 1700);
    const stir = near * (drag * 2.3 + sideOf * pass * 1.1);
    const pace = 1 - Math.exp(-seconds * 11);
    const slow = 1 - Math.exp(-seconds * 5);
    let moving = 0;
    for (let i = 0; i < n; i++) {
      const away = along(i, n) * length - down;
      push[i] = stir * Math.exp(-((away / (230 * unit)) ** 2));
      grip[i] = 0;
      const a = away / radius;
      if (at.on && a > -0.97 && a < 0.97) {
        // A round bubble of its own side surrounds the pointer. The skin outside it finds its own shape.
        want[i] = clamp(tip - sideOf * radius * (1 - Math.sqrt(1 - a * a)) - home[i], lo[i], hi[i]);
        grip[i] = sideOf;
      }
      if (heat.length) {
        const glow = near * Math.exp(-((away / (190 * unit)) ** 2));
        moving = Math.max(moving, follow(heat[1], i, 9 * unit * glow, pace), follow(heat[0], i, 20 * unit * glow, slow));
      }
    }
    const fastest = skin.move(seconds);
    for (let k = 0; k < echo.length; k++) {
      const outward = k === 0 || spec.contours[k][0] * spec.contours[k - 1][0] < 0;
      const inner = outward ? u : echo[k - 1];
      const ease = 1 - Math.exp(-seconds * (22 - (k % 4) * 3));
      for (let i = 0; i < n; i++) moving = Math.max(moving, follow(echo[k], i, inner[i] * 0.94, ease));
    }
    draw();
    calm = fastest < 2 && moving < 0.3 ? calm + 1 : 0;
    tension = skin.bend();
    if (heat.length) for (let i = 0; i < n; i++) tension = Math.max(tension, heat[0][i]);
    return calm <= 12;
  };

  /** A drop falling on the skin. */
  const drop = (t: number, strength: number) => {
    if (!n) return;
    for (let i = 0; i < n; i++) skin.v[i] += strength * unit * Math.exp(-(((along(i, n) - t) / 0.1) ** 2));
    calm = 0;
    pool.wake();
  };

  let first = true;
  const pool = join(box, {
    look,
    frame,
    enter: () => {
      calm = 0;
      if (invite) return;
      // Coming into view is a small splash, so it is clear that the edge is alive.
      drop(first ? 0.32 : 0.7, 300);
      drop(first ? 0.74 : 0.25, -260);
      first = !first;
    },
  });
  const sized = new ResizeObserver(measure);
  sized.observe(box);
  measure();

  let splash: ReturnType<typeof setTimeout> | undefined;
  let again: ReturnType<typeof setInterval> | undefined;
  if (invite) {
    splash = setTimeout(() => {
      drop(0.3, 520);
      drop(0.72, -430);
    }, Math.max(0, invite - performance.now()));
    let drops = 0;
    again = setInterval(() => {
      if (bent || drops > 8) return clearInterval(again);
      drop(0.22 + 0.5 * ((++drops * 0.618) % 1), drops % 2 ? 560 : -460);
    }, 5200);
  }

  return () => {
    clearTimeout(splash);
    clearInterval(again);
    sized.disconnect();
    pool.leave();
  };
}
