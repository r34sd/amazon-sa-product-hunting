import { cacheTag } from "next/cache";

import { DEMO_DATA } from "@/lib/demo/fixtures";
import type { WorkspaceData } from "@/lib/research-types";

/**
 * SERVER-SIDE demo workspace store. Server-only: import it only from server
 * components, route handlers and server actions (never from "use client" files).
 *
 * Holds the fictional fixtures in this server process's memory. Reads go
 * through a cached function tagged WORKSPACE_TAG; every mutation calls
 * updateTag(WORKSPACE_TAG) so the next render shows the change.
 *
 * This is the seam for the database phase: replace the module variable with
 * Prisma queries scoped to the signed-in user's workspace.
 */
export const WORKSPACE_TAG = "workspace";

let current: WorkspaceData = structuredClone(DEMO_DATA);

/** Current workspace, cached and tagged for the static shell / revalidation. */
export async function getWorkspace(): Promise<WorkspaceData> {
  "use cache";
  cacheTag(WORKSPACE_TAG);
  return current;
}

/** Uncached read for mutations (always the latest value). */
export function readWorkspaceForWrite(): WorkspaceData {
  return current;
}

export function commitWorkspace(next: WorkspaceData): void {
  current = next;
}

export function resetWorkspace(): void {
  current = structuredClone(DEMO_DATA);
}
