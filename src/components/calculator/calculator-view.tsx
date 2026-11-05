"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import type { Provenance } from "@/lib/domain";
import {
  CALC_LABELS,
  EXAMPLE_INPUTS,
  FORMULA_VERSION,
  computeProfit,
  formatFixed,
  isNegative,
  type CalcInputs,
  type CalcKey,
} from "@/lib/calculator";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui-kit";
import { provenanceLabel } from "@/components/data/provenance-badge";

const GROUPS: { name: string; fields: [CalcKey, string, string, Provenance][] }[] = [
  {
    name: "Price & tax",
    fields: [
      ["price", "Selling price", "SAR incl. VAT", "USER_ENTERED"],
      ["vatRate", "VAT rate", "% (assumption: verify)", "ESTIMATED"],
    ],
  },
  {
    name: "Sourcing & landed cost",
    fields: [
      ["unit", "Supplier unit cost", "USD", "USER_ENTERED"],
      ["fx", "USD → SAR rate", "rate", "USER_ENTERED"],
      ["prep", "Packaging & prep", "SAR / unit", "USER_ENTERED"],
      ["freight", "Allocated freight", "SAR / unit", "ESTIMATED"],
      ["customs", "Import & customs", "SAR / unit", "ESTIMATED"],
    ],
  },
  {
    name: "Marketplace",
    fields: [
      ["referral", "Referral fee", "% of price incl. VAT", "USER_ENTERED"],
      ["fba", "Fulfilment fee", "SAR / unit", "USER_ENTERED"],
      ["ads", "Advertising", "SAR / unit", "ESTIMATED"],
      ["returns", "Returns allowance", "% of net sales", "ESTIMATED"],
    ],
  },
];

const PROV_TEXT: Record<Provenance, string> = {
  VERIFIED: "text-lime",
  USER_ENTERED: "text-ink-2",
  ESTIMATED: "text-amber",
  MISSING: "text-danger",
  STALE: "text-stale",
};

/** v2 Profit Calculator on the exact-decimal engine (lib/calculator). Draft only: not saved. */
export function CalculatorView() {
  const [inputs, setInputs] = useState<CalcInputs>(EXAMPLE_INPUTS);
  const [showBreakdown, setShowBreakdown] = useState(true);
  const reduce = useReducedMotion();
  const r = useMemo(() => computeProfit(inputs), [inputs]);
  const s = (x: bigint) => `SAR ${formatFixed(x)}`;

  return (
    <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
      <Card className="flex flex-col gap-[18px] p-5">
        <div className="flex flex-wrap justify-between gap-3">
          <h2 className="font-semibold">Assumptions</h2>
          <p className="text-xs text-dim">Draft scenario · not saved</p>
        </div>
        {GROUPS.map((g) => (
          <fieldset key={g.name} className="flex flex-col gap-2.5">
            <legend className="mb-2.5 font-mono text-[11px] tracking-[0.06em] text-faint uppercase">{g.name}</legend>
            {g.fields.map(([key, labelText, unit, prov]) => {
              const empty = inputs[key].trim() === "";
              const bad = !r.ok && r.invalid.includes(CALC_LABELS[key]);
              const p: Provenance = empty ? "MISSING" : prov;
              const id = `calc-${key}`;
              return (
                <div key={key} className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-3 text-[13px]">
                  <label htmlFor={id} className="flex flex-col gap-[3px]">
                    <span>{labelText}</span>
                    <span className={cn("font-mono text-[11px]", PROV_TEXT[p])}>
                      {provenanceLabel(p)} · {unit}
                    </span>
                  </label>
                  <input
                    id={id}
                    value={inputs[key]}
                    onChange={(e) => setInputs((c) => ({ ...c, [key]: e.target.value }))}
                    inputMode="decimal"
                    aria-invalid={empty || bad}
                    className={cn(
                      "h-9 w-full rounded-lg border bg-canvas px-2.5 text-right font-mono text-[13px] text-ink",
                      empty || bad ? "border-[#7a3a34]" : "border-line",
                    )}
                  />
                </div>
              );
            })}
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => setInputs(EXAMPLE_INPUTS)}
          className="self-start text-xs text-dim hover:text-ink"
        >
          Reset to example values
        </button>
      </Card>

      <div className="flex flex-col gap-4" aria-live="polite">
        {r.ok ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Net profit / unit", value: s(r.profit), tone: isNegative(r.profit) ? "text-danger" : "text-lime", basis: "Estimated" },
                {
                  label: "Margin",
                  value: r.margin !== null ? `${formatFixed(r.margin, 1)}%` : "n/a",
                  tone: isNegative(r.profit) ? "text-danger" : "text-lime",
                  basis: "of net sales excl. VAT",
                },
                { label: "ROI", value: r.roi !== null ? `${formatFixed(r.roi, 0)}%` : "n/a", tone: "text-ink", basis: "on landed cost" },
                { label: "Break-even price", value: r.breakEven !== null ? s(r.breakEven) : "n/a", tone: "text-ink", basis: "incl. VAT" },
              ].map((x) => (
                <Card key={x.label} className="flex min-w-0 flex-col gap-2 px-5 py-[18px]">
                  <h3 className="text-xs text-dim">{x.label}</h3>
                  <p className={cn("truncate font-mono text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]", x.tone)}>{x.value}</p>
                  <p className="font-mono text-[11px] text-faint">{x.basis}</p>
                </Card>
              ))}
            </div>
            <Card className="flex flex-col gap-1 p-5">
              <button
                type="button"
                aria-expanded={showBreakdown}
                aria-controls="calc-breakdown"
                onClick={() => setShowBreakdown((v) => !v)}
                className="flex items-center justify-between pb-2.5 text-sm font-semibold text-ink"
              >
                Per-unit breakdown <span className="text-xs font-normal text-dim">{showBreakdown ? "Hide" : "Show"}</span>
              </button>
              <AnimatePresence initial={false}>
                {showBreakdown ? (
                  <motion.dl
                    id="calc-breakdown"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    {(
                      [
                        [`Net sales (excl. ${formatFixed(r.inputs.vatRate, 1)}% VAT)`, r.net, `${formatFixed(r.inputs.price)} ÷ (1 + ${formatFixed(r.inputs.vatRate, 1)}%)`, true],
                        ["Sourcing", r.sourcing, `${formatFixed(r.inputs.unit)} USD × ${formatFixed(r.inputs.fx, 4)}`, false],
                        ["Landed cost", r.landed, "sourcing + prep + freight + customs", true],
                        ["Referral fee", r.referral, `${formatFixed(r.inputs.referral, 1)}% × ${formatFixed(r.inputs.price)}`, false],
                        ["Fulfilment", r.inputs.fba, "per unit", false],
                        ["Advertising", r.inputs.ads, "per unit", false],
                        ["Returns allowance", r.returns, `${formatFixed(r.inputs.returns, 1)}% × net sales`, false],
                        ["Net profit", r.profit, "net sales − landed − marketplace", true],
                      ] as [string, bigint, string, boolean][]
                    ).map(([labelText, v, formula, strong]) => (
                      <div key={labelText} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-t border-line-soft py-[9px] text-[13px]">
                        <dt className={strong ? "font-semibold text-ink" : "text-ink-2"}>{labelText}</dt>
                        <dd className={cn("text-right font-mono", strong && "font-semibold", strong && isNegative(v) && "text-danger")}>{s(v)}</dd>
                        <dd className="col-span-2 font-mono text-[11px] text-faint">{formula}</dd>
                      </div>
                    ))}
                  </motion.dl>
                ) : null}
              </AnimatePresence>
            </Card>
          </>
        ) : (
          <div role="alert" className="flex flex-col gap-2 rounded-[14px] border border-danger-line bg-panel p-5">
            <h2 className="font-semibold text-danger">Incomplete estimate</h2>
            {r.missing.length ? (
              <p className="leading-normal text-ink-2">Missing inputs are never treated as zero. Enter: {r.missing.join(", ")}.</p>
            ) : null}
            {r.invalid.length ? (
              <p className="leading-normal text-ink-2">
                Check: {r.invalid.join(", ")}. Use non-negative numbers (percentages up to 100, a rate above zero).
              </p>
            ) : null}
          </div>
        )}
        <p className="text-xs leading-normal text-faint">
          Selling price is VAT-inclusive; output VAT is removed before margin. The referral fee is applied to the
          VAT-inclusive price. VAT rate, fees and the exchange rate are assumptions; verify current amazon.sa fee schedules
          and your tax position before relying on results. Exact decimal maths, formula {FORMULA_VERSION}.
        </p>
      </div>
    </div>
  );
}
