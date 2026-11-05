"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Unplug } from "lucide-react";

import { RESEARCH_STATUSES, type ResearchStatus } from "@/lib/domain";
import { formatDate, formatSar, formatTenthsPct } from "@/lib/format";
import { capturedProvenance } from "@/lib/provenance";
import { scenarioResultFor } from "@/lib/product-view";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Card, Chip, fieldClass } from "@/components/ui-kit";
import { StatusPill } from "@/components/data/status-pill";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { StateBlock } from "@/components/feedback/state-block";

type Filter = "ALL" | ResearchStatus;
const label = (s: Filter) => (s === "ALL" ? "All" : s[0] + s.slice(1).toLowerCase());

/** v2 Product Research: save URL/ASIN, filter by status/category, open records. */
export function ResearchView() {
  const router = useRouter();
  const { data, saveProduct } = useWorkspace();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [category, setCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () => [...new Set(data.products.map((p) => p.category ?? "Uncategorised"))].sort(),
    [data.products],
  );
  const rows = data.products.filter(
    (p) => (filter === "ALL" || p.status === filter) && (!category || (p.category ?? "Uncategorised") === category),
  );

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    const r = saveProduct(input);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError(null);
    setInput("");
    router.push(`/research/${r.value}`);
  };

  return (
    <>
      <Card className="flex flex-col gap-3 p-5">
        <h2 className="font-semibold">Save an amazon.sa product</h2>
        <form onSubmit={onSave} noValidate className="flex flex-wrap items-start gap-2.5">
          <div className="flex min-w-[240px] flex-1 flex-col gap-1.5">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste an amazon.sa URL or ASIN"
              aria-label="Amazon.sa URL or ASIN"
              aria-invalid={!!error}
              aria-describedby={error ? "save-error" : undefined}
              className={cn(fieldClass, "h-[42px] px-3.5 font-mono")}
            />
            {error ? (
              <p id="save-error" role="alert" className="text-xs text-danger">
                {error}
              </p>
            ) : null}
          </div>
          <Button type="submit" className="h-[42px] px-5">
            Save product
          </Button>
        </form>
        <div role="note" className="flex items-start gap-3 rounded-[10px] border border-amber-line bg-amber/7 px-3.5 py-3">
          <Unplug aria-hidden="true" className="mt-px size-4 flex-none text-amber" strokeWidth={1.75} />
          <p className="flex-1 text-[13px] leading-normal text-[#d9c79f]">
            Amazon Selling Partner API isn’t connected. Products still save, with fields marked Missing until you enter
            or verify them. Nothing is fetched from the link.
          </p>
          <Link href="/integrations" className="flex-none text-[13px] whitespace-nowrap text-amber hover:text-amber">
            View integrations
          </Link>
        </div>
      </Card>

      {data.products.length === 0 ? (
        <StateBlock
          variant="empty"
          action={
            <Button variant="paper" className="h-[38px]" onClick={() => inputRef.current?.focus()}>
              Add first product
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {(["ALL", ...RESEARCH_STATUSES] as Filter[]).map((k) => (
              <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
                {label(k)}
                <span className="font-mono opacity-70">
                  {k === "ALL" ? data.products.length : data.products.filter((p) => p.status === k).length}
                </span>
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <span className="text-xs text-faint">Category</span>
            {category ? (
              <button
                type="button"
                onClick={() => setCategory(null)}
                className="flex h-8 items-center gap-1.5 rounded-full border border-lime bg-lime/10 pr-2.5 pl-3.5 text-xs font-medium text-lime"
              >
                {category}
                <X aria-hidden="true" className="size-3.5" />
                <span className="sr-only">(clear category filter)</span>
              </button>
            ) : (
              categories.map((c) => (
                <Chip key={c} active={false} onClick={() => setCategory(c)}>
                  {c}
                </Chip>
              ))
            )}
          </div>

          <Card className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-[13px]">
              <caption className="sr-only">Saved products</caption>
              <thead>
                <tr className="text-left text-dim">
                  <th scope="col" className="px-5 py-3.5 font-medium">Product</th>
                  <th scope="col" className="px-3 py-3.5 font-medium">ASIN</th>
                  <th scope="col" className="px-3 py-3.5 font-medium">Status</th>
                  <th scope="col" className="px-3 py-3.5 font-medium">Price (excl. VAT)</th>
                  <th scope="col" className="px-3 py-3.5 font-medium">Est. margin</th>
                  <th scope="col" className="px-5 py-3.5 font-medium">Captured</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const r = scenarioResultFor(data, p.id);
                  const prov = capturedProvenance(p.listPriceSar, p.capturedOn, data.asOf);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => router.push(`/research/${p.id}`)}
                      className="cursor-pointer border-t border-line-soft transition-colors hover:bg-panel-hover"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/research/${p.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-medium text-ink hover:text-lime"
                        >
                          {p.title}
                        </Link>
                        <div className="text-xs text-faint">{p.category ?? "Category missing"}</div>
                      </td>
                      <td className="px-3 py-3.5 font-mono text-ink-2">{p.asin ?? <span className="text-faint">—</span>}</td>
                      <td className="px-3 py-3.5">
                        <StatusPill status={p.status} />
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono">{p.listPriceSar !== null ? formatSar(p.listPriceSar) : "—"}</span>
                          <ProvenanceBadge provenance={prov} />
                        </div>
                      </td>
                      <td
                        className={cn(
                          "px-3 py-3.5 font-mono",
                          !r || r.marginTenths === null ? "text-faint" : r.marginTenths < 0 ? "text-danger" : r.marginTenths >= 150 ? "text-lime" : "text-ink",
                        )}
                      >
                        {r && r.marginTenths !== null ? formatTenthsPct(r.marginTenths) : "No scenario"}
                      </td>
                      <td className="px-5 py-3.5 text-dim">{p.capturedOn ? formatDate(p.capturedOn) : "Not captured"}</td>
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
                  <tr className="border-t border-line-soft">
                    <td colSpan={6} className="px-5 py-8 text-center text-dim">
                      No products match these filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
