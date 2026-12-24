import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Resources } from "@/components/Resources";

export const metadata: Metadata = {
  title: "Resources",
  description: "Ayjay's AI film pipeline skill, free credits guide and film breakdowns.",
};

export default function ResourcesPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-svh flex-col">
        <div className="resources-light grow pt-18">
          <Resources as="h1" />
        </div>
        <Contact />
      </main>
    </>
  );
}
