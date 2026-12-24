import { Brands } from "@/components/Brands";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Resources } from "@/components/Resources";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Header overHero />
      <main>
        <Hero />
        <Work />
        <div className="resources-light">
          <Resources />
          <Brands />
          <Contact />
        </div>
      </main>
    </>
  );
}
