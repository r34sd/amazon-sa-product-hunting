"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

/* v2 visual vocabulary shared by the research, sourcing and admin screens. */

export const btn = {
  base: "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-[18px] text-sm whitespace-nowrap transition-[filter,background,color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-50",
  lime: "bg-lime font-semibold text-on-lime hover:brightness-110",
  paper: "bg-paper font-medium text-on-lime hover:brightness-95",
  outline: "border border-line text-ink-2 hover:border-line-strong hover:text-ink",
  danger: "bg-danger font-semibold text-on-lime hover:brightness-110",
  link: "h-auto px-0 text-[13px] text-lime hover:text-lime-hi",
};

export function Button({
  variant = "lime",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof Omit<typeof btn, "base"> }) {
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

/** Rounded filter/toggle chip (v2 status filters, platform picker). */
export function Chip({
  active,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      {...rest}
      className={cn(
        "flex h-8 items-center gap-2 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors",
        active ? "border-paper bg-paper text-on-lime" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
        className,
      )}
    />
  );
}

/** Accessible modal (focus trap, Esc, focus return) styled like the v2 dialogs. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  danger,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/65 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          role={danger ? "alertdialog" : "dialog"}
          className={cn(
            "fixed top-1/2 left-1/2 z-[61] flex max-h-[calc(100vh-40px)] w-[calc(100%-40px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3.5 overflow-y-auto rounded-[18px] border bg-panel p-6 shadow-[0_24px_64px_rgba(0,0,0,.5)] outline-none transition-[opacity,scale] duration-200 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            danger ? "max-w-[420px] border-danger-line" : "max-w-[460px] border-line",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="text-[17px] font-semibold">{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="grid size-7 place-items-center rounded-lg text-dim hover:text-ink">
              <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
            </Dialog.Close>
          </div>
          {description ? <Dialog.Description className="text-[13px] leading-normal text-dim">{description}</Dialog.Description> : null}
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Back link pill used on detail pages. */
export const backPillClass =
  "inline-flex h-8 items-center rounded-full border border-line px-3 text-xs text-dim transition-colors hover:border-line-strong hover:text-ink";
