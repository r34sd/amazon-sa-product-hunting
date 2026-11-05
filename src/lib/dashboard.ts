import type { Halalas, IsoDate, ProfitScenario, WorkspaceData } from "@/lib/research-types";
import { dayNumber, formatDate, formatDayMonth, isoFromDayNumber, mondayOf } from "@/lib/format";

/** Records last captured more than this many days ago are treated as stale (v2 release notice). */
export const STALE_AFTER_DAYS = 30;
/** Weeks of history kept for the activity chart (the UI offers 4 / 8 / 12). */
export const ACTIVITY_WEEKS = 12;
/** Margin threshold, in tenths of a percent, used by the sample insight rule. */
export const INSIGHT_MARGIN_TENTHS = 150;

export type ScenarioResult = {
  costSar: Halalas;
  profitSar: Halalas;
  /** Margin on the (VAT-exclusive) selling price in tenths of a percent; null if price ≤ 0. */
  marginTenths: number | null;
};

/**
 * Per-unit estimate for a demo scenario, in exact integer halalas.
 * Demo-only arithmetic: the tested, configurable calculator (VAT basis, fee
 * schedules, break-even, ROI) is built in the calculator phase.
 */
export function evaluateScenario(s: ProfitScenario): ScenarioResult {
  const costSar = s.sourcingSar + s.shippingSar + s.marketplaceFeesSar + s.otherCostsSar;
  const profitSar = s.sellingPriceSar - costSar;
  const marginTenths = s.sellingPriceSar > 0 ? Math.round((profitSar * 1000) / s.sellingPriceSar) : null;
  return { costSar, profitSar, marginTenths };
}

export type Metric = { key: string; label: string; value: number; note: string; highlight?: boolean };
export type ActivityWeek = { weekStart: IsoDate; label: string; saved: number; quotes: number };
export type ProfitBar = {
  productId: string;
  title: string;
  shortName: string;
  priceSar: Halalas;
  costSar: Halalas;
  profitSar: Halalas;
  marginTenths: number;
};
export type FunnelStage = { label: string; count: number | null; note?: string };
export type CategoryCount = { name: string; count: number };
export type Insight = { id: string; tone: "positive" | "warning" | "danger"; text: string; source: string };

export type Dashboard = {
  isEmpty: boolean;
  metrics: Metric[];
  activity: ActivityWeek[];
  profitBars: ProfitBar[];
  productsWithoutScenario: number;
  funnel: FunnelStage[];
  categories: CategoryCount[];
  insights: Insight[];
};

const shortName = (title: string) => title.split(",")[0];

export function buildDashboard(data: WorkspaceData): Dashboard {
  const { products, quotes, scenarios, collections } = data;
  const today = dayNumber(data.asOf);
  const count = (status: string) => products.filter((p) => p.status === status).length;

  // First scenario per product (one "Base case" each in the demo data).
  const scenarioByProduct = new Map<string, ProfitScenario>();
  for (const s of scenarios) if (!scenarioByProduct.has(s.productId)) scenarioByProduct.set(s.productId, s);

  /* metrics */
  const activeCollections = collections.filter((c) => !c.archived).length;
  const archivedCollections = collections.length - activeCollections;
  const metrics: Metric[] = [
    { key: "saved", label: "Saved products", value: products.length, note: "All statuses" },
    { key: "researching", label: "Researching", value: count("RESEARCHING"), note: "In progress" },
    { key: "shortlisted", label: "Shortlisted", value: count("SHORTLISTED"), note: "Ready for supplier review", highlight: true },
    {
      key: "collections",
      label: "Collections",
      value: activeCollections,
      note: archivedCollections ? `${archivedCollections} archived` : "None archived",
    },
  ];

  /* weekly internal activity (products saved, supplier quotes added) */
  const firstMonday = mondayOf(today) - 7 * (ACTIVITY_WEEKS - 1);
  const activity: ActivityWeek[] = Array.from({ length: ACTIVITY_WEEKS }, (_, i) => {
    const start = firstMonday + 7 * i;
    const inWeek = (iso: IsoDate) => {
      const d = dayNumber(iso);
      return d >= start && d < start + 7;
    };
    const weekStart = isoFromDayNumber(start);
    return {
      weekStart,
      label: formatDayMonth(weekStart),
      saved: products.filter((p) => inWeek(p.savedOn)).length,
      quotes: quotes.filter((q) => inWeek(q.quotedOn)).length,
    };
  });

  /* estimated profitability (products with a scenario), highest margin first */
  const profitBars: ProfitBar[] = [];
  for (const p of products) {
    const s = scenarioByProduct.get(p.id);
    if (!s) continue;
    const r = evaluateScenario(s);
    if (r.marginTenths === null) continue;
    profitBars.push({
      productId: p.id,
      title: p.title,
      shortName: shortName(p.title),
      priceSar: s.sellingPriceSar,
      costSar: r.costSar,
      profitSar: r.profitSar,
      marginTenths: r.marginTenths,
    });
  }
  profitBars.sort((a, b) => b.marginTenths - a.marginTenths);

  /* research funnel: current status counts, not a historical conversion funnel */
  const analysed = products.filter((p) => scenarioByProduct.has(p.id)).length;
  const funnel: FunnelStage[] = [
    { label: "Saved", count: products.length },
    { label: "Analysed", count: analysed, note: "Has a profit scenario" },
    { label: "Shortlisted", count: count("SHORTLISTED") },
    { label: "Approved", count: null, note: "Not tracked yet" },
  ];

  /* top researched categories */
  const catMap = new Map<string, number>();
  for (const p of products) {
    const name = p.category ?? "Uncategorised";
    catMap.set(name, (catMap.get(name) ?? 0) + 1);
  }
  const categories = [...catMap.entries()]
    .map(([name, n]) => ({ name, count: n }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  /* rule-based sample insights, each derived from (and citing) the records above */
  const insights: Insight[] = [];
  const shortlisted = products.filter((p) => p.status === "SHORTLISTED");
  const strong = shortlisted.filter((p) => {
    const bar = profitBars.find((b) => b.productId === p.id);
    return bar && bar.marginTenths >= INSIGHT_MARGIN_TENTHS;
  });
  if (strong.length) {
    const all = strong.length === shortlisted.length;
    insights.push({
      id: "strong-shortlist",
      tone: "positive",
      text: `${all ? `All ${strong.length}` : `${strong.length} of ${shortlisted.length}`} shortlisted product${strong.length === 1 ? " has" : "s have"} an estimated margin of ${INSIGHT_MARGIN_TENTHS / 10}% or more under sample assumptions. Prices are sample values, not verified.`,
      source: `From ${strong.length} product record${strong.length === 1 ? "" : "s"} · ${strong.length} scenario${strong.length === 1 ? "" : "s"}`,
    });
  }

  const stale = products
    .filter((p) => p.status !== "REJECTED" && p.capturedOn && today - dayNumber(p.capturedOn) > STALE_AFTER_DAYS)
    .sort((a, b) => dayNumber(a.capturedOn!) - dayNumber(b.capturedOn!));
  if (stale.length) {
    const oldest = stale[0];
    const age = today - dayNumber(oldest.capturedOn!);
    insights.push({
      id: "stale",
      tone: "warning",
      text:
        stale.length === 1
          ? `${oldest.title} was last captured ${age} days ago. Refresh its price and supplier quote before comparing.`
          : `${stale.length} active products were last captured over ${STALE_AFTER_DAYS} days ago, the oldest ${age} days ago (${oldest.title}). Refresh them before comparing.`,
      source: `Captured ${formatDate(oldest.capturedOn!)} · marked stale`,
    });
  }

  const unevaluated = products.filter((p) => p.status !== "REJECTED" && !scenarioByProduct.has(p.id));
  if (unevaluated.length) {
    insights.push({
      id: "unevaluated",
      tone: "danger",
      text: `${unevaluated.length} product${unevaluated.length === 1 ? " has" : "s have"} no profit scenario yet, so ${unevaluated.length === 1 ? "it" : "they"} can’t be evaluated: ${unevaluated.map((p) => p.title).join(", ")}.`,
      source: `From ${unevaluated.length} product record${unevaluated.length === 1 ? "" : "s"}`,
    });
  }

  return {
    isEmpty: products.length === 0,
    metrics,
    activity,
    profitBars,
    productsWithoutScenario: products.length - analysed,
    funnel,
    categories,
    insights,
  };
}
