import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { CalculatorView } from "@/components/calculator/calculator-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Profit Calculator" };

export default function Page() {
  const nav = getNavItem("/calculator");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <CalculatorView />
    </>
  );
}
