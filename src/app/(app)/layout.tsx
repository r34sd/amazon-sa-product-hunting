import { AppShell } from "@/components/layout/app-shell";
import { NotifierProvider } from "@/components/feedback/notifier";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotifierProvider>
      <AppShell>{children}</AppShell>
    </NotifierProvider>
  );
}
