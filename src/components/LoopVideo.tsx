"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";

/** Muted preview. Shows the poster, and downloads the loop only once it has to play. */
export function LoopVideo({ project, playing, className }: { project: Project; playing: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return <video ref={ref} className={className} src={project.loop} poster={project.poster} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />;
}
