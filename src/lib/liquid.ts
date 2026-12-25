import { along, CONTOURS, line, NODES, rest, side, type Dir } from "./seam";

/* The seam is a stretched skin: every point is pulled home, and to its neighbours. */
const HOME = 150; // how firmly it returns
const SKIN = 1700; // how fast a ripple travels along it
const DRAG = 5.2; // how soon it comes to rest
const PUSH = 5200; // how firmly the pointer holds it
const STEP = 1 / 240;
/** Slower than this, in pixels a second, counts as still. */
const STILL = 0.8;

type Options = {
  hero: HTMLElement;
  /** One of the two seams in the markup. */
  box: HTMLElement;
  dir: Dir;
  readout: HTMLElement | null;
  /** Called once, the first time the visitor bends the seam. */
  onBend: () => void;
};

/**
 * Makes the seam behave like liquid. The pointer stands on one side and pushes the skin
 * ahead of it; pushed too far, the skin slips past, springs back and ripples.
 * Frames are asked for only while something moves.
 */
export function startLiquid({ hero, box, dir, readout, onBend }: Options) {
  const wide = dir === "wide";
  const paths = (name: string) => [...box.querySelectorAll<SVGPathElement>(`[data-seam="${name}"]`)];
  const svgs = [...box.querySelectorAll("svg")];
  const [fill] = paths("side");
  const edges = paths("edge");
  const contours = paths("contour");
  const [shine] = paths("shine");
  const [reticle] = box.querySelectorAll<SVGGElement>("[data-seam=reticle]");

  let width = 0;
  let height = 0;
  let length = 0; // along the seam
  let depth = 0; // across it
  let unit = 1;
  let left = 0;
  let top = 0;

  const home = new Float32Array(NODES);
  const u = new Float32Array(NODES); // displacement from home
  const v = new Float32Array(NODES);
  const echo = CONTOURS.map(() => new Float32Array(NODES)); // each contour trails the line inside it

  const pointer = { x: 0, y: 0, on: false, touch: false, side: 1 };
  let request = 0;
  let last = 0;
  let owed = 0;
  let visible = true;
  let bent = false;
  let shown = "";
  let calm = 0;

  const measure = () => {
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    width = r.width;
    height = r.height;
    left = r.left + window.scrollX;
    top = r.top + window.scrollY;
    length = wide ? height : width;
    depth = wide ? width : height;
    unit = Math.min(1.3, Math.max(0.74, Math.min(width / 1440, window.innerHeight / 900)));
    for (let i = 0; i < NODES; i++) home[i] = rest(dir, along(i)) * depth;
    for (const svg of svgs) svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    draw();
  };

  const where = (t: number) => {
    const f = Math.min(NODES - 1.001, Math.max(0, ((t / length + 0.08) / 1.16) * (NODES - 1)));
    const i = Math.floor(f);
    return home[i] + u[i] + (home[i + 1] + u[i + 1] - home[i] - u[i]) * (f - i);
  };

  const draw = () => {
    const edge = line(dir, length, (i) => home[i] + u[i]);
    fill.setAttribute("d", side(dir, length, depth, edge));
    for (const p of edges) p.setAttribute("d", edge);
    for (let k = 0; k < contours.length; k++) {
      const e = echo[k];
      contours[k].setAttribute("d", line(dir, length, (i) => home[i] + CONTOURS[k][0] * unit + e[i]));
    }
    // Light catches the front of the bulge.
    const down = wide ? pointer.y : pointer.x;
    const across = wide ? pointer.x : pointer.y;
    const push = pointer.on ? Math.abs(where(down) - restAt(down)) / (70 * unit) : 0;
    const lit = Math.min(1, Math.max(0, push * 1.4 - 0.3));
    shine.style.opacity = String(Math.round(lit * 90) / 100);
    if (lit > 0) {
      const mid = ((down / length + 0.08) / 1.16) * (NODES - 1);
      const reach = (58 * unit * (NODES - 1)) / (length * 1.16);
      const a = Math.max(0, Math.round(mid - reach));
      const b = Math.min(NODES - 1, Math.round(mid + reach));
      if (b > a) shine.setAttribute("d", line(dir, length, (i) => home[i] + u[i] + 7 * unit * pointer.side, a, b));
    }
    if (pointer.on) {
      const gap = Math.abs(across - where(down));
      reticle.style.opacity = String(pointer.touch ? 0 : Math.round(Math.max(0, Math.min(1, 1.9 - gap / (80 * unit))) * 100) / 100);
      reticle.setAttribute("transform", `translate(${Math.round(pointer.x * 10) / 10} ${Math.round(pointer.y * 10) / 10}) scale(${unit})`);
      const text = `X ${pad(pointer.x)} Y ${pad(pointer.y)}`;
      if (readout && text !== shown) readout.textContent = shown = text;
    } else reticle.style.opacity = "0";
  };
  const restAt = (t: number) => rest(dir, t / length) * depth;

  const advance = () => {
    const spacing = (length * 1.16) / (NODES - 1);
    // Ripples cross the same share of the seam on every screen.
    const skin = SKIN * Math.pow(14 / spacing, 2);
    const down = wide ? pointer.y : pointer.x;
    const across = wide ? pointer.x : pointer.y;
    const radius = 62 * unit;
    const most = (pointer.side > 0 ? 118 : 88) * unit;
    if (pointer.on) {
      const wanted = across + pointer.side * radius - restAt(down);
      // Past its limit the skin gives way, and the pointer is on the other side.
      if (wanted * pointer.side > most) pointer.side = -pointer.side;
    }
    let fastest = 0;
    for (let i = 0; i < NODES; i++) {
      const a = u[i === 0 ? 0 : i - 1];
      const b = u[i === NODES - 1 ? i : i + 1];
      let force = -HOME * u[i] - DRAG * v[i] + skin * (a + b - 2 * u[i]);
      if (pointer.on) {
        // A round bubble of its own side surrounds the pointer. The skin outside it finds its own shape.
        const away = (along(i) * length - down) / radius;
        if (away > -0.96 && away < 0.96) {
          const pull = across + pointer.side * radius * Math.sqrt(1 - away * away) - home[i] - u[i];
          if (pull * pointer.side > 0) force += PUSH * pull - 90 * v[i];
        }
      }
      v[i] += force * STEP;
    }
    for (let i = 0; i < NODES; i++) {
      u[i] += v[i] * STEP;
      fastest = Math.max(fastest, Math.abs(v[i]));
    }
    return fastest;
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const gap = Math.min(now - last, 40) / 1000;
    last = now;
    owed += gap;
    let fastest = 0;
    while (owed >= STEP) {
      fastest = Math.max(fastest, advance());
      owed -= STEP;
    }
    let trailing = 0;
    for (let k = 0; k < echo.length; k++) {
      const inner = k === 0 || k === 4 ? u : echo[k - 1];
      const e = echo[k];
      const ease = 1 - Math.exp(-gap * (24 - (k % 4) * 3));
      for (let i = 0; i < NODES; i++) {
        e[i] += (inner[i] * 0.94 - e[i]) * ease;
        trailing = Math.max(trailing, Math.abs(e[i] - inner[i] * 0.94));
      }
    }
    draw();
    calm = fastest < STILL && trailing < 0.3 ? calm + 1 : 0;
    if (calm > 12) stop();
  };

  const start = () => {
    if (request || !visible || document.hidden || !width) return;
    last = performance.now() - 16;
    owed = 0;
    calm = 0;
    request = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(request);
    request = 0;
  };

  /** A drop falling on the seam. */
  const drop = (at: number, strength: number) => {
    for (let i = 0; i < NODES; i++) {
      const away = (along(i) - at) / 0.09;
      v[i] += strength * unit * Math.exp(-away * away);
    }
    start();
  };

  const track = (pageX: number, pageY: number, touch: boolean) => {
    pointer.x = pageX - left;
    pointer.y = pageY - top;
    const across = wide ? pointer.x : pointer.y;
    const down = wide ? pointer.y : pointer.x;
    const gap = across - where(down);
    if (!pointer.on) pointer.side = gap < 0 ? 1 : -1;
    pointer.on = true;
    pointer.touch = touch;
    // Far from the seam nothing needs to happen, so nothing runs.
    if (Math.abs(gap) < 190 * unit) start();
    if (!bent && Math.abs(gap) < 62 * unit) {
      bent = true;
      onBend();
    }
  };
  const leave = () => {
    if (!pointer.on) return;
    pointer.on = false;
    start();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") track(e.pageX, e.pageY, false);
  };
  // Touch events, because pointer events stop as soon as the page starts to scroll.
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) track(t.pageX, t.pageY, true);
  };

  const quiet = { passive: true } as const;
  hero.addEventListener("pointermove", onMove, quiet);
  hero.addEventListener("pointerleave", leave);
  hero.addEventListener("touchstart", onTouch, quiet);
  hero.addEventListener("touchmove", onTouch, quiet);
  hero.addEventListener("touchend", leave);
  hero.addEventListener("touchcancel", leave);

  const seenBy = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      stop();
      pointer.on = false;
    }
  });
  seenBy.observe(hero);
  const sized = new ResizeObserver(measure);
  sized.observe(box);
  measure();

  // The opening sweep is plain CSS. It lands with a splash, then a drop falls now and then until someone joins in.
  const splash = setTimeout(() => {
    drop(0.3, 520);
    drop(0.72, -430);
  }, Math.max(0, 820 - performance.now()));
  let drops = 0;
  const invite = setInterval(() => {
    if (bent || drops > 8) return clearInterval(invite);
    if (visible && !document.hidden) drop(0.22 + 0.5 * ((++drops * 0.618) % 1), drops % 2 ? 560 : -460);
  }, 5200);

  return () => {
    stop();
    clearTimeout(splash);
    clearInterval(invite);
    seenBy.disconnect();
    sized.disconnect();
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", leave);
    hero.removeEventListener("touchstart", onTouch);
    hero.removeEventListener("touchmove", onTouch);
    hero.removeEventListener("touchend", leave);
    hero.removeEventListener("touchcancel", leave);
  };
}

const pad = (v: number) => String(Math.max(0, Math.round(v))).padStart(4, "0");
