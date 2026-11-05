"use client";

/**
 * Browser-side session signals for the demo sign-out (client only):
 * - last activity time, shared across tabs (localStorage) so activity in one tab
 *   keeps the others signed in;
 * - a sign-out broadcast, so signing out in one tab signs out the others;
 * - the reason for the last sign-out (sessionStorage), shown on the sign-in screen.
 * All storage access is guarded: with storage blocked, each tab works on its own.
 */
export type SignOutReason = "manual" | "idle" | "other-tab";

const ACTIVITY_KEY = "ph.session.lastActivity";
const SIGNED_OUT_KEY = "ph.session.signedOut";
const REASON_KEY = "ph.session.signOutReason";

export function readSharedActivity(): number | null {
  try {
    const v = Number(window.localStorage.getItem(ACTIVITY_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function writeSharedActivity(at: number): void {
  try {
    window.localStorage.setItem(ACTIVITY_KEY, String(at));
  } catch {
    /* storage unavailable */
  }
}

export function broadcastSignOut(reason: SignOutReason): void {
  try {
    // A changing value is needed for other tabs to receive a "storage" event.
    window.localStorage.setItem(SIGNED_OUT_KEY, JSON.stringify({ at: Date.now(), reason }));
  } catch {
    /* storage unavailable */
  }
}

/** Subscribe to the other tabs' activity and sign-out events. */
export function onCrossTab(handlers: { activity: (at: number) => void; signedOut: () => void }): () => void {
  const listener = (e: StorageEvent) => {
    if (e.key === ACTIVITY_KEY && e.newValue) {
      const at = Number(e.newValue);
      if (Number.isFinite(at)) handlers.activity(at);
    } else if (e.key === SIGNED_OUT_KEY && e.newValue) {
      handlers.signedOut();
    }
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

/* ------------- reason shown on the sign-in screen (this tab) ------------- */
const reasonListeners = new Set<() => void>();

export function setSignOutReason(reason: SignOutReason): void {
  try {
    window.sessionStorage.setItem(REASON_KEY, reason);
  } catch {
    /* ignore */
  }
  reasonListeners.forEach((l) => l());
}

export function readSignOutReason(): SignOutReason | null {
  try {
    const v = window.sessionStorage.getItem(REASON_KEY);
    return v === "idle" || v === "other-tab" || v === "manual" ? v : null;
  } catch {
    return null;
  }
}

export function clearSignOutReason(): void {
  try {
    window.sessionStorage.removeItem(REASON_KEY);
  } catch {
    /* ignore */
  }
  reasonListeners.forEach((l) => l());
}

export function subscribeSignOutReason(l: () => void): () => void {
  reasonListeners.add(l);
  return () => reasonListeners.delete(l);
}
