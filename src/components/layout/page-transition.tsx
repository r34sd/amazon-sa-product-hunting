import { ViewTransition } from "react";

/**
 * Smooth page-to-page transition (project-overview §7: subtle page entrances,
 * 250–400 ms, transform/opacity only, reduced motion honoured).
 *
 * React's <ViewTransition> + the browser View Transitions API: route navigations
 * are transitions, so `enter` / `exit` play when the page changes. `default="none"`
 * means data refreshes (server actions, router.refresh) and Suspense reveals do NOT
 * re-animate the page. Unsupported browsers simply switch instantly.
 * Animations are defined in globals.css (.page-enter / .page-exit).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
