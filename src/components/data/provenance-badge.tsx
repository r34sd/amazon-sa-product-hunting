import type { Provenance } from "@/lib/domain";
import { cn } from "@/lib/utils";

const STYLES: Record<Provenance, { label: string; className: string }> = {
  VERIFIED: { label: "Verified", className: "bg-lime/14 text-lime" },
  USER_ENTERED: { label: "User entered", className: "bg-[#232628] text-ink-2" },
  ESTIMATED: { label: "Estimated", className: "bg-amber/14 text-amber" },
  MISSING: { label: "Missing", className: "bg-danger/12 text-danger" },
  STALE: { label: "Stale", className: "bg-amber/8 text-stale" },
};

export function provenanceLabel(p: Provenance): string {
  return STYLES[p].label;
}

/** Small pill showing where a value came from (PRD §6.4). */
export function ProvenanceBadge({ provenance, className }: { provenance: Provenance; className?: string }) {
  const s = STYLES[provenance];
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-[7px] font-mono text-[10px] whitespace-nowrap",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
