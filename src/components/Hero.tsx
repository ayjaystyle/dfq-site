"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { site } from "@/data/site";
import { startLiquid } from "@/lib/liquid";
import type { Dir } from "@/lib/seam";
import { useCalm } from "@/lib/useCalm";
import { Mail, Telegram, X } from "./Icons";
import { Roles } from "./Roles";
import { Seam } from "./Seam";
import art from "../../public/images/ayjay-domain.avif";
import artWebp from "../../public/images/ayjay-domain.webp";
import portrait from "../../public/images/ayjay-portrait.webp";

const icons = { X, Telegram, Email: Mail };

export function Hero() {
  const calm = useCalm();
  const hero = useRef<HTMLElement>(null);

  // Everything is on screen from the server HTML. This only brings the seam to life.
  useEffect(() => {
    if (calm) return;
    const root = hero.current!;
    const query = window.matchMedia("(min-width: 1000px) and (min-aspect-ratio: 1/1)"); // as in globals.css
    let stop = () => {};
    const run = () => {
      stop();
      const dir: Dir = query.matches ? "wide" : "tall";
      stop = startLiquid({
        hero: root,
        box: root.querySelector<HTMLElement>(`.seam-${dir}`)!,
        dir,
        readout: root.querySelector<HTMLElement>("[data-readout]"),
        onBend: () => root.toggleAttribute("data-bent", true),
      });
    };
    run();
    query.addEventListener("change", run);
    return () => {
      query.removeEventListener("change", run);
      stop();
    };
  }, [calm]);

  return (
    <section id="top" ref={hero} className="hero first-screen" aria-labelledby="hero-title">
      <div className="hero-copy">
        <Image src={portrait} alt="Ayjay's avatar: white hair, green jacket, in profile" sizes="160px" loading="eager" unoptimized className="hero-pfp" />
        <p className="hero-eyebrow"><span aria-hidden className="hero-rule" />creative director · ai video + motion graphics</p>
        <h1 id="hero-title" className="hero-title">Ayjay<span className="hero-dot">.</span></h1>
        <Roles />
        <p className="hero-intro">Promos and brand films for AI products, directed from the first frame to the final cut.</p>
        <ul className="hero-links">
          {site.links.map(({ label, handle, href }) => {
            const Icon = icons[label];
            return (
              <li key={label}>
                <a href={href} className={`pill ${label === "X" ? "pill-dark" : "pill-light"}`} {...(label !== "Email" && { target: "_blank", rel: "noopener noreferrer" })}>
                  <Icon />
                  <span>{label === "Email" ? "Email" : <>{label} · {handle}</>}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="domain" aria-hidden>
        <div className="domain-ground">
          <svg className="domain-rings" viewBox="0 0 1000 1000" fill="none" stroke="#aee6c8">
            {[190, 300, 410, 499].map((r, i) => <circle key={r} cx="500" cy="500" r={r} strokeOpacity={0.2 - i * 0.035} vectorEffect="non-scaling-stroke" />)}
          </svg>
          <picture>
            <source type="image/avif" srcSet={art.src} />
            <img src={artWebp.src} alt="" width={1002} height={1300} fetchPriority="high" decoding="async" draggable={false} className="domain-art" />
          </picture>
          <p className="domain-mark">DOMAIN 01 // AYJAY · <span data-readout>X 0812 Y 0470</span></p>
        </div>
        <Seam dir="wide" />
        <Seam dir="tall" />
        <p className="domain-hint"><span className="hero-rule" /><span className="hint-move">move to bend the domain</span><span className="hint-touch">touch to bend the domain</span></p>
      </div>

      <div aria-hidden className="hero-grid" />
      <div aria-hidden className="hero-corners"><i /><i /><i /><i /></div>
      <p aria-hidden className="hero-scroll">SCROLL <span className="hero-rule" /></p>
    </section>
  );
}
