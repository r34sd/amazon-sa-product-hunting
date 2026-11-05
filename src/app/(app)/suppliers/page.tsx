import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { SuppliersView } from "@/components/suppliers/suppliers-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Suppliers" };

export default function Page() {
  const nav = getNavItem("/suppliers");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <SuppliersView />
    </>
  );
}
