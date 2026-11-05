import type { ResearchStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

const STYLES: Record<ResearchStatus, string> = {
  NEW: "bg-line-soft text-ink-2",
  RESEARCHING: "bg-amber/14 text-amber",
  SHORTLISTED: "bg-lime/14 text-lime",
  REJECTED: "bg-danger/12 text-danger",
};

/** Research status pill (PRD §6.3). */
export function StatusPill({ status, className }: { status: ResearchStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-full px-2 font-mono text-[11px] whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
