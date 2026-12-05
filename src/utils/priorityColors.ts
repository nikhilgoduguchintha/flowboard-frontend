import { ChevronsUp, ChevronUp, Equal, ChevronDown, type LucideIcon } from "lucide-react";
import type { IssuePriority } from "../types";

interface ColorSet {
  bg: string;
  text: string;
  border: string;
  icon: string;
}

// Urgency reads from the icon's shape first; colour only marks the top two.
const PRIORITY_COLORS: Record<IssuePriority, ColorSet> = {
  critical: {
    bg: "var(--error-light)",
    text: "var(--color-error)",
    border: "color-mix(in oklab, var(--color-error) 35%, transparent)",
    icon: "var(--color-error)",
  },
  high: {
    bg: "var(--warning-light)",
    text: "var(--color-warning)",
    border: "color-mix(in oklab, var(--color-warning) 40%, transparent)",
    icon: "var(--color-warning)",
  },
  medium: {
    bg: "transparent",
    text: "var(--color-muted)",
    border: "var(--color-rule-2)",
    icon: "var(--color-muted)",
  },
  low: {
    bg: "transparent",
    text: "var(--color-muted)",
    border: "var(--color-rule)",
    icon: "var(--color-rule-2)",
  },
};

export const PRIORITY_ICONS: Record<IssuePriority, LucideIcon> = {
  critical: ChevronsUp,
  high: ChevronUp,
  medium: Equal,
  low: ChevronDown,
};

export function getPriorityColors(priority: IssuePriority): ColorSet {
  return PRIORITY_COLORS[priority] ?? PRIORITY_COLORS.medium;
}

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const PRIORITY_ORDER: IssuePriority[] = [
  "critical",
  "high",
  "medium",
  "low",
];
