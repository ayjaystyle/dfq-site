"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "./Icons";

const roles = ["Creative Director", "AI Video Creator", "Motion Graphics", "Brand Films"];

/**
 * One role at a time. The dot runs along the track; when it arrives, the next role
 * comes in. Everything travels left to right. The timing is the CSS animation of the dot,
 * so it stops when the pointer or keyboard focus is on it, or when it is out of view.
 */
export function Roles() {
  const [now, setNow] = useState(0);
  const [was, setWas] = useState(-1);
  const names = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const next = (now + 1) % roles.length;

  const advance = () => {
    setWas(now);
    setNow(next);
  };

  // The track follows the end of each name. Moving it costs less than changing a width.
  useEffect(() => {
    const place = () => {
      const all = [...names.current!.children] as HTMLElement[];
      row.current!.style.setProperty("--shift", `${all[now].offsetWidth - all[0].offsetWidth}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [now]);

  useEffect(() => {
    const node = row.current!;
    const observer = new IntersectionObserver(([entry]) => node.toggleAttribute("data-away", !entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="roles" ref={row}>
      <p className="sr-only">{roles.join(", ")}</p>
      <span aria-hidden ref={names} className="roles-names">
        {roles.map((role, i) => <span key={role} data-state={i === now ? "on" : i === was ? "off" : undefined}>{role}</span>)}
      </span>
      <button type="button" aria-label="Show the next role" className="roles-next" onClick={advance}>
        {/* A new key restarts the run after a click. */}
        <span key={now} aria-hidden className="roles-track" onAnimationIteration={advance}><i /><b /></span>
        <span key={`next-${now}`} aria-hidden className="roles-label">{roles[next]}</span>
        <ArrowRight />
      </button>
    </div>
  );
}
