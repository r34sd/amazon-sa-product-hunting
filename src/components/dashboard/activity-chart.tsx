"use client";

import { useId, useState } from "react";

import type { ActivityWeek } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/dashboard/panel";
import { Segmented } from "@/components/dashboard/segmented";
import { useCountUp } from "@/components/dashboard/use-count-up";

type Series = "saved" | "quotes";
const RANGES = [4, 8, 12] as const;
type Range = (typeof RANGES)[number];

const W = 600;
const H = 200;
const BASE = 180;

/** v2 "Research activity": internal workspace events per week, never Amazon traffic. */
export function ActivityChart({ weeks: allWeeks }: { weeks: ActivityWeek[] }) {
  const [series, setSeries] = useState<Series>("saved");
  const [range, setRange] = useState<Range>(8);
  const [hover, setHover] = useState<number | null>(null);
  // useId can contain characters that break `url(#…)` references, so keep it to [A-Za-z0-9_-].
  const gradientId = `area${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;

  const weeks = allWeeks.slice(-range);
  const values = weeks.map((w) => w[series]);
  const total = values.reduce((a, b) => a + b, 0);
  const shownTotal = useCountUp(total);
  const max = Math.max(3, ...values);
  const pts = values.map((v, i) => [((i + 0.5) / weeks.length) * W, BASE - (v / max) * 150] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H} Z`;
  const last = pts[pts.length - 1];
  const noun = series === "saved" ? "saved" : "quotes";
  const caption = `${series === "quotes" ? "supplier quotes added" : "products saved"} in the last ${range} weeks`;
  const pct = (x: number, of: number) => `${(x / of) * 100}%`;

  return (
    <Panel
      title="Research activity"
      subtitle={<span className="font-mono text-[11px] text-faint">Internal activity · not Amazon traffic</span>}
      aside={
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="Series"
            value={series}
            onChange={(v) => {
              setSeries(v);
              setHover(null);
            }}
            options={[
              { value: "saved", label: "Saved" },
              { value: "quotes", label: "Quotes" },
            ]}
          />
          <Segmented
            label="Range"
            tone="paper"
            mono
            value={range}
            onChange={(v) => {
              setRange(v);
              setHover(null);
            }}
            options={RANGES.map((r) => ({ value: r, label: `${r}W` }))}
          />
        </div>
      }
    >
      <p className="-mt-1 flex flex-wrap items-baseline gap-2.5">
        <span className="text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
          <span aria-hidden="true">{shownTotal}</span>
          <span className="sr-only">{total}</span>
        </span>
        <span className="text-[13px] text-dim">{caption}</span>
      </p>

      <div className="relative h-[220px]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b7e44b" stopOpacity="0.28" />
              <stop offset="1" stopColor="#b7e44b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="30" x2={W} y2="30" stroke="#232526" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          <line x1="0" y1="105" x2={W} y2="105" stroke="#232526" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          <line x1="0" y1={BASE} x2={W} y2={BASE} stroke="#282a2b" vectorEffect="non-scaling-stroke" />
          <path
            d={area}
            fill={`url(#${gradientId})`}
            className="[animation:phFadeIn_900ms_ease_700ms_both] [transition:d_500ms_cubic-bezier(.2,.8,.2,1)]"
          />
          <path
            d={line}
            fill="none"
            stroke="#b7e44b"
            strokeWidth={2.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="[animation:phReveal_1300ms_cubic-bezier(.6,0,.2,1)_250ms_both] [transition:d_500ms_cubic-bezier(.2,.8,.2,1)]"
          />
        </svg>

        {/* beacon on the latest week */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -mt-[5px] -ml-[5px] size-2.5 transition-[left,top] duration-500 [animation:phFadeIn_300ms_ease_1500ms_both]"
          style={{ left: pct(last[0], W), top: pct(last[1], H) }}
        >
          <div className="absolute inset-0 rounded-full bg-lime [animation:phBeacon_1.8s_ease-out_1600ms_infinite]" />
          <div className="absolute inset-0 rounded-full bg-lime shadow-[0_0_12px_rgba(183,228,75,.8)]" />
        </div>

        {hover !== null ? (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-5 w-px bg-line-strong"
              style={{ left: pct(pts[hover][0], W) }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -mt-1.5 -ml-1.5 size-3 rounded-full bg-lime shadow-[0_0_0_4px_rgba(183,228,75,.2)]"
              style={{ left: pct(pts[hover][0], W), top: pct(pts[hover][1], H) }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-10 rounded-[10px] bg-paper px-3 py-2 text-xs whitespace-nowrap text-on-lime shadow-[0_8px_24px_rgba(0,0,0,.4)]"
              style={{
                left: pct(pts[hover][0], W),
                top: `calc(${pct(pts[hover][1], H)} - 14px)`,
                // Keep edge tooltips inside the panel.
                translate: `${hover === 0 ? "-12px" : hover === weeks.length - 1 ? "calc(-100% + 12px)" : "-50%"} -100%`,
              }}
            >
              <div className="font-semibold">
                {values[hover]} {noun}
              </div>
              <div className="text-[#55595c]">Week of {weeks[hover].label}</div>
            </div>
          </>
        ) : null}

        {/* hover / focus targets with week labels */}
        <ul aria-label={`Weekly ${noun}`} className="absolute inset-0 flex">
          {weeks.map((w, i) => (
            <li
              key={w.weekStart}
              tabIndex={0}
              aria-label={`Week of ${w.label}: ${values[i]} ${noun}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="flex flex-1 cursor-crosshair items-end justify-center rounded-md focus-visible:outline-offset-[-2px]"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "translate-y-[18px] font-mono text-[11px] text-faint",
                  // On phones, label every other week once labels would collide; the newest week stays labelled.
                  weeks.length > 4 && (weeks.length - 1 - i) % 2 === 1 && "max-sm:invisible",
                )}
              >
                {w.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="h-2" />
    </Panel>
  );
}
