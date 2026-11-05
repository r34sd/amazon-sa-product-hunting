"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";

import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { DEMO_USER } from "@/lib/demo";
import { cn } from "@/lib/utils";

/**
 * Desktop sidebar (≥900px). The collapse toggle and mobile drawer arrive in Phase 2.
 */
export function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Main navigation"
      className="sticky top-0 hidden h-screen w-[220px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-panel px-3 py-[18px] nav:flex"
    >
      <div className="flex items-center gap-2.5 px-1.5">
        <div
          aria-hidden="true"
          className="grid size-7 flex-none place-items-center rounded-lg bg-lime text-[13px] font-semibold text-on-lime"
        >
          PH
        </div>
        <span className="font-semibold whitespace-nowrap">Product Hunting</span>
      </div>

      <nav>
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-[9px] px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150",
                    active
                      ? "bg-lime text-on-lime hover:text-on-lime"
                      : "text-dim hover:bg-panel-hover hover:text-ink",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn("size-[18px] flex-none", active ? "text-on-lime" : "text-[#7c8083]")}
                    strokeWidth={1.75}
                  />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-2">
        <div className="mx-1 h-px bg-line" />
        <div className="flex items-center gap-2.5 rounded-xl border border-line bg-panel-hover px-1.5 py-2">
          <div
            aria-hidden="true"
            className="grid size-8 flex-none place-items-center rounded-full bg-lime text-xs font-semibold text-on-lime"
          >
            {DEMO_USER.initials}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-px whitespace-nowrap">
            <span className="truncate text-[13px] font-medium">{DEMO_USER.name}</span>
            <span className="truncate text-[11px] text-dim">{DEMO_USER.email}</span>
          </div>
          <button
            type="button"
            disabled
            aria-label="Sign out (available once sign-in is built)"
            title="Sign out is available once sign-in is built"
            className="grid size-8 flex-none cursor-not-allowed place-items-center rounded-[9px] border border-line text-faint"
          >
            <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}
