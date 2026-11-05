import { PageTransition } from "@/components/layout/page-transition";

/**
 * Re-rendered for each page in the app (unlike the layout, which persists), so
 * every navigation between sections plays the page transition.
 */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      <div className="flex flex-col gap-5">{children}</div>
    </PageTransition>
  );
}
