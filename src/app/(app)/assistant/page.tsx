import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { AssistantView } from "@/components/assistant/assistant-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "AI Insights" };

export default function Page() {
  const nav = getNavItem("/assistant");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <AssistantView />
    </>
  );
}
