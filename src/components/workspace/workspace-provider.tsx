"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

import type { ResearchStatus } from "@/lib/domain";
import type { WorkspaceData } from "@/lib/research-types";
import { DEMO_DATA } from "@/lib/demo/fixtures";
import * as actions from "@/lib/workspace-actions";
import type { ActionResult, QuoteDraft } from "@/lib/workspace-actions";
import { Toast, useToast } from "@/components/feedback/toast";

/**
 * DEMO workspace store: the fictional fixtures held in memory for this tab.
 * Changes are shared across pages until a refresh, then reset. Every mutation
 * goes through the pure functions in lib/workspace-actions, which become
 * server actions with authorisation once the database phase is approved.
 */
type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

type WorkspaceApi = {
  data: WorkspaceData;
  saveProduct: (input: string) => Outcome<string>;
  setStatus: (productId: string, status: ResearchStatus) => Outcome<void>;
  deleteProduct: (productId: string) => Outcome<string>;
  addQuote: (draft: QuoteDraft) => Outcome<string>;
  createCollection: (name: string) => Outcome<string>;
  notify: (message: string) => void;
};

const Ctx = createContext<WorkspaceApi | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(DEMO_DATA);
  const { message, show } = useToast();

  const run = useCallback(<T,>(result: ActionResult<T>, success?: (v: T) => string): Outcome<T> => {
    if (!result.ok) return result;
    setData(result.data);
    if (success) show(success(result.value));
    return { ok: true, value: result.value };
  }, [show]);

  const api = useMemo<WorkspaceApi>(
    () => ({
      data,
      saveProduct: (input) =>
        run(actions.saveProduct(data, input), () => "Product saved. No marketplace API is connected, so its details are marked Missing until you add them."),
      setStatus: (id, status) => run(actions.setStatus(data, id, status)),
      deleteProduct: (id) => run(actions.deleteProduct(data, id), (title) => `Deleted ${title}.`),
      addQuote: (draft) => run(actions.addQuote(data, draft), () => "Quote saved."),
      createCollection: (name) => run(actions.createCollection(data, name), () => `Collection “${name.trim()}” created.`),
      notify: show,
    }),
    [data, run, show],
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-center sm:left-auto sm:right-6 sm:bottom-6">
        <div className="pointer-events-auto w-full max-w-md">
          <Toast message={message} />
        </div>
      </div>
    </Ctx.Provider>
  );
}

export function useWorkspace(): WorkspaceApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return v;
}
