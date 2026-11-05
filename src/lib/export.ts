import type { WorkspaceData } from "@/lib/research-types";
import { toCsv, type CsvCell } from "@/lib/csv";
import { evaluateScenario } from "@/lib/dashboard";
import { capturedProvenance, isStale } from "@/lib/provenance";

export type ExportOptions = {
  products: boolean;
  quotes: boolean;
  scenarios: boolean;
  /** Adds source/provenance columns and an assumptions block. */
  sources: boolean;
};

const money = (minor: number | null) => (minor === null ? null : minor / 100);

/**
 * Workspace export as one CSV with titled sections. Money columns state their
 * currency; missing values are blank (never 0). Uses lib/csv for injection-safe cells.
 */
export function buildExportCsv(data: WorkspaceData, o: ExportOptions): { csv: string; sections: number } {
  const rows: CsvCell[][] = [["Product Hunting export", `as of ${data.asOf}`, "DEMO DATA: fictional records, not marketplace data"]];
  let sections = 0;
  const section = (title: string, header: CsvCell[], body: CsvCell[][]) => {
    rows.push([], [title], header, ...body);
    sections++;
  };

  if (o.products) {
    section(
      "Products",
      ["Title", "ASIN", "Category", "Status", "Price excl. VAT (SAR)", ...(o.sources ? ["Price provenance", "Captured on"] : []), "Saved on", "Notes"],
      data.products.map((p) => [
        p.title,
        p.asin,
        p.category,
        p.status,
        money(p.listPriceSar),
        ...(o.sources ? [capturedProvenance(p.listPriceSar, p.capturedOn, data.asOf), p.capturedOn] : []),
        p.savedOn,
        p.notes || null,
      ]),
    );
  }
  if (o.quotes) {
    const title = (id: string) => data.products.find((p) => p.id === id)?.title ?? null;
    section(
      "Supplier quotes",
      ["Product", "Platform", "Supplier", "Unit cost", "Currency", "MOQ", "Lead days", "Quoted on", ...(o.sources ? ["Provenance"] : [])],
      data.quotes.map((q) => [
        title(q.productId),
        q.platform,
        q.supplierLabel,
        money(q.unitCost),
        q.currency,
        q.moq,
        q.leadDays,
        q.quotedOn,
        ...(o.sources ? [isStale(q.quotedOn, data.asOf) ? "STALE" : "USER_ENTERED"] : []),
      ]),
    );
  }
  if (o.scenarios) {
    const title = (id: string) => data.products.find((p) => p.id === id)?.title ?? null;
    section(
      "Profit scenarios (SAR per unit)",
      ["Product", "Scenario", "Selling price excl. VAT", "Sourcing", "Shipping", "Marketplace fees", "Other", "Profit", "Margin %"],
      data.scenarios.map((s) => {
        const r = evaluateScenario(s);
        return [
          title(s.productId),
          s.name,
          money(s.sellingPriceSar),
          money(s.sourcingSar),
          money(s.shippingSar),
          money(s.marketplaceFeesSar),
          money(s.otherCostsSar),
          money(r.profitSar),
          r.marginTenths === null ? null : r.marginTenths / 10,
        ];
      }),
    );
  }
  if (o.sources) {
    rows.push(
      [],
      ["Assumptions"],
      ["Selling prices exclude VAT. Fees are illustrative, not Amazon.sa fee schedules."],
      ["Values captured more than 30 days before the export date are marked STALE."],
      ["Quotes keep their original currency; no conversion is applied."],
    );
  }
  return { csv: toCsv(rows), sections };
}
