import type { RootStore } from "@react-three/fiber";
import { heroProgress } from "@/lib/hero";
import type { Live, Stage } from "./LensScene";

/** By here the open iris fills the view with plain page colour, so the canvas can go. */
const THROUGH = 0.94;
/** Skips every other frame on 120 and 144 Hz screens. Slow drift looks the same at half the work. */
const SHORTEST = 9.5;
/** Slower than about 45 frames a second counts as struggling. */
const SLOW = 22;
const SAMPLE = 45;

/** Pixels drawn per layout pixel: up to 1.5 on touch devices and 2 elsewhere, within a sane total. */
export function sharpness(width: number, height: number) {
  const top = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
  const budget = Math.sqrt(8e6 / (width * height));
  return Math.max(1, Math.min(Math.max(window.devicePixelRatio, 1.25), top, budget));
}

type Loop = { box: HTMLElement; canvas: HTMLCanvasElement; store: RootStore; stage: Stage; live: Live; onReady: () => void };

/**
 * Draws the scene only while it can be seen: not when it is scrolled away, passed
 * through, in a hidden tab, or behind a film. While it rests, no frame is requested at all.
 */
export function startLoop({ box, canvas, store, stage, live, onReady }: Loop) {
  let request = 0;
  let last = 0;
  let clock = 0;
  let onScreen = true;
  let shown = false;
  // Lowers the resolution a step if frames keep coming late, and puts it back if that did not help.
  let step = 1;
  let settled = false;
  let count = 0;
  let total = 0;
  let before = 0;

  const awake = () => onScreen && !live.hold && !document.hidden && heroProgress.get() < THROUGH;
  const draw = () => store.getState().advance(clock);
  const setSharpness = () => {
    const { width, height } = store.getState().size;
    store.getState().setDpr(Math.max(1, sharpness(width, height) * step));
  };

  const watch = (gap: number) => {
    if (settled || gap > 250) return;
    total += gap;
    if (++count < SAMPLE) return;
    const mean = total / count;
    count = total = 0;
    if (before && mean > before * 0.92) {
      step /= 0.8;
      settled = true;
      setSharpness();
    } else if (mean > SLOW && step > 0.6) {
      before = mean;
      step *= 0.8;
      setSharpness();
    } else before = 0;
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const gap = now - last;
    if (gap < SHORTEST) return;
    last = now;
    clock += Math.min(gap, 50) / 1000;
    if (!live.reduced) watch(gap);
    draw();
    if (!live.moving) stop();
  };
  const stop = () => {
    cancelAnimationFrame(request);
    request = 0;
  };
  const wake = () => {
    if (!shown) return;
    const show = awake();
    const visibility = heroProgress.get() < THROUGH ? "" : "hidden";
    if (canvas.style.visibility !== visibility) canvas.style.visibility = visibility;
    if (!show) stop();
    else if (!request) {
      last = performance.now() - 16;
      count = total = 0;
      request = requestAnimationFrame(tick);
    }
  };

  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  });
  seen.observe(box);

  // Browser zoom and window resizing send a burst of sizes. CSS stretches the picture
  // meanwhile, and the scene is resized once they stop.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fit = () => {
    const { width, height } = box.getBoundingClientRect();
    const { size, setSize, viewport } = store.getState();
    const dpr = Math.max(1, sharpness(width, height) * step);
    if (!width || !height || (size.width === width && size.height === height && viewport.dpr === dpr)) return;
    setSize(width, height, 0, 0);
    setSharpness();
    stage.fit(width, height, wake);
    live.moving = true;
    if (awake()) draw(); // resizing clears the canvas, so fill it before the browser paints
    wake();
  };
  const resized = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(fit, 140);
  });
  resized.observe(box);

  document.addEventListener("visibilitychange", wake);
  window.addEventListener("lens:wake", wake);
  const unhook = heroProgress.on("change", wake);

  // The first frame uploads everything. Show the canvas only once the graphics card has finished it.
  draw();
  const context = store.getState().gl.getContext() as WebGL2RenderingContext;
  const fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
  context.flush();
  const poll = setInterval(() => {
    if (fence && context.clientWaitSync(fence, 0, 0) === context.TIMEOUT_EXPIRED) return;
    clearInterval(poll);
    context.deleteSync(fence);
    shown = true;
    onReady();
    wake();
  }, 16);

  return () => {
    clearInterval(poll);
    clearTimeout(timer);
    stop();
    seen.disconnect();
    resized.disconnect();
    unhook();
    document.removeEventListener("visibilitychange", wake);
    window.removeEventListener("lens:wake", wake);
  };
}
