import { LiquidEdge } from "./LiquidEdge";
import { Title } from "./Title";

const ways = [
  { name: "Launch Campaigns", text: "A lead film for launch day, plus the shorter cuts that carry it across the feed.", fits: "New products and big releases" },
  { name: "Product Promos & Ads", text: "One tight film that shows the product working and gives people a reason to try it.", fits: "Features, demos and paid ads" },
  { name: "Retainer / Ambassador Content", text: "New films and posts every month, in a style people learn to recognise as yours.", fits: "Brands that post all year" },
];

export function Partner() {
  return (
    <section id="partner" aria-labelledby="partner-title" className="section">
      <div className="wrap">
        <Title id="partner-title">How brands work with me</Title>
        <ul className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          {ways.map((w) => (
            <li key={w.name} className="frost liquid flex flex-col p-7 md:p-9">
              <LiquidEdge />
              <h3 className="max-w-[13ch] text-[29px] leading-[1.08] font-bold tracking-[-0.03em] text-ink">{w.name}</h3>
              <p className="mt-4 text-lg leading-normal text-olive">{w.text}</p>
              <p className="mt-auto pt-8 font-mono text-[13px] text-forest">{w.fits}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
