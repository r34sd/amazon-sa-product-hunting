"use client";

import { useActionState, useState } from "react";

import { createCollectionAction, type FormState } from "@/server/actions";
import { Button, fieldClass } from "@/components/ui-kit";
import { Modal } from "@/components/modal";
import { useNotify } from "@/components/feedback/notifier";

/** Client island: "+ New collection" and its dialog. Saving happens in a server action. */
export function NewCollectionButton() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  return (
    <>
      <Button
        variant="paper"
        className="h-9 px-4"
        onClick={() => {
          setSession((s) => s + 1);
          setOpen(true);
        }}
      >
        + New collection
      </Button>
      <Modal open={open} onOpenChange={setOpen} title="New collection" description="Group saved products for review.">
        <CollectionForm key={session} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function CollectionForm({ onDone }: { onDone: () => void }) {
  const notify = useNotify();
  const [state, formAction, pending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const r = await createCollectionAction(prev, fd);
    if (r.ok) {
      onDone();
      notify(r.message ?? "Collection created.");
    }
    return r;
  }, { error: null });

  return (
    <form action={formAction} noValidate className="flex flex-col gap-3.5">
      <label className="flex flex-col gap-1.5 text-xs text-dim">
        Name
        <input name="name" placeholder="e.g. Ramadan gifting" aria-invalid={!!state.error} className={fieldClass} />
      </label>
      {state.error ? (
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create collection"}
        </Button>
      </div>
    </form>
  );
}
