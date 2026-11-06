import { DEMO_USER, DEMO_WORKSPACE } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { resetDemoAction } from "@/server/actions";
import { btn } from "@/components/ui-kit";

const fieldCls = "h-[38px] rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink";

/** Real changes shipped in this build (not invented notices). */
const RELEASES = [
  { title: "Research, sourcing and admin screens", date: "5 Nov 2026", body: "Product research, collections, compare, suppliers, profit calculator, reports, integrations and settings, all on demo data." },
  { title: "Smoother sign-in and sign-out", date: "5 Nov 2026", body: "Softer transitions from the updated design, with reduced-motion support." },
  { title: "Dashboard on demo data", date: "5 Nov 2026", body: "Metrics, research activity, estimated profitability, funnel and categories computed from a fictional workspace." },
];

/** v2 Settings. Read-only in the demo: workspaces and members arrive with Clerk Organizations + Convex. */
export function SettingsView() {
  return (
    <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
      <div className="flex flex-col gap-4">
        <section aria-labelledby="ws" className="flex flex-col gap-3 rounded-[14px] border border-line bg-panel p-5">
          <h2 id="ws" className="font-semibold">Workspace</h2>
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Name
            <input value={DEMO_WORKSPACE.name} readOnly className={fieldCls} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Marketplace
            <input value={DEMO_WORKSPACE.marketplace} readOnly className={fieldCls + " font-mono"} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Default currency
            <input value={DEMO_WORKSPACE.currency} readOnly className={fieldCls + " font-mono"} />
          </label>
          <p className="text-xs text-faint">Editing workspace settings arrives with saved workspaces.</p>
        </section>
        <section aria-labelledby="demo" className="flex flex-col gap-3 rounded-[14px] border border-line bg-panel p-5">
          <h2 id="demo" className="font-semibold">Demo data</h2>
          <p className="text-[13px] leading-normal text-dim">
            Changes you make (saved products, statuses, quotes, collections, deletions) are kept on this server. Reset to
            restore the original sample records.
          </p>
          {/* Plain server-action form: works without client JS. */}
          <form action={resetDemoAction}>
            <button type="submit" className={cn(btn.base, btn.outline, "h-9 px-4")}>
              Reset demo data
            </button>
          </form>
        </section>
        <section aria-labelledby="members" className="flex flex-col gap-1 rounded-[14px] border border-line bg-panel p-5">
          <div className="flex items-center justify-between pb-2">
            <h2 id="members" className="font-semibold">Members</h2>
            <button type="button" disabled title="Invites need sign-in and email delivery (not set up)" className="cursor-not-allowed text-[13px] text-faint">
              Invite member
            </button>
          </div>
          <div className="flex items-center gap-3 border-t border-line-soft py-2.5">
            <div aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-line text-[11px]">
              {DEMO_USER.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div>{DEMO_USER.name}</div>
              <div className="text-xs text-faint">{DEMO_USER.email}</div>
            </div>
            <span className="font-mono text-[11px] text-dim">OWNER</span>
          </div>
        </section>
      </div>
      <section aria-labelledby="releases" className="flex flex-col gap-1 rounded-[14px] border border-line bg-panel p-5">
        <h2 id="releases" className="pb-2 font-semibold">Release notices</h2>
        <ul>
          {RELEASES.map((r) => (
            <li key={r.title} className="flex flex-col gap-1 border-t border-line-soft py-3">
              <div className="flex justify-between gap-2">
                <span className="font-medium">{r.title}</span>
                <span className="font-mono text-[11px] whitespace-nowrap text-faint">{r.date}</span>
              </div>
              <p className="text-[13px] leading-normal text-dim">{r.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
