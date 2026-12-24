import type { Label } from "@/data/projects";

/** Client work sits on pale mint, personal and contest work on cream-edged off-white. */
export function Badge({ label }: { label: Label }) {
  const client = label === "Paid Partnership" || label === "Ambassador";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap ${client ? "border-pale bg-pale text-forest" : "border-cream bg-offwhite text-ink"}`}>
      {label}
    </span>
  );
}
