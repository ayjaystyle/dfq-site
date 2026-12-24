"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { useFilmOpen } from "./Providers";

/**
 * Muted preview. The poster loads once the video is within a screen of the view, and the
 * loop only once it has to play. It stops when it leaves the view or a film covers it.
 */
export function LoopVideo({ project, playing, className }: { project: Project; playing: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const covered = useFilmOpen();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current!;
    if (!playing || covered) {
      video.pause();
      return;
    }
    let inView = false;
    const update = () => {
      if (inView) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [playing, covered]);

  return <video ref={ref} className={className} src={project.loop} poster={near ? project.poster : undefined} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />;
}
