import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { DemoDataNote } from "@/components/dashboard/demo-data-note";
import { buildDashboard } from "@/lib/dashboard";
import { getNavItem } from "@/lib/navigation";
import { getWorkspace } from "@/server/workspace-store";

export const metadata: Metadata = { title: "Dashboard" };

/** Server component: data is read and aggregated on the server; charts are client islands. */
export default async function DashboardPage() {
  const nav = getNavItem("/dashboard");
  const data = await getWorkspace();
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <DemoDataNote asOf={data.asOf} />
      <DashboardView dashboard={buildDashboard(data)} />
    </>
  );
}
