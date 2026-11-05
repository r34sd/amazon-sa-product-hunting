"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";

type Option<T extends string | number> = { value: T; label: string };

/**
 * Pill radio group (v2 "Saved / Quotes", "4W / 8W / 12W").
 * Arrow keys move the selection; only the checked option is in the tab order.
 */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  tone = "lime",
  mono = false,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  tone?: "lime" | "paper";
  mono?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-full border border-line bg-deep p-[3px]">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "h-7 rounded-full px-3 text-xs font-medium transition-colors duration-200",
              mono && "font-mono font-normal",
              on ? (tone === "lime" ? "bg-lime text-on-lime" : "bg-paper text-on-lime") : "text-dim hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
