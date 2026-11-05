import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/admin/settings-view";
import { getNavItem } from "@/lib/navigation";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  const nav = getNavItem("/settings");
  return (
    <>
      <PageHeader crumb={nav.crumb} title={nav.title} subtitle={nav.subtitle} />
      <SettingsView />
    </>
  );
}
