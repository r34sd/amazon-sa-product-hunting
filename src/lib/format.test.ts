import { describe, expect, it } from "vitest";

import { dayNumber, formatDate, formatDayMonth, formatSar, formatTenthsPct, mondayOf, isoFromDayNumber } from "@/lib/format";

describe("formatSar", () => {
  it("formats integer halalas exactly", () => {
    expect(formatSar(8900)).toBe("SAR 89.00");
    expect(formatSar(5)).toBe("SAR 0.05");
    expect(formatSar(0)).toBe("SAR 0.00");
    expect(formatSar(123456789)).toBe("SAR 1,234,567.89");
  });
  it("uses a true minus sign for negatives", () => {
    expect(formatSar(-480)).toBe("−SAR 4.80");
  });
  it("rejects non-integer input instead of rounding silently", () => {
    expect(() => formatSar(10.5)).toThrow();
  });
});

describe("formatTenthsPct", () => {
  it("formats tenths of a percent", () => {
    expect(formatTenthsPct(309)).toBe("30.9%");
    expect(formatTenthsPct(40)).toBe("4.0%");
    expect(formatTenthsPct(0)).toBe("0.0%");
    expect(formatTenthsPct(-70)).toBe("−7.0%");
  });
});

describe("dates", () => {
  it("round-trips ISO dates", () => {
    expect(isoFromDayNumber(dayNumber("2026-11-04"))).toBe("2026-11-04");
  });
  it("rejects malformed dates", () => {
    expect(() => dayNumber("04/11/2026")).toThrow();
  });
  it("formats without locale dependence", () => {
    expect(formatDate("2026-09-24")).toBe("24 Sep 2026");
    expect(formatDayMonth("2026-08-17")).toBe("17 Aug");
  });
  it("finds the Monday of a week", () => {
    expect(isoFromDayNumber(mondayOf(dayNumber("2026-11-04")))).toBe("2026-11-02"); // Wed → Mon
    expect(isoFromDayNumber(mondayOf(dayNumber("2026-11-02")))).toBe("2026-11-02"); // Mon → same
    expect(isoFromDayNumber(mondayOf(dayNumber("2026-11-08")))).toBe("2026-11-02"); // Sun → previous Mon
  });
});
