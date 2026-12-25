import { resources } from "@/data/resources";
import { ArrowOut } from "./Icons";

/** Guides and breakdowns Ayjay has published. */
export function Guides() {
  return (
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
  );
}
