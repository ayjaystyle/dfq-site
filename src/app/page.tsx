import { About } from "@/components/About";
import { Brands } from "@/components/Brands";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Numbers } from "@/components/Numbers";
import { Partner } from "@/components/Partner";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Header overHero />
      <main>
        <Hero />
        <div className="flow">
          <svg aria-hidden className="flow-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" stroke="#153817">
            {[0, 26, 54, 84, 118].map((x, i) => (
              <path key={x} transform={`translate(${-x} 0)`} strokeOpacity={0.2 - i * 0.034} vectorEffect="non-scaling-stroke" d="M930 0C1010 60 1010 110 860 165S520 250 640 330s330 60 330 150-560 90-600 190 420 70 470 160-130 130-90 170" />
            ))}
          </svg>
          <About />
          <Services />
          <Brands />
          <Numbers />
          <Work />
          <Partner />
        </div>
        <Contact />
      </main>
    </>
  );
}
