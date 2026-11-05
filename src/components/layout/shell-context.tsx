"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import { markReveal } from "@/components/layout/page-reveal";
import { broadcastSignOut, setSignOutReason, type SignOutReason } from "@/components/layout/session-signals";

/* ------------------------------------------------------------------
   Desktop sidebar collapse: a per-viewer convenience kept in localStorage.
   Every storage access is guarded; the UI works when storage is blocked.
   ------------------------------------------------------------------ */
const STORAGE_KEY = "ph.sidebar.collapsed";
const listeners = new Set<() => void>();

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

let memoryFallback: boolean | null = null;

function writeCollapsed(value: boolean) {
  memoryFallback = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable: keep the in-memory value for this session */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => memoryFallback ?? readCollapsed();
const getServerSnapshot = () => false;

/* ------------------------------------------------------------------ */

type ShellState = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  /**
   * Demo sign-out: blur/darken transition, then the sign-in screen (Qannas design update).
   * Also signs out other open tabs and records the reason for the sign-in screen.
   */
  signOut: (reason?: SignOutReason) => void;
};

const ShellContext = createContext<ShellState | null>(null);

const SIGN_OUT_NAVIGATE_MS = 800;

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const signOutTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toggleCollapsed = useCallback(() => writeCollapsed(!getSnapshot()), []);

  // The app shell is kept mounted but hidden after leaving it (React <Activity>), so
  // reset the sign-out transition when hidden: otherwise the blur overlay would cover
  // the app on the next sign-in and the leftover timer would block signing out again.
  // useLayoutEffect so the reset lands before hiding (no stale frame on return).
  useLayoutEffect(() => {
    const timer = signOutTimer;
    return () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      setSigningOut(false);
      setDrawerOpen(false);
    };
  }, []);

  const signOut = useCallback((reason: SignOutReason = "manual") => {
    if (signOutTimer.current) return;
    setSignOutReason(reason);
    // Tell other tabs (they react with reason "other-tab" and don't re-broadcast).
    if (reason !== "other-tab") broadcastSignOut(reason);
    setDrawerOpen(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/sign-in");
      return;
    }
    setSigningOut(true);
    signOutTimer.current = setTimeout(() => {
      markReveal("signout");
      router.push("/sign-in");
    }, SIGN_OUT_NAVIGATE_MS);
  }, [router]);

  const value = useMemo(
    () => ({ collapsed, toggleCollapsed, drawerOpen, setDrawerOpen, signOut }),
    [collapsed, toggleCollapsed, drawerOpen, signOut],
  );
  return (
    <ShellContext.Provider value={value}>
      {children}
      {signingOut ? (
        <div
          aria-hidden="true"
          className="pointer-events-auto fixed inset-0 z-[90] [animation:phSignOut_750ms_cubic-bezier(.4,0,.2,1)_both]"
        />
      ) : null}
      {signingOut ? (
        <p role="status" className="sr-only">
          Signing out…
        </p>
      ) : null}
    </ShellContext.Provider>
  );
}

export function useShell(): ShellState {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <ShellProvider>");
  return ctx;
}
