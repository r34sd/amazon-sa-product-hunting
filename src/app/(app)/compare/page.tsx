import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { CompareView } from "@/components/compare/compare-view";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Compare Products" };

/** Server component; the selection is in the URL, so it streams in behind Suspense. */
export default function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const nav = getNavItem("/compare");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <Suspense fallback={<LoadingSkeleton label="Loading comparison" />}>
        <CompareView searchParams={searchParams} />
      </Suspense>
    </>
  );
}
