"use client";

import { useEffect, useId, useRef } from "react";
import { startCardEdge } from "@/lib/cardEdge";
import { useCalm } from "@/lib/useCalm";

/**
 * Put it first inside a card with the class `liquid`: the card's rim then bends under the pointer.
 * With `behind`, the card keeps its own shape and only the mint and Deep Forest layers move behind it.
 */
export function LiquidEdge({ behind = false }: { behind?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const calm = useCalm();
  const id = useId();
  useEffect(() => (calm ? undefined : startCardEdge(svg.current!)), [calm]);

  return (
    <svg ref={svg} aria-hidden className="rim">
      <path data-rim="halo" fill="#0d250f" />
      <path data-rim="halo" fill="#aee6c8" />
      {!behind && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0.75" y2="1">
              <stop offset="0" stopColor="#dff5e5" />
              <stop offset="0.6" stopColor="#fafff4" />
              <stop offset="1" stopColor="#e4f7e9" />
            </linearGradient>
          </defs>
          <path data-rim="front" fill={`url(#${id})`} stroke="#d6cdb9" />
        </>
      )}
    </svg>
  );
}
