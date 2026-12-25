"use client";

import { useEffect, useRef } from "react";
import { startLiquid } from "@/lib/liquid";
import type { Shape } from "@/lib/seam";
import { useCalm } from "@/lib/useCalm";
import { MembraneDrawing } from "./Seam";

/** A liquid boundary between two chapters of the page. `fill` is the colour the next one starts with. */
export function Membrane({ shape, fill = "#fcfff4" }: { shape: Exclude<Shape, "wide" | "tall">; fill?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => (calm ? undefined : startLiquid(box.current!, shape)), [calm, shape]);

  return (
    <div className={`membrane membrane-${shape}`} aria-hidden>
      <div ref={box} className="membrane-box"><MembraneDrawing shape={shape} fill={fill} /></div>
    </div>
  );
}
