import { Zap, BookOpen, SquareCheck, Bug, CornerDownRight, type LucideIcon } from "lucide-react";
import type { IssueType } from "../types";

interface ColorSet {
  bg: string;
  text: string;
  border: string;
  icon: string;
}

// Types are told apart by their icon. Only a bug carries a colour.
const TYPE_COLORS: Record<IssueType, ColorSet> = {
  epic: {
    bg: "var(--color-paper-2)",
    text: "var(--color-ink-2)",
    border: "var(--color-rule)",
    icon: "var(--color-muted)",
  },
  story: {
    bg: "var(--color-paper-2)",
    text: "var(--color-ink-2)",
    border: "var(--color-rule)",
    icon: "var(--color-muted)",
  },
  task: {
    bg: "var(--color-paper-2)",
    text: "var(--color-ink-2)",
    border: "var(--color-rule)",
    icon: "var(--color-muted)",
  },
  bug: {
    bg: "var(--error-light)",
    text: "var(--color-error)",
    border: "color-mix(in oklab, var(--color-error) 30%, transparent)",
    icon: "var(--color-error)",
  },
  subtask: {
    bg: "var(--color-paper-2)",
    text: "var(--color-ink-2)",
    border: "var(--color-rule)",
    icon: "var(--color-muted)",
  },
};

export function getTypeColors(type: IssueType): ColorSet {
  return TYPE_COLORS[type] ?? TYPE_COLORS.task;
}

export const TYPE_LABELS: Record<IssueType, string> = {
  epic: "Epic",
  story: "Story",
  task: "Task",
  bug: "Bug",
  subtask: "Subtask",
};

export const TYPE_ICONS: Record<IssueType, LucideIcon> = {
  epic: Zap,
  story: BookOpen,
  task: SquareCheck,
  bug: Bug,
  subtask: CornerDownRight,
};
