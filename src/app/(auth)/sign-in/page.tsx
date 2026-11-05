import type { Metadata } from "next";
import Link from "next/link";

import { StateBlock, stateActionClass } from "@/components/feedback/state-block";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <StateBlock
      variant="upcoming"
      title="Sign-in screen is coming in the next phase"
      body="The lamp sign-in and account creation screens from the v2 design are built next, as a front-end prototype first. Real sign-in needs Auth.js, which comes later and needs approval."
      action={
        <Link href="/dashboard" className={stateActionClass}>
          Continue to demo dashboard
        </Link>
      }
    />
  );
}
