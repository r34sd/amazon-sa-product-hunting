"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { deleteProductAction } from "@/server/actions";
import { Button } from "@/components/ui-kit";
import { Modal } from "@/components/modal";
import { useNotify } from "@/components/feedback/notifier";

/**
 * Client island: "Delete" pill + v2 confirmation dialog. States exactly what
 * is removed; the deleteProductAction server action does the work.
 */
export function DeleteProductButton({
  productId,
  title,
  quoteCount,
  hasScenario,
  collectionCount,
}: {
  productId: string;
  title: string;
  quoteCount: number;
  hasScenario: boolean;
  collectionCount: number;
}) {
  const router = useRouter();
  const notify = useNotify();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const parts = [
    `${quoteCount} supplier quote${quoteCount === 1 ? "" : "s"}`,
    hasScenario ? "its profit scenario" : null,
    collectionCount ? `its place in ${collectionCount} collection${collectionCount === 1 ? "" : "s"}` : null,
  ].filter(Boolean);

  const confirm = () =>
    startTransition(async () => {
      const r = await deleteProductAction(productId);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setOpen(false);
      notify(r.message ?? "Deleted.");
      router.replace("/research");
    });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="ml-auto flex h-8 items-center gap-1.5 rounded-full border border-danger-line px-3 text-xs text-danger transition-colors hover:bg-danger/8"
      >
        <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.75} /> Delete
      </button>
      <Modal open={open} onOpenChange={setOpen} title="Delete this product?" danger>
        <div className="grid size-11 place-items-center rounded-xl bg-danger/12 text-danger">
          <Trash2 aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </div>
        <p className="leading-normal text-dim">
          <strong className="font-medium text-ink">{title}</strong> will be removed from this workspace, along with{" "}
          {parts.join(", ")}. This can’t be undone.
        </p>
        <p className="text-xs text-faint">Demo workspace: “Reset demo data” in Settings restores the sample records.</p>
        {error ? (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirm} disabled={pending}>
            {pending ? "Deleting…" : "Delete product"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
