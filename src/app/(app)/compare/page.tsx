import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { CompareView } from "@/components/compare/compare-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Compare Products" };

export default function Page() {
  const nav = getNavItem("/compare");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <CompareView />
    </>
  );
}
