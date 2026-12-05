import type { IssueStatus } from "../types";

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

// Valid status transitions per issue type
export const STATUS_TRANSITIONS: Record<string, IssueStatus[]> = {
  epic: ["backlog", "in_progress", "done"],
  story: ["backlog", "todo", "in_progress", "in_review", "done"],
  task: ["backlog", "todo", "in_progress", "done"],
  bug: [
    "backlog",
    "todo",
    "in_progress",
    "in_review",
    "testing",
    "resolved",
    "closed",
  ],
  subtask: ["todo", "in_progress", "done"],
};
