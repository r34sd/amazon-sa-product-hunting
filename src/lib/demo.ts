/**
 * Fictional demo identity shown in the UI until Auth.js and workspaces exist.
 * Names follow `context/features/seed-spec.md` §4. Nothing here is a real account.
 */
export const DEMO_WORKSPACE = {
  name: "Demo Product Research",
  marketplace: "amazon.sa",
  currency: "SAR",
} as const;

export const DEMO_USER = {
  name: "Demo Researcher",
  email: "demo@example.com",
  initials: "DR",
} as const;
