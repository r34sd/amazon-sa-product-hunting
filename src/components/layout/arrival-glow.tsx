"use client";

import { useSyncExternalStore } from "react";

/*
 * One-shot lime fade shown on the first app page after the sign-in flare.
 * The sign-in screen sets the flag with `markArrival()`; storage access is guarded.
 */
const KEY = "ph.arrive";
const listeners = new Set<() => void>();

export function markArrival() {
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage unavailable: skip the effect */
  }
}

function read(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function clear() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function ArrivalGlow() {
  const arriving = useSyncExternalStore(subscribe, read, () => false);
  if (!arriving) return null;
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={clear}
      className="pointer-events-none fixed inset-0 z-[80] bg-[radial-gradient(circle_at_50%_216px,#b7e44b_0,#0b0b0c_60%)] [animation:phArrive_800ms_ease_both]"
    />
  );
}
