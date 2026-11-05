import { ShellProvider } from "@/components/layout/shell-context";
import { DesktopSidebar } from "@/components/layout/sidebar-nav";
import { TopBar } from "@/components/layout/top-bar";
import { PageReveal } from "@/components/layout/page-reveal";
import { IdleSignOut } from "@/components/layout/idle-sign-out";

/** Sidebar + sticky header + content column, as in the v2 prototype. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ShellProvider>
      <PageReveal kind="arrive" />
      {/* Client island: automatic sign-out after inactivity (with a warning first). */}
      <IdleSignOut />
      <div className="flex min-h-screen">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-paper px-4 py-2 text-on-lime focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <DesktopSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main id="main" tabIndex={-1} className="flex w-full max-w-[1400px] flex-col gap-5 p-4 outline-none sm:p-7">
            {children}
          </main>
        </div>
      </div>
    </ShellProvider>
  );
}
