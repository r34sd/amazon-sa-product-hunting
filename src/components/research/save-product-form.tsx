"use client";

import { useActionState } from "react";

import { saveProductAction, type FormState } from "@/server/actions";
import { cn } from "@/lib/utils";
import { Button, fieldClass } from "@/components/ui-kit";

/** Client island: the save-URL/ASIN form. Validation runs in the server action. */
export function SaveProductForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProductAction, { error: null });
  return (
    <form action={action} noValidate className="flex flex-wrap items-start gap-2.5">
      <div className="flex min-w-[240px] flex-1 flex-col gap-1.5">
        <input
          name="input"
          placeholder="Paste an amazon.sa URL or ASIN"
          aria-label="Amazon.sa URL or ASIN"
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "save-error" : undefined}
          className={cn(fieldClass, "h-[42px] px-3.5 font-mono")}
        />
        {state.error ? (
          <p id="save-error" role="alert" className="text-xs text-danger">
            {state.error}
          </p>
        ) : null}
      </div>
      <Button type="submit" disabled={pending} className="h-[42px] px-5">
        {pending ? "Saving…" : "Save product"}
      </Button>
    </form>
  );
}
