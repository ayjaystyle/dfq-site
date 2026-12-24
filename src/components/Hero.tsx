"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { site } from "@/data/site";
import { heroProgress, orbit } from "@/lib/hero";
import { Play } from "./Icons";
import { Magnetic } from "./Magnetic";
import { useFilm } from "./Providers";
import { useCalm } from "@/lib/useCalm";
// Imported, not linked by path, so a new version gets a new address and no cache serves the old one.
import lensStill from "../../public/images/lens-still.webp";

const LensScene = dynamic(() => import("./LensScene"), { ssr: false });

type Mode = "pending" | "3d" | "still";

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function Hero() {
  const reduced = useCalm();
  const openFilm = useFilm();
  const track = useRef<HTMLElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => setMode(hasWebGL() ? "3d" : "still"), []);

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

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hud = useTransform(heroProgress, [0, 0.12], [1, 0]);
  // Matches the light at the end of the barrel, in case the browser drops part of the canvas.
  const arrived = useTransform(heroProgress, [0.84, 0.86], [0, 1]);
  const hudEvents = useTransform(heroProgress, (p) => (p > 0.1 ? "none" : "auto"));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY };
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
      <div
        className="stage-light sticky top-0 h-svh cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing focus-visible:shadow-[inset_0_0_0_4px_#153817]"
        tabIndex={0}
        role="group"
        aria-label="3D cinema lens. Drag, or use the left and right arrow keys, to turn it."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <h1 ref={word} className="hero-word absolute inset-x-0 top-[27%] -translate-y-1/2 landscape:top-[44%] text-center font-bold whitespace-nowrap">AYJAY</h1>

        {!isStatic && <motion.div aria-hidden style={{ opacity: arrived }} className="absolute inset-0 bg-offwhite" />}

        {mode === "3d" && (
          <SceneBoundary onError={onLost}>
            <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden>
              <LensScene word={word} active={inView} reduced={reduced} onReady={onReady} onLost={onLost} />
            </div>
          </SceneBoundary>
        )}
        {mode === "still" && (
          <Image src={lensStill} alt="" fill sizes="100vw" className="pointer-events-none object-contain" />
        )}

        {isStatic && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-linear-to-t from-mint to-transparent" />}

        <motion.div style={{ opacity: hud, pointerEvents: hudEvents }} className="absolute inset-x-0 bottom-0 grid grid-cols-[1fr_auto] items-end gap-4 px-5 pb-6 md:grid-cols-3 md:px-10 md:pb-10">
          <div className="flex items-center gap-3 self-end">
            <Image src="/images/ayjay-pfp.png" alt="Ayjay's avatar" width={80} height={80} className="size-10 rounded-full ring-[1.5px] ring-silver" />
            <span className="live-dot" aria-hidden />
            <span className="font-mono text-sm tabular-nums">24fps</span>
          </div>
          <p className="col-span-2 row-start-1 text-center text-sm text-olive md:col-span-1 md:col-start-2 md:pb-2">{mode === "still" ? null : reduced ? "Drag to orbit" : "Drag to orbit · Scroll through lens"}</p>
          <div className="justify-self-end">
            <Magnetic>
              <button type="button" onClick={() => openFilm({ title: "Showreel", src: site.reel })} className="group flex flex-col items-center gap-2 rounded-2xl">
                <span className="btn btn-primary fx-shine size-16 p-0 md:size-20"><span><Play className="ml-0.5 size-5 md:size-6" /></span></span>
                <span className="text-sm font-medium">Play Reel</span>
              </button>
            </Magnetic>
          </div>
        </motion.div>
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
