"use client";

import { animate, frame, motionValue, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { filters, projects, projectsFor, type Filter, type Project } from "@/data/projects";
import { SPRING } from "@/lib/hero";
import { ArrowOut, Play } from "./Icons";
import { Plate, darkPlates, plateGround } from "./Plate";
import { useFilm } from "./Providers";
import { useCalm } from "@/lib/useCalm";

export function Work() {
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState(projects[0].slug);
  const openFilm = useFilm();
  const list = useMemo(() => projectsFor(filter), [filter]);
  const current = list.find((p) => p.slug === active) ?? list[0];

  const choose = (next: Filter) => {
    const nextList = projectsFor(next);
    setFilter(next);
    if (!nextList.some((p) => p.slug === active)) setActive(nextList[0].slug);
  };
  const watch = (p: Project) => openFilm({ title: p.title, src: p.full, poster: p.poster });

  return (
    <section id="work" aria-labelledby="work-title" className="work relative z-10 px-5 pt-24 pb-24 md:px-10 md:pt-28 md:pb-32">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-6 flex flex-col gap-5 md:mb-8 md:flex-row md:items-end md:justify-between">
          <h2 id="work-title" className="text-[32px] leading-tight font-medium tracking-tight text-forest md:text-[44px]">Selected work</h2>
          <div role="group" aria-label="Filter projects" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:px-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === filter}
                onClick={() => choose(f)}
                className={`btn shrink-0 px-4 text-[15px] ${f === filter ? "btn-primary" : "text-ink ring-1 ring-cream ring-inset hover:bg-pale"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <Blades list={list} active={current.slug} onOpen={setActive} onWatch={watch} />

        <div className="mt-5 grid items-center gap-x-10 gap-y-4 md:mt-6 md:grid-cols-[1fr_auto_auto]">
          <div className="min-w-0">
            <h3 className="text-xl font-medium text-forest md:text-2xl">{current.title}</h3>
            <p className="mt-1 text-olive">{current.note}</p>
          </div>
          <p className="font-mono text-sm text-olive tabular-nums">{current.stats.join(" · ")}</p>
          <button type="button" className="btn btn-primary fx-shine w-full md:w-auto" onClick={() => watch(current)}>
            <span>Watch Film</span>
            <ArrowOut />
          </button>
        </div>
      </div>
    </section>
  );
}

type BladesProps = {
  list: Project[];
  active: string;
  onOpen: (slug: string) => void;
  onWatch: (project: Project) => void;
};

function Blades({ list, active, onOpen, onWatch }: BladesProps) {
  const reduced = useCalm();
  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const [open] = useState(() => new Map<string, MotionValue<number>>(projects.map((p) => [p.slug, motionValue(p.slug === active ? 1 : 0)])));
  const [inView, setInView] = useState(false);

  // Spring each blade's openness, then write the running sum the CSS lays out from.
  // The springs are linear and share constants, so blade edges stay together mid-flight.
  // A layout effect, so React's own style write never reaches the screen.
  useLayoutEffect(() => {
    const write = () => {
      let sum = 0;
      for (const p of list) {
        const value = open.get(p.slug)!.get();
        const node = nodes.current.get(p.slug);
        node?.style.setProperty("--o", String(value));
        node?.style.setProperty("--c", String(sum));
        sum += value;
      }
    };
    const schedule = () => frame.render(write);
    const stops = list.map((p) => open.get(p.slug)!.on("change", schedule));
    for (const p of projects) {
      const target = p.slug === active ? 1 : 0;
      const value = open.get(p.slug)!;
      const listed = list.some((q) => q.slug === p.slug);
      if (reduced || !listed) value.jump(target);
      else animate(value, target, SPRING);
    }
    write();
    return () => stops.forEach((stop) => stop());
  }, [list, active, open, reduced]);

  useEffect(() => {
    const node = wrap.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="blades-wrap" ref={wrap}>
      <div className="blades" style={{ "--n": list.length } as React.CSSProperties}>
        {list.map((p, i) => {
          const isOpen = p.slug === active;
          const activeIndex = list.findIndex((q) => q.slug === active);
          return (
            <button
              key={p.slug}
              type="button"
              ref={(node) => {
                if (node) nodes.current.set(p.slug, node);
                else nodes.current.delete(p.slug);
              }}
              className="blade group text-left"
              aria-label={isOpen ? `Watch ${p.title}` : `Show ${p.title}`}
              // First paint only. After that the effect above owns --o and --c.
              style={{ "--i": i, "--o": isOpen ? 1 : 0, "--c": i > activeIndex ? 1 : 0 } as React.CSSProperties}
              suppressHydrationWarning
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && !isOpen) onOpen(p.slug);
              }}
              onClick={() => (isOpen ? onWatch(p) : onOpen(p.slug))}
            >
              <BladeMedia project={p} playing={isOpen && inView && !reduced} />
              <span
                aria-hidden
                style={{ "--ground": plateGround[p.plate] } as React.CSSProperties}
                className={`absolute inset-0 transition-opacity duration-200 ${p.poster ? "bg-ink/35" : "blade-ground"} ${isOpen ? "opacity-0" : ""}`}
              />
              <span
                aria-hidden
                className={`blade-title font-display text-xl font-medium whitespace-nowrap transition-opacity duration-150 lg:text-[26px] ${p.poster || darkPlates.includes(p.plate) ? "text-offwhite" : "text-ink"} ${isOpen ? "opacity-0" : "opacity-100 delay-75"}`}
              >
                {p.short ?? p.title}
              </span>
              <span
                aria-hidden
                className={`absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-offwhite text-forest transition-[opacity,scale] duration-200 group-active:scale-[0.97] ${isOpen ? "opacity-100" : "scale-90 opacity-0"}`}
              >
                <Play className="ml-0.5 size-5" />
              </span>
              <span className="blade-focus" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BladeMedia({ project, playing }: { project: Project; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  if (project.loop) {
    return <video ref={ref} className="blade-media" src={project.loop} poster={project.poster} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />;
  }
  if (project.poster) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="blade-media" src={project.poster} alt="" />;
  }
  return <Plate id={project.plate} className="blade-media" />;
}
