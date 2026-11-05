import { describe, expect, it } from "vitest";

import { EXAMPLE_INPUTS, computeProfit, formatFixed, parseFixed, type CalcInputs } from "@/lib/calculator";

const ok = (c: CalcInputs) => {
  const r = computeProfit(c);
  if (!r.ok) throw new Error(`expected ok, got missing=${r.missing} invalid=${r.invalid}`);
  return r;
};

describe("parseFixed / formatFixed", () => {
  it("parses exact decimals", () => {
    expect(formatFixed(parseFixed("3.2")!)).toBe("3.20");
    expect(formatFixed(parseFixed("1,250.5")!)).toBe("1250.50");
    expect(formatFixed(parseFixed("0.125")!, 2)).toBe("0.13"); // half away from zero
  });
  it("rejects negatives, junk and excess precision", () => {
    for (const bad of ["-1", "abc", "1.2.3", "1.1234567", ""]) expect(parseFixed(bad)).toBeNull();
  });
  it("formats negatives with a true minus sign", () => {
    expect(formatFixed(-parseFixed("4.805")!)).toBe("−4.81");
  });
});

describe("computeProfit, prototype example (15% VAT, VAT-inclusive price)", () => {
  const r = ok(EXAMPLE_INPUTS);
  it("matches the v2 prototype's published figures", () => {
    expect(formatFixed(r.net)).toBe("77.39");
    expect(formatFixed(r.sourcing)).toBe("12.00");
    expect(formatFixed(r.landed)).toBe("19.60");
    expect(formatFixed(r.referral)).toBe("13.35");
    expect(formatFixed(r.returns)).toBe("2.32");
    expect(formatFixed(r.profit)).toBe("23.62");
    expect(formatFixed(r.margin!, 1)).toBe("30.5");
    expect(formatFixed(r.roi!, 0)).toBe("121");
    expect(formatFixed(r.breakEven!)).toBe("54.94");
    expect(r.formulaVersion).toBe("calc-v1");
  });
  it("profit at the break-even price is ~zero", () => {
    const atBe = ok({ ...EXAMPLE_INPUTS, price: formatFixed(r.breakEven!, 6) });
    expect(Math.abs(Number(formatFixed(atBe.profit, 2)))).toBeLessThanOrEqual(0.01);
  });
});

describe("computeProfit, configurable VAT and edge cases", () => {
  it("uses the VAT rate input instead of a hardcoded 15%", () => {
    const r = ok({ ...EXAMPLE_INPUTS, vatRate: "0" });
    expect(formatFixed(r.net)).toBe("89.00");
  });
  it("reports a loss without hiding it", () => {
    const r = ok({ ...EXAMPLE_INPUTS, price: "40" });
    expect(r.profit < BigInt(0)).toBe(true);
    expect(formatFixed(r.profit).startsWith("−")).toBe(true);
  });
  it("never treats missing inputs as zero", () => {
    const r = computeProfit({ ...EXAMPLE_INPUTS, freight: "", fba: "  " });
    expect(r).toEqual({ ok: false, missing: ["freight", "fulfilment fee"], invalid: [] });
  });
  it("flags invalid inputs separately from missing ones", () => {
    const r = computeProfit({ ...EXAMPLE_INPUTS, referral: "150", fx: "0", unit: "-2" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.invalid).toEqual(["supplier unit cost", "exchange rate", "referral fee"]);
  });
  it("returns null margin/ROI/break-even instead of dividing by zero", () => {
    const r = ok({ ...EXAMPLE_INPUTS, price: "0", unit: "0", prep: "0", freight: "0", customs: "0" });
    expect(r.margin).toBeNull();
    expect(r.roi).toBeNull();
    const noBe = ok({ ...EXAMPLE_INPUTS, referral: "100" });
    expect(noBe.breakEven).toBeNull();
  });
});
