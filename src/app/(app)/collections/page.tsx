import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { CollectionsView } from "@/components/collections/collections-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  const nav = getNavItem("/collections");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <CollectionsView />
    </>
  );
}
