"use client";

import { StateBlock, stateActionClass } from "@/components/feedback/state-block";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StateBlock
      variant="error"
      title="Couldn’t load the dashboard"
      body="Something went wrong while building the dashboard. Nothing was changed. Try again."
      action={
        <button type="button" onClick={reset} className={stateActionClass}>
          Try again
        </button>
      }
    />
  );
}
