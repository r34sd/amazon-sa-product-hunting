import { PageHeader } from "@/components/layout/page-header";
import { StateBlock } from "@/components/feedback/state-block";
import { getNavItem } from "@/lib/navigation";

/** Phase 1 stand-in for a section that isn't built yet. It says so plainly. */
export function PlaceholderPage({ href }: { href: string }) {
  const item = getNavItem(href);
  return (
    <>
      <PageHeader crumb={item.crumb} title={item.title} subtitle={item.subtitle} />
      <StateBlock variant="upcoming" title={`${item.label} is coming in a later phase`} body={item.upcoming} />
    </>
  );
}
