import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { DemoDataNote } from "@/components/dashboard/demo-data-note";
import { buildDashboard } from "@/lib/dashboard";
import { DEMO_DATA } from "@/lib/demo/fixtures";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const nav = getNavItem("/dashboard");
  // Demo fixtures until the database phase; the view only ever sees computed values.
  const dashboard = buildDashboard(DEMO_DATA);
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <DemoDataNote asOf={DEMO_DATA.asOf} />
      <DashboardView dashboard={dashboard} />
    </>
  );
}
