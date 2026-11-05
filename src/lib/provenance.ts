import type { Provenance } from "@/lib/domain";
import type { IsoDate } from "@/lib/research-types";
import { dayNumber } from "@/lib/format";
import { STALE_AFTER_DAYS } from "@/lib/dashboard";

/**
 * Provenance of a user-captured value (PRD §6.4):
 * - no value → MISSING (never treated as zero)
 * - captured more than STALE_AFTER_DAYS before `asOf` → STALE
 * - otherwise USER_ENTERED (nothing is VERIFIED until an authorised source exists)
 */
export function capturedProvenance(value: unknown, capturedOn: IsoDate | null, asOf: IsoDate): Provenance {
  if (value === null || value === undefined || value === "") return "MISSING";
  if (capturedOn && dayNumber(asOf) - dayNumber(capturedOn) > STALE_AFTER_DAYS) return "STALE";
  return "USER_ENTERED";
}

export function isStale(date: IsoDate, asOf: IsoDate): boolean {
  return dayNumber(asOf) - dayNumber(date) > STALE_AFTER_DAYS;
}
