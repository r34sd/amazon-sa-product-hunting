import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { IntegrationsList } from "@/components/admin/integrations-list";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Integrations" };

export default function Page() {
  const nav = getNavItem("/integrations");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <IntegrationsList />
    </>
  );
}
