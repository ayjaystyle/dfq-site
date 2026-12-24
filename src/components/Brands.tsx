"use client";

import { useEffect, useRef } from "react";
import { brands, type Brand } from "@/data/brands";
import { useCalm } from "@/lib/useCalm";

/** Copies on both sides of the real logos, so any of them can be brought into view. */
const SETS = 3;
const DRIFT = 34; // px per second
const EDGE = 120; // keeps a focused logo clear of the faded edges

export function Brands() {
  const reduced = useCalm();
  const panel = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  // Everything the loop reads. `v` is px per second, positive to the right.
  const s = useRef({ x: 0, v: 0, width: 0, hovered: false, focused: false, dragging: false, moved: 0, lastX: 0, lastT: 0, restUntil: 0 }).current;

  const step = useRef<(delta: number) => void>(() => {});

  useEffect(() => {
    const node = panel.current!;
    const list = track.current!;
    const measure = () => { s.width = list.scrollWidth / SETS; };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    // The marquee asks for frames only while it can be seen.
    let request = 0;
    let last = 0;
    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      step.current(now - last);
      last = now;
    };
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (!entry.isIntersecting) return;
      last = performance.now();
      request = requestAnimationFrame(tick);
    });
    view.observe(node);
    // Sideways trackpad swipes. Not passive, or the browser would also go back a page.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.focused = false;
      s.x -= e.deltaX;
      s.v = 0;
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => {
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(request);
      node.removeEventListener("wheel", wheel);
    };
  }, [s]);

  step.current = (delta) => {
    if (!s.width || !track.current) return;
    if (!s.dragging) {
      const paused = reduced || s.hovered || s.focused || performance.now() < s.restUntil;
      const target = paused ? 0 : -DRIFT;
      const dt = Math.min(delta, 50) / 1000;
      s.v += (target - s.v) * (1 - Math.exp(-dt * 3.2)); // a throw glides back into the drift
      s.x += s.v * dt;
    }
    // Keep the real set nearest the view. Wrapping would swap a focused logo for its copy.
    if (!s.focused) s.x = (s.x % s.width) - (s.x % s.width > 0 ? 2 : 1) * s.width;
    track.current.style.transform = `translate3d(${s.x}px,0,0)`;
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    Object.assign(s, { dragging: true, focused: false, moved: 0, v: 0, lastX: e.clientX, lastT: e.timeStamp });
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dt = Math.max(e.timeStamp - s.lastT, 1) / 1000;
    s.moved += Math.abs(dx);
    s.x += dx;
    s.v = s.v * 0.6 + (dx / dt) * 0.4;
    s.lastX = e.clientX;
    s.lastT = e.timeStamp;
    // Capture only once it is a drag, so a plain click still reaches its link.
    if (s.moved > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "";
    }
  };
  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!s.dragging) return;
    s.dragging = false;
    delete e.currentTarget.dataset.dragging;
    const still = reduced || e.timeStamp - s.lastT > 80;
    s.v = still ? 0 : Math.max(-2400, Math.min(2400, s.v));
    if (e.pointerType !== "mouse") s.restUntil = performance.now() + 1600;
  };
  const focus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.target.matches(":focus-visible")) return;
    s.focused = true;
    const box = panel.current!.getBoundingClientRect();
    const item = e.target.getBoundingClientRect();
    const edge = Math.min(EDGE, (box.width - item.width) / 2);
    if (item.left < box.left + edge) s.x += box.left + edge - item.left;
    else if (item.right > box.right - edge) s.x -= item.right - box.right + edge;
    s.v = 0;
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="px-5 pb-16 md:px-10 md:pb-24">
      <div className="mx-auto max-w-[1220px]">
        <p className="font-mono text-sm text-olive">PROJECTS</p>
        <h2 id="projects-title" className="mt-2 mb-6 text-[32px] leading-tight font-medium tracking-tight text-deep md:mb-8 md:text-[44px]">Projects I&rsquo;ve worked with.</h2>
        <div
          ref={panel}
          className="brands-panel"
          onPointerEnter={(e) => { if (e.pointerType === "mouse") s.hovered = true; }}
          onPointerLeave={() => { s.hovered = false; }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClickCapture={(e) => {
            if (s.moved > 6) e.preventDefault();
            s.moved = 0;
          }}
          onDragStart={(e) => e.preventDefault()}
          onFocus={focus}
          onBlur={() => { s.focused = false; }}
        >
          <ul ref={track} className="brands-track" style={{ transform: `translate3d(${-100 / SETS}%,0,0)` }}>
            {Array.from({ length: SETS }, (_, set) =>
              brands.map((b) => <Item key={`${set}-${b.handle}`} brand={b} copy={set !== 1} />),
            )}
          </ul>
        </div>
        <div className="mt-3 flex justify-between px-1 font-mono text-[13px] text-olive">
          <span>swipe</span>
          <span>{brands.length} projects</span>
        </div>
      </div>
    </section>
  );
}

/** Copies are there for the eye and the pointer only; keyboards and screen readers skip it. */
function Item({ brand, copy }: { brand: Brand; copy?: boolean }) {
  return (
    <li aria-hidden={copy}>
      <a href={`https://x.com/${brand.handle}`} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined} className="brand">
        <span className="brand-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo} alt="" width={96} height={96} loading="lazy" draggable={false} />
        </span>
        <span className="brand-name mt-4 font-display text-[17px] font-bold">{brand.name}</span>
        <span className="mt-0.5 font-mono text-[13px] text-olive">@{brand.handle}</span>
      </a>
    </li>
  );
}
