"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const DEFAULT_DURATION_MS = 4000;

/** Holds one toast message and clears it after `duration` ms (v2 behaviour). */
export function useToast(duration = DEFAULT_DURATION_MS) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(
    (next: string) => {
      clearTimeout(timer.current);
      setMessage(next);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setMessage(null);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { message, show, dismiss };
}

/**
 * Inline success toast. The live region stays mounted so screen readers announce changes.
 */
export function Toast({ message }: { message: string | null }) {
  const reduce = useReducedMotion();
  return (
    <div role="status" aria-live="polite" className="contents">
      <AnimatePresence initial={false}>
        {message ? (
          <motion.div
            key={message}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
            className="rounded-xl border border-lime-line bg-[#1c2412] px-4 py-3 text-[13px] text-lime-hi"
          >
            {message}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
