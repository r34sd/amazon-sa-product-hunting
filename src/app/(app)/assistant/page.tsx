import type { Metadata } from "next";

import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "AI Insights" };

export default function Page() {
  return <PlaceholderPage href="/assistant" />;
}
