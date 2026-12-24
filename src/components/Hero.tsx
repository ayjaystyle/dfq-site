"use client";

import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { site } from "@/data/site";
import { heroProgress, orbit } from "@/lib/hero";
import { Play } from "./Icons";
import { Magnetic } from "./Magnetic";
import { useFilm, useFilmOpen } from "./Providers";
import { useCalm } from "@/lib/useCalm";
// Imported, not linked by path, so a new version gets a new address and no cache serves the old one.
import figure from "../../public/images/ayjay-cutout.webp";
import still from "../../public/images/lens-still.avif";
import stillWebp from "../../public/images/lens-still.webp";
import tall from "../../public/images/lens-still-tall.avif";
import tallWebp from "../../public/images/lens-still-tall.webp";

// three.js arrives in its own file, after the page is up. Until then the still stands in.
const LensScene = dynamic(() => import("./LensScene"), { ssr: false });

/** Views this narrow get the square crop of the still, as in globals.css. */
const TALL = "(max-aspect-ratio: 19/20)";

export function Hero() {
  const reduced = useCalm();
  const openFilm = useFilm();
  const filmOpen = useFilmOpen();
  const track = useRef<HTMLElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<"3d" | "still">("3d");
  const [ready, setReady] = useState(false);

  // Without the pass through the lens, the hero is a single screen.
  const isStatic = reduced || mode === "still";

  // Falling back to the still shortens the page, so take a linked visitor to their section again.
  useEffect(() => {
    if (mode === "still" && window.location.hash.length > 1) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [mode]);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => heroProgress.set(isStatic ? (window.scrollY > window.innerHeight * 0.7 ? 1 : 0) : p));
  useEffect(() => {
    const onScroll = () => {
      if (isStatic) heroProgress.set(window.scrollY > window.innerHeight * 0.7 ? 1 : 0);
    };
    if (!isStatic) heroProgress.set(scrollYProgress.get());
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isStatic, scrollYProgress]);

  const hud = useTransform(heroProgress, [0, 0.12], [1, 0]);
  // Matches the light at the end of the barrel, in case the browser drops part of the canvas.
  const arrived = useTransform(heroProgress, [0.84, 0.86], [0, 1]);
  // If someone scrolls before the 3D is ready, the still moves closer in its place.
  const nearer = useTransform(heroProgress, (p) => Math.exp(p * 3.4));
  const hudEvents = useTransform(heroProgress, (p) => (p > 0.1 ? "none" : "auto"));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary || (e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY };
    orbit.held = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) {
      orbit.yaw += (e.clientX - drag.current.x) * 0.008;
      orbit.pitch = clamp(orbit.pitch + (e.clientY - drag.current.y) * 0.006, -0.9, 0.7);
      drag.current = { x: e.clientX, y: e.clientY };
    } else if (e.pointerType === "mouse") {
      orbit.px = (e.clientX / window.innerWidth) * 2 - 1;
      orbit.py = (e.clientY / window.innerHeight) * 2 - 1;
    }
    window.dispatchEvent(new Event("lens:wake"));
  };
  const up = () => {
    drag.current = null;
    orbit.held = false;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 0.25;
    if (e.key === "ArrowLeft") orbit.yaw -= step;
    else if (e.key === "ArrowRight") orbit.yaw += step;
    else return;
    e.preventDefault();
    window.dispatchEvent(new Event("lens:wake"));
  };

  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => setMode("still"), []);

  return (
    <section id="top" ref={track} className="hero-track relative" data-static={isStatic}>
      {/* React moves these to the head, so the still is asked for before any script. */}
      <link rel="preload" as="image" type="image/avif" href={tall.src} media={TALL} fetchPriority="high" />
      <link rel="preload" as="image" type="image/avif" href={still.src} media={`not all and ${TALL}`} fetchPriority="high" />
      <div
        className="stage-light sticky top-0 h-svh cursor-grab touch-pan-y touch-pinch-zoom overflow-hidden select-none active:cursor-grabbing focus-visible:shadow-[inset_0_0_0_4px_#153817]"
        tabIndex={0}
        role="group"
        aria-label="3D cinema lens. Drag, or use the left and right arrow keys, to turn it."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <h1 ref={word} className="hero-word absolute inset-x-0 top-[27%] -translate-y-1/2 landscape:top-[41.2%] landscape:translate-x-[2vw] text-center font-semibold whitespace-nowrap">AYJAY</h1>

        <m.div aria-hidden className="lens-still pointer-events-none absolute inset-0" data-covered={ready && mode === "3d"} style={{ scale: isStatic ? 1 : nearer }}>
          <picture>
            <source media={TALL} type="image/avif" srcSet={tall.src} />
            <source media={TALL} type="image/webp" srcSet={tallWebp.src} />
            <source type="image/avif" srcSet={still.src} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={stillWebp.src} alt="" width={1600} height={900} fetchPriority="high" decoding="async" draggable={false} />
          </picture>
        </m.div>

        {!isStatic && <m.div aria-hidden style={{ opacity: arrived }} className="absolute inset-0 bg-offwhite" />}

        {mode === "3d" && (
          <SceneBoundary onError={onLost}>
            <div className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden>
              <LensScene word={word} reduced={reduced} hold={filmOpen} onReady={onReady} onLost={onLost} />
            </div>
          </SceneBoundary>
        )}

        {isStatic && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-linear-to-t from-mint to-transparent" />}

        <m.div style={{ opacity: hud, pointerEvents: hudEvents }} className="absolute inset-x-0 bottom-0 grid grid-cols-[1fr_auto] items-end gap-4 px-5 pb-6 text-ink/85 md:grid-cols-[1fr_auto_1fr] md:px-12 md:pb-10">
          <div className="fps-plate w-[193px] self-end md:mb-[17px]">
            <Image src={figure} alt="Ayjay's avatar, a white-haired figure in a green jacket" sizes="96px" loading="eager" />
            <span className="ml-[90px] flex flex-1 items-center gap-2.5 border-l-[1.5px] border-[rgb(255_255_255/0.72)] pl-[17px] md:text-lg">
              <span className="live-dot" aria-hidden />
              24fps
            </span>
          </div>
          <p className="col-span-2 row-start-1 flex min-h-7 items-center justify-center gap-3.5 md:col-span-1 md:col-start-2 md:text-[19px]">
            {mode !== "still" && (
              <>
                <span aria-hidden className="mr-1 size-3 rounded-full bg-[#93c9ab] md:mr-2.5 md:size-3.5" />
                Drag to orbit
                {!reduced && (
                  <>
                    <span aria-hidden className="size-1.5 rounded-full bg-current" />
                    Scroll through lens
                  </>
                )}
              </>
            )}
          </p>
          <div className="justify-self-end">
            <Magnetic>
              <button type="button" onClick={() => openFilm({ title: "Showreel", src: site.reel })} className="group flex flex-col items-center gap-2.5 rounded-2xl">
                <span className="btn reel-disc fx-shine size-[72px] p-0 md:size-[86px]"><span><Play className="ml-1 size-8 md:size-9" /></span></span>
                <span className="md:text-xl">Play Reel</span>
              </button>
            </Magnetic>
          </div>
        </m.div>
      </div>
    </section>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** If the scene throws, the still takes over and the page keeps working. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
