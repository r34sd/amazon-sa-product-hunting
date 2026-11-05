"use client";

import { useState } from "react";

import { SUPPLIER_PLATFORMS, type Currency, type SupplierPlatform } from "@/lib/research-types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Chip, Modal, fieldClass } from "@/components/ui-kit";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fixed product (product page). When omitted, the dialog shows a product picker (Suppliers page). */
  productId?: string;
};

const EMPTY = { supplierLabel: "", unitCost: "", moq: "", leadDays: "" };

/** v2 "Add supplier quote" dialog. Manual entry; no supplier is contacted. */
export function QuoteDialog({ open, onOpenChange, productId }: Props) {
  const { data, addQuote } = useWorkspace();
  const [platform, setPlatform] = useState<SupplierPlatform>("Alibaba");
  const [currency, setCurrency] = useState<Currency>("SAR");
  const [pickedId, setPickedId] = useState(productId ?? "");
  const [fields, setFields] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const target = productId ?? pickedId;
  const product = data.products.find((p) => p.id === target);

  const reset = () => {
    setFields(EMPTY);
    setError(null);
    setPlatform("Alibaba");
    setCurrency("SAR");
    if (!productId) setPickedId("");
  };

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) reset();
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const r = addQuote({ productId: target, platform, currency, ...fields });
    if (!r.ok) {
      setError(r.error);
      return;
    }
    close(false);
  };

  const input = (key: keyof typeof EMPTY, labelText: string, placeholder: string, mode?: "decimal" | "numeric") => (
    <label className="flex flex-col gap-1.5 text-xs text-dim">
      {labelText}
      <input
        value={fields[key]}
        onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        inputMode={mode}
        className={cn(fieldClass, mode && "font-mono")}
      />
    </label>
  );

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title="Add supplier quote"
      description={product ? `For ${product.title}` : "Choose the product this quote is for."}
    >
      <form onSubmit={save} noValidate className="flex flex-col gap-3.5">
        {!productId ? (
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Product
            <select value={pickedId} onChange={(e) => setPickedId(e.target.value)} className={fieldClass}>
              <option value="">Choose a product…</option>
              {data.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}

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

        {input("supplierLabel", "Supplier name", "e.g. Demo Supplier K")}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5">
          {input("unitCost", `Unit cost (${currency})`, "3.20", "decimal")}
          <div role="group" aria-label="Quote currency" className="flex h-10 gap-0.5 rounded-[10px] border border-line bg-deep p-[3px]">
            {(["SAR", "USD"] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={currency === c}
                onClick={() => setCurrency(c)}
                className={cn(
                  "rounded-[7px] px-3 font-mono text-xs",
                  currency === c ? "bg-paper text-on-lime" : "text-dim hover:text-ink",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {input("moq", "MOQ (optional)", "500", "numeric")}
          {input("leadDays", "Lead time, days (optional)", "25", "numeric")}
        </div>

        {error ? (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : null}
        <p className="text-xs text-faint">
          Quote date is set to {formatDate(data.asOf)}. Currency stays as quoted. Entered manually; no supplier is contacted.
        </p>
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button type="submit">Save quote</Button>
        </div>
      </form>
    </Modal>
  );
}
