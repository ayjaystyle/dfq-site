"use client";

import { useMotionValue, useSpring } from "motion/react";
import * as m from "motion/react-m";
import type { PointerEvent, ReactNode } from "react";
import { resources, type Resource } from "@/data/resources";
import { SPRING } from "@/lib/spring";
import { ArrowRight } from "./Icons";
import { useCalm } from "@/lib/useCalm";

export function Resources({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  const lead = resources.find((r) => r.lead);
  const rest = resources.filter((r) => !r.lead);

  return (
    <section id="resources" aria-labelledby="resources-title" className="px-5 pt-12 pb-16 md:px-10 md:pt-16 md:pb-24">
      <div className="mx-auto max-w-[1600px]">
        <Heading id="resources-title" className="mb-6 text-[32px] leading-tight font-medium tracking-tight text-forest md:mb-8 md:text-[44px]">Resources</Heading>
        <div className={`grid gap-4 ${lead && rest.length ? "lg:grid-cols-[1.5fr_1fr]" : ""}`}>
          {lead && <Lead item={lead} />}
          {rest.length > 0 && (
            <div className="grid gap-4">
              {rest.map((r) => <Small key={r.href} item={r} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const card = "h-full rounded-2xl bg-pale/70 ring-1 ring-cream ring-inset";
const Meta = ({ item }: { item: Resource }) => <p className="font-mono text-sm text-olive tabular-nums">{item.meta.join(" · ")}</p>;

function Lead({ item }: { item: Resource }) {
  return (
    <Tilt>
      <div className={`${card} flex flex-col justify-between gap-12 p-6 md:min-h-80 md:p-10`}>
        <div>
          <h3 className="max-w-[14ch] text-[28px] leading-[1.1] font-medium tracking-tight text-forest md:text-5xl">{item.title}</h3>
          <div className="mt-4"><Meta item={item} /></div>
        </div>
        <a href={item.href} target="_blank" rel="noreferrer" className="btn btn-primary fx-shine min-h-12 self-start px-7">
          <span>{item.cta}</span>
        </a>
      </div>
    </Tilt>
  );
}

function Small({ item }: { item: Resource }) {
  return (
    <Tilt>
      <a href={item.href} target="_blank" rel="noreferrer" className={`${card} fx-arrow flex w-full justify-between gap-6 p-6 transition-colors duration-150 hover:bg-pale md:px-8`}>
        <span className="flex flex-col gap-2">
          <span className="font-display text-xl font-medium text-forest md:text-2xl">{item.title}</span>
          <Meta item={item} />
          <span className="mt-2 font-medium underline decoration-forest/30 underline-offset-4">{item.cta}</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-offwhite text-forest"><ArrowRight /></span>
      </a>
    </Tilt>
  );
}

/** A few degrees of lean toward the pointer. */
function Tilt({ children }: { children: ReactNode }) {
  const reduced = useCalm();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateX = useSpring(tx, SPRING);
  const rotateY = useSpring(ty, SPRING);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ty.set(((e.clientX - box.left) / box.width - 0.5) * 4);
    tx.set(-((e.clientY - box.top) / box.height - 0.5) * 4);
  };

  return (
    <div onPointerMove={move} onPointerLeave={() => { tx.set(0); ty.set(0); }} className="h-full [perspective:1200px]">
      <m.div className="h-full" style={{ rotateX, rotateY }}>{children}</m.div>
    </div>
  );
}
