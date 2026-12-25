import { programs, resources } from "@/data/resources";
import { site } from "@/data/site";
import { ArrowOut } from "./Icons";

/** Guides Ayjay has published, then the creator programs behind the next ones. */
export function Guides() {
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {resources.map((r) => (
          <li key={r.href} className={r.lead ? "md:col-span-2" : ""}>
            <a href={r.href} target="_blank" rel="noopener noreferrer" className={`guide fx-out ${r.lead ? "guide-lead" : "frost"}`}>
              <span className={`max-w-[15ch] font-display leading-[1.08] font-bold tracking-[-0.03em] ${r.lead ? "text-[34px] md:text-[46px]" : "text-[26px]"}`}>{r.title}</span>
              <span className={`font-mono text-[13px] ${r.lead ? "text-mint" : "text-olive"}`}>{r.meta.join(" · ")}</span>
              <span className="mt-auto flex items-center gap-2 pt-10 text-[17px] font-semibold">{r.cta} <ArrowOut /></span>
            </a>
          </li>
        ))}
      </ul>
      <h3 className="mt-12 text-[27px] font-bold tracking-[-0.03em] text-ink md:mt-16">Creator programs, joined December 2026</h3>
      <ul className="programs">
        {programs.map((p) => (
          <li key={p.name}>
            <a href={site.x} target="_blank" rel="noopener noreferrer" className="fx-out flex h-full flex-col p-6">
              <span className="font-display text-[23px] leading-tight font-bold tracking-[-0.02em] text-ink">{p.name}</span>
              <span className="mt-1 text-[17px] text-olive">{p.program}</span>
              <span className="mt-auto flex items-center gap-1.5 pt-8 font-mono text-[13px] text-forest">Follow on X <ArrowOut className="size-3.5" /></span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
