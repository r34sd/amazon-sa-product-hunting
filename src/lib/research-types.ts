import type { ResearchStatus } from "@/lib/domain";

/**
 * UI-side shapes for research records. These are NOT the database schema; that
 * is designed in the database phase (context/features/database-spec.md).
 *
 * Money is stored as integer minor units (SAR halalas or USD cents) so sums and
 * comparisons are exact. Dates are ISO calendar dates ("YYYY-MM-DD").
 * `null` always means "not available", never zero.
 */
export type Halalas = number;
export type IsoDate = string;
export type Currency = "SAR" | "USD";

export type ResearchProduct = {
  id: string;
  title: string;
  /** Null until the user enters one; demo records have none (seed-spec). */
  asin: string | null;
  category: string | null;
  brand: string | null;
  status: ResearchStatus;
  /** Selling price excluding VAT, as entered by the user. */
  listPriceSar: Halalas | null;
  /** Marketplace metrics: only from an authorised source or the user; demo keeps them empty. */
  rating: number | null;
  reviewCount: number | null;
  salesRank: number | null;
  weightGrams: number | null;
  notes: string;
  /** Day the record was saved to the workspace. */
  savedOn: IsoDate;
  /** Day the price/listing details were last captured; null if never. */
  capturedOn: IsoDate | null;
};

export const SUPPLIER_PLATFORMS = ["Alibaba", "Made-in-China", "AliExpress"] as const;
export type SupplierPlatform = (typeof SUPPLIER_PLATFORMS)[number];

export type SupplierQuote = {
  id: string;
  productId: string;
  platform: SupplierPlatform;
  supplierLabel: string;
  /** Unit cost in minor units of `currency`, kept as quoted (no silent conversion). */
  unitCost: number;
  currency: Currency;
  moq: number | null;
  leadDays: number | null;
  quotedOn: IsoDate;
};

/** Per-unit scenario inputs. Selling price is assumed to EXCLUDE VAT. */
export type ProfitScenario = {
  id: string;
  productId: string;
  name: string;
  sellingPriceSar: Halalas;
  sourcingSar: Halalas;
  shippingSar: Halalas;
  marketplaceFeesSar: Halalas;
  otherCostsSar: Halalas;
};

export type ResearchCollection = {
  id: string;
  name: string;
  productIds: string[];
  archived: boolean;
  updatedOn: IsoDate;
};

export type WorkspaceData = {
  /** "Today" for all date maths, so renders are deterministic. */
  asOf: IsoDate;
  products: ResearchProduct[];
  quotes: SupplierQuote[];
  scenarios: ProfitScenario[];
  collections: ResearchCollection[];
};
