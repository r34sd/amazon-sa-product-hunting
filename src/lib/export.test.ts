import { describe, expect, it } from "vitest";

import { buildExportCsv } from "@/lib/export";
import { DEMO_DATA } from "@/lib/demo/fixtures";

const all = { products: true, quotes: true, scenarios: true, sources: true };

describe("buildExportCsv", () => {
  it("labels the file as demo data and counts sections", () => {
    const { csv, sections } = buildExportCsv(DEMO_DATA, all);
    expect(csv.split("\r\n")[0]).toContain("DEMO DATA");
    expect(sections).toBe(3);
  });
  it("leaves missing values blank instead of writing zero", () => {
    const { csv } = buildExportCsv(DEMO_DATA, all);
    const sink = csv.split("\r\n").find((l) => l.startsWith("Silicone sink caddy"))!;
    expect(sink).toBe("Silicone sink caddy,,Home & Kitchen,NEW,,MISSING,,2026-11-03,");
  });
  it("keeps quote currencies and exact amounts", () => {
    const { csv } = buildExportCsv(DEMO_DATA, all);
    expect(csv).toContain('"Packing cube set, 6 pieces",AliExpress,Demo Supplier D,11,USD,1,12,2026-10-28,USER_ENTERED');
    expect(csv).toContain('"Stackable pantry bins, set of 4",Made-in-China,Demo Supplier F,52,SAR,200,28,2026-09-10,STALE');
  });
  it("includes negative profit as a real number, not an injection-escaped string", () => {
    const { csv } = buildExportCsv(DEMO_DATA, all);
    expect(csv).toContain("Trunk storage divider,Base case,69,39,15,15.8,4,-4.8,-7");
  });
  it("escapes formula-like text a user might enter", () => {
    const data = { ...DEMO_DATA, products: [{ ...DEMO_DATA.products[0], title: "=cmd|' /C calc'!A0" }] };
    const { csv } = buildExportCsv(data, { products: true, quotes: false, scenarios: false, sources: false });
    expect(csv).toContain("'=cmd|' /C calc'!A0");
  });
  it("respects the chosen sections", () => {
    const { csv, sections } = buildExportCsv(DEMO_DATA, { products: false, quotes: true, scenarios: false, sources: false });
    expect(sections).toBe(1);
    expect(csv).not.toContain("Assumptions");
    expect(csv).not.toContain("Provenance");
  });
});
