import type { WorkspaceData } from "@/lib/research-types";
import { collections, itemTypes, items } from "@/lib/mock-data";

/**
 * FICTIONAL DEMO WORKSPACE, not real marketplace or supplier data.
 *
 * Products (items), categories (item types), collections and the demo user come from
 * the single source of truth, src/lib/mock-data.ts. This file only adds what that file
 * doesn't hold: supplier quotes, profit scenarios and the fixed "as of" date.
 *
 * Follows context/features/seed-spec.md: 12 invented products across 5 categories,
 * status mix 3 NEW / 4 RESEARCHING / 3 SHORTLISTED / 2 REJECTED, no ASINs, no real
 * supplier companies ("Demo Supplier A"...), 5 collections, 8 profit scenarios with
 * positive, low and negative results. Ratings, review counts and sales ranks are
 * left empty: they may only come from an authorised source or the user.
 * Money is integer minor units. Selling prices EXCLUDE VAT; fees are illustrative,
 * not Amazon.sa fee schedules.
 *
 * Replaced by persisted records once the database phase is approved.
 */
const typeName = new Map(itemTypes.map((t) => [t.id, t.name]));

export const DEMO_DATA: WorkspaceData = {
  asOf: "2026-11-04",

  products: items.map(({ typeId, ...item }) => ({
    ...item,
    category: typeName.get(typeId) ?? null,
    asin: null,
    brand: null,
    rating: null,
    reviewCount: null,
    salesRank: null,
  })),

  quotes: [
    { id: "q-1", productId: "p-drawer-organizer", platform: "Alibaba", supplierLabel: "Demo Supplier A", unitCost: 2800, currency: "SAR", moq: 500, leadDays: 25, quotedOn: "2026-10-24" },
    { id: "q-2", productId: "p-drawer-organizer", platform: "Made-in-China", supplierLabel: "Demo Supplier B", unitCost: 2650, currency: "SAR", moq: 1000, leadDays: 30, quotedOn: "2026-10-21" },
    { id: "q-3", productId: "p-seat-gap", platform: "Alibaba", supplierLabel: "Demo Supplier C", unitCost: 1500, currency: "SAR", moq: 300, leadDays: 20, quotedOn: "2026-10-19" },
    { id: "q-4", productId: "p-packing-cubes", platform: "AliExpress", supplierLabel: "Demo Supplier D", unitCost: 1100, currency: "USD", moq: 1, leadDays: 12, quotedOn: "2026-10-28" },
    { id: "q-5", productId: "p-packing-cubes", platform: "Alibaba", supplierLabel: "Demo Supplier E", unitCost: 3300, currency: "SAR", moq: 400, leadDays: 24, quotedOn: "2026-10-30" },
    { id: "q-6", productId: "p-pantry-bins", platform: "Made-in-China", supplierLabel: "Demo Supplier F", unitCost: 5200, currency: "SAR", moq: 200, leadDays: 28, quotedOn: "2026-09-10" },
    { id: "q-7", productId: "p-detailing-kit", platform: "Alibaba", supplierLabel: "Demo Supplier G", unitCost: 3600, currency: "SAR", moq: 500, leadDays: 22, quotedOn: "2026-10-14" },
    { id: "q-8", productId: "p-cable-tray", platform: "AliExpress", supplierLabel: "Demo Supplier H", unitCost: 650, currency: "USD", moq: 1, leadDays: 14, quotedOn: "2026-10-22" },
  ],

  scenarios: [
    { id: "s-1", productId: "p-drawer-organizer", name: "Base case", sellingPriceSar: 8900, sourcingSar: 2800, shippingSar: 900, marketplaceFeesSar: 1950, otherCostsSar: 500 },
    { id: "s-2", productId: "p-pantry-bins", name: "Base case", sellingPriceSar: 11900, sourcingSar: 5200, shippingSar: 1800, marketplaceFeesSar: 2850, otherCostsSar: 800 },
    { id: "s-3", productId: "p-seat-gap", name: "Base case", sellingPriceSar: 5900, sourcingSar: 1500, shippingSar: 600, marketplaceFeesSar: 1820, otherCostsSar: 500 },
    { id: "s-4", productId: "p-detailing-kit", name: "Base case", sellingPriceSar: 7900, sourcingSar: 3600, shippingSar: 1100, marketplaceFeesSar: 2050, otherCostsSar: 500 },
    { id: "s-5", productId: "p-trunk-divider", name: "Base case", sellingPriceSar: 6900, sourcingSar: 3900, shippingSar: 1500, marketplaceFeesSar: 1580, otherCostsSar: 400 },
    { id: "s-6", productId: "p-packing-cubes", name: "Base case", sellingPriceSar: 9900, sourcingSar: 3300, shippingSar: 1200, marketplaceFeesSar: 2500, otherCostsSar: 600 },
    { id: "s-7", productId: "p-cable-tray", name: "Base case", sellingPriceSar: 6500, sourcingSar: 2400, shippingSar: 900, marketplaceFeesSar: 1770, otherCostsSar: 500 },
    { id: "s-8", productId: "p-document-sorter", name: "Base case", sellingPriceSar: 4500, sourcingSar: 1900, shippingSar: 700, marketplaceFeesSar: 1320, otherCostsSar: 400 },
  ],

  collections: collections.map(({ itemIds, ...c }) => ({ ...c, productIds: itemIds })),
};
