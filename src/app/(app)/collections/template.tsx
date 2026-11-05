import { PageTransition } from "@/components/layout/page-transition";

/**
 * The app-level template only re-renders when the section changes; this one also
 * animates moving between the collections list and a record inside it.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      <div className="flex flex-col gap-5">{children}</div>
    </PageTransition>
  );
}
