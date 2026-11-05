import { describe, expect, it } from "vitest";

import { buildDashboard, evaluateScenario } from "@/lib/dashboard";
import { DEMO_DATA } from "@/lib/demo/fixtures";
import type { WorkspaceData } from "@/lib/research-types";

describe("demo fixtures follow the seed spec", () => {
  it("has 12 products with the required status mix and no ASIN-like ids", () => {
    const by = (s: string) => DEMO_DATA.products.filter((p) => p.status === s).length;
    expect(DEMO_DATA.products).toHaveLength(12);
    expect([by("NEW"), by("RESEARCHING"), by("SHORTLISTED"), by("REJECTED")]).toEqual([3, 4, 3, 2]);
    for (const p of DEMO_DATA.products) expect(p.id).not.toMatch(/^B0[A-Z0-9]{8}$/);
  });
  it("uses fictional supplier labels and 8 scenarios over 5 collections", () => {
    for (const q of DEMO_DATA.quotes) expect(q.supplierLabel).toMatch(/^Demo Supplier [A-Z]$/);
    expect(DEMO_DATA.scenarios).toHaveLength(8);
    expect(DEMO_DATA.collections).toHaveLength(5);
  });
  it("only references products that exist", () => {
    const ids = new Set(DEMO_DATA.products.map((p) => p.id));
    for (const q of DEMO_DATA.quotes) expect(ids.has(q.productId)).toBe(true);
    for (const s of DEMO_DATA.scenarios) expect(ids.has(s.productId)).toBe(true);
    for (const c of DEMO_DATA.collections) for (const id of c.productIds) expect(ids.has(id)).toBe(true);
  });
});

describe("evaluateScenario", () => {
  const base = { id: "s", productId: "p", name: "Base", sourcingSar: 2800, shippingSar: 900, marketplaceFeesSar: 1950, otherCostsSar: 500 };

  it("computes exact per-unit profit and margin", () => {
    expect(evaluateScenario({ ...base, sellingPriceSar: 8900 })).toEqual({ costSar: 6150, profitSar: 2750, marginTenths: 309 });
  });
  it("handles a loss", () => {
    const r = evaluateScenario({ ...base, sellingPriceSar: 5000 });
    expect(r.profitSar).toBe(-1150);
    expect(r.marginTenths).toBe(-230);
  });
  it("returns null margin rather than dividing by zero", () => {
    expect(evaluateScenario({ ...base, sellingPriceSar: 0 }).marginTenths).toBeNull();
  });
});

describe("buildDashboard (demo data)", () => {
  const d = buildDashboard(DEMO_DATA);

  it("derives metric counts from the records", () => {
    expect(d.isEmpty).toBe(false);
    expect(Object.fromEntries(d.metrics.map((m) => [m.key, m.value]))).toEqual({
      saved: 12,
      researching: 4,
      shortlisted: 3,
      collections: 5,
    });
  });

  it("buckets internal activity into 12 Monday-start weeks ending this week", () => {
    expect(d.activity).toHaveLength(12);
    expect(d.activity[0].weekStart).toBe("2026-08-17");
    expect(d.activity[11].weekStart).toBe("2026-11-02");
    expect(d.activity.reduce((a, w) => a + w.saved, 0)).toBe(12);
    expect(d.activity.reduce((a, w) => a + w.quotes, 0)).toBe(8);
    expect(d.activity[11].saved).toBe(2); // 2 Nov and 3 Nov
  });

  it("lists every scenario margin, highest first, including the loss", () => {
    expect(d.profitBars.map((b) => b.marginTenths)).toEqual([309, 251, 232, 143, 105, 82, 40, -70]);
    expect(d.profitBars[0].shortName).toBe("Expandable drawer organizer");
    expect(d.productsWithoutScenario).toBe(4);
  });

  it("reports the funnel as current counts with Approved untracked", () => {
    expect(d.funnel.map((f) => f.count)).toEqual([12, 8, 3, null]);
  });

  it("sorts categories by count then name", () => {
    expect(d.categories).toEqual([
      { name: "Automotive", count: 3 },
      { name: "Home & Kitchen", count: 3 },
      { name: "Office Products", count: 2 },
      { name: "Sports & Outdoors", count: 2 },
      { name: "Travel Accessories", count: 2 },
    ]);
  });

  it("derives insights from the records", () => {
    expect(d.insights.map((i) => i.id)).toEqual(["strong-shortlist", "stale", "unevaluated"]);
    expect(d.insights[0].text).toContain("All 3 shortlisted products");
    // Only the pantry bins are active and captured >30 days before 4 Nov (24 Sep → 41 days).
    expect(d.insights[1].text).toBe(
      "Stackable pantry bins, set of 4 was last captured 41 days ago. Refresh its price and supplier quote before comparing.",
    );
    expect(d.insights[2].text).toMatch(/^4 products have no profit scenario yet/);
  });
});

describe("buildDashboard edge cases", () => {
  const empty: WorkspaceData = { asOf: "2026-11-04", products: [], quotes: [], scenarios: [], collections: [] };

  it("marks an empty workspace and produces no insights", () => {
    const d = buildDashboard(empty);
    expect(d.isEmpty).toBe(true);
    expect(d.profitBars).toEqual([]);
    expect(d.insights).toEqual([]);
    expect(d.activity.every((w) => w.saved === 0 && w.quotes === 0)).toBe(true);
  });

  it("handles products with no scenarios (partial data)", () => {
    const d = buildDashboard({ ...DEMO_DATA, scenarios: [] });
    expect(d.profitBars).toEqual([]);
    expect(d.productsWithoutScenario).toBe(12);
    expect(d.funnel[1].count).toBe(0);
    expect(d.insights.map((i) => i.id)).toEqual(["stale", "unevaluated"]);
  });
});
