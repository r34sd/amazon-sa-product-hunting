"use client";

import { useState } from "react";
import Link from "next/link";

import { formatDayMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Modal, fieldClass } from "@/components/ui-kit";

/** v2 Collections grid with "+ New collection". */
export function CollectionsView() {
  const { data, createCollection } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setName("");
      setError(null);
    }
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const r = createCollection(name);
    if (!r.ok) return setError(r.error);
    close(false);
  };

  return (
    <>
      <div className="flex justify-end">
        <Button variant="paper" className="h-9 px-4" onClick={() => setOpen(true)}>
          + New collection
        </Button>
      </div>
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]">
        {data.collections.map((c) => (
          <li key={c.id}>
            <Link
              href={`/collections/${c.id}`}
              className={cn(
                "flex h-full flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5 text-ink transition-[transform,border-color] duration-[180ms] hover:-translate-y-0.5 hover:border-lime hover:text-ink",
                c.archived && "opacity-55",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[15px] font-semibold">{c.name}</h2>
                <span className="font-mono text-[11px] text-dim">{c.archived ? "Archived" : "Active"}</span>
              </div>
              <div aria-hidden="true" className="flex h-11 gap-1.5">
                {c.productIds.slice(0, 3).map((id) => (
                  <div key={id} className="size-11 rounded-lg img-placeholder" />
                ))}
              </div>
              <div className="flex justify-between text-xs text-dim">
                <span>
                  {c.productIds.length} product{c.productIds.length === 1 ? "" : "s"}
                </span>
                <span>Updated {formatDayMonth(c.updatedOn)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <Modal open={open} onOpenChange={close} title="New collection" description="Group saved products for review.">
        <form onSubmit={create} noValidate className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1.5 text-xs text-dim">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramadan gifting"
              aria-invalid={!!error}
              className={fieldClass}
            />
          </label>
          {error ? (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button type="submit">Create collection</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
