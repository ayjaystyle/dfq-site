"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FilmDialog, type Film } from "./FilmDialog";
import { useCalm } from "@/lib/useCalm";

const FilmContext = createContext<(film: Film) => void>(() => {});
export const useFilm = () => useContext(FilmContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const reduced = useCalm();
  const lenis = useRef<Lenis | null>(null);
  const [film, setFilm] = useState<Film | null>(null);

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    lenis.current = instance;
    return () => {
      instance.destroy();
      lenis.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (film) lenis.current?.stop();
    else lenis.current?.start();
    document.documentElement.style.overflow = film ? "hidden" : "";
  }, [film]);

  const close = useCallback(() => setFilm(null), []);

  return (
    <MotionConfig reducedMotion="user">
      <FilmContext value={setFilm}>
        {children}
        {film && <FilmDialog film={film} onClose={close} />}
      </FilmContext>
    </MotionConfig>
  );
}
