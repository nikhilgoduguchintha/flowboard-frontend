import { isPastDue } from "./dates";
import type { Issue, IssueStatus } from "../types";

// Settled statuses: the work is finished, so a past due date no longer matters.
// Keep in step with SETTLED_STATUSES in flowboard-backend/src/engine/layoutResolver.ts,
// which decides whether the Overdue alert shows at all.
export const SETTLED_STATUSES: readonly IssueStatus[] = ["done", "resolved", "closed"];

export function isSettled(status: IssueStatus): boolean {
  return SETTLED_STATUSES.includes(status);
}

/** Past its due day and not yet settled */
export function isOverdue(issue: Pick<Issue, "due_date" | "status">): boolean {
  return isPastDue(issue.due_date) && !isSettled(issue.status);
}
