import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { StateBlock } from "@/components/feedback/state-block";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { ProvenanceBadge } from "@/components/data/provenance-badge";
import { StatusPill } from "@/components/data/status-pill";
import { PROVENANCES, RESEARCH_STATUSES } from "@/lib/domain";
import { ToastDemo } from "./toast-demo";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { buildDashboard } from "@/lib/dashboard";
import { DEMO_DATA } from "@/lib/demo/fixtures";
import type { WorkspaceData } from "@/lib/research-types";

const EMPTY_WORKSPACE: WorkspaceData = { asOf: DEMO_DATA.asOf, products: [], quotes: [], scenarios: [], collections: [] };

export const metadata: Metadata = { title: "Design states", robots: { index: false } };

/**
 * Phase 1 review page: every shared UI state in one place for visual sign-off.
 * Not linked from the sidebar and not part of the product.
 */
export default function DesignStatesPage() {
  return (
    <>
      <PageHeader
        crumb="Review"
        title="Design states"
        subtitle="Phase 1 review page showing the shared states from the v2 design. Not part of the product."
      />

      <section aria-labelledby="labels" className="flex flex-col gap-3 rounded-[14px] border border-line bg-panel p-5">
        <h2 id="labels" className="font-semibold">Labels</h2>
        <div className="flex flex-wrap gap-2">
          {RESEARCH_STATUSES.map((s) => (
            <StatusPill key={s} status={s} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {PROVENANCES.map((p) => (
            <ProvenanceBadge key={p} provenance={p} />
          ))}
        </div>
      </section>

      <section aria-labelledby="toast" className="flex flex-col gap-3 rounded-[14px] border border-line bg-panel p-5">
        <h2 id="toast" className="font-semibold">Toast</h2>
        <ToastDemo />
      </section>

      <section aria-labelledby="states" className="flex flex-col gap-4">
        <h2 id="states" className="font-semibold">Page states</h2>
        <StateBlock variant="empty" />
        <StateBlock variant="permission" />
        <StateBlock variant="error" />
        <StateBlock variant="upcoming" />
      </section>

      <section aria-labelledby="loading" className="flex flex-col gap-4">
        <h2 id="loading" className="font-semibold">Loading</h2>
        <LoadingSkeleton label="Loading example" />
      </section>

      <section aria-labelledby="dash-empty" className="flex flex-col gap-4">
        <h2 id="dash-empty" className="font-semibold">Dashboard: empty workspace</h2>
        <DashboardView dashboard={buildDashboard(EMPTY_WORKSPACE)} />
      </section>

      <section aria-labelledby="dash-partial" className="flex flex-col gap-4">
        <h2 id="dash-partial" className="font-semibold">Dashboard: partial data (no profit scenarios yet)</h2>
        <DashboardView dashboard={buildDashboard({ ...DEMO_DATA, scenarios: [] })} />
      </section>
    </>
  );
}
