"use client";

import { Toast, useToast } from "@/components/feedback/toast";

export function ToastDemo() {
  const { message, show } = useToast();
  return (
    <div className="flex flex-col gap-3">
      <Toast message={message} />
      <button
        type="button"
        onClick={() => show("Example toast: saved. It clears itself after 4 seconds.")}
        className="h-9 self-start rounded-[10px] border border-line px-4 text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
      >
        Show example toast
      </button>
    </div>
  );
}
