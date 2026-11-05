import { describe, expect, it } from "vitest";

import { DEMO_DATA } from "@/lib/demo/fixtures";
import { addQuote, createCollection, deleteProduct, saveProduct, setStatus, type QuoteDraft } from "@/lib/workspace-actions";
import { parseMinorUnits } from "@/lib/format";

const draft = (over: Partial<QuoteDraft> = {}): QuoteDraft => ({
  productId: "p-seat-gap",
  platform: "AliExpress",
  supplierLabel: "Demo Supplier Z",
  unitCost: "12.5",
  currency: "USD",
  moq: "",
  leadDays: "18",
  ...over,
});

describe("saveProduct", () => {
  it("adds a NEW product with missing fields, dated as-of", () => {
    const r = saveProduct(DEMO_DATA, "https://www.amazon.sa/dp/B0ABC12345");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const p = r.data.products[0];
    expect(p).toMatchObject({ id: r.value, asin: "B0ABC12345", status: "NEW", listPriceSar: null, rating: null, savedOn: DEMO_DATA.asOf });
    expect(r.data.products).toHaveLength(13);
    expect(DEMO_DATA.products).toHaveLength(12); // input untouched
  });
  it("refuses duplicates and invalid input", () => {
    const first = saveProduct(DEMO_DATA, "B0ABC12345");
    if (!first.ok) throw new Error();
    expect(saveProduct(first.data, "amazon.sa/dp/b0abc12345")).toMatchObject({ ok: false });
    expect(saveProduct(DEMO_DATA, "https://amazon.com/dp/B0ABC12345")).toMatchObject({ ok: false });
  });
});

describe("setStatus", () => {
  it("changes only the target product", () => {
    const r = setStatus(DEMO_DATA, "p-sink-caddy", "RESEARCHING");
    if (!r.ok) throw new Error();
    expect(r.data.products.find((p) => p.id === "p-sink-caddy")!.status).toBe("RESEARCHING");
    expect(r.data.products.filter((p) => p.status === "RESEARCHING")).toHaveLength(5);
  });
  it("rejects unknown products", () => {
    expect(setStatus(DEMO_DATA, "nope", "NEW").ok).toBe(false);
  });
});

describe("deleteProduct", () => {
  it("cascades to quotes, scenarios and collection links", () => {
    const r = deleteProduct(DEMO_DATA, "p-packing-cubes");
    if (!r.ok) throw new Error();
    expect(r.value).toBe("Packing cube set, 6 pieces");
    expect(r.data.products.some((p) => p.id === "p-packing-cubes")).toBe(false);
    expect(r.data.quotes.some((q) => q.productId === "p-packing-cubes")).toBe(false);
    expect(r.data.scenarios.some((s) => s.productId === "p-packing-cubes")).toBe(false);
    expect(r.data.collections.flatMap((c) => c.productIds)).not.toContain("p-packing-cubes");
    expect(r.data.collections).toHaveLength(5); // collections themselves stay
  });
});

describe("addQuote", () => {
  it("stores the quote in its original currency, dated as-of", () => {
    const r = addQuote(DEMO_DATA, draft());
    if (!r.ok) throw new Error(r.error);
    expect(r.data.quotes[0]).toMatchObject({ unitCost: 1250, currency: "USD", moq: null, leadDays: 18, quotedOn: DEMO_DATA.asOf, platform: "AliExpress" });
  });
  it("validates every field", () => {
    expect(addQuote(DEMO_DATA, draft({ supplierLabel: "  " }))).toMatchObject({ ok: false });
    expect(addQuote(DEMO_DATA, draft({ unitCost: "0" }))).toMatchObject({ ok: false });
    expect(addQuote(DEMO_DATA, draft({ unitCost: "1.234" }))).toMatchObject({ ok: false });
    expect(addQuote(DEMO_DATA, draft({ moq: "2.5" }))).toMatchObject({ ok: false });
    expect(addQuote(DEMO_DATA, draft({ productId: "missing" }))).toMatchObject({ ok: false });
  });
});

describe("createCollection", () => {
  it("adds an empty collection and blocks duplicate names", () => {
    const r = createCollection(DEMO_DATA, "Ramadan gifting");
    if (!r.ok) throw new Error();
    expect(r.data.collections.at(-1)).toMatchObject({ name: "Ramadan gifting", productIds: [], archived: false });
    expect(createCollection(r.data, "ramadan GIFTING").ok).toBe(false);
    expect(createCollection(DEMO_DATA, "   ").ok).toBe(false);
  });
});

describe("parseMinorUnits", () => {
  it("parses exactly or refuses", () => {
    expect(parseMinorUnits("3.2")).toBe(320);
    expect(parseMinorUnits("1,250.05")).toBe(125005);
    expect(parseMinorUnits("-1")).toBeNull();
    expect(parseMinorUnits("1.234")).toBeNull();
  });
});
