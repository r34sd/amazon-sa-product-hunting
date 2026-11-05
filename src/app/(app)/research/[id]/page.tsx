import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ProductDetail } from "@/components/research/product-detail";

export const metadata: Metadata = { title: "Product record" };

/** Server component (params/searchParams stream in behind ./loading.tsx). */
export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[]>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  return (
    <>
      <PageHeader
        crumb="Research / Product"
        title="Product record"
        subtitle="Each field shows its provenance and capture date. Verified requires evidence."
      />
      <ProductDetail id={decodeURIComponent(id)} justSaved={sp.saved === "1"} />
    </>
  );
}
