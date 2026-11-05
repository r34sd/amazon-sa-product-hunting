import { currentUser } from "@/lib/mock-data";

/**
 * Demo identity shown in the UI until Auth.js and workspaces exist.
 * Comes from the single source of truth, src/lib/mock-data.ts (`currentUser`).
 * Nothing here is a real account.
 */
export const DEMO_WORKSPACE = currentUser.workspace;

export const DEMO_USER = {
  name: currentUser.name,
  email: currentUser.email,
  initials: currentUser.initials,
};
