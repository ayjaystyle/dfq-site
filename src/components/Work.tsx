"use client";

import { animate, frame, motionValue, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { factsFor, filters, noteFor, projects, projectsFor, type Filter, type Project } from "@/data/projects";
import { SPRING } from "@/lib/spring";
import { Badge } from "./Badge";
import { Guides } from "./Guides";
import { ArrowOut, Chevron, Play } from "./Icons";
import { LoopVideo } from "./LoopVideo";
import { useFilm } from "./Providers";
import { Title } from "./Title";
import { useCalm } from "@/lib/useCalm";

const tabs = [{ id: "videos", name: "Videos" }, { id: "guides", name: "Guides & Carousels" }] as const;

export function Work() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("videos");
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState(projects[0].slug);
  const [expanded, setExpanded] = useState(false);
  const openFilm = useFilm();
  const { blades: list, more } = useMemo(() => projectsFor(filter), [filter]);
  const current = list.find((p) => p.slug === active) ?? list[0];

  const choose = (next: Filter) => {
    const nextList = projectsFor(next).blades;
    setFilter(next);
    if (!nextList.some((p) => p.slug === active)) setActive(nextList[0].slug);
  };
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const other = tab === "videos" ? "guides" : "videos";
    setTab(other);
    document.getElementById(`tab-${other}`)?.focus();
  };
  // Older links to #resources land on the guides.
  useEffect(() => {
    if (window.location.hash !== "#resources") return;
    setTab("guides");
    document.getElementById("work")?.scrollIntoView();
  }, []);
  const watch = (p: Project) => openFilm({ title: p.title, src: p.full, poster: p.poster, portrait: p.portrait, label: p.label, facts: factsFor(p), tweetUrl: p.tweetUrl });

  return (
    <section id="work" aria-labelledby="work-title" className="section">
      <div className="wrap">
        <Title id="work-title">Selected work</Title>
        <div role="tablist" aria-label="Kind of work" className="tabs" onKeyDown={arrows}>
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)}>
              {t.name}
            </button>
          ))}
        </div>

        <div role="tabpanel" id="panel-guides" aria-labelledby="tab-guides" hidden={tab !== "guides"}><Guides /></div>

        <div role="tabpanel" id="panel-videos" aria-labelledby="tab-videos" hidden={tab !== "videos"}>
          <div role="group" aria-label="Filter projects" className="mb-5 flex flex-wrap gap-1.5 md:gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === filter}
                onClick={() => choose(f)}
                className={`btn min-w-11 px-3 text-sm md:px-4 md:text-[15px] ${f === filter ? "btn-primary" : "text-ink ring-1 ring-cream ring-inset hover:bg-pale"}`}
              >
                {f}
              </button>
            ))}
          </div>

        <Blades list={list} active={current.slug} onOpen={setActive} onWatch={watch} />

        <div className="mt-5 grid items-center gap-x-10 gap-y-4 md:mt-6 md:grid-cols-[1fr_auto_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 className="text-[23px] font-bold tracking-[-0.02em] text-ink md:text-[27px]">{current.title}</h3>
              <Badge label={current.label} />
            </div>
            <p className="mt-1 text-olive">{noteFor(current)}</p>
          </div>
          <p className="font-mono text-sm text-olive tabular-nums">{factsFor(current)}</p>
          <button type="button" className="btn btn-primary fx-shine w-full md:w-auto" onClick={() => watch(current)}>
            <span>Watch Film</span>
            <ArrowOut />
          </button>
        </div>

        {more.length > 0 && (
          <div className="mt-10 md:mt-14">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="more-work"
              onClick={() => setExpanded(!expanded)}
              className="btn w-full text-ink ring-1 ring-cream ring-inset hover:bg-pale md:w-auto"
            >
              {expanded ? "Show less" : `More work (${more.length})`}
              <Chevron className={`transition-[rotate] duration-200 ${expanded ? "rotate-180" : ""}`} />
            </button>
            <ul id="more-work" hidden={!expanded} className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 md:gap-x-4 md:gap-y-10 lg:grid-cols-3">
              {expanded && more.map((p) => <Card key={p.slug} project={p} onWatch={watch} />)}
            </ul>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}

function Card({ project, onWatch }: { project: Project; onWatch: (project: Project) => void }) {
  const reduced = useCalm();
  const [hovered, setHovered] = useState(false);
  const facts = factsFor(project);

  return (
    <li>
      <button
        type="button"
        aria-label={`Watch ${project.title}`}
        className="group block w-full text-left"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onWatch(project)}
      >
        <span className="relative block aspect-video overflow-hidden bg-pale">
          <LoopVideo project={project} playing={hovered && !reduced} className="size-full object-cover" />
          <span aria-hidden className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-offwhite text-forest ring-1 ring-cream transition-[scale] duration-200 group-active:scale-[0.97] md:right-3 md:bottom-3 md:size-11">
            <Play className="ml-0.5 size-3.5 md:size-4" />
          </span>
        </span>
        <span className="mt-3 block font-display text-lg leading-snug font-bold tracking-[-0.015em] text-ink underline-offset-4 group-hover:underline md:text-xl">{project.title}</span>
      </button>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Badge label={project.label} />
        {facts && <p className="font-mono text-[13px] text-olive tabular-nums">{facts}</p>}
      </div>
    </li>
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
              <LoopVideo project={p} playing={isOpen && inView && !reduced} className="blade-media" />
              <span
                aria-hidden
                className={`blade-ground absolute inset-0 transition-opacity duration-200 ${isOpen ? "opacity-0" : ""}`}
              />
              <span
                aria-hidden
                className={`blade-title font-display text-xl font-bold whitespace-nowrap transition-opacity duration-150 lg:text-[26px] text-offwhite ${isOpen ? "opacity-0" : "opacity-100 delay-75"}`}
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
