"use client";

import { domMin, LazyMotion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { FilmDialog, type Film } from "./FilmDialog";

const FilmContext = createContext<(film: Film) => void>(() => {});
const FilmOpenContext = createContext(false);
export const useFilm = () => useContext(FilmContext);
/** True while a film covers the page, so what is behind it can rest. */
export const useFilmOpen = () => useContext(FilmOpenContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const [film, setFilm] = useState<Film | null>(null);

  useEffect(() => {
    document.documentElement.style.overflow = film ? "hidden" : "";
  }, [film]);

  const close = useCallback(() => setFilm(null), []);

  // domMin: motion only writes values into styles here. Use m.div, not motion.div, to keep the rest out.
  return (
    <LazyMotion features={domMin} strict>
      <FilmContext value={setFilm}>
        <FilmOpenContext value={film !== null}>{children}</FilmOpenContext>
        {film && <FilmDialog film={film} onClose={close} />}
      </FilmContext>
    </LazyMotion>
  );
}
