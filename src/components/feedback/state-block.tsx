import { Hourglass, PackageSearch, ShieldX, TriangleAlert, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Variant = "empty" | "permission" | "error" | "upcoming";

const VARIANTS: Record<
  Variant,
  { icon: LucideIcon; role: "status" | "alert"; border: string; iconWrap: string; title: string; body: string }
> = {
  empty: {
    icon: PackageSearch,
    role: "status",
    border: "border-line",
    iconWrap: "bg-line-soft text-ink-2",
    title: "No products saved yet",
    body: "Paste an amazon.sa URL or ASIN to create your first research record. It saves even without a marketplace connection.",
  },
  permission: {
    icon: ShieldX,
    role: "alert",
    border: "border-danger-line",
    iconWrap: "bg-danger/12 text-danger",
    title: "You don’t have access to this workspace",
    body: "Your account isn’t a member of this workspace, or your role doesn’t allow this page. Ask the workspace owner for an invite.",
  },
  error: {
    icon: TriangleAlert,
    role: "alert",
    border: "border-danger-line",
    iconWrap: "bg-danger/12 text-danger",
    title: "Couldn’t load research records",
    body: "The request timed out. Nothing was changed. Try again, and if it keeps failing check Integrations for service status.",
  },
  upcoming: {
    icon: Hourglass,
    role: "status",
    border: "border-line border-dashed",
    iconWrap: "bg-line-soft text-ink-2",
    title: "Coming in a later phase",
    body: "This page isn’t built yet.",
  },
};

type StateBlockProps = {
  variant: Variant;
  title?: string;
  body?: string;
  /** Optional action, such as a link or button. Pass a fully formed element. */
  action?: React.ReactNode;
  className?: string;
};

/** Centered empty / permission-denied / error / not-yet-built state (v2 prototype). */
export function StateBlock({ variant, title, body, action, className }: StateBlockProps) {
  const v = VARIANTS[variant];
  const Icon = v.icon;
  return (
    <div
      role={v.role}
      className={cn(
        "flex flex-col items-center gap-3.5 rounded-2xl border bg-panel px-6 py-12 text-center",
        v.border,
        className,
      )}
    >
      <div className={cn("grid size-[52px] place-items-center rounded-[14px]", v.iconWrap)}>
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
      </div>
      <h2 className="text-lg font-semibold">{title ?? v.title}</h2>
      <p className="max-w-[440px] leading-relaxed text-pretty text-dim">{body ?? v.body}</p>
      {action}
    </div>
  );
}

/** Primary light button style used by state-block actions (v2). */
export const stateActionClass =
  "inline-flex h-[38px] items-center rounded-[10px] bg-paper px-[18px] font-medium text-on-lime transition-[filter] hover:text-on-lime hover:brightness-95";
