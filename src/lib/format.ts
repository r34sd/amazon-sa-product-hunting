import type { Halalas, IsoDate } from "@/lib/research-types";

/** "SAR 89.00", "−SAR 4.80". Exact: integer halalas only, no float maths. */
export function formatSar(h: Halalas): string {
  if (!Number.isInteger(h)) throw new Error(`formatSar expects integer halalas, got ${h}`);
  const sign = h < 0 ? "−" : "";
  const abs = Math.abs(h);
  const riyals = Math.floor(abs / 100).toLocaleString("en-US");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}SAR ${riyals}.${rest}`;
}

/** Tenths of a percent (309) → "30.9%". */
export function formatTenthsPct(tenths: number): string {
  const sign = tenths < 0 ? "−" : "";
  const abs = Math.abs(tenths);
  return `${sign}${Math.floor(abs / 10)}.${abs % 10}%`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Days since 1970-01-01 (UTC) for an ISO date. Throws on malformed input. */
export function dayNumber(iso: IsoDate): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`Invalid ISO date: ${iso}`);
  return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86_400_000;
}

export function isoFromDayNumber(n: number): IsoDate {
  return new Date(n * 86_400_000).toISOString().slice(0, 10);
}

/** "24 Sep 2026" (locale-independent so server and client render identically). */
export function formatDate(iso: IsoDate): string {
  const d = new Date(dayNumber(iso) * 86_400_000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "24 Sep" */
export function formatDayMonth(iso: IsoDate): string {
  const d = new Date(dayNumber(iso) * 86_400_000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Monday on or before the given date, as a day number. */
export function mondayOf(dayNum: number): number {
  const weekday = new Date(dayNum * 86_400_000).getUTCDay(); // 0 = Sun
  return dayNum - ((weekday + 6) % 7);
}
