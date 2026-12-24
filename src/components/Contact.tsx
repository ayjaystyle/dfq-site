"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { ArrowRight, Check, Copy } from "./Icons";

export function Contact() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };

  return (
    <footer id="contact" aria-labelledby="contact-title" className="px-3 pb-3 md:px-6 md:pb-6">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-10 rounded-[28px] bg-deep p-6 text-offwhite md:flex-row md:items-end md:justify-between md:rounded-[36px] md:p-14">
        <div>
          <h2 id="contact-title" className="text-[40px] leading-none font-medium tracking-tight md:text-7xl">Start a project</h2>
          <div className="mt-8 flex flex-col items-start gap-x-6 gap-y-2 md:mt-10 md:flex-row md:items-center">
            <button type="button" onClick={copy} className="btn min-h-14 max-w-full bg-mint px-6 text-ink focus-visible:shadow-[0_0_0_2px_#0d250f,0_0_0_4px_#fcfff4] md:px-8 md:text-lg">
              <span className="grid">
                {/* Both labels share one cell so the pill keeps its width. */}
                <span className={`col-start-1 row-start-1 ${state === "idle" ? "" : "invisible"}`}>{site.email}</span>
                <span aria-hidden className={`col-start-1 row-start-1 ${state === "idle" ? "invisible" : ""}`}>{state === "failed" ? "Copy blocked, use email" : "Email copied"}</span>
              </span>
              {state === "copied" ? <Check /> : <Copy />}
            </button>
            <a href={`mailto:${site.email}`} className="fx-arrow min-h-11 px-1 font-medium text-mint focus-visible:shadow-[0_0_0_2px_#aee6c8]">
              Write an email <ArrowRight />
            </a>
            <span role="status" className="sr-only">{state === "copied" ? "Email address copied" : state === "failed" ? "Could not copy the address" : ""}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 md:flex-col md:items-end">
          <Image src="/images/ayjay-pfp.png" alt="Ayjay's avatar" width={96} height={96} className="size-16 rounded-full ring-[1.5px] ring-mint md:size-24" />
          <div className="md:text-right">
            <p className="font-medium">{site.handle}</p>
            <ul className="-ml-2 flex md:-mr-2 md:ml-0">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="flex min-h-11 min-w-11 items-center justify-center px-2 text-offwhite underline-offset-4 hover:text-mint hover:underline focus-visible:shadow-[0_0_0_2px_#aee6c8]">{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
