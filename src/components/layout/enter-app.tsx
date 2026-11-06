"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { markReveal } from "@/components/layout/page-reveal";

/**
 * "Enter the app" transition, shared by sign-in and the end of onboarding
 * (owner request: account creation plays the same animation as sign-in).
 *
 * Sequence: the whole screen blurs (backdrop blur builds first, darkness mostly at
 * the end; `phSignInVeil` in globals.css), the app opens once it's dark, and the
 * dashboard fades in from dark (PageReveal "arrive"). The dashboard is prefetched
 * while the user is on the screen, so there's no wait on black. Reduced motion:
 * straight to the dashboard.
 */
export const ENTER_START_MS = 150; // brief beat so the busy label registers
export const VEIL_MS = 1100; // blur, then ease to dark
const OPEN_APP_AT_MS = ENTER_START_MS + VEIL_MS + 50;
const DESTINATION = "/dashboard";

export function useEnterApp() {
  const router = useRouter();
  const [entering, setEntering] = useState(false);
  const [veil, setVeil] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    router.prefetch(DESTINATION);
  }, [router]);

  // Next keeps visited pages mounted but hidden (React <Activity>). Reset before the
  // page is hidden, so coming back later never shows a half-finished transition.
  useLayoutEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.length = 0;
      setEntering(false);
      setVeil(false);
    };
  }, []);

  /** Start the transition. Returns false if it's already running. */
  const enter = useCallback((): boolean => {
    if (timers.current.length || entering) return false;
    setEntering(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(DESTINATION);
      return true;
    }
    timers.current.push(setTimeout(() => setVeil(true), ENTER_START_MS));
    timers.current.push(
      setTimeout(() => {
        markReveal("arrive");
        router.push(DESTINATION);
      }, OPEN_APP_AT_MS),
    );
    return true;
  }, [entering, router]);

  return { entering, enter, veil };
}

/** The blur-then-dark veil over the whole screen. Render it when `veil` is true. */
export function EnterAppVeil() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80]"
      style={{ animation: `phSignInVeil ${VEIL_MS}ms cubic-bezier(.4,0,.2,1) both` }}
    />
  );
}
