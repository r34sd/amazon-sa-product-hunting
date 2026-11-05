"use client";

import Link from "next/link";
import { FolderOpen } from "lucide-react";

import { formatTenthsPct } from "@/lib/format";
import { scenarioResultFor } from "@/lib/product-view";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { backPillClass, btn } from "@/components/ui-kit";
import { StatusPill } from "@/components/data/status-pill";
import { StateBlock } from "@/components/feedback/state-block";

/** v2 collection detail: product cards with status and estimated margin. */
export function CollectionDetail({ id }: { id: string }) {
  const { data } = useWorkspace();
  const coll = data.collections.find((c) => c.id === id);

  if (!coll) {
    return (
      <StateBlock
        variant="empty"
        title="Collection not found"
        body="It may have been deleted, or the link is wrong."
        action={
          <Link href="/collections" className={cn(btn.base, btn.paper, "h-[38px]")}>
            All collections
          </Link>
        }
      />
    );
  }

  const items = data.products.filter((p) => coll.productIds.includes(p.id));

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/collections" className={backPillClass}>
          ← All collections
        </Link>
        <h2 className="ml-2 text-lg font-semibold">{coll.name}</h2>
        <span className="font-mono text-[11px] text-dim">{coll.archived ? "Archived" : "Active"}</span>
      </div>

      {items.length ? (
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))]">
          {items.map((p) => {
            const r = scenarioResultFor(data, p.id);
            return (
              <li key={p.id}>
                <Link
                  href={`/research/${p.id}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel text-ink transition-[transform,border-color] duration-[180ms] hover:-translate-y-0.5 hover:border-line-strong hover:text-ink"
                >
                  <div aria-hidden="true" className="grid h-[120px] place-items-center font-mono text-[10px] text-faint img-placeholder">
                    product image
                  </div>
                  <div className="flex flex-col gap-2.5 p-4">
                    <h3 className="leading-snug font-medium">{p.title}</h3>
                    <div className="flex items-center justify-between">
                      <StatusPill status={p.status} />
                      <span
                        className={cn(
                          "font-mono",
                          !r || r.marginTenths === null ? "text-faint" : r.marginTenths < 0 ? "text-danger" : r.marginTenths >= 150 ? "text-lime" : "text-ink",
                        )}
                      >
                        {r && r.marginTenths !== null ? formatTenthsPct(r.marginTenths) : "No scenario"}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-panel px-6 py-12 text-center">
          <div className="grid size-12 place-items-center rounded-[14px] bg-line-soft text-ink-2">
            <FolderOpen aria-hidden="true" className="size-[22px]" strokeWidth={1.75} />
          </div>
          <p className="font-semibold">This collection is empty</p>
          <p className="max-w-[380px] leading-normal text-dim">
            Adding products to collections arrives with saved research. For now, browse the demo products.
          </p>
          <Link href="/research" className={cn(btn.base, btn.paper, "h-[38px] px-4")}>
            Browse products
          </Link>
        </div>
      )}
    </>
  );
}
