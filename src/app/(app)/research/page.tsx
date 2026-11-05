import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Unplug } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui-kit";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { SaveProductForm } from "@/components/research/save-product-form";
import { ResearchTable } from "@/components/research/research-table";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Product Research" };

/** Server component. Client islands: the save form only. Filters are URL links. */
export default function ResearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const nav = getNavItem("/research");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <Card className="flex flex-col gap-3 p-5">
        <h2 className="font-semibold">Save an amazon.sa product</h2>
        <SaveProductForm />
        <div role="note" className="flex items-start gap-3 rounded-[10px] border border-amber-line bg-amber/7 px-3.5 py-3">
          <Unplug aria-hidden="true" className="mt-px size-4 flex-none text-amber" strokeWidth={1.75} />
          <p className="flex-1 text-[13px] leading-normal text-[#d9c79f]">
            Amazon Selling Partner API isn’t connected. Products still save, with fields marked Missing until you enter
            or verify them. Nothing is fetched from the link.
          </p>
          <Link href="/integrations" className="flex-none text-[13px] whitespace-nowrap text-amber hover:text-amber">
            View integrations
          </Link>
        </div>
      </Card>
      {/* searchParams are request-time data, so the table streams in behind Suspense (Cache Components). */}
      <Suspense fallback={<LoadingSkeleton label="Loading products" />}>
        <ResearchTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}
