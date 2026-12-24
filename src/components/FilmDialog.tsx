"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "./Badge";
import { ArrowOut, Close } from "./Icons";
import type { Label } from "@/data/projects";
import { site } from "@/data/site";

export type Film = {
  title: string;
  src?: string | null;
  poster?: string;
  portrait?: boolean;
  label?: Label;
  facts?: string;
  tweetUrl?: string;
};

/** Full-screen player. The native dialog handles Escape, focus trapping and focus return. */
export function FilmDialog({ film, onClose }: { film: Film; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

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
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
          <h2 className="min-w-0 truncate font-display text-lg font-medium">{film.title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn -mr-3 w-11 shrink-0 px-0">
            <Close />
          </button>
        </div>
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)] place-items-center px-4 md:px-8">
          {film.src && !failed ? (
            <video
              className={`max-h-full bg-ink object-contain ${film.portrait ? "aspect-3/4 h-full max-w-full" : "aspect-video w-full max-w-[1600px]"}`}
              src={film.src}
              poster={film.poster}
              controls
              autoPlay
              playsInline
              onError={() => setFailed(true)}
            />
          ) : (
            <div className="flex max-w-md flex-col items-center gap-6 text-center">
              <p className="text-lg text-pretty">{failed ? "This film did not load here. You can still watch it on X." : "This film is being prepared for the site."}</p>
              <a className="btn fx-shine btn-primary ring-1 ring-mint/40" href={film.tweetUrl ?? site.socials[0].href} target="_blank" rel="noopener noreferrer">
                <span>{film.tweetUrl ? "Watch on X" : "See more on X"}</span>
              </a>
            </div>
          )}
        </div>
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 md:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {film.label && <Badge label={film.label} />}
            {film.facts && <p className="font-mono text-sm text-cream tabular-nums">{film.facts}</p>}
          </div>
          {film.tweetUrl && !failed && (
            <a href={film.tweetUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1.5 text-[15px] text-mint underline-offset-4 hover:underline focus-visible:shadow-[0_0_0_2px_#aee6c8]">
              Watch on X <ArrowOut />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
