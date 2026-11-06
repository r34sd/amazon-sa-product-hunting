/**
 * Inactivity sign-out policy (client-side UX).
 *
 * NOTE: this is a convenience timeout in the browser, not a security control.
 * When Clerk is connected (Phase 4), sessions must also expire on the server side
 * (Clerk session lifetime / inactivity timeout), because a browser timer can't be trusted.
 *
 * WCAG 2.2.1 (Timing Adjustable): users are warned before the timeout and can
 * extend it with a single action.
 */
export const IDLE_TIMEOUT_MS = 15 * 60_000; // sign out after 15 minutes without activity
export const IDLE_WARNING_MS = 60_000; // warn during the final 60 seconds

export type IdlePhase =
  | { phase: "active"; msUntilWarning: number }
  | { phase: "warning"; msUntilSignOut: number }
  | { phase: "expired" };

/**
 * Where we are, given the time of the last activity. Uses timestamps (not timer
 * counts) so sleep, background-tab throttling and clock jumps resolve correctly.
 */
export function getIdlePhase(
  now: number,
  lastActivity: number,
  timeoutMs = IDLE_TIMEOUT_MS,
  warningMs = IDLE_WARNING_MS,
): IdlePhase {
  if (!(timeoutMs > 0) || warningMs < 0 || warningMs >= timeoutMs) throw new Error("Invalid idle policy");
  // A last-activity time in the future (clock moved back) counts as "just now".
  const idle = Math.max(0, now - lastActivity);
  if (idle >= timeoutMs) return { phase: "expired" };
  if (idle >= timeoutMs - warningMs) return { phase: "warning", msUntilSignOut: timeoutMs - idle };
  return { phase: "active", msUntilWarning: timeoutMs - warningMs - idle };
}

/** "14 minutes" / "1 minute" / "45 seconds", for the sign-in notice and the dialog. */
export function describeDuration(ms: number): string {
  if (ms >= 60_000) {
    const m = Math.round(ms / 60_000);
    return `${m} minute${m === 1 ? "" : "s"}`;
  }
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${s} second${s === 1 ? "" : "s"}`;
}
