import {
  Calculator,
  Columns3,
  Factory,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Plug,
  Search,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Page header copy, taken from the v2 prototype. */
  crumb: string;
  title: string;
  subtitle: string;
  /** Plain-language description of what this page will do once built. */
  upcoming: string;
};

/** Sidebar order and labels follow `context/references/Product Hunting App v2.dc.html`. */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    crumb: "Overview",
    title: "Product Hunting Dashboard",
    subtitle: "Workspace-scoped counts and estimates from saved research records.",
    upcoming: "Research counts, internal activity, estimated profitability, research funnel, top categories and AI insights.",
  },
  {
    href: "/research",
    label: "Product Research",
    icon: Search,
    crumb: "Research",
    title: "Product Research",
    subtitle: "Save amazon.sa URLs or ASINs, track status, and see where every value came from.",
    upcoming: "Save an amazon.sa URL or ASIN, filter by status and category, and open product records with field provenance.",
  },
  {
    href: "/collections",
    label: "Collections",
    icon: FolderOpen,
    crumb: "Organise",
    title: "Collections",
    subtitle: "Group saved products for review. Archived collections stay searchable.",
    upcoming: "Create, rename and archive collections, and group products for review.",
  },
  {
    href: "/compare",
    label: "Compare Products",
    icon: Columns3,
    crumb: "Analyse",
    title: "Compare Products",
    subtitle: "Side-by-side view of researching and shortlisted products.",
    upcoming: "Side-by-side comparison where missing and stale values stay visible.",
  },
  {
    href: "/suppliers",
    label: "Suppliers",
    icon: Factory,
    crumb: "Sourcing",
    title: "Suppliers",
    subtitle: "Dated quotes from Alibaba, Made-in-China and AliExpress, kept in their original currency.",
    upcoming: "Manually entered, dated supplier quotes with MOQ, lead time and original currency.",
  },
  {
    href: "/calculator",
    label: "Profit Calculator",
    icon: Calculator,
    crumb: "Analyse",
    title: "Profit Calculator",
    subtitle: "Per-unit estimate with every assumption and formula visible.",
    upcoming: "Tested, decimal-safe per-unit estimates with configurable VAT and fee assumptions.",
  },
  {
    href: "/assistant",
    label: "AI Insights",
    icon: Sparkles,
    crumb: "Assist",
    title: "AI Insights",
    subtitle: "Summaries and explanations grounded in your stored records.",
    upcoming: "A read-only assistant that answers from your saved records and cites them.",
  },
  {
    href: "/reports",
    label: "Reports",
    icon: FileText,
    crumb: "Share",
    title: "Reports",
    subtitle: "Export saved research with source dates and assumptions included.",
    upcoming: "Workspace-scoped CSV export with source dates and assumptions. XLSX and PDF come later.",
  },
  {
    href: "/integrations",
    label: "Integrations",
    icon: Plug,
    crumb: "Connect",
    title: "Integrations",
    subtitle: "Data sources are only used once authorised and confirmed working.",
    upcoming: "Connection status for authorised marketplace and supplier sources. Nothing is connected yet.",
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    crumb: "Admin",
    title: "Settings",
    subtitle: "Workspace, members and release notices.",
    upcoming: "Workspace name and currency, members and roles, and release notices.",
  },
];

export function getNavItem(href: string): NavItem {
  const item = NAV_ITEMS.find((n) => n.href === href);
  if (!item) throw new Error(`Unknown nav route: ${href}`);
  return item;
}

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}
