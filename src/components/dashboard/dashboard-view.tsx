import type { Dashboard } from "@/lib/dashboard";
import { StateBlock } from "@/components/feedback/state-block";
import { MetricCards } from "@/components/dashboard/metric-cards";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { ProfitabilityChart } from "@/components/dashboard/profitability-chart";
import { ResearchFunnel } from "@/components/dashboard/research-funnel";
import { TopCategories } from "@/components/dashboard/top-categories";
import { AiInsights } from "@/components/dashboard/ai-insights";

/** v2 dashboard layout. Pure presentation of a computed `Dashboard`. */
export function DashboardView({ dashboard: d }: { dashboard: Dashboard }) {
  if (d.isEmpty) {
    return (
      <StateBlock
        variant="empty"
        body="Once products are saved, this dashboard shows research counts, weekly activity, estimated margins and the research funnel, all computed from your own records."
      />
    );
  }

  return (
    // Container queries keep the grid correct whether the sidebar is expanded or collapsed.
    <div className="@container flex flex-col gap-4">
      <MetricCards metrics={d.metrics} />
      <ActivityChart weeks={d.activity} />
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ProfitabilityChart bars={d.profitBars} withoutScenario={d.productsWithoutScenario} />
        <ResearchFunnel stages={d.funnel} />
      </div>
      <div className="grid gap-4 @4xl:grid-cols-3">
        <TopCategories categories={d.categories} />
        <AiInsights insights={d.insights} className="@4xl:col-span-2" />
      </div>
    </div>
  );
}
