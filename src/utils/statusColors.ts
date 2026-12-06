import type { IssueStatus, IssueType } from "../types";

interface ColorSet {
  bg: string;
  text: string;
  border: string;
  dot: string;
}

// Status is an ink outline. Waiting states are muted, work in motion is ink,
// and only the settled states (done, resolved) take the coral ink.
const STATUS_COLORS: Record<IssueStatus, ColorSet> = {
  backlog: {
    bg: "transparent",
    text: "var(--color-muted)",
    border: "var(--color-rule-2)",
    dot: "var(--color-muted)",
  },
  todo: {
    bg: "transparent",
    text: "var(--color-muted)",
    border: "var(--color-rule-2)",
    dot: "var(--color-muted)",
  },
  in_progress: {
    bg: "transparent",
    text: "var(--color-ink)",
    border: "var(--color-ink-2)",
    dot: "var(--color-ink)",
  },
  in_review: {
    bg: "transparent",
    text: "var(--color-ink)",
    border: "var(--color-ink-2)",
    dot: "var(--color-ink)",
  },
  testing: {
    bg: "transparent",
    text: "var(--color-ink)",
    border: "var(--color-ink-2)",
    dot: "var(--color-ink)",
  },
  done: {
    bg: "transparent",
    text: "var(--color-paid)",
    border: "var(--color-paid)",
    dot: "var(--color-paid)",
  },
  resolved: {
    bg: "transparent",
    text: "var(--color-paid)",
    border: "var(--color-paid)",
    dot: "var(--color-paid)",
  },
  closed: {
    bg: "transparent",
    text: "var(--color-muted)",
    border: "var(--color-rule-2)",
    dot: "var(--color-muted)",
  },
};

export function getStatusColors(status: IssueStatus): ColorSet {
  return STATUS_COLORS[status] ?? STATUS_COLORS.backlog;
}

export const STATUS_LABELS: Record<IssueStatus, string> = {
  backlog: "Backlog",
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  testing: "Testing",
  done: "Done",
  resolved: "Resolved",
  closed: "Closed",
};

// Statuses each issue type can use, in workflow order. Every type moves
// through the board's columns; testing, resolved and closed are a bug's own
// steps. Keep in step with flowboard-backend/src/validators/issues.ts.
const BUG_ONLY_STATUSES: IssueStatus[] = ["testing", "resolved", "closed"];

export function allowedStatuses(type: IssueType): IssueStatus[] {
  const all = Object.keys(STATUS_LABELS) as IssueStatus[];
  return type === "bug" ? all : all.filter((s) => !BUG_ONLY_STATUSES.includes(s));
}

export function isStatusAllowed(type: IssueType, status: IssueStatus): boolean {
  return allowedStatuses(type).includes(status);
}
