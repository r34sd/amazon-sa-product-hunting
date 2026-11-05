import type { Metadata } from "next";

import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Profit Calculator" };

export default function Page() {
  return <PlaceholderPage href="/calculator" />;
}
