"use client";

import { FolderOpen, Package, Search, Star, type LucideIcon } from "lucide-react";

import type { Metric } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { useCountUp } from "@/components/dashboard/use-count-up";

const ICONS: Record<string, LucideIcon> = {
  saved: Package,
  researching: Search,
  shortlisted: Star,
  collections: FolderOpen,
};

function MetricCard({ metric, index }: { metric: Metric; index: number }) {
  const shown = useCountUp(metric.value);
  const Icon = ICONS[metric.key] ?? Package;
  const hi = metric.highlight;

  return (
    <li
      className={cn(
        "relative flex flex-col gap-3.5 overflow-hidden rounded-2xl border px-5 py-[18px] anim-in",
        hi ? "border-lime bg-lime text-on-lime [animation:phIn_420ms_cubic-bezier(.2,.8,.2,1)_both,phGlow_3.6s_ease-in-out_900ms_infinite]" : "border-line bg-panel",
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {hi ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent)] [animation:phSweep_3.6s_ease-in-out_900ms_infinite]"
        />
      ) : null}
      <div className="flex items-center justify-between">
        <h3 className={cn("text-xs font-medium", hi ? "text-[#2c3a10]" : "text-dim")}>{metric.label}</h3>
        <span
          aria-hidden="true"
          className={cn("grid size-8 place-items-center rounded-[10px]", hi ? "bg-on-lime/12" : "bg-line-soft")}
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
      </div>
      <p className="text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{metric.value}</span>
      </p>
      <p className={cn("text-xs", hi ? "text-[#2c3a10]" : "text-dim")}>{metric.note}</p>
    </li>
  );
}

export function MetricCards({ metrics }: { metrics: Metric[] }) {
  return (
    <ul aria-label="Research summary" className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
      {metrics.map((m, i) => (
        <MetricCard key={m.key} metric={m} index={i} />
      ))}
    </ul>
  );
}
