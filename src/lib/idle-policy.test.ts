import { describe, expect, it } from "vitest";

import { IDLE_TIMEOUT_MS, IDLE_WARNING_MS, describeDuration, getIdlePhase } from "@/lib/idle-policy";

const T0 = 1_800_000_000_000;

describe("getIdlePhase", () => {
  it("defaults to 15 minutes with a 60-second warning", () => {
    expect(IDLE_TIMEOUT_MS).toBe(900_000);
    expect(IDLE_WARNING_MS).toBe(60_000);
  });

  it("is active right after activity", () => {
    expect(getIdlePhase(T0, T0)).toEqual({ phase: "active", msUntilWarning: 840_000 });
  });

  it("enters the warning exactly 60s before the timeout", () => {
    expect(getIdlePhase(T0 + 839_999, T0).phase).toBe("active");
    expect(getIdlePhase(T0 + 840_000, T0)).toEqual({ phase: "warning", msUntilSignOut: 60_000 });
    expect(getIdlePhase(T0 + 899_999, T0)).toEqual({ phase: "warning", msUntilSignOut: 1 });
  });

  it("expires at the timeout and stays expired (e.g. after the laptop slept)", () => {
    expect(getIdlePhase(T0 + 900_000, T0)).toEqual({ phase: "expired" });
    expect(getIdlePhase(T0 + 8 * 3_600_000, T0)).toEqual({ phase: "expired" });
  });

  it("treats a last-activity time in the future (clock moved back) as just now", () => {
    expect(getIdlePhase(T0, T0 + 5_000)).toEqual({ phase: "active", msUntilWarning: 840_000 });
  });

  it("supports custom policies and rejects invalid ones", () => {
    expect(getIdlePhase(T0 + 25_000, T0, 30_000, 10_000)).toEqual({ phase: "warning", msUntilSignOut: 5_000 });
    expect(() => getIdlePhase(T0, T0, 10_000, 10_000)).toThrow();
    expect(() => getIdlePhase(T0, T0, 0, 0)).toThrow();
  });
});

describe("describeDuration", () => {
  it("reads naturally", () => {
    expect(describeDuration(900_000)).toBe("15 minutes");
    expect(describeDuration(60_000)).toBe("1 minute");
    expect(describeDuration(45_000)).toBe("45 seconds");
    expect(describeDuration(1_000)).toBe("1 second");
    expect(describeDuration(-5)).toBe("0 seconds");
  });
});
