import Link from "next/link";

import type { Provenance } from "@/lib/domain";
import type { ResearchProduct } from "@/lib/research-types";
import { formatDate, formatMoney, formatSar, formatTenthsPct } from "@/lib/format";
import { capturedProvenance, isStale } from "@/lib/provenance";
import { cheapestByCurrency, formatWeight, quotesFor, scenarioResultFor } from "@/lib/product-view";
import { cn } from "@/lib/utils";
import { getWorkspace } from "@/server/workspace-store";
import { Card, chipClass } from "@/components/ui-kit";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { StatusPill } from "@/components/data/status-pill";

const MAX = 3;
type Cell = { value: string | null; prov: Provenance | null };

/**
 * v2 Compare. SERVER COMPONENT: the selection lives in the URL (?ids=a,b,c), so
 * picking products is plain links and the comparison is rendered on the server.
 */
export async function CompareView({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const sp = await searchParams;
  const data = await getWorkspace();
  const candidates = data.products.filter((p) => p.status === "SHORTLISTED" || p.status === "RESEARCHING");
  const raw = Array.isArray(sp.ids) ? sp.ids[0] : sp.ids;
  const requested = raw === undefined ? candidates.slice(0, MAX).map((p) => p.id) : raw.split(",").filter(Boolean);
  const picked = requested.filter((id, i) => requested.indexOf(id) === i && candidates.some((p) => p.id === id)).slice(0, MAX);
  const cols = picked.map((id) => data.products.find((p) => p.id === id)).filter((p): p is ResearchProduct => !!p);

  const toggleHref = (id: string) => {
    const next = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
    return `/compare?ids=${encodeURIComponent(next.join(","))}`;
  };

  const captured = (p: ResearchProduct, v: unknown) => capturedProvenance(v, p.capturedOn, data.asOf);
  const rows: [string, (p: ResearchProduct) => Cell | "status"][] = [
    ["Status", () => "status"],
    ["Price (excl. VAT)", (p) => ({ value: p.listPriceSar !== null ? formatSar(p.listPriceSar) : null, prov: captured(p, p.listPriceSar) })],
    ["Rating", (p) => ({ value: p.rating !== null ? String(p.rating) : null, prov: captured(p, p.rating) })],
    ["Reviews", (p) => ({ value: p.reviewCount !== null ? p.reviewCount.toLocaleString("en-US") : null, prov: captured(p, p.reviewCount) })],
    ["Sales rank", (p) => ({ value: p.salesRank !== null ? `#${p.salesRank}` : null, prov: captured(p, p.salesRank) })],
    ["Weight", (p) => ({ value: formatWeight(p.weightGrams), prov: p.weightGrams !== null ? "USER_ENTERED" : "MISSING" })],
    [
      "Best quote",
      (p) => {
        const best = cheapestByCurrency(quotesFor(data, p.id));
        if (!best.length) return { value: null, prov: "MISSING" };
        return {
          value: best.map((q) => `${formatMoney(q.unitCost, q.currency)} · MOQ ${q.moq ?? "—"}`).join(" / "),
          prov: best.some((q) => isStale(q.quotedOn, data.asOf)) ? "STALE" : "USER_ENTERED",
        };
      },
    ],
    [
      "Est. margin",
      (p) => {
        const r = scenarioResultFor(data, p.id);
        return { value: r && r.marginTenths !== null ? formatTenthsPct(r.marginTenths) : null, prov: r ? "ESTIMATED" : "MISSING" };
      },
    ],
    [
      "Captured",
      (p) => ({
        value: p.capturedOn ? formatDate(p.capturedOn) : null,
        prov: p.capturedOn ? (isStale(p.capturedOn, data.asOf) ? "STALE" : "USER_ENTERED") : "MISSING",
      }),
    ],
  ];

  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="text-xs text-dim" id="compare-pick">
          Choose up to {MAX} researching or shortlisted products ({picked.length} selected).
        </p>
        <nav aria-labelledby="compare-pick" className="flex flex-wrap gap-2">
          {candidates.map((p) => {
            const on = picked.includes(p.id);
            const full = !on && picked.length >= MAX;
            return full ? (
              <span key={p.id} aria-disabled="true" className={chipClass(false, "cursor-not-allowed opacity-40")}>
                {p.title}
              </span>
            ) : (
              <Link key={p.id} href={toggleHref(p.id)} scroll={false} aria-current={on ? "true" : undefined} className={chipClass(on)}>
                {p.title}
              </Link>
            );
          })}
        </nav>
      </div>

      {cols.length === 0 ? (
        <Card className="p-6 text-center text-dim">Choose products above to compare them.</Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-[13px]">
            <caption className="sr-only">Product comparison</caption>
            <thead>
              <tr>
                <th scope="col" className="w-40 px-5 py-4 text-left font-medium text-dim">
                  Field
                </th>
                {cols.map((p) => (
                  <th key={p.id} scope="col" className="px-3 py-4 text-left align-top font-semibold">
                    <Link href={`/research/${p.id}`} className="text-ink hover:text-lime">
                      {p.title}
                    </Link>
                    <div className="mt-1 font-mono text-[11px] font-normal text-faint">{p.category ?? "No category"}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([labelText, fn]) => (
                <tr key={labelText} className="border-t border-line-soft">
                  <th scope="row" className="px-5 py-3 text-left font-normal text-dim">
                    {labelText}
                  </th>
                  {cols.map((p) => {
                    const c = fn(p);
                    return (
                      <td key={p.id} className="p-3">
                        {c === "status" ? (
                          <StatusPill status={p.status} />
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={cn("font-mono", c.value === null ? "text-faint" : "text-ink")}>{c.value ?? "—"}</span>
                            {c.prov ? <ProvenanceBadge provenance={c.prov} /> : null}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="text-xs text-faint">
        Missing and stale values stay visible. Comparisons never fill gaps with assumed values, and quotes in different
        currencies are not converted.
      </p>
    </>
  );
}
