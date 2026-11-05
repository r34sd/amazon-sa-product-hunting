"use client";

import { useState } from "react";

import type { ProfitBar } from "@/lib/dashboard";
import { formatSar, formatTenthsPct } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Panel, Tag } from "@/components/dashboard/panel";

/** v2 "Estimated product profitability" with an adjustable target-margin line. */
export function ProfitabilityChart({ bars, withoutScenario }: { bars: ProfitBar[]; withoutScenario: number }) {
  const [targetPct, setTargetPct] = useState(15);
  const [hover, setHover] = useState<string | null>(null);
  const target = targetPct * 10; // tenths
  // Vertical scale: at least 35%, rounded up to the next 5% above the best margin.
  const top = Math.max(350, Math.ceil(Math.max(0, ...bars.map((b) => b.marginTenths)) / 50) * 50);
  const meet = bars.filter((b) => b.marginTenths >= target).length;

  return (
    <Panel
      title="Estimated product profitability"
      subtitle="Per-unit margin on the sample selling price (assumed excl. VAT) from saved scenarios"
      aside={<Tag>Estimated</Tag>}
    >
      {bars.length === 0 ? (
        <p role="status" className="rounded-[10px] border border-dashed border-line p-4 text-[13px] leading-normal text-dim">
          No profit scenarios yet. Margins appear here once a product has a saved scenario. Missing scenarios are
          never shown as zero.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 text-xs text-dim">
            <label className="flex min-w-[200px] flex-1 items-center gap-2.5">
              Target margin
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={targetPct}
                onChange={(e) => setTargetPct(Number(e.target.value))}
                aria-valuetext={`${targetPct}%`}
                className="flex-1 cursor-pointer accent-lime"
              />
              <span className="min-w-[34px] text-right font-mono text-ink">{targetPct}%</span>
            </label>
            <span aria-live="polite" className="text-ink-2">
              {meet} of {bars.length} meet target
            </span>
          </div>

          {/* pt-20 leaves room for the tallest bar's tooltip inside the scroll container */}
          <div className="-mx-1 overflow-x-auto px-1 pt-20">
            <div className={cn("flex flex-col gap-2", bars.length > 5 && "min-w-[540px]")}>
              <ul
                aria-label="Estimated margin by product"
                className="relative flex h-[200px] items-end gap-3.5 border-b border-line pb-0.5"
              >
                <li
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-[1] border-t border-dashed border-lime opacity-55 transition-[bottom] duration-200"
                  style={{ bottom: `${(target / top) * 100}%` }}
                >
                  <span className="absolute -top-[18px] right-0 font-mono text-[10px] text-lime">target</span>
                </li>
                {bars.map((b, i) => {
                  const ok = b.marginTenths >= target;
                  const loss = b.marginTenths < 0;
                  const isHover = hover === b.productId;
                  const dim = hover !== null && !isHover;
                  const h = Math.max(4, (Math.max(0, b.marginTenths) / top) * 100);
                  return (
                    <li
                      key={b.productId}
                      tabIndex={0}
                      aria-label={`${b.title}: estimated margin ${formatTenthsPct(b.marginTenths)}. Price ${formatSar(b.priceSar)}, cost ${formatSar(b.costSar)}, about ${formatSar(b.profitSar)} profit per unit. ${ok ? "Meets" : "Below"} target.`}
                      onMouseEnter={() => setHover(b.productId)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(b.productId)}
                      onBlur={() => setHover(null)}
                      className={cn(
                        "relative flex h-full flex-1 flex-col items-center justify-end gap-1.5 rounded-md transition-opacity duration-200",
                        dim && "opacity-45",
                      )}
                    >
                      {isHover ? (
                        <div
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute z-[3] rounded-[10px] bg-paper px-3 py-2 text-left text-xs whitespace-nowrap text-on-lime shadow-[0_8px_24px_rgba(0,0,0,.4)] anim-in [animation-duration:160ms]",
                            i === 0 ? "left-0" : i === bars.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
                          )}
                          style={{ bottom: `calc(${h}% + 30px)` }}
                        >
                          <div className="font-semibold">{b.title}</div>
                          <div className="text-[#55595c]">
                            {formatSar(b.priceSar)} price · {formatSar(b.costSar)} cost
                          </div>
                          <div className={cn("mt-0.5 font-medium", loss ? "text-[#b3261e]" : "text-[#4d7a00]")}>
                            ≈ {formatSar(b.profitSar)} profit/unit
                          </div>
                        </div>
                      ) : null}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "font-mono text-xs transition-colors duration-200 [animation:phFadeIn_400ms_ease_both]",
                          loss ? "text-danger" : ok ? "text-lime" : "text-dim",
                        )}
                        style={{ animationDelay: `${900 + i * 90}ms` }}
                      >
                        {formatTenthsPct(b.marginTenths)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "w-full max-w-16 rounded-[8px_8px_3px_3px] transition-[height,background,box-shadow] duration-300 anim-grow-y",
                          loss ? "bg-danger/60" : ok ? "bg-lime" : "bg-line-strong",
                          isHover && ok && "shadow-[0_0_24px_rgba(183,228,75,.45)]",
                        )}
                        style={{ height: `${h}%`, animationDelay: `${400 + i * 90}ms` }}
                      />
                    </li>
                  );
                })}
              </ul>
              <div aria-hidden="true" className="flex gap-3.5">
                {bars.map((b) => (
                  <div key={b.productId} className="flex-1 text-center text-[11px] leading-tight text-dim">
                    {b.shortName}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {withoutScenario > 0 ? (
        <p className="text-xs text-faint">
          {withoutScenario} product{withoutScenario === 1 ? " has" : "s have"} no scenario and {withoutScenario === 1 ? "isn’t" : "aren’t"} shown.
        </p>
      ) : null}
    </Panel>
  );
}
