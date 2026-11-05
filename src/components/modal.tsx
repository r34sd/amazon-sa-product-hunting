"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

/** Accessible modal (focus trap, Esc, focus return) styled like the v2 dialogs. Client island. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  danger,
  initialFocus,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  danger?: boolean;
  /** Element to focus when the dialog opens (defaults to the first focusable element). */
  initialFocus?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/65 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          initialFocus={initialFocus}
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
