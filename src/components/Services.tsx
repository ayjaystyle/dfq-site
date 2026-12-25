import { LiquidEdge } from "./LiquidEdge";
import { Title } from "./Title";

/* The hero's seam, bent a different way for each service. */
const services = [
  { name: "Brand Films & Promos", text: "Short films and promos that show what a product does and why it matters.", curve: "M2 34C40 34 44 6 74 6s34 28 72 28" },
  { name: "AI Video Production", text: "Scenes, characters and worlds made with AI, then cut like live action.", curve: "M2 20c12 0 12-14 24-14s12 28 24 28 12-28 24-28 12 28 24 28 12-28 24-28 12 14 24 14" },
  { name: "Motion Graphics", text: "Interfaces, type and data in motion, for launches, explainers and walkthroughs.", curve: "M2 34h34V20h38V6h72" },
  { name: "Creative Direction", text: "One look and one story, held from the first idea through every shot and cut.", curve: "M2 20h50a22 14 0 1 0 44 0 22 14 0 1 0-44 0m44 0h50" },
];

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section">
      <div className="wrap">
        <Title id="services-title">What I do</Title>
        <ul className="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
          {services.map((s) => (
            <li key={s.name} className="frost liquid flex flex-col p-6 md:p-7">
              <LiquidEdge />
              <svg aria-hidden viewBox="0 0 148 40" width="148" height="40" fill="none" stroke="#153817" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.curve} /></svg>
              <h3 className="mt-10 text-[23px] leading-[1.15] font-bold tracking-[-0.025em] text-ink xl:mt-16">{s.name}</h3>
              <p className="mt-2.5 text-[17px] leading-normal text-olive">{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
