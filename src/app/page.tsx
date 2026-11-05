import { redirect } from "next/navigation";

/** No sign-in exists yet (Phase 2), so the root goes straight to the demo dashboard. */
export default function Home() {
  redirect("/dashboard");
}
