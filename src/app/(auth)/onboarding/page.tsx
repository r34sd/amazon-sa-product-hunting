import type { Metadata } from "next";
import Link from "next/link";

import { StateBlock, stateActionClass } from "@/components/feedback/state-block";

export const metadata: Metadata = { title: "Set up workspace" };

export default function OnboardingPage() {
  return (
    <StateBlock
      variant="upcoming"
      title="Onboarding is coming in the next phase"
      body="Account → Workspace → First product. The three-step setup from the v2 design is built next, as a front-end prototype first."
      action={
        <Link href="/sign-in" className={stateActionClass}>
          Back to sign in
        </Link>
      }
    />
  );
}
