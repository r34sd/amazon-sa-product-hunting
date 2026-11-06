import { redirect } from "next/navigation";

/** The v2 journey starts at sign-in (a front-end demo until Clerk is connected). */
export default function Home() {
  redirect("/sign-in");
}
