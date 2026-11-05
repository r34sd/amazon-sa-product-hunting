import type { FunnelStage } from "@/lib/dashboard";
import { Panel } from "@/components/dashboard/panel";

/** v2 "Research funnel". Shows current counts, not a historical conversion rate (PRD §6.9). */
export function ResearchFunnel({ stages }: { stages: FunnelStage[] }) {
  const saved = stages[0]?.count ?? 0;
  return (
    <Panel title="Research funnel" subtitle="Current product counts at each stage">
      <ul className="flex flex-col gap-3">
        {stages.map((s, i) => {
          const share = s.count !== null && saved ? Math.round((s.count / saved) * 100) : null;
          return (
            <li key={s.label} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="text-ink-2">
                  {s.label}
                  {i > 0 && share !== null ? (
                    <span className="ml-1.5 font-mono text-[11px] text-faint">{share}%</span>
                  ) : null}
                  {s.note ? <span className="ml-1.5 text-[11px] text-faint">· {s.note}</span> : null}
                </span>
                <span className="font-mono">{s.count ?? "—"}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-line-soft">
                {s.count !== null && saved ? (
                  <div
                    className={`h-full rounded-full anim-grow-x ${i < 2 ? (i === 0 ? "bg-ink" : "bg-ink-2") : "bg-lime"}`}
                    style={{ width: `${(s.count / saved) * 100}%`, animationDelay: `${500 + i * 120}ms` }}
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs leading-normal text-faint">
        Counts come from current product statuses and saved scenarios. Approval is tracked once review sign-off
        exists.
      </p>
    </Panel>
  );
}
