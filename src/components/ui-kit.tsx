import { cn } from "@/lib/utils";

/*
 * v2 visual vocabulary shared by the research, sourcing and admin screens.
 * SERVER-SAFE: no hooks, no "use client". Server components render these
 * directly; client islands can import them too. The interactive modal lives in
 * components/modal.tsx (a client component).
 */

export const btn = {
  base: "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-[18px] text-sm whitespace-nowrap transition-[filter,background,color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-50",
  lime: "bg-lime font-semibold text-on-lime hover:text-on-lime hover:brightness-110",
  paper: "bg-paper font-medium text-on-lime hover:text-on-lime hover:brightness-95",
  outline: "border border-line text-ink-2 hover:border-line-strong hover:text-ink",
  danger: "bg-danger font-semibold text-on-lime hover:brightness-110",
  link: "h-auto px-0 text-[13px] text-lime hover:text-lime-hi",
};

export function Button({
  variant = "lime",
  className,
  ...rest
}: React.ComponentProps<"button"> & { variant?: keyof Omit<typeof btn, "base"> }) {
  // React 19: `ref` arrives as a normal prop and is forwarded by the spread.
  return <button type="button" {...rest} className={cn(btn.base, btn[variant], className)} />;
}

export const fieldClass =
  "h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink placeholder:text-faint aria-[invalid=true]:border-danger";

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cn("rounded-[14px] border border-line bg-panel", className)}>
      {children}
    </div>
  );
}

/** Rounded filter/toggle chip styling (v2 status filters, platform picker). Works on <a> and <button>. */
export function chipClass(active: boolean, className?: string) {
  return cn(
    "flex h-8 items-center gap-2 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors",
    active ? "border-paper bg-paper text-on-lime hover:text-on-lime" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
    className,
  );
}

export function Chip({
  active,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return <button type="button" aria-pressed={active} {...rest} className={chipClass(active, className)} />;
}

/** Back link pill used on detail pages. */
export const backPillClass =
  "inline-flex h-8 items-center rounded-full border border-line px-3 text-xs text-dim transition-colors hover:border-line-strong hover:text-ink";
