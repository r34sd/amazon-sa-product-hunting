"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";

import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { DEMO_USER } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { useShell } from "@/components/layout/shell-context";

type SidebarContentProps = {
  /** Icon-only rail (desktop collapsed state). */
  collapsed?: boolean;
  /** Called after a link is chosen (used to close the mobile drawer). */
  onNavigate?: () => void;
  /** Rendered in the header row (collapse toggle or drawer close button). */
  headerAction?: React.ReactNode;
  /** Rendered above the profile block (desktop collapse toggle). */
  footerAction?: React.ReactNode;
};

type NavListProps = { collapsed: boolean; onNavigate?: () => void };

function ActiveNavList(props: NavListProps) {
  return <NavList {...props} pathname={usePathname()} />;
}

function NavList({ pathname, collapsed, onNavigate }: NavListProps & { pathname: string | null }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname !== null && isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                "flex h-9 items-center gap-3 rounded-[9px] px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150",
                active ? "bg-lime text-on-lime hover:text-on-lime" : "text-dim hover:bg-panel-hover hover:text-ink",
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn("size-[18px] flex-none", active ? "text-on-lime" : "text-[#7c8083]")}
                strokeWidth={1.75}
              />
              <span className={cn(collapsed && "sr-only")}>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Brand, navigation and user block shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed = false, onNavigate, headerAction, footerAction }: SidebarContentProps) {
  const { signOut } = useShell();

  return (
    <div className="flex h-full flex-col gap-5 px-3 py-[18px]">
      <div className="flex items-center gap-2.5 px-1.5">
        <div
          aria-hidden="true"
          className="grid size-7 flex-none place-items-center rounded-lg bg-lime text-[13px] font-semibold text-on-lime"
        >
          PH
        </div>
        <span className={cn("flex-1 font-semibold whitespace-nowrap", collapsed && "sr-only")}>Product Hunting</span>
        {headerAction}
      </div>

      <nav aria-label="Main">
        {/* The active item depends on the URL, which dynamic routes only know at request
            time (Cache Components). The fallback is the same list without highlighting. */}
        <Suspense fallback={<NavList pathname={null} collapsed={collapsed} onNavigate={onNavigate} />}>
          <ActiveNavList collapsed={collapsed} onNavigate={onNavigate} />
        </Suspense>
      </nav>

      <div className="mt-auto flex flex-col gap-0.5">
        {footerAction}
        <div className="mx-1 my-1.5 h-px bg-line" />
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-1.5 py-2",
            collapsed ? "flex-col" : "border border-line bg-panel-hover",
          )}
        >
          <div
            role="img"
            aria-label={`${DEMO_USER.name} (demo account)`}
            className="grid size-8 flex-none place-items-center rounded-full bg-lime text-xs font-semibold text-on-lime"
          >
            {DEMO_USER.initials}
          </div>
          <div className={cn("flex min-w-0 flex-1 flex-col gap-px whitespace-nowrap", collapsed && "sr-only")}>
            <span className="truncate text-[13px] font-medium">{DEMO_USER.name}</span>
            <span className="truncate text-[11px] text-dim">{DEMO_USER.email}</span>
          </div>
          <button
            type="button"
            onClick={() => signOut("manual")}
            aria-label="Sign out of demo"
            title="Sign out of demo (returns to the sign-in screen)"
            className="grid size-8 flex-none place-items-center rounded-[9px] border border-line text-dim transition-colors duration-150 hover:border-danger-line hover:bg-danger/8 hover:text-danger"
          >
            <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Desktop sidebar (≥900px): 220px expanded or a 64px icon rail. */
export function DesktopSidebar() {
  const { collapsed, toggleCollapsed } = useShell();
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      aria-label="Sidebar"
      // Stays still during page transitions (see globals.css).
      style={{ viewTransitionName: "app-sidebar" }}
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 overflow-x-hidden overflow-y-auto border-r border-line bg-panel transition-[width] duration-200 ease-out nav:block",
        collapsed ? "w-16" : "w-[220px]",
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        footerAction={
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={label}
            aria-expanded={!collapsed}
            title={label}
            className="flex h-[34px] items-center rounded-[9px] px-2.5 text-dim transition-colors duration-150 hover:text-lime"
          >
            <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
          </button>
        }
      />
    </aside>
  );
}

/** Close button used inside the mobile drawer header. */
export function DrawerCloseIcon() {
  return <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />;
}
