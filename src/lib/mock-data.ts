/**
 * MOCK DATA: the single source of truth for the dashboard UI until the database
 * (Prisma + Neon) is implemented. Import from here; don't copy these records elsewhere.
 *
 * Everything is FICTIONAL (context/features/seed-spec.md): no real ASINs, products,
 * suppliers or people. The InsightX screenshot only informed the shape (a user account,
 * typed items grouped into collections); none of its numbers are used
 * (project-overview.md §9A).
 *
 * Money is integer halalas (SAR × 100); prices exclude VAT. Dates are ISO "YYYY-MM-DD".
 * `null` means "not available" (shown as Missing), never zero.
 *
 * Supplier quotes and profit scenarios live in ./demo/fixtures.ts, which builds the
 * full demo workspace from this file.
 */
import type { ResearchStatus } from "@/lib/domain";

export type MockUser = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: "OWNER" | "MEMBER";
  workspace: { name: string; marketplace: string; currency: string };
};

export type MockItemType = { id: string; name: string };

export type MockItem = {
  id: string;
  title: string;
  typeId: string; // MockItemType.id
  status: ResearchStatus;
  listPriceSar: number | null;
  weightGrams: number | null;
  notes: string;
  savedOn: string;
  capturedOn: string | null;
};

export type MockCollection = {
  id: string;
  name: string;
  itemIds: string[]; // MockItem.id
  archived: boolean;
  updatedOn: string;
};

/** The current (demo) signed-in user and their workspace. */
export const currentUser: MockUser = {
  id: "u-demo",
  name: "Demo Researcher",
  email: "demo@example.com",
  initials: "DR",
  role: "OWNER",
  workspace: { name: "Demo Product Research", marketplace: "amazon.sa", currency: "SAR" },
};

/** Item types = product categories. */
export const itemTypes: MockItemType[] = [
  { id: "home-kitchen", name: "Home & Kitchen" },
  { id: "automotive", name: "Automotive" },
  { id: "travel", name: "Travel Accessories" },
  { id: "office", name: "Office Products" },
  { id: "sports", name: "Sports & Outdoors" },
];

/** Items = researched products. */
export const items: MockItem[] = [
  { id: "p-drawer-organizer", title: "Expandable drawer organizer", typeId: "home-kitchen", status: "SHORTLISTED", listPriceSar: 8900, weightGrams: 380, notes: "Fits standard 40–60 cm drawers. Check that the adjustable dividers lock firmly.", savedOn: "2026-09-08", capturedOn: "2026-10-28" },
  { id: "p-pantry-bins", title: "Stackable pantry bins, set of 4", typeId: "home-kitchen", status: "RESEARCHING", listPriceSar: 11900, weightGrams: 1450, notes: "Bulky for its price; freight may dominate.", savedOn: "2026-09-22", capturedOn: "2026-09-24" },
  { id: "p-sink-caddy", title: "Silicone sink caddy", typeId: "home-kitchen", status: "NEW", listPriceSar: null, weightGrams: null, notes: "", savedOn: "2026-11-03", capturedOn: null },
  { id: "p-seat-gap", title: "Car seat gap organizer", typeId: "automotive", status: "SHORTLISTED", listPriceSar: 5900, weightGrams: 210, notes: "Light and small; likely a low fulfilment tier.", savedOn: "2026-08-25", capturedOn: "2026-10-27" },
  { id: "p-detailing-kit", title: "Microfiber detailing kit", typeId: "automotive", status: "RESEARCHING", listPriceSar: 7900, weightGrams: 520, notes: "", savedOn: "2026-10-06", capturedOn: "2026-10-20" },
  { id: "p-trunk-divider", title: "Trunk storage divider", typeId: "automotive", status: "REJECTED", listPriceSar: 6900, weightGrams: 1800, notes: "Estimated loss after fees and freight.", savedOn: "2026-08-18", capturedOn: "2026-09-01" },
  { id: "p-packing-cubes", title: "Packing cube set, 6 pieces", typeId: "travel", status: "SHORTLISTED", listPriceSar: 9900, weightGrams: 640, notes: "Two quotes; the AliExpress one has a 1-unit MOQ for samples.", savedOn: "2026-10-13", capturedOn: "2026-10-30" },
  { id: "p-luggage-straps", title: "Luggage strap set", typeId: "travel", status: "NEW", listPriceSar: null, weightGrams: null, notes: "", savedOn: "2026-10-29", capturedOn: null },
  { id: "p-cable-tray", title: "Adjustable desk cable tray", typeId: "office", status: "RESEARCHING", listPriceSar: 6500, weightGrams: 450, notes: "", savedOn: "2026-10-20", capturedOn: "2026-10-21" },
  { id: "p-document-sorter", title: "Document sorter", typeId: "office", status: "REJECTED", listPriceSar: 4500, weightGrams: 700, notes: "Margin too thin after fees.", savedOn: "2026-09-15", capturedOn: "2026-09-16" },
  { id: "p-bottle-carrier", title: "Reusable water bottle carrier", typeId: "sports", status: "RESEARCHING", listPriceSar: 4900, weightGrams: 150, notes: "Needs a supplier quote before a scenario can be built.", savedOn: "2026-10-27", capturedOn: "2026-10-28" },
  { id: "p-gym-towels", title: "Compact gym towel set", typeId: "sports", status: "NEW", listPriceSar: null, weightGrams: null, notes: "", savedOn: "2026-11-02", capturedOn: null },
];

/** Collections group items for review. */
export const collections: MockCollection[] = [
  { id: "c-home", name: "Home Organization Opportunities", itemIds: ["p-drawer-organizer", "p-pantry-bins", "p-sink-caddy"], archived: false, updatedOn: "2026-11-03" },
  { id: "c-auto", name: "Automotive Accessories", itemIds: ["p-seat-gap", "p-detailing-kit", "p-trunk-divider"], archived: false, updatedOn: "2026-10-27" },
  { id: "c-travel", name: "Travel Essentials", itemIds: ["p-packing-cubes", "p-luggage-straps"], archived: false, updatedOn: "2026-10-30" },
  { id: "c-watch", name: "High-Margin Watchlist", itemIds: ["p-drawer-organizer", "p-seat-gap", "p-packing-cubes", "p-cable-tray"], archived: false, updatedOn: "2026-10-30" },
  { id: "c-quotes", name: "Supplier Quotes Pending", itemIds: ["p-bottle-carrier", "p-sink-caddy", "p-gym-towels"], archived: false, updatedOn: "2026-11-03" },
];
