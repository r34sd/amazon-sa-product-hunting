import { describe, expect, it } from "vitest";

import { csvCell, toCsv } from "@/lib/csv";

describe("csv", () => {
  it("neutralises formula-like text cells", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("+1")).toBe("'+1");
    expect(csvCell("-2+3")).toBe("'-2+3");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });
  it("leaves real numbers alone, including negatives", () => {
    expect(csvCell(-4.8)).toBe("-4.8");
    expect(csvCell(0)).toBe("0");
    expect(csvCell(Number.NaN)).toBe("");
  });
  it("quotes commas, quotes and newlines", () => {
    expect(csvCell('Set, of "4"')).toBe('"Set, of ""4"""');
    expect(csvCell("a\nb")).toBe('"a\nb"');
  });
  it("writes empty cells for null and joins rows with CRLF", () => {
    expect(toCsv([["a", null, 1], ["b", undefined, 2]])).toBe("a,,1\r\nb,,2");
  });
});
