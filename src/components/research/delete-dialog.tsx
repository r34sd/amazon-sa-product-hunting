"use client";

import { Trash2 } from "lucide-react";

import { Button, Modal } from "@/components/ui-kit";

/** v2 delete confirmation. States exactly what is removed with the product. */
export function DeleteDialog({
  open,
  onOpenChange,
  title,
  quoteCount,
  hasScenario,
  collectionCount,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  quoteCount: number;
  hasScenario: boolean;
  collectionCount: number;
  onConfirm: () => void;
}) {
  const parts = [
    `${quoteCount} supplier quote${quoteCount === 1 ? "" : "s"}`,
    hasScenario ? "its profit scenario" : null,
    collectionCount ? `its place in ${collectionCount} collection${collectionCount === 1 ? "" : "s"}` : null,
  ].filter(Boolean);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Delete this product?" danger>
      <div className="grid size-11 place-items-center rounded-xl bg-danger/12 text-danger">
        <Trash2 aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </div>
      <p className="leading-normal text-dim">
        <strong className="font-medium text-ink">{title}</strong> will be removed from this workspace, along with{" "}
        {parts.join(", ")}. This can’t be undone.
      </p>
      <p className="text-xs text-faint">Demo workspace: refreshing the page restores the sample records.</p>
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Delete product
        </Button>
      </div>
    </Modal>
  );
}
