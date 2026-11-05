import type { ResearchStatus } from "@/lib/domain";

/**
 * UI-side shapes for research records. These are NOT the database schema; that
 * is designed in the database phase (context/features/database-spec.md).
 *
 * Money is stored as integer halalas (1 SAR = 100 halalas) so sums and
 * comparisons are exact. Dates are ISO calendar dates ("YYYY-MM-DD").
 */
export type Halalas = number;
export type IsoDate = string;

export type ResearchProduct = {
  id: string;
  title: string;
  category: string;
  status: ResearchStatus;
  /** Day the record was saved to the workspace. */
  savedOn: IsoDate;
  /** Day the price/listing details were last captured; null if never. */
  capturedOn: IsoDate | null;
};

export type SupplierPlatform = "Alibaba" | "Made-in-China" | "AliExpress";

export type SupplierQuote = {
  id: string;
  productId: string;
  platform: SupplierPlatform;
  supplierLabel: string;
  unitCostSar: Halalas;
  moq: number;
  leadDays: number;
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
};

export type WorkspaceData = {
  /** "Today" for all date maths, so renders are deterministic. */
  asOf: IsoDate;
  products: ResearchProduct[];
  quotes: SupplierQuote[];
  scenarios: ProfitScenario[];
  collections: ResearchCollection[];
};
