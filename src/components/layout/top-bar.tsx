import Link from "next/link";

import { DEMO_USER, DEMO_WORKSPACE } from "@/lib/demo";
import { SampleDataBadge } from "@/components/layout/sample-data-badge";
import { MobileNav } from "@/components/layout/mobile-nav";

/**
 * Sticky header from the v2 prototype. "+ Add product" opens Product Research;
 * search stays disabled until saved records exist to search (not in the zip build either).
 */
export function TopBar() {
  return (
    <header style={{ viewTransitionName: "app-header" }} className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-[#1d1f20] bg-canvas/85 px-4 py-3.5 backdrop-blur-md sm:px-7">
      <MobileNav />

      <label className="min-w-[180px] flex-1 sm:max-w-[420px]">
        <span className="sr-only">Search products, ASINs, suppliers</span>
        <input
          type="search"
          disabled
          placeholder="Search products, ASINs, suppliers…"
          title="Search is available once research is saved to the database"
          className="h-[38px] w-full cursor-not-allowed rounded-full border border-line bg-panel px-4 text-[13px] text-ink placeholder:text-faint"
        />
      </label>

      <div className="ml-auto flex items-center justify-end gap-2">
        <SampleDataBadge />
        <div className="hidden h-[34px] items-center rounded-full border border-line bg-panel px-3.5 text-[13px] whitespace-nowrap wide:flex">
          {DEMO_WORKSPACE.name}
        </div>
        <Link
          href="/research"
          className="flex h-[34px] items-center rounded-full bg-paper px-3.5 text-[13px] font-medium whitespace-nowrap text-on-lime transition-[filter] hover:text-on-lime hover:brightness-95"
        >
          + Add product
        </Link>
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
