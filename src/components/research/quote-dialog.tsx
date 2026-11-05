"use client";

import { useActionState, useState } from "react";

import { SUPPLIER_PLATFORMS, type Currency, type SupplierPlatform } from "@/lib/research-types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { addQuoteAction, type FormState } from "@/server/actions";
import { Button, Chip, fieldClass } from "@/components/ui-kit";
import { Modal } from "@/components/modal";
import { useNotify } from "@/components/feedback/notifier";

type ProductOption = { id: string; title: string };

/**
 * Client island: "+ Add quote" button and the v2 add-quote dialog.
 * With `productId` the product is fixed (product page); otherwise a picker is shown (Suppliers).
 * Validation and saving happen in the addQuoteAction server action.
 */
export function AddQuoteButton({
  productId,
  products,
  asOf,
  variant = "link",
  label = "+ Add quote",
}: {
  productId?: string;
  products: ProductOption[];
  asOf: string;
  variant?: "link" | "paper";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0); // remount the form (fresh fields/errors) on each open
  const product = productId ? products.find((p) => p.id === productId) : undefined;

  return (
    <>
      <Button
        variant={variant}
        className={variant === "paper" ? "h-9 px-4" : undefined}
        onClick={() => {
          setSession((s) => s + 1);
          setOpen(true);
        }}
      >
        {label}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Add supplier quote"
        description={product ? `For ${product.title}` : "Choose the product this quote is for."}
      >
        <QuoteForm key={session} productId={productId} products={products} asOf={asOf} onDone={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function QuoteForm({
  productId,
  products,
  asOf,
  onDone,
  onCancel,
}: {
  productId?: string;
  products: ProductOption[];
  asOf: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const notify = useNotify();
  const [platform, setPlatform] = useState<SupplierPlatform>("Alibaba");
  const [currency, setCurrency] = useState<Currency>("SAR");
  const [state, formAction, pending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const r = await addQuoteAction(prev, fd);
    if (r.ok) {
      onDone();
      notify(r.message ?? "Quote saved.");
    }
    return r;
  }, { error: null });

  const field = (name: string, labelText: string, placeholder: string, mode?: "decimal" | "numeric") => (
    <label className="flex flex-col gap-1.5 text-xs text-dim">
      {labelText}
      <input name={name} placeholder={placeholder} inputMode={mode} className={cn(fieldClass, mode && "font-mono")} />
    </label>
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-3.5">
      <input type="hidden" name="platform" value={platform} />
      <input type="hidden" name="currency" value={currency} />
      {productId ? (
        <input type="hidden" name="productId" value={productId} />
      ) : (
        <label className="flex flex-col gap-1.5 text-xs text-dim">
          Product
          <select name="productId" defaultValue="" className={fieldClass}>
            <option value="">Choose a product…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
      )}

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-xs text-dim">Platform</legend>
        <div className="flex flex-wrap gap-1.5">
          {SUPPLIER_PLATFORMS.map((p) => (
            <Chip key={p} active={platform === p} onClick={() => setPlatform(p)} className="font-normal">
              {p}
            </Chip>
          ))}
        </div>
      </fieldset>

      {field("supplierLabel", "Supplier name", "e.g. Demo Supplier K")}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5">
        {field("unitCost", `Unit cost (${currency})`, "3.20", "decimal")}
        <div role="group" aria-label="Quote currency" className="flex h-10 gap-0.5 rounded-[10px] border border-line bg-deep p-[3px]">
          {(["SAR", "USD"] as Currency[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={currency === c}
              onClick={() => setCurrency(c)}
              className={cn("rounded-[7px] px-3 font-mono text-xs", currency === c ? "bg-paper text-on-lime" : "text-dim hover:text-ink")}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {field("moq", "MOQ (optional)", "500", "numeric")}
        {field("leadDays", "Lead time, days (optional)", "25", "numeric")}
      </div>

      {state.error ? (
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      ) : null}
      <p className="text-xs text-faint">
        Quote date is set to {formatDate(asOf)}. Currency stays as quoted. Entered manually; no supplier is contacted.
      </p>
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save quote"}
        </Button>
      </div>
    </form>
  );
}
