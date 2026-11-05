"use client";

import { useMemo } from "react";

import { buildDashboard } from "@/lib/dashboard";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { DashboardView } from "@/components/dashboard/dashboard-view";

/** Dashboard computed from the shared demo workspace, so status changes and new quotes show up here. */
export function LiveDashboard() {
  const { data } = useWorkspace();
  const dashboard = useMemo(() => buildDashboard(data), [data]);
  return <DashboardView dashboard={dashboard} />;
}
