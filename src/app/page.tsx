import { About } from "@/components/About";
import { Brands } from "@/components/Brands";
import { Contact } from "@/components/Contact";
import { Contours } from "@/components/Contours";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Membrane } from "@/components/Membrane";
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
        <div className="chapter chapter-one">
          <Membrane shape="about" fill="#e6f8ea" />
          <Contours />
          <About />
          <Services />
          <Brands />
          <Numbers />
        </div>
        <Membrane shape="work" />
        <div className="chapter chapter-two">
          <Contours turned />
          <Work />
          <Partner />
        </div>
        <Membrane shape="ending" />
        <Contact />
      </main>
    </>
  );
}
