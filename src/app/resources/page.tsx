import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Contours } from "@/components/Contours";
import { Guides } from "@/components/Guides";
import { Header } from "@/components/Header";
import { Membrane } from "@/components/Membrane";
import { Title } from "@/components/Title";

export const metadata: Metadata = {
  title: "Guides and carousels",
  description: "Ayjay's AI film pipeline skill, free credits guide and film breakdown.",
};

export default function ResourcesPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-svh flex-col">
        <div className="chapter chapter-two grow pt-18">
          <Contours turned />
          <section aria-labelledby="guides-title" className="section">
            <div className="wrap">
              <Title id="guides-title" as="h1">Guides &amp; Carousels</Title>
              <Guides />
            </div>
          </section>
        </div>
        <Membrane shape="ending" />
        <Contact />
      </main>
    </>
  );
}
