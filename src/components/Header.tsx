"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Close, Menu, Play } from "./Icons";
import { Magnetic } from "./Magnetic";
import portrait from "../../public/images/ayjay-portrait.webp";

const links = [["about", "/#about"], ["work", "/#work"], ["projects", "/#projects"], ["contact", "/#contact"]] as const;

/** Clear over the hero, frosted once the page moves. */
export function Header({ overHero = false }: { overHero?: boolean }) {
  const [solid, setSolid] = useState(!overHero);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!overHero) return;
    const check = () => setSolid(window.scrollY > 24); // React skips the render while this stays the same
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [overHero]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <header className="bar first-screen" data-solid={solid || open || undefined}>
      <nav aria-label="Main" className="bar-row">
        <Link href="/#top" className="bar-name" onClick={() => setOpen(false)}>
          <Image src={portrait} alt="" sizes="40px" loading="eager" unoptimized />
          ayjay
        </Link>
        <ul id="bar-links" className="bar-links" data-open={open || undefined}>
          {links.map(([name, href]) => <li key={name}><Link href={href} onClick={() => setOpen(false)}>{name}</Link></li>)}
        </ul>
        <div className="bar-end">
          <Magnetic strength={0.18}>
            <Link href="/#contact" className="talk" onClick={() => setOpen(false)}>
              <span aria-hidden className="talk-dot"><Play /></span>
              let&rsquo;s talk
            </Link>
          </Magnetic>
          <button type="button" className="bar-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="bar-links" onClick={() => setOpen(!open)}>
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>
    </header>
  );
}
