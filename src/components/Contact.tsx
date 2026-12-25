"use client";

import Image from "next/image";
import { useMotionValue, useSpring } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { site } from "@/data/site";
import { SPRING } from "@/lib/spring";
import { useCalm } from "@/lib/useCalm";
import { ArrowOut, ArrowRight, ArrowUp, Check } from "./Icons";
import { LiquidEdge } from "./LiquidEdge";

const projectTypes = ["Brand Film", "Product Promo", "Motion Graphics", "Ambassador / Collab"];
const subjectFor = (type: string) => `${type} Inquiry — via ayjay portfolio`;

/** The end card: pick a project type on the filmstrip, and the email is already addressed. */
export function Contact() {
  const [picked, setPicked] = useState(0);
  const subject = subjectFor(projectTypes[picked]);

  return (
    <footer id="contact" aria-labelledby="contact-title" className="endcard px-5 pt-6 pb-8">
      <div className="mx-auto max-w-[1440px]">
        <Filmstrip picked={picked} onPick={setPicked} />

        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 py-16 md:py-20 lg:grid-cols-[minmax(0,1.81fr)_minmax(0,1fr)] lg:py-24">
          <div className="@container min-w-0">
            <p className="flex items-center gap-3 font-mono text-[13px] tracking-[0.08em] text-forest">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-forest" />
              24FPS · OPEN FOR 2027 BOOKINGS
            </p>
            <h2 id="contact-title" className="endcard-title mt-5 text-ink">
              <span>Got a vision</span>{" "}
              <em className="text-forest">worth making?</em>
            </h2>
            <EmailStage subject={subject} />
            <p className="mt-5 font-mono text-[13px] leading-relaxed text-olive">
              SELECTED SUBJECT: &ldquo;{subject}&rdquo;&nbsp;· <span className="whitespace-nowrap">TYPICAL REPLY &lt; 24H</span>
            </p>
          </div>
          <SlateCard />
        </div>

        <div className="flex flex-col gap-x-8 gap-y-3 border-t border-cream pt-6 font-mono text-[13px] tracking-[0.06em] text-olive lg:flex-row lg:items-center lg:justify-between">
          <p>DIRECTED BY AYJAY · AI VIDEO &amp; MOTION GRAPHICS</p>
          <p>DAYLIGHT EDITING SUITE · 2026</p>
          <a href="/#top" className="fx-ring flex min-h-11 items-center gap-3 self-start font-medium text-ink lg:self-auto">
            BACK TO TOP
            <span className="relative grid size-9 place-items-center rounded-full">
              <svg viewBox="0 0 36 36" aria-hidden className="absolute inset-0 -rotate-90" fill="none" stroke="currentColor">
                <circle cx="18" cy="18" r="17" strokeOpacity="0.4" />
                <circle className="fx-ring-draw" cx="18" cy="18" r="17" strokeWidth="2" pathLength="1" />
              </svg>
              <ArrowUp />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}

/* Overshoot is a share of the distance, so a long jump would fly off the strip.
   These keep it near 30px: the first is the plain spring curve for a one-frame step. */
const SNAP = [1.56, 1.4, 1.32];

/** Radio buttons drawn as film frames. Drag along the strip to scrub through them. */
function Filmstrip({ picked, onPick }: { picked: number; onPick: (index: number) => void }) {
  const frames = useRef<HTMLDivElement>(null);
  const scrubbing = useRef(false);
  const [curve, setCurve] = useState(SNAP[0]);

  const pick = (index: number) => {
    if (index === picked) return;
    setCurve(SNAP[Math.abs(index - picked) - 1]);
    onPick(index);
  };
  const scrub = (e: PointerEvent) => {
    if (!scrubbing.current || !frames.current) return;
    const labels = [...frames.current.querySelectorAll("label")];
    const under = labels.findIndex((node) => {
      const box = node.getBoundingClientRect();
      return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top - 24 && e.clientY <= box.bottom + 24;
    });
    if (under >= 0) pick(under);
  };
  const stop = () => { scrubbing.current = false; };

  return (
    <fieldset className="filmstrip">
      <legend className="sr-only">Project type</legend>
      <p aria-hidden className="flex items-center gap-2 font-mono text-[13px] tracking-[0.08em] whitespace-nowrap text-olive">
        SCRUB PROJECT TYPE <ArrowRight className="max-xl:rotate-90" />
      </p>
      <div
        ref={frames}
        className="filmstrip-frames"
        style={{ "--at": picked, "--col": picked % 2, "--row": picked > 1 ? 1 : 0, "--snap": `cubic-bezier(0.34, ${curve}, 0.64, 1)` } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          scrubbing.current = true;
          // Touch captures the first frame it lands on. Let go, so moves keep arriving here.
          (e.target as Element).releasePointerCapture?.(e.pointerId);
        }}
        onPointerMove={scrub}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={stop}
      >
        <span aria-hidden className="filmstrip-head" />
        {projectTypes.map((type, i) => (
          <label key={type} className="filmstrip-frame" data-on={i === picked || undefined}>
            <input type="radio" name="project-type" className="sr-only" checked={i === picked} onChange={() => pick(i)} />
            <span>{type}</span>
            <span aria-hidden className="font-mono text-[13px] tabular-nums">0{i + 1}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function EmailStage({ subject }: { subject: string }) {
  const [state, setState] = useState<"idle" | "copied" | "selected">("idle");
  const address = useRef<HTMLParagraphElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      // Clipboard blocked: select the address, so it is one keystroke or tap away.
      window.getSelection()?.selectAllChildren(address.current!);
      setState("selected");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };
  // The ink spreads from where the pointer comes in, and drains to where it leaves.
  const ink = (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ink-x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--ink-y", `${e.clientY - box.top}px`);
  };
  const label = (on: boolean) => `copy-label ${on ? "copy-label-on" : ""}`;

  return (
    <div className="mt-8 flex flex-col gap-5 rounded-[20px] bg-deep p-6 text-offwhite shadow-[0_18px_36px_-20px_rgb(13_37_15/0.5)] @min-[660px]:flex-row @min-[660px]:items-center @min-[660px]:justify-between @min-[660px]:px-8">
      <p ref={address} className="text-[min(7cqw,28px)] leading-tight font-medium tracking-[-0.02em] whitespace-nowrap select-all @min-[660px]:text-[min(4cqw,36px)]">{site.email}</p>
      <div className="flex shrink-0 flex-wrap gap-3">
        <button type="button" onClick={copy} onPointerEnter={ink} onPointerLeave={ink} className="btn fx-ink grow bg-mint font-mono text-sm tracking-[0.04em] text-ink focus-visible:shadow-[0_0_0_2px_#0d250f,0_0_0_4px_#fcfff4]">
          <span className="grid justify-items-center">
            <span aria-hidden={state !== "idle"} className={label(state === "idle")}>COPY EMAIL</span>
            <span aria-hidden className={label(state === "copied")}>COPIED <Check /></span>
            <span aria-hidden className={label(state === "selected")}>SELECTED</span>
          </span>
        </button>
        <a href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}`} className="btn fx-rise fx-out grow ring-1 ring-offwhite/40 ring-inset focus-visible:shadow-[0_0_0_2px_#0d250f,0_0_0_4px_#fcfff4]">
          <span>Let&rsquo;s talk</span>
          <ArrowOut />
        </a>
      </div>
      <span role="status" className="sr-only">
        {state === "copied" ? "Email address copied" : state === "selected" ? "Copying is blocked here. The address is selected" : ""}
      </span>
    </div>
  );
}

function SlateCard() {
  return (
    <Tilt>
      <div className="overflow-hidden rounded-3xl border border-cream bg-offwhite shadow-[0_24px_48px_-28px_rgb(13_37_15/0.4)]">
        <div className="slate-art relative aspect-[5/2] border-b border-cream">
          <Image src="/images/ayjay-banner-art.webp" alt="Ayjay's character: white hair, in profile" fill unoptimized loading="eager" fetchPriority="low" className="pointer-events-none object-cover object-right" />
          <span className="absolute top-4 left-4 rounded-full border border-cream bg-offwhite px-3 py-1 font-mono text-xs tracking-[0.06em] text-ink">ROLL 04 · 24FPS</span>
        </div>
        <div className="p-5 md:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-lg font-semibold text-ink">{site.handle}</p>
            <KanoClock />
          </div>
          <ul className="mt-4 grid gap-2">
            {site.links.map((s) => (
              <li key={s.href}>
                <a href={s.href} {...(s.label !== "Email" && { target: "_blank", rel: "noopener noreferrer" })} className="fx-fill fx-out flex min-h-12 items-center justify-between gap-3 rounded-xl px-4 text-ink">
                  <span className="font-semibold">{s.label}</span>
                  <span className="flex items-center gap-2 font-mono text-[13px] text-forest">{s.handle} <ArrowOut className="size-3.5" /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Tilt>
  );
}

/** Rests a little crooked and turns toward the pointer. Flat below the desktop layout. */
function Tilt({ children }: { children: ReactNode }) {
  const reduced = useCalm();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateX = useSpring(tx, SPRING);
  const rotateY = useSpring(ty, SPRING);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ty.set(((e.clientX - box.left) / box.width - 0.5) * 12);
    tx.set(-((e.clientY - box.top) / box.height - 0.5) * 12);
  };

  // The outer box stays still, so the lean is measured from a fixed shape.
  return (
    <div onPointerMove={move} onPointerLeave={() => { tx.set(0); ty.set(0); }} className="liquid w-full max-w-[520px] [--rim:24px] [perspective:1100px] lg:-rotate-[1.5deg] lg:justify-self-end">
      <LiquidEdge behind />
      <m.div style={{ rotateX, rotateY }}>{children}</m.div>
    </div>
  );
}

const kano = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" });

function KanoClock() {
  // A small script in layout.tsx fills this in before React starts, so it never shows dashes.
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = Date.now();
      setTime(kano.format(now));
      timer = setTimeout(tick, 60_000 - (now % 60_000) + 20);
    };
    tick();
    // Browsers slow timers in hidden tabs, so catch up on return.
    const back = () => {
      if (document.hidden) return;
      clearTimeout(timer);
      tick();
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);

  return <p className="font-mono text-[13px] whitespace-nowrap text-olive tabular-nums">KANO · <time data-kano suppressHydrationWarning>{time}</time> WAT</p>;
}
