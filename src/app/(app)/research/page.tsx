import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ResearchView } from "@/components/research/research-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Product Research" };

export default function ResearchPage() {
  const nav = getNavItem("/research");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <ResearchView />
    </>
  );
}
