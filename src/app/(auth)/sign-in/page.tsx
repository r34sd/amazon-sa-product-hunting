import type { Metadata } from "next";

import { LampSignIn } from "./lamp-sign-in";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return <LampSignIn />;
}
