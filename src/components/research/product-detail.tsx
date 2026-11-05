"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { RESEARCH_STATUSES, type Provenance } from "@/lib/domain";
import { formatDate, formatMoney, formatSar, formatTenthsPct } from "@/lib/format";
import { capturedProvenance, isStale } from "@/lib/provenance";
import { formatWeight, quotesFor, scenarioResultFor } from "@/lib/product-view";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Card, backPillClass, btn } from "@/components/ui-kit";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { StateBlock } from "@/components/feedback/state-block";
import { QuoteDialog } from "@/components/research/quote-dialog";
import { DeleteDialog } from "@/components/research/delete-dialog";

const STATUS_ON: Record<string, string> = {
  NEW: "border-ink-2 bg-line-soft text-ink-2",
  RESEARCHING: "border-amber bg-amber/14 text-amber",
  SHORTLISTED: "border-lime bg-lime/14 text-lime",
  REJECTED: "border-danger bg-danger/12 text-danger",
};

/** v2 product record. Every field shows where it came from. */
export function ProductDetail({ id }: { id: string }) {
  const router = useRouter();
  const { data, setStatus, deleteProduct } = useWorkspace();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const p = data.products.find((x) => x.id === id);

  if (!p) {
    return (
      <StateBlock
        variant="empty"
        title="Product not found"
        body="It may have been deleted from this workspace, or the link is wrong."
        action={
          <Link href="/research" className={cn(btn.base, btn.paper, "h-[38px]")}>
            All products
          </Link>
        }
      />
    );
  }

  const quotes = quotesFor(data, p.id);
  const result = scenarioResultFor(data, p.id);
  const collections = data.collections.filter((c) => c.productIds.includes(p.id));
  const captured = (v: unknown) => capturedProvenance(v, p.capturedOn, data.asOf);

  const fields: { label: string; value: string | null; prov: Provenance; note?: string }[] = [
    { label: "ASIN", value: p.asin, prov: p.asin ? "USER_ENTERED" : "MISSING" },
    { label: "Category", value: p.category, prov: p.category ? "USER_ENTERED" : "MISSING" },
    { label: "Brand", value: p.brand, prov: p.brand ? "USER_ENTERED" : "MISSING" },
    { label: "Price (excl. VAT)", value: p.listPriceSar !== null ? formatSar(p.listPriceSar) : null, prov: captured(p.listPriceSar) },
    { label: "Rating", value: p.rating !== null ? String(p.rating) : null, prov: captured(p.rating), note: "Needs an authorised source or manual entry" },
    { label: "Reviews", value: p.reviewCount !== null ? p.reviewCount.toLocaleString("en-US") : null, prov: captured(p.reviewCount) },
    { label: "Sales rank", value: p.salesRank !== null ? `#${p.salesRank.toLocaleString("en-US")}` : null, prov: captured(p.salesRank) },
    { label: "Weight", value: formatWeight(p.weightGrams), prov: p.weightGrams !== null ? "USER_ENTERED" : "MISSING" },
    { label: "Captured", value: p.capturedOn ? formatDate(p.capturedOn) : null, prov: p.capturedOn ? (isStale(p.capturedOn, data.asOf) ? "STALE" : "USER_ENTERED") : "MISSING" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/research" className={backPillClass}>
          ← All products
        </Link>
        <div role="group" aria-label="Set status" className="flex flex-wrap items-center gap-2">
          <span className="ml-2 text-xs text-faint">Set status</span>
          {RESEARCH_STATUSES.map((st) => {
            const on = p.status === st;
            return (
              <button
                key={st}
                type="button"
                aria-pressed={on}
                onClick={() => setStatus(p.id, st)}
                className={cn(
                  "h-8 rounded-full border px-3 font-mono text-[11px] transition-colors",
                  on ? STATUS_ON[st] : "border-line text-faint hover:text-ink",
                )}
              >
                {st}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="ml-auto flex h-8 items-center gap-1.5 rounded-full border border-danger-line px-3 text-xs text-danger transition-colors hover:bg-danger/8"
        >
          <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.75} /> Delete
        </button>
      </div>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
        <Card className="flex flex-col gap-1 p-5">
          <div className="mb-3 flex gap-4">
            <div
              aria-hidden="true"
              className="grid size-24 flex-none place-items-center rounded-[10px] text-center font-mono text-[10px] text-faint img-placeholder"
            >
              permitted
              <br />
              image
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h2 className="text-base leading-snug font-semibold">{p.title}</h2>
              <p className="font-mono text-xs text-dim">{p.asin ? `amazon.sa/dp/${p.asin}` : "No ASIN entered"}</p>
            </div>
          </div>
          <dl>
            {fields.map((f) => (
              <div
                key={f.label}
                className="grid grid-cols-[110px_minmax(0,1fr)_auto] items-center gap-3 border-t border-line-soft py-2.5 text-[13px]"
              >
                <dt className="text-dim">{f.label}</dt>
                <dd className={cn("font-mono", f.value === null ? "text-faint" : "text-ink")} title={f.value === null ? f.note : undefined}>
                  {f.value ?? "Not available"}
                </dd>
                <dd>
                  <ProvenanceBadge provenance={f.prov} />
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Supplier quotes</h2>
              <Button variant="link" onClick={() => setQuoteOpen(true)}>
                + Add quote
              </Button>
            </div>
            {quotes.length ? (
              <ul>
                {quotes.map((q) => (
                  <li key={q.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-t border-line-soft py-2.5 text-[13px]">
                    <span>{q.supplierLabel}</span>
                    <span className="font-mono">{formatMoney(q.unitCost, q.currency)}</span>
                    <span className="text-xs text-faint">
                      {q.platform} · MOQ {q.moq ?? "—"} · {q.leadDays !== null ? `${q.leadDays} days` : "lead time —"}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-faint">
                      {formatDate(q.quotedOn)}
                      {isStale(q.quotedOn, data.asOf) ? <ProvenanceBadge provenance="STALE" /> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[10px] border border-dashed border-line p-4 text-[13px] leading-normal text-dim">
                No supplier quotes yet. Add a dated quote from Alibaba, Made-in-China or AliExpress.
              </p>
            )}
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-semibold">Profit scenario</h2>
            {result && result.marginTenths !== null ? (
              <>
                <p className="leading-normal text-dim">
                  {result.scenario.name} · estimated margin{" "}
                  <span className={cn("font-mono", result.marginTenths < 0 ? "text-danger" : "text-lime")}>
                    {formatTenthsPct(result.marginTenths)}
                  </span>
                </p>
                <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 text-[13px]">
                  {[
                    ["Selling price (excl. VAT)", result.scenario.sellingPriceSar],
                    ["Sourcing", result.scenario.sourcingSar],
                    ["Shipping", result.scenario.shippingSar],
                    ["Marketplace fees", result.scenario.marketplaceFeesSar],
                    ["Other costs", result.scenario.otherCostsSar],
                  ].map(([l, v]) => (
                    <div key={l as string} className="contents">
                      <dt className="text-dim">{l}</dt>
                      <dd className="text-right font-mono">{formatSar(v as number)}</dd>
                    </div>
                  ))}
                  <dt className="border-t border-line-soft pt-1.5 font-semibold">Profit / unit</dt>
                  <dd className={cn("border-t border-line-soft pt-1.5 text-right font-mono font-semibold", result.profitSar < 0 && "text-danger")}>
                    {formatSar(result.profitSar)}
                  </dd>
                </dl>
                <p className="text-xs text-faint">Sample assumptions; fees are illustrative, not Amazon.sa fee schedules.</p>
              </>
            ) : (
              <p className="leading-normal text-dim">No scenario saved yet. Required inputs are missing, so this product can’t be evaluated.</p>
            )}
            <Link href="/calculator" className={cn(btn.base, btn.paper, "h-9 self-start px-4")}>
              Open Profit Calculator
            </Link>
          </Card>

          <Card className="flex flex-col gap-2.5 p-5">
            <h2 className="font-semibold">Notes</h2>
            <p className="text-[13px] leading-normal text-dim">{p.notes || "No notes yet."}</p>
            {collections.length ? (
              <p className="text-xs text-faint">
                In {collections.map((c, i) => (
                  <span key={c.id}>
                    {i ? ", " : ""}
                    <Link href={`/collections/${c.id}`}>{c.name}</Link>
                  </span>
                ))}
              </p>
            ) : null}
          </Card>
        </div>
      </div>

      <QuoteDialog open={quoteOpen} onOpenChange={setQuoteOpen} productId={p.id} />
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={p.title}
        quoteCount={quotes.length}
        hasScenario={!!result}
        collectionCount={collections.length}
        onConfirm={() => {
          setDeleteOpen(false);
          deleteProduct(p.id);
          router.push("/research");
        }}
      />
    </>
  );
}
