import { useId } from "react";

import { cn } from "@/lib/utils";

/** Dark rounded card used by every dashboard section (v2). */
export function Panel({
  title,
  subtitle,
  aside,
  className,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-panel p-5 anim-in", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={id} className="font-semibold">
            {title}
          </h2>
          {subtitle ? <div className="text-xs text-dim">{subtitle}</div> : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Small mono pill, e.g. "Estimated" or "Sample". */
export function Tag({ tone = "amber", children }: { tone?: "amber" | "neutral"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-full px-2 font-mono text-[11px] whitespace-nowrap",
        tone === "amber" ? "bg-amber/14 text-amber" : "bg-line-soft text-ink-2",
      )}
    >
      {children}
    </span>
  );
}
