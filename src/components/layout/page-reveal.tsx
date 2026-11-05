"use client";

import { useSyncExternalStore } from "react";

/*
 * One-shot dark fade-in shown on the page that follows a transition
 * (v2, Qannas design update):
 *   "arrive"  → first app page after sign-in       (650ms)
 *   "signout" → sign-in page after signing out     (600ms)
 * The page before the transition sets the flag with `markReveal(kind)`.
 * Storage access is guarded; without it the fade is simply skipped.
 */
export type RevealKind = "arrive" | "signout";

const key = (kind: RevealKind) => `ph.reveal.${kind}`;
const listeners = new Set<() => void>();

export function markReveal(kind: RevealKind) {
  try {
    window.sessionStorage.setItem(key(kind), "1");
  } catch {
    /* storage unavailable: skip the effect */
  }
}

function read(kind: RevealKind): boolean {
  try {
    return window.sessionStorage.getItem(key(kind)) === "1";
  } catch {
    return false;
  }
}

function clear(kind: RevealKind) {
  try {
    window.sessionStorage.removeItem(key(kind));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const DURATION: Record<RevealKind, number> = { arrive: 650, signout: 600 };

export function PageReveal({ kind }: { kind: RevealKind }) {
  const active = useSyncExternalStore(subscribe, () => read(kind), () => false);
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={() => clear(kind)}
      className="pointer-events-none fixed inset-0 z-[90] bg-canvas"
      style={{ animation: `phArrive ${DURATION[kind]}ms cubic-bezier(.4,0,.2,1) both` }}
    />
  );
}
