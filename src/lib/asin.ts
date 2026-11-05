/**
 * Parse an amazon.sa product URL or a bare ASIN (product-research spec):
 * - URLs must be http(s) on amazon.sa / www.amazon.sa with a /dp/ or
 *   /gp/product/ path; other hosts and schemes are rejected.
 * - A bare ASIN is 10 letters/digits.
 * Nothing is fetched; this only reads the text the user typed.
 */
export type AsinParse =
  | { ok: true; asin: string; source: "url" | "asin" }
  | { ok: false; error: string };

const ASIN = /^[A-Z0-9]{10}$/;
const PATH = /\/(?:dp|gp\/product)\/([A-Za-z0-9]{10})(?:[/?#]|$)/;
const HOSTS = new Set(["amazon.sa", "www.amazon.sa"]);
const MAX_INPUT = 2048;

export function parseAsinInput(raw: string): AsinParse {
  const input = raw.trim();
  if (!input) return { ok: false, error: "Paste an amazon.sa product URL or a 10-character ASIN." };
  if (input.length > MAX_INPUT) return { ok: false, error: "That input is too long to be a product link." };

  if (ASIN.test(input.toUpperCase()) && !input.includes("/")) {
    return { ok: true, asin: input.toUpperCase(), source: "asin" };
  }

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`);
  } catch {
    return { ok: false, error: "Enter a valid amazon.sa product URL or 10-character ASIN." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, error: "Only http(s) amazon.sa links are supported." };
  }
  if (!HOSTS.has(url.hostname.toLowerCase())) {
    return { ok: false, error: "Only amazon.sa product links are supported." };
  }
  const m = PATH.exec(url.pathname);
  if (!m) return { ok: false, error: "That link doesn’t point to a product page (/dp/…)." };
  return { ok: true, asin: m[1].toUpperCase(), source: "url" };
}
