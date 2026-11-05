/**
 * UI-level domain vocabulary shared by components.
 * These mirror the PRD (§6.3, §6.4). The persisted schema is decided in the database phase.
 */

export const RESEARCH_STATUSES = ["NEW", "RESEARCHING", "SHORTLISTED", "REJECTED"] as const;
export type ResearchStatus = (typeof RESEARCH_STATUSES)[number];

/** Field-level provenance label shown next to every researched value. */
export const PROVENANCES = ["VERIFIED", "USER_ENTERED", "ESTIMATED", "MISSING", "STALE"] as const;
export type Provenance = (typeof PROVENANCES)[number];
