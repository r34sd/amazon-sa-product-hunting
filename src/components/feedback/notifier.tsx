"use client";

import { createContext, useContext } from "react";

import { Toast, useToast } from "@/components/feedback/toast";

/**
 * App-wide toast for client islands (dialogs, forms). Data no longer lives
 * here: pages are server components that read the server-side store.
 */
const Ctx = createContext<((message: string) => void) | null>(null);

export function NotifierProvider({ children }: { children: React.ReactNode }) {
  const { message, show } = useToast();
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-center sm:right-6 sm:bottom-6 sm:left-auto">
        <div className="pointer-events-auto w-full max-w-md">
          <Toast message={message} />
        </div>
      </div>
    </Ctx.Provider>
  );
}

export function useNotify(): (message: string) => void {
  const notify = useContext(Ctx);
  if (!notify) throw new Error("useNotify must be used inside <NotifierProvider>");
  return notify;
}
