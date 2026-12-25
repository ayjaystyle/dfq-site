/**
 * One pointer and one frame loop for every liquid edge on the page.
 * A frame is asked for only when the pointer moves or something is still settling,
 * and only edges that are in view take part.
 */
export type Pointer = {
  x: number; // in the window
  y: number;
  vx: number; // pixels a second
  vy: number;
  on: boolean;
  touch: boolean;
};

export type Body = {
  /** Reads where the edge is now. True when the pointer can reach it, or when it still has to let go. */
  look: (pointer: Pointer) => boolean;
  /** Moves and draws. False once it is at rest. */
  frame: (seconds: number, pointer: Pointer) => boolean;
  /** Called each time it scrolls into view. */
  enter?: () => void;
};

type Entry = { body: Body; seen: boolean; awake: boolean; near: boolean };

const entries = new Map<Element, Entry>();
const pointer: Pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false, touch: false };
let request = 0;
let last = 0;
let poked = false;
let fromX = 0;
let fromY = 0;
let watcher: IntersectionObserver | undefined;

function run(now: number) {
  const seconds = Math.min(now - last, 40) / 1000;
  last = now;
  // Speed since the last frame, a little smoothed.
  const blend = poked ? 0.6 : 0.3;
  pointer.vx += ((pointer.x - fromX) / Math.max(seconds, 0.004) - pointer.vx) * blend;
  pointer.vy += ((pointer.y - fromY) / Math.max(seconds, 0.004) - pointer.vy) * blend;
  fromX = pointer.x;
  fromY = pointer.y;

  // Read everything first, then write, so the browser lays the page out once.
  const seen = [...entries.values()].filter((e) => e.seen);
  for (const e of seen) e.near = e.body.look(pointer);
  let busy = false;
  for (const e of seen) {
    if (e.awake || (poked && e.near)) e.awake = e.body.frame(seconds, pointer);
    busy ||= e.awake;
  }
  poked = false;
  request = busy ? requestAnimationFrame(run) : 0;
  if (!busy) pointer.vx = pointer.vy = 0;
}

function start() {
  if (request || document.hidden) return;
  last = performance.now() - 16;
  request = requestAnimationFrame(run);
}

function track(x: number, y: number, touch: boolean, target: EventTarget | null) {
  if (target instanceof Element && target.closest("dialog")) return; // a film is open
  if (!pointer.on) {
    fromX = x;
    fromY = y;
  }
  Object.assign(pointer, { x, y, touch, on: true });
  poked = true;
  start();
}
const release = () => {
  if (!pointer.on) return;
  pointer.on = false;
  poked = true;
  start();
};
const onMove = (e: PointerEvent) => {
  if (e.pointerType !== "touch") track(e.clientX, e.clientY, false, e.target);
};
// Touch events, because pointer events stop as soon as the page starts to scroll.
const onTouch = (e: TouchEvent) => {
  const t = e.touches[0];
  if (t) track(t.clientX, t.clientY, true, e.target);
};

const quiet = { passive: true } as const;
function listen(on: boolean) {
  const set = on ? window.addEventListener : window.removeEventListener;
  set("pointermove", onMove as EventListener, quiet);
  set("touchstart", onTouch as EventListener, quiet);
  set("touchmove", onTouch as EventListener, quiet);
  set("touchend", release);
  set("touchcancel", release);
  (on ? document.documentElement.addEventListener : document.documentElement.removeEventListener).call(document.documentElement, "pointerleave", release);
}

/** Adds an edge to the pool. Returns a way to wake it, and a way to take it out. */
export function join(element: Element, body: Body) {
  watcher ??= new IntersectionObserver((changes) => {
    for (const change of changes) {
      const e = entries.get(change.target);
      if (!e || e.seen === change.isIntersecting) continue;
      e.seen = change.isIntersecting;
      if (!e.seen) e.awake = false;
      else {
        e.awake = true; // finishes whatever it was doing when it left
        e.body.enter?.();
        start();
      }
    }
  });
  if (!entries.size) listen(true);
  const entry: Entry = { body, seen: false, awake: false, near: false };
  entries.set(element, entry);
  watcher.observe(element);
  return {
    wake() {
      if (!entry.seen) return;
      entry.awake = true;
      start();
    },
    leave() {
      watcher!.unobserve(element);
      entries.delete(element);
      if (entries.size) return;
      listen(false);
      cancelAnimationFrame(request);
      request = 0;
    },
  };
}
