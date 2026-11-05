import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ProductDetail } from "@/components/research/product-detail";

export const metadata: Metadata = { title: "Product record" };

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader
        crumb="Research / Product"
        title="Product record"
        subtitle="Each field shows its provenance and capture date. Verified requires evidence."
      />
      <ProductDetail id={decodeURIComponent(id)} />
    </>
  );
}
