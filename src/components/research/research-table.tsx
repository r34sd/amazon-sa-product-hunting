import Link from "next/link";

import { RESEARCH_STATUSES, type ResearchStatus } from "@/lib/domain";
import { formatDate, formatSar, formatTenthsPct } from "@/lib/format";
import { capturedProvenance } from "@/lib/provenance";
import { scenarioResultFor } from "@/lib/product-view";
import { cn } from "@/lib/utils";
import { getWorkspace } from "@/server/workspace-store";
import { Card, chipClass } from "@/components/ui-kit";
import { StatusPill } from "@/components/data/status-pill";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { StateBlock } from "@/components/feedback/state-block";

type Filter = "ALL" | ResearchStatus;
type Search = { status?: string | string[]; category?: string | string[] };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const label = (s: Filter) => (s === "ALL" ? "All" : s[0] + s.slice(1).toLowerCase());

/** Server component: filters come from the URL, so they work without client JS and can be shared. */
export async function ResearchTable({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const data = await getWorkspace();
  const statusParam = one(sp.status)?.toUpperCase();
  const filter: Filter = RESEARCH_STATUSES.includes(statusParam as ResearchStatus) ? (statusParam as ResearchStatus) : "ALL";
  const category = one(sp.category) ?? null;

  if (data.products.length === 0) {
    return <StateBlock variant="empty" />;
  }

  const href = (next: { status?: Filter; category?: string | null }) => {
    const q = new URLSearchParams();
    const s = next.status ?? filter;
    const c = next.category === undefined ? category : next.category;
    if (s !== "ALL") q.set("status", s.toLowerCase());
    if (c) q.set("category", c);
    const qs = q.toString();
    return qs ? `/research?${qs}` : "/research";
  };

  const categories = [...new Set(data.products.map((p) => p.category ?? "Uncategorised"))].sort();
  const rows = data.products.filter(
    (p) => (filter === "ALL" || p.status === filter) && (!category || (p.category ?? "Uncategorised") === category),
  );

  return (
    <>
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {(["ALL", ...RESEARCH_STATUSES] as Filter[]).map((k) => (
          <Link key={k} href={href({ status: k })} aria-current={filter === k ? "true" : undefined} className={chipClass(filter === k)} scroll={false}>
            {label(k)}
            <span className="font-mono opacity-70">
              {k === "ALL" ? data.products.length : data.products.filter((p) => p.status === k).length}
            </span>
          </Link>
        ))}
      </nav>
      <nav aria-label="Filter by category" className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-faint">Category</span>
        {category ? (
          <Link
            href={href({ category: null })}
            scroll={false}
            className="flex h-8 items-center gap-1.5 rounded-full border border-lime bg-lime/10 pr-2.5 pl-3.5 text-xs font-medium text-lime"
          >
            {category} <span aria-hidden="true">×</span>
            <span className="sr-only">(clear category filter)</span>
          </Link>
        ) : (
          categories.map((c) => (
            <Link key={c} href={href({ category: c })} scroll={false} className={chipClass(false)}>
              {c}
            </Link>
          ))
        )}
      </nav>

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
                // The title link is stretched over the whole row (no client JS needed).
                <tr key={p.id} className="relative border-t border-line-soft transition-colors hover:bg-panel-hover">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/research/${encodeURIComponent(p.id)}`}
                      className="font-medium text-ink after:absolute after:inset-0 after:content-[''] hover:text-lime"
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
                  No products match these filters. <Link href="/research">Clear filters</Link>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
    </>
  );
}
