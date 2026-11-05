import { evaluateScenario, type ScenarioResult } from "@/lib/dashboard";
import type { Currency, ProfitScenario, SupplierQuote, WorkspaceData } from "@/lib/research-types";

export function scenarioFor(data: WorkspaceData, productId: string): ProfitScenario | undefined {
  return data.scenarios.find((s) => s.productId === productId);
}

export function scenarioResultFor(data: WorkspaceData, productId: string): (ScenarioResult & { scenario: ProfitScenario }) | null {
  const s = scenarioFor(data, productId);
  return s ? { ...evaluateScenario(s), scenario: s } : null;
}

export function quotesFor(data: WorkspaceData, productId: string): SupplierQuote[] {
  return data.quotes.filter((q) => q.productId === productId);
}

/**
 * Cheapest quote per currency. Quotes in different currencies are never
 * compared or converted without a stated exchange rate.
 */
export function cheapestByCurrency(quotes: SupplierQuote[]): SupplierQuote[] {
  const best = new Map<Currency, SupplierQuote>();
  for (const q of quotes) {
    const cur = best.get(q.currency);
    if (!cur || q.unitCost < cur.unitCost) best.set(q.currency, q);
  }
  return [...best.values()].sort((a, b) => a.currency.localeCompare(b.currency));
}

export const formatWeight = (g: number | null) => (g === null ? null : g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${g} g`);
