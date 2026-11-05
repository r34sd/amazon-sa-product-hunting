"use client";

import { useEffect, useRef } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "lucide-react";

import { useShell } from "@/components/layout/shell-context";
import { DrawerCloseIcon, SidebarContent } from "@/components/layout/sidebar-nav";

/**
 * Mobile navigation (<900px): menu button + slide-in drawer.
 * Base UI Dialog provides the focus trap, Escape to close, scroll lock and focus
 * return to the menu button.
 */
export function MobileNav() {
  const { drawerOpen, setDrawerOpen } = useShell();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = () => setDrawerOpen(false);

  // If the window widens to desktop while the drawer is open, close it (the trigger is hidden there).
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setDrawerOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setDrawerOpen]);

  return (
    <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
      <Dialog.Trigger
        ref={triggerRef}
        aria-label="Open navigation"
        className="grid size-[38px] flex-none place-items-center rounded-[10px] border border-line bg-panel text-ink nav:hidden"
      >
        <Menu aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          finalFocus={triggerRef}
          aria-label="Navigation"
          className="fixed inset-y-0 left-0 z-50 w-[260px] max-w-[85vw] overflow-y-auto border-r border-line bg-panel outline-none transition-transform duration-200 ease-out data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full"
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <SidebarContent
            onNavigate={close}
            headerAction={
              <Dialog.Close
                aria-label="Close navigation"
                className="grid size-8 flex-none place-items-center rounded-[9px] text-dim transition-colors hover:text-ink"
              >
                <DrawerCloseIcon />
              </Dialog.Close>
            }
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
