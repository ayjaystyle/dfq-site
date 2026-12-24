"use client";

import { useEffect, useRef } from "react";
import { Close } from "./Icons";
import { site } from "@/data/site";

export type Film = { title: string; src?: string | null; poster?: string };

/** Full-screen player. The native dialog handles Escape, focus trapping and focus return. */
export function FilmDialog({ film, onClose }: { film: Film; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="film"
      aria-label={film.title}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="grid h-full grid-rows-[auto_1fr]">
        <div className="flex items-center justify-between px-4 py-3 md:px-8">
          <h2 className="font-display text-lg font-medium">{film.title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn -mr-3 w-11 px-0">
            <Close />
          </button>
        </div>
        <div className="grid min-h-0 place-items-center px-4 pb-6 md:px-8">
          {film.src ? (
            <video
              className="aspect-video max-h-full w-full max-w-[1600px] bg-ink object-contain"
              src={film.src}
              poster={film.poster}
              controls
              autoPlay
              playsInline
            />
          ) : (
            <div className="flex max-w-md flex-col items-center gap-6 text-center">
              <p className="text-lg text-pretty">This film is being prepared for the site.</p>
              <a className="btn fx-shine btn-primary ring-1 ring-mint/40" href={site.socials[0].href} target="_blank" rel="noreferrer">
                <span>See more on X</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
