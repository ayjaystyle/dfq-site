import type { ReactNode } from "react";

/** Section title. It ends in the same green full stop as the name in the hero. */
export function Title({ id, as: Heading = "h2", children }: { id: string; as?: "h1" | "h2"; children: ReactNode }) {
  return <Heading id={id} className="title">{children}<span className="hero-dot">.</span></Heading>;
}
