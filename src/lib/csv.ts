/**
 * CSV writer with formula-injection protection (security-and-privacy.md):
 * text cells starting with = + - @ tab or CR are prefixed with an apostrophe so
 * spreadsheet apps treat them as text. Numbers are written as-is.
 */
export type CsvCell = string | number | null | undefined;

const DANGEROUS = /^[=+\-@\t\r]/;

export function csvCell(value: CsvCell): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  let s = value;
  if (DANGEROUS.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: CsvCell[][]): string {
  // CRLF line endings per RFC 4180; BOM-free (callers add one for Excel if needed).
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}
