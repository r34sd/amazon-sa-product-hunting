"use client";

import { useState } from "react";
import Link from "next/link";

import { SUPPLIER_PLATFORMS } from "@/lib/research-types";
import { formatDate, formatMoney } from "@/lib/format";
import { isStale } from "@/lib/provenance";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Card } from "@/components/ui-kit";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { QuoteDialog } from "@/components/research/quote-dialog";

const NOTE: Record<string, string> = {
  Alibaba: "Wholesale quotes",
  "Made-in-China": "Wholesale quotes",
  AliExpress: "Retail pricing, low MOQ",
};

/** v2 Suppliers: dated manual quotes per platform, in their original currency. */
export function SuppliersView() {
  const { data } = useWorkspace();
  const [open, setOpen] = useState(false);
  const title = (id: string) => data.products.find((p) => p.id === id)?.title ?? "Deleted product";

  return (
    <>
      <div className="flex justify-end">
        <Button variant="paper" className="h-9 px-4" onClick={() => setOpen(true)}>
          + Add quote
        </Button>
      </div>
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
        {SUPPLIER_PLATFORMS.map((name) => (
          <li key={name}>
            <Card className="flex flex-col gap-2 px-5 py-[18px]">
              <h2 className="text-xs text-dim">{name}</h2>
              <p className="font-mono text-2xl font-semibold">
                {data.quotes.filter((q) => q.platform === name).length}{" "}
                <span className="text-[13px] font-normal text-dim">quotes</span>
              </p>
              <p className="text-xs text-faint">{NOTE[name]} · entered manually</p>
            </Card>
          </li>
        ))}
      </ul>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-[13px]">
          <caption className="sr-only">Supplier quotes</caption>
          <thead>
            <tr className="text-left text-dim">
              <th scope="col" className="px-5 py-3.5 font-medium">Supplier</th>
              <th scope="col" className="px-3 py-3.5 font-medium">Product</th>
              <th scope="col" className="px-3 py-3.5 font-medium">Unit cost</th>
              <th scope="col" className="px-3 py-3.5 font-medium">MOQ</th>
              <th scope="col" className="px-3 py-3.5 font-medium">Lead time</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Quote date</th>
            </tr>
          </thead>
          <tbody>
            {data.quotes.map((q) => (
              <tr key={q.id} className="border-t border-line-soft">
                <td className="px-5 py-3.5">
                  <div className="font-medium">{q.supplierLabel}</div>
                  <div className="text-xs text-faint">{q.platform}</div>
                </td>
                <td className="px-3 py-3.5">
                  <Link href={`/research/${q.productId}`} className="text-ink-2 hover:text-lime">
                    {title(q.productId)}
                  </Link>
                </td>
                <td className="px-3 py-3.5 font-mono">{formatMoney(q.unitCost, q.currency)}</td>
                <td className="px-3 py-3.5 font-mono">{q.moq?.toLocaleString("en-US") ?? "—"}</td>
                <td className="px-3 py-3.5">{q.leadDays !== null ? `${q.leadDays} days` : "—"}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-dim">{formatDate(q.quotedOn)}</span>
                    <ProvenanceBadge provenance={isStale(q.quotedOn, data.asOf) ? "STALE" : "USER_ENTERED"} />
                  </div>
                </td>
              </tr>
            ))}
            {data.quotes.length === 0 ? (
              <tr className="border-t border-line-soft">
                <td colSpan={6} className="px-5 py-8 text-center text-dim">
                  No quotes yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
      <p className="text-xs text-faint">
        Quotes are entered manually until an approved supplier integration exists. No supplier is contacted from this app.
      </p>
      <QuoteDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
