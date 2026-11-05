import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { CollectionDetail } from "@/components/collections/collection-detail";

export const metadata: Metadata = { title: "Collection" };

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader
        crumb="Collections / Detail"
        title="Collection"
        subtitle="Products grouped for review, with status and estimated margin."
      />
      <CollectionDetail id={decodeURIComponent(id)} />
    </>
  );
}
