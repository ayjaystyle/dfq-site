"use client";

import { useMotionValueEvent, useTransform } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useState } from "react";
import { heroProgress } from "@/lib/hero";

/** Over the hero the bar is clear, leaves during the pass through the lens, and returns solid. */
export function Header({ overHero = false }: { overHero?: boolean }) {
  const opacity = useTransform(heroProgress, [0, 0.12, 0.2, 0.93, 1], [1, 1, 0, 0, 1]);
  const [solid, setSolid] = useState(!overHero);
  const [away, setAway] = useState(false);

  useMotionValueEvent(heroProgress, "change", (p) => {
    if (!overHero) return;
    setSolid(p > 0.92);
    setAway(p > 0.2 && p < 0.93);
  });

  return (
    <m.header
      style={overHero ? { opacity } : undefined}
      className={`fixed inset-x-0 top-0 z-40 focus-within:opacity-100! ${solid ? "bg-offwhite" : ""} ${away ? "pointer-events-none" : ""}`}
    >
      <nav aria-label="Main" className={`mx-auto flex h-18 max-w-[1680px] items-center justify-between px-5 ${solid ? "md:px-10" : "md:translate-y-5 md:px-12"}`}>
        <Link href="/#top" className="flex min-h-11 items-center font-sans text-[28px] font-bold tracking-[0.1em] text-deep md:text-[46px] md:tracking-[0.13em]">
          AYJAY
        </Link>
        <div className="flex items-center gap-2 md:gap-7">
          <Link href="/#work" className="hidden min-h-11 items-center px-2 text-ink underline-offset-8 hover:underline sm:flex md:text-xl">Work</Link>
          <Link href="/#resources" className="hidden min-h-11 items-center px-2 text-ink underline-offset-8 hover:underline sm:flex md:text-xl">Resources</Link>
          <Link href="/#contact" className="btn pill-streak md:min-h-[51px] md:min-w-[171px] md:text-xl md:font-normal"><span>Contact</span></Link>
        </div>
      </nav>
    </m.header>
  );
}
