import { brands } from "@/data/brands";
import { projects } from "@/data/projects";
import { programs } from "@/data/resources";
import { Title } from "./Title";

const stats = [
  { value: String(projects.length), name: "curated films", note: "Every one plays on this page" },
  { value: String(brands.length), name: "brand partners", note: "AI, crypto and creative tools" },
  { value: String(programs.length), name: "creator programs", note: "Recraft, Vivago.ai, NadouPro and Nuvvi, December 2026" },
  { value: "4K", name: "studio delivery", note: "Finished up to 3840 × 2160" },
];

export function Numbers() {
  return (
    <section id="numbers" aria-labelledby="numbers-title" className="section">
      <div className="wrap">
        <Title id="numbers-title">The numbers</Title>
        <dl className="frost stats">
          {stats.map((s) => (
            <div key={s.name}>
              <dt className="order-2 mt-3 text-lg font-semibold text-ink">{s.name}</dt>
              <dd className="font-display text-[64px] leading-none font-extrabold tracking-[-0.05em] text-forest md:text-[84px]">{s.value}</dd>
              <dd className="order-3 mt-1 text-[15px] leading-normal text-olive">{s.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
