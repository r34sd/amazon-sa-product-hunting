import { Menu } from "lucide-react";

import { DEMO_USER, DEMO_WORKSPACE } from "@/lib/demo";
import { SampleDataBadge } from "@/components/layout/sample-data-badge";

/**
 * Sticky header from the v2 prototype. Search, Add product and the mobile menu
 * are visible but disabled until their phases are built (dashboard-phase-1-spec).
 */
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-[#1d1f20] bg-canvas/85 px-4 py-3.5 backdrop-blur-md sm:px-7">
      <button
        type="button"
        disabled
        aria-label="Open navigation (mobile drawer available in the next phase)"
        title="Mobile navigation drawer is available in the next phase"
        className="grid size-[38px] flex-none cursor-not-allowed place-items-center rounded-[10px] border border-line bg-panel text-dim nav:hidden"
      >
        <Menu aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      </button>

      <label className="min-w-[180px] flex-1 sm:max-w-[420px]">
        <span className="sr-only">Search products, ASINs, suppliers</span>
        <input
          type="search"
          disabled
          placeholder="Search products, ASINs, suppliers…"
          title="Search is available once product research is built"
          className="h-[38px] w-full cursor-not-allowed rounded-full border border-line bg-panel px-4 text-[13px] text-ink placeholder:text-faint"
        />
      </label>

      <div className="ml-auto flex items-center justify-end gap-2">
        <SampleDataBadge />
        <div className="hidden h-[34px] items-center rounded-full border border-line bg-panel px-3.5 text-[13px] whitespace-nowrap wide:flex">
          {DEMO_WORKSPACE.name}
        </div>
        <button
          type="button"
          disabled
          title="Adding products is available once product research is built"
          className="h-[34px] cursor-not-allowed rounded-full bg-paper px-3.5 text-[13px] font-medium whitespace-nowrap text-on-lime opacity-60"
        >
          + Add product
        </button>
        <div
          aria-label={`Signed in as ${DEMO_USER.name} (demo)`}
          role="img"
          className="grid size-[34px] flex-none place-items-center rounded-full bg-line text-xs font-medium"
        >
          {DEMO_USER.initials}
        </div>
      </div>
    </header>
  );
}
