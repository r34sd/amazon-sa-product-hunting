"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";

import { RESEARCH_STATUSES, type ResearchStatus } from "@/lib/domain";
import { SUPPLIER_PLATFORMS, type Currency, type SupplierPlatform } from "@/lib/research-types";
import * as actions from "@/lib/workspace-actions";
import type { ActionResult } from "@/lib/workspace-actions";
import {
  WORKSPACE_TAG,
  commitWorkspace,
  readWorkspaceForWrite,
  resetWorkspace,
} from "@/server/workspace-store";

/**
 * Server Actions for the demo workspace. Every input is untrusted: values are
 * read as strings from FormData / arguments and validated by the pure,
 * unit-tested functions in lib/workspace-actions before anything changes.
 * Authorisation (workspace membership) is added with Auth.js in the database phase.
 */
export type FormState = { error: string | null; ok?: boolean; message?: string };

const str = (fd: FormData, key: string, max = 4096): string => {
  const v = fd.get(key);
  return typeof v === "string" ? v.slice(0, max) : "";
};

function apply<T>(result: ActionResult<T>): { ok: true; value: T } | { ok: false; error: string } {
  if (!result.ok) return result;
  commitWorkspace(result.data);
  updateTag(WORKSPACE_TAG);
  return { ok: true, value: result.value };
}

export async function saveProductAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const r = apply(actions.saveProduct(readWorkspaceForWrite(), str(fd, "input")));
  if (!r.ok) return { error: r.error };
  redirect(`/research/${encodeURIComponent(r.value)}?saved=1`);
}

export async function setStatusAction(productId: string, status: string): Promise<void> {
  if (typeof productId !== "string" || !RESEARCH_STATUSES.includes(status as ResearchStatus)) return;
  apply(actions.setStatus(readWorkspaceForWrite(), productId, status as ResearchStatus));
}

export async function deleteProductAction(productId: string): Promise<FormState> {
  if (typeof productId !== "string") return { error: "Product not found." };
  const r = apply(actions.deleteProduct(readWorkspaceForWrite(), productId));
  return r.ok ? { error: null, ok: true, message: `Deleted ${r.value}.` } : { error: r.error };
}

export async function addQuoteAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const platform = str(fd, "platform") as SupplierPlatform;
  const currency = str(fd, "currency") as Currency;
  const r = apply(
    actions.addQuote(readWorkspaceForWrite(), {
      productId: str(fd, "productId", 200),
      platform: SUPPLIER_PLATFORMS.includes(platform) ? platform : ("" as SupplierPlatform),
      supplierLabel: str(fd, "supplierLabel", 500),
      unitCost: str(fd, "unitCost", 50),
      currency: currency === "SAR" || currency === "USD" ? currency : ("" as Currency),
      moq: str(fd, "moq", 50),
      leadDays: str(fd, "leadDays", 50),
    }),
  );
  return r.ok ? { error: null, ok: true, message: "Quote saved." } : { error: r.error };
}

export async function createCollectionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name", 500);
  const r = apply(actions.createCollection(readWorkspaceForWrite(), name));
  return r.ok ? { error: null, ok: true, message: `Collection “${name.trim()}” created.` } : { error: r.error };
}

export async function resetDemoAction(): Promise<void> {
  resetWorkspace();
  updateTag(WORKSPACE_TAG);
}
