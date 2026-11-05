/**
 * Per-unit amazon.sa profit estimate (financial-calculation-contract.md).
 *
 * - Exact fixed-point decimal arithmetic (BigInt, 6 decimal places, half-up
 *   rounding); no binary floating point in any money value.
 * - VAT rate is an INPUT (default 15%), never hardcoded. Selling price is
 *   VAT-inclusive; output VAT is removed before margin.
 * - Referral fee is applied to the VAT-inclusive price (prototype convention,
 *   shown in the UI as an assumption to verify).
 * - Missing or invalid inputs produce an incomplete estimate listing them:
 *   nothing is silently treated as zero.
 * - Margin/ROI/break-even return null when their denominator is not positive.
 */
export const FORMULA_VERSION = "calc-v1";

export type CalcKey =
  | "price" | "vatRate" | "unit" | "fx" | "prep" | "freight" | "customs"
  | "referral" | "fba" | "ads" | "returns";
export type CalcInputs = Record<CalcKey, string>;

export const CALC_LABELS: Record<CalcKey, string> = {
  price: "selling price",
  vatRate: "VAT rate",
  unit: "supplier unit cost",
  fx: "exchange rate",
  prep: "packaging & prep",
  freight: "freight",
  customs: "import & customs",
  referral: "referral fee",
  fba: "fulfilment fee",
  ads: "advertising",
  returns: "returns allowance",
};

/** Inputs that are percentages (0–100). */
const PERCENT: CalcKey[] = ["vatRate", "referral", "returns"];

/** Example draft scenario (illustrative inputs, not marketplace data). */
export const EXAMPLE_INPUTS: CalcInputs = {
  price: "89", vatRate: "15", unit: "3.20", fx: "3.75", prep: "1.50", freight: "4.00",
  customs: "2.10", referral: "15", fba: "12.50", ads: "6.00", returns: "3",
};

/* ----------------------------- fixed-point ----------------------------- */
const DP = 6;
const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);
const SCALE = BigInt(10) ** BigInt(DP);
const HUNDRED = BigInt(100) * SCALE;

export type Fixed = bigint;

/** "3.2" → 3.200000 as Fixed. Null if empty/invalid/negative/too precise. */
export function parseFixed(input: string): Fixed | null {
  const s = input.trim().replace(/,/g, "");
  const m = new RegExp(`^(\\d{1,12})(?:\\.(\\d{1,${DP}}))?$`).exec(s);
  if (!m) return null;
  return BigInt(m[1]) * SCALE + BigInt((m[2] ?? "").padEnd(DP, "0"));
}

/** Integer division rounded half away from zero. */
function roundDiv(n: bigint, d: bigint): bigint {
  const neg = n < ZERO !== d < ZERO;
  const an = n < ZERO ? -n : n;
  const ad = d < ZERO ? -d : d;
  const q = (an * TWO + ad) / (TWO * ad);
  return neg ? -q : q;
}
const mul = (a: Fixed, b: Fixed): Fixed => roundDiv(a * b, SCALE);
const div = (a: Fixed, b: Fixed): Fixed => roundDiv(a * SCALE, b);
const pct = (p: Fixed): Fixed => div(p, HUNDRED); // 15.000000 → 0.150000

/** Round to `dp` decimals and format, e.g. 23.619565 → "23.62". */
export function formatFixed(x: Fixed, dp = 2): string {
  const factor = BigInt(10) ** BigInt(DP - dp);
  const r = roundDiv(x, factor);
  const neg = r < ZERO;
  const a = neg ? -r : r;
  const base = BigInt(10) ** BigInt(dp);
  const whole = (a / base).toString();
  const frac = dp ? "." + (a % base).toString().padStart(dp, "0") : "";
  return `${neg ? "−" : ""}${whole}${frac}`;
}

/* ------------------------------- compute ------------------------------- */
export type CalcResult =
  | { ok: false; missing: string[]; invalid: string[] }
  | {
      ok: true;
      formulaVersion: string;
      inputs: Record<CalcKey, Fixed>;
      net: Fixed;
      sourcing: Fixed;
      landed: Fixed;
      referral: Fixed;
      returns: Fixed;
      fees: Fixed;
      profit: Fixed;
      /** Percent values (e.g. 30.519…). Null when the denominator is not positive. */
      margin: Fixed | null;
      roi: Fixed | null;
      breakEven: Fixed | null;
    };

export function computeProfit(c: CalcInputs): CalcResult {
  const keys = Object.keys(CALC_LABELS) as CalcKey[];
  const missing: string[] = [];
  const invalid: string[] = [];
  const v = {} as Record<CalcKey, Fixed>;
  for (const k of keys) {
    const raw = c[k] ?? "";
    if (raw.trim() === "") {
      missing.push(CALC_LABELS[k]);
      continue;
    }
    const f = parseFixed(raw);
    if (f === null || (PERCENT.includes(k) && f > HUNDRED) || (k === "fx" && f === ZERO)) {
      invalid.push(CALC_LABELS[k]);
      continue;
    }
    v[k] = f;
  }
  if (missing.length || invalid.length) return { ok: false, missing, invalid };

  const vatFactor = SCALE + pct(v.vatRate); // 1.15
  const net = div(v.price, vatFactor);
  const sourcing = mul(v.unit, v.fx);
  const landed = sourcing + v.prep + v.freight + v.customs;
  const referral = mul(pct(v.referral), v.price);
  const returns = mul(pct(v.returns), net);
  const fees = referral + v.fba + v.ads + returns;
  const profit = net - landed - fees;
  const margin = net > ZERO ? div(mul(profit, HUNDRED), net) : null;
  const roi = landed > ZERO ? div(mul(profit, HUNDRED), landed) : null;
  // Break-even: price P where net(P) − landed − referral(P) − fba − ads − returns(P) = 0
  const denom = div(SCALE - pct(v.returns), vatFactor) - pct(v.referral);
  const breakEven = denom > ZERO ? div(landed + v.fba + v.ads, denom) : null;

  return { ok: true, formulaVersion: FORMULA_VERSION, inputs: v, net, sourcing, landed, referral, returns, fees, profit, margin, roi, breakEven };
}

export const isNegative = (x: Fixed) => x < ZERO;
export const ONE_FIXED = ONE * SCALE;
