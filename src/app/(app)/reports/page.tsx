import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ReportsView } from "@/components/reports/reports-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  const nav = getNavItem("/reports");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <ReportsView />
    </>
  );
}
