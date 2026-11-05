import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { LiveDashboard } from "@/components/dashboard/live-dashboard";
import { DemoDataNote } from "@/components/dashboard/demo-data-note";
import { DEMO_DATA } from "@/lib/demo/fixtures";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const nav = getNavItem("/dashboard");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <DemoDataNote asOf={DEMO_DATA.asOf} />
      <LiveDashboard />
    </>
  );
}
