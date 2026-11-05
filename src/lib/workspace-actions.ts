import type { ResearchStatus } from "@/lib/domain";
import { RESEARCH_STATUSES } from "@/lib/domain";
import { parseAsinInput } from "@/lib/asin";
import { parseMinorUnits } from "@/lib/format";
import {
  SUPPLIER_PLATFORMS,
  type Currency,
  type SupplierPlatform,
  type WorkspaceData,
} from "@/lib/research-types";

/**
 * Pure workspace mutations used by the demo store. Each returns a NEW
 * WorkspaceData or an error message, and never mutates its input. The same
 * validation rules move server-side once persistence exists.
 */
export type ActionResult<T = void> =
  | { ok: true; data: WorkspaceData; value: T }
  | { ok: false; error: string };

const nextId = (prefix: string, existing: { id: string }[]) => {
  let n = existing.length + 1;
  while (existing.some((e) => e.id === `${prefix}-new-${n}`)) n++;
  return `${prefix}-new-${n}`;
};

export function saveProduct(data: WorkspaceData, input: string): ActionResult<string> {
  const parsed = parseAsinInput(input);
  if (!parsed.ok) return parsed;
  const existing = data.products.find((p) => p.asin === parsed.asin);
  if (existing) return { ok: false, error: `Already saved: ${existing.title}.` };
  const id = nextId("p", data.products);
  return {
    ok: true,
    value: id,
    data: {
      ...data,
      products: [
        {
          id,
          title: `Untitled product (${parsed.asin})`,
          asin: parsed.asin,
          category: null,
          brand: null,
          status: "NEW",
          listPriceSar: null,
          rating: null,
          reviewCount: null,
          salesRank: null,
          weightGrams: null,
          notes: "",
          savedOn: data.asOf,
          capturedOn: null,
        },
        ...data.products,
      ],
    },
  };
}

export function setStatus(data: WorkspaceData, productId: string, status: ResearchStatus): ActionResult {
  if (!RESEARCH_STATUSES.includes(status)) return { ok: false, error: "Unknown status." };
  if (!data.products.some((p) => p.id === productId)) return { ok: false, error: "Product not found." };
  return {
    ok: true,
    value: undefined,
    data: { ...data, products: data.products.map((p) => (p.id === productId ? { ...p, status } : p)) },
  };
}

/** Deletes a product and everything that belongs to it (quotes, scenarios, collection links). */
export function deleteProduct(data: WorkspaceData, productId: string): ActionResult<string> {
  const target = data.products.find((p) => p.id === productId);
  if (!target) return { ok: false, error: "Product not found." };
  return {
    ok: true,
    value: target.title,
    data: {
      ...data,
      products: data.products.filter((p) => p.id !== productId),
      quotes: data.quotes.filter((q) => q.productId !== productId),
      scenarios: data.scenarios.filter((s) => s.productId !== productId),
      collections: data.collections.map((c) =>
        c.productIds.includes(productId)
          ? { ...c, productIds: c.productIds.filter((id) => id !== productId), updatedOn: data.asOf }
          : c,
      ),
    },
  };
}

export type QuoteDraft = {
  productId: string;
  platform: SupplierPlatform;
  supplierLabel: string;
  unitCost: string;
  currency: Currency;
  moq: string;
  leadDays: string;
};

const optionalPositiveInt = (s: string): number | null | "invalid" => {
  const t = s.trim().replace(/,/g, "");
  if (!t) return null;
  if (!/^\d{1,7}$/.test(t) || Number(t) < 1) return "invalid";
  return Number(t);
};

export function addQuote(data: WorkspaceData, draft: QuoteDraft): ActionResult<string> {
  if (!data.products.some((p) => p.id === draft.productId)) return { ok: false, error: "Choose a product for this quote." };
  if (!SUPPLIER_PLATFORMS.includes(draft.platform)) return { ok: false, error: "Choose a supplier platform." };
  const label = draft.supplierLabel.trim();
  if (!label) return { ok: false, error: "Enter the supplier’s name." };
  if (label.length > 120) return { ok: false, error: "Supplier name must be 120 characters or fewer." };
  const unitCost = parseMinorUnits(draft.unitCost);
  if (unitCost === null || unitCost === 0) return { ok: false, error: "Enter a unit cost greater than zero, with up to 2 decimals." };
  if (draft.currency !== "SAR" && draft.currency !== "USD") return { ok: false, error: "Choose the quote currency." };
  const moq = optionalPositiveInt(draft.moq);
  if (moq === "invalid") return { ok: false, error: "MOQ must be a whole number of 1 or more." };
  const leadDays = optionalPositiveInt(draft.leadDays);
  if (leadDays === "invalid") return { ok: false, error: "Lead time must be a whole number of days." };

  const id = nextId("q", data.quotes);
  return {
    ok: true,
    value: id,
    data: {
      ...data,
      quotes: [
        { id, productId: draft.productId, platform: draft.platform, supplierLabel: label, unitCost, currency: draft.currency, moq, leadDays, quotedOn: data.asOf },
        ...data.quotes,
      ],
    },
  };
}

export function createCollection(data: WorkspaceData, name: string): ActionResult<string> {
  const n = name.trim();
  if (!n) return { ok: false, error: "Give the collection a name." };
  if (n.length > 80) return { ok: false, error: "Collection names must be 80 characters or fewer." };
  if (data.collections.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
    return { ok: false, error: `A collection called “${n}” already exists.` };
  }
  const id = nextId("c", data.collections);
  return {
    ok: true,
    value: id,
    data: { ...data, collections: [...data.collections, { id, name: n, productIds: [], archived: false, updatedOn: data.asOf }] },
  };
}
