import Image from "next/image";
import { site } from "@/data/site";
import { LiquidEdge } from "./LiquidEdge";
import { Title } from "./Title";
import figure from "../../public/images/ayjay-figure.webp";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="wrap">
        <Title id="about-title">About</Title>
        <div className="grid gap-4 lg:grid-cols-[1.72fr_1fr] lg:gap-5">
          <div className="frost liquid flex flex-col justify-center gap-6 p-7 text-[21px] leading-[1.5] text-ink md:gap-7 md:p-12 md:text-[27px] md:leading-[1.45]">
            <LiquidEdge />
            <p>I&rsquo;m Ayjay, a creative director making brand films, product promos and motion graphics with AI.</p>
            <p>I direct and edit every piece, from the first prompt to the final cut.</p>
            <p>Launch, ad or short story, I treat it like a film.</p>
          </div>
          <div className="about-card">
            <svg aria-hidden viewBox="0 0 400 400" fill="none" stroke="#aee6c8" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
              {[90, 140, 195, 255].map((r, i) => <circle key={r} cx="215" cy="190" r={r} strokeOpacity={0.26 - i * 0.05} />)}
            </svg>
            <Image src={figure} alt="Ayjay's avatar in a green jacket with cream stripes" sizes="(min-width: 1024px) 380px, 90vw" className="about-figure" />
            <p className="absolute inset-x-6 bottom-5 flex items-baseline justify-between gap-3 text-offwhite">
              <span className="font-display text-[26px] font-extrabold tracking-[-0.03em]">Ayjay</span>
              <span className="font-mono text-[13px] text-mint">{site.handle}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
