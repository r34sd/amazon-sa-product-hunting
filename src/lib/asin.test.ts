import { describe, expect, it } from "vitest";

import { parseAsinInput } from "@/lib/asin";

describe("parseAsinInput", () => {
  it("accepts a bare ASIN, normalised to upper case", () => {
    expect(parseAsinInput(" b0abc12345 ")).toEqual({ ok: true, asin: "B0ABC12345", source: "asin" });
  });
  it("accepts amazon.sa product URLs with or without scheme", () => {
    for (const u of [
      "https://www.amazon.sa/dp/B0ABC12345",
      "https://www.amazon.sa/Some-Title/dp/B0ABC12345/ref=sr_1_1?keywords=x",
      "amazon.sa/gp/product/B0ABC12345",
      "http://amazon.sa/dp/b0abc12345#reviews",
    ]) {
      expect(parseAsinInput(u)).toEqual({ ok: true, asin: "B0ABC12345", source: "url" });
    }
  });
  it("rejects other hosts, schemes and non-product pages", () => {
    expect(parseAsinInput("https://www.amazon.com/dp/B0ABC12345").ok).toBe(false);
    expect(parseAsinInput("https://amazon.sa.evil.example/dp/B0ABC12345").ok).toBe(false);
    expect(parseAsinInput("javascript:alert(1)").ok).toBe(false);
    expect(parseAsinInput("ftp://amazon.sa/dp/B0ABC12345").ok).toBe(false);
    expect(parseAsinInput("https://www.amazon.sa/s?k=bottle").ok).toBe(false);
  });
  it("rejects empty, short and oversized input", () => {
    expect(parseAsinInput("").ok).toBe(false);
    expect(parseAsinInput("B0ABC").ok).toBe(false);
    expect(parseAsinInput("a".repeat(3000)).ok).toBe(false);
  });
});
