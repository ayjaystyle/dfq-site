"use client";

import { motion, useMotionValueEvent, useTransform } from "motion/react";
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
    <motion.header
      style={overHero ? { opacity } : undefined}
      className={`fixed inset-x-0 top-0 z-40 focus-within:opacity-100! ${solid ? "bg-offwhite" : ""} ${away ? "pointer-events-none" : ""}`}
    >
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-[1680px] items-center justify-between px-5 md:px-10">
        <Link href="/#top" className="flex min-h-11 items-center font-display text-[26px] font-semibold tracking-tight text-forest">
          AYJAY
        </Link>
        <div className="flex items-center gap-2 md:gap-6">
          <Link href="/#work" className="hidden min-h-11 items-center px-2 font-medium underline-offset-8 hover:underline sm:flex">Work</Link>
          <Link href="/#resources" className="hidden min-h-11 items-center px-2 font-medium underline-offset-8 hover:underline sm:flex">Resources</Link>
          <Link href="/#contact" className="btn btn-primary fx-tilt"><span>Contact</span></Link>
        </div>
      </nav>
    </motion.header>
  );
}
