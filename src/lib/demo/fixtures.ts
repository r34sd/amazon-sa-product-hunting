import type { WorkspaceData } from "@/lib/research-types";

/**
 * FICTIONAL DEMO WORKSPACE, not real marketplace or supplier data.
 *
 * Follows context/features/seed-spec.md: 12 invented products across 5 categories,
 * status mix 3 NEW / 4 RESEARCHING / 3 SHORTLISTED / 2 REJECTED, no ASINs, no real
 * supplier companies ("Demo Supplier A"...), 5 collections, 8 profit scenarios with
 * positive, low and negative results. All money is integer halalas (SAR × 100).
 * Selling prices are assumed to EXCLUDE VAT; fees are illustrative, not Amazon.sa
 * fee schedules.
 *
 * Replaced by persisted records once the database phase is approved.
 */
export const DEMO_DATA: WorkspaceData = {
  asOf: "2026-11-04",

  products: [
    { id: "p-drawer-organizer", title: "Expandable drawer organizer", category: "Home & Kitchen", status: "SHORTLISTED", savedOn: "2026-09-08", capturedOn: "2026-10-28" },
    { id: "p-pantry-bins", title: "Stackable pantry bins, set of 4", category: "Home & Kitchen", status: "RESEARCHING", savedOn: "2026-09-22", capturedOn: "2026-09-24" },
    { id: "p-sink-caddy", title: "Silicone sink caddy", category: "Home & Kitchen", status: "NEW", savedOn: "2026-11-03", capturedOn: null },
    { id: "p-seat-gap", title: "Car seat gap organizer", category: "Automotive", status: "SHORTLISTED", savedOn: "2026-08-25", capturedOn: "2026-10-27" },
    { id: "p-detailing-kit", title: "Microfiber detailing kit", category: "Automotive", status: "RESEARCHING", savedOn: "2026-10-06", capturedOn: "2026-10-20" },
    { id: "p-trunk-divider", title: "Trunk storage divider", category: "Automotive", status: "REJECTED", savedOn: "2026-08-18", capturedOn: "2026-09-01" },
    { id: "p-packing-cubes", title: "Packing cube set, 6 pieces", category: "Travel Accessories", status: "SHORTLISTED", savedOn: "2026-10-13", capturedOn: "2026-10-30" },
    { id: "p-luggage-straps", title: "Luggage strap set", category: "Travel Accessories", status: "NEW", savedOn: "2026-10-29", capturedOn: null },
    { id: "p-cable-tray", title: "Adjustable desk cable tray", category: "Office Products", status: "RESEARCHING", savedOn: "2026-10-20", capturedOn: "2026-10-21" },
    { id: "p-document-sorter", title: "Document sorter", category: "Office Products", status: "REJECTED", savedOn: "2026-09-15", capturedOn: "2026-09-16" },
    { id: "p-bottle-carrier", title: "Reusable water bottle carrier", category: "Sports & Outdoors", status: "RESEARCHING", savedOn: "2026-10-27", capturedOn: "2026-10-28" },
    { id: "p-gym-towels", title: "Compact gym towel set", category: "Sports & Outdoors", status: "NEW", savedOn: "2026-11-02", capturedOn: null },
  ],

  quotes: [
    { id: "q-1", productId: "p-drawer-organizer", platform: "Alibaba", supplierLabel: "Demo Supplier A", unitCostSar: 2800, moq: 500, leadDays: 25, quotedOn: "2026-10-24" },
    { id: "q-2", productId: "p-drawer-organizer", platform: "Made-in-China", supplierLabel: "Demo Supplier B", unitCostSar: 2650, moq: 1000, leadDays: 30, quotedOn: "2026-10-21" },
    { id: "q-3", productId: "p-seat-gap", platform: "Alibaba", supplierLabel: "Demo Supplier C", unitCostSar: 1500, moq: 300, leadDays: 20, quotedOn: "2026-10-19" },
    { id: "q-4", productId: "p-packing-cubes", platform: "AliExpress", supplierLabel: "Demo Supplier D", unitCostSar: 4100, moq: 1, leadDays: 12, quotedOn: "2026-10-28" },
    { id: "q-5", productId: "p-packing-cubes", platform: "Alibaba", supplierLabel: "Demo Supplier E", unitCostSar: 3300, moq: 400, leadDays: 24, quotedOn: "2026-10-30" },
    { id: "q-6", productId: "p-pantry-bins", platform: "Made-in-China", supplierLabel: "Demo Supplier F", unitCostSar: 5200, moq: 200, leadDays: 28, quotedOn: "2026-09-10" },
    { id: "q-7", productId: "p-detailing-kit", platform: "Alibaba", supplierLabel: "Demo Supplier G", unitCostSar: 3600, moq: 500, leadDays: 22, quotedOn: "2026-10-14" },
    { id: "q-8", productId: "p-cable-tray", platform: "AliExpress", supplierLabel: "Demo Supplier H", unitCostSar: 2400, moq: 1, leadDays: 14, quotedOn: "2026-10-22" },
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

  collections: [
    { id: "c-home", name: "Home Organization Opportunities", productIds: ["p-drawer-organizer", "p-pantry-bins", "p-sink-caddy"], archived: false },
    { id: "c-auto", name: "Automotive Accessories", productIds: ["p-seat-gap", "p-detailing-kit", "p-trunk-divider"], archived: false },
    { id: "c-travel", name: "Travel Essentials", productIds: ["p-packing-cubes", "p-luggage-straps"], archived: false },
    { id: "c-watch", name: "High-Margin Watchlist", productIds: ["p-drawer-organizer", "p-seat-gap", "p-packing-cubes", "p-cable-tray"], archived: false },
    { id: "c-quotes", name: "Supplier Quotes Pending", productIds: ["p-bottle-carrier", "p-sink-caddy", "p-gym-towels"], archived: false },
  ],
};
