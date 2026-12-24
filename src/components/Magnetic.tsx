"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { SPRING } from "@/lib/hero";
import { useCalm } from "@/lib/useCalm";

/** Leans toward the pointer. 0.28 is the Kinetics magnet strength from the brief. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const reduced = useCalm();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, SPRING);
  const y = useSpring(ty, SPRING);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    tx.set((e.clientX - box.left - box.width / 2) * strength);
    ty.set((e.clientY - box.top - box.height / 2) * strength);
  };
  const reset = () => {
    tx.set(0);
    ty.set(0);
  };

  // The outer box stays still so the pull is measured from a fixed centre.
  return (
    <div onPointerMove={move} onPointerLeave={reset} className="-m-4 p-4">
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
}
