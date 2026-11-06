"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { IDLE_TIMEOUT_MS, IDLE_WARNING_MS, describeDuration, getIdlePhase } from "@/lib/idle-policy";
import { useShell } from "@/components/layout/shell-context";
import { onCrossTab, readSharedActivity, writeSharedActivity } from "@/components/layout/session-signals";
import { Button } from "@/components/ui-kit";
import { Modal } from "@/components/modal";

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;
const CHECK_EVERY_MS = 1000;
const SHARE_EVERY_MS = 5000;

/**
 * Development-only override so the flow can be tested quickly, e.g.
 *   localStorage.setItem("ph.debug.idleTimeoutMs", "20000"); localStorage.setItem("ph.debug.idleWarningMs", "8000")
 * Ignored in production builds.
 */
function readPolicy(): { timeout: number; warning: number } {
  if (process.env.NODE_ENV !== "production") {
    try {
      const t = Number(window.localStorage.getItem("ph.debug.idleTimeoutMs"));
      const w = Number(window.localStorage.getItem("ph.debug.idleWarningMs"));
      if (t > 0 && w >= 0 && w < t) return { timeout: t, warning: w };
    } catch {
      /* ignore */
    }
  }
  return { timeout: IDLE_TIMEOUT_MS, warning: IDLE_WARNING_MS };
}

/**
 * Client island: signs the user out after a period of inactivity, with a
 * warning and "Stay signed in" first (WCAG 2.2.1). UX only; real session expiry
 * is enforced by Clerk's session lifetime once Clerk is connected.
 */
export function IdleSignOut() {
  const { signOut } = useShell();
  const [msLeft, setMsLeft] = useState<number | null>(null); // non-null while the warning is shown
  // Read once on the client. The dialog (the only place it's shown) never renders on the server.
  const [policy] = useState(() =>
    typeof window === "undefined" ? { timeout: IDLE_TIMEOUT_MS, warning: IDLE_WARNING_MS } : readPolicy(),
  );
  const lastActivity = useRef(0);
  const warningOpen = useRef(false);
  const stayRef = useRef<HTMLButtonElement>(null);

  const markActive = useCallback((at: number, share: boolean) => {
    lastActivity.current = at;
    if (share) writeSharedActivity(at);
  }, []);

  // Reset when Next hides the app shell (sign-out), before it is hidden, so the
  // warning never reappears for a frame on the next sign-in.
  useLayoutEffect(() => {
    return () => {
      warningOpen.current = false;
      setMsLeft(null);
    };
  }, []);

  useEffect(() => {
    const p = policy;
    // Arriving in the app (sign-in or navigation back) counts as activity.
    markActive(Date.now(), true);
    let lastShared = Date.now();
    let done = false;

    const check = () => {
      if (done) return;
      const shared = readSharedActivity();
      if (shared && shared > lastActivity.current) lastActivity.current = shared; // another tab was used
      const phase = getIdlePhase(Date.now(), lastActivity.current, p.timeout, p.warning);
      if (phase.phase === "expired") {
        done = true;
        warningOpen.current = false;
        setMsLeft(null);
        signOut("idle");
      } else if (phase.phase === "warning") {
        warningOpen.current = true;
        setMsLeft(phase.msUntilSignOut);
      } else if (warningOpen.current) {
        warningOpen.current = false;
        setMsLeft(null);
      }
    };

    const onActivity = () => {
      // During the warning, only an explicit choice ("Stay signed in") counts.
      if (warningOpen.current) return;
      const now = Date.now();
      if (now - lastActivity.current < 1000) return;
      const share = now - lastShared >= SHARE_EVERY_MS;
      if (share) lastShared = now;
      markActive(now, share);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") check(); // e.g. after the laptop slept
    };

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", onVisible);
    const stopCrossTab = onCrossTab({
      activity: (at) => {
        if (at > lastActivity.current) lastActivity.current = at;
      },
      signedOut: () => {
        if (done) return;
        done = true;
        signOut("other-tab");
      },
    });
    const interval = window.setInterval(check, CHECK_EVERY_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, { capture: true }));
      document.removeEventListener("visibilitychange", onVisible);
      stopCrossTab();
      window.clearInterval(interval);
    };
  }, [markActive, signOut, policy]);

  const stay = () => {
    warningOpen.current = false;
    setMsLeft(null);
    markActive(Date.now(), true);
  };

  return (
    <Modal
      open={msLeft !== null}
      // Closing the dialog (Esc, ×) means "stay signed in".
      onOpenChange={(open) => {
        if (!open) stay();
      }}
      title="Are you still there?"
      initialFocus={stayRef}
      description={
        <>
          You’ve been inactive for {describeDuration(policy.timeout - policy.warning)}. For your security you’ll be signed
          out in <span className="font-mono text-ink">{describeDuration(msLeft ?? 0)}</span>.
        </>
      }
    >
      <div className="flex justify-end gap-2.5">
        <Button
          variant="outline"
          onClick={() => {
            warningOpen.current = false;
            setMsLeft(null);
            signOut("manual");
          }}
        >
          Sign out now
        </Button>
        <Button ref={stayRef} onClick={stay}>
          Stay signed in
        </Button>
      </div>
    </Modal>
  );
}
