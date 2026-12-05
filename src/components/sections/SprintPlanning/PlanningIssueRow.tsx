import { getTypeColors, TYPE_ICONS, TYPE_LABELS } from "../../../utils/typeColors";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../../../utils/priorityColors";
import type { Issue } from "../../../types";

interface PlanningIssueRowProps {
  issue: Issue;
  projectId: string;
  sprintId?: string;
}

export function PlanningIssueRow({ issue }: PlanningIssueRowProps) {
  const typeColors = getTypeColors(issue.type);
  const priorityColors = getPriorityColors(issue.priority);
  const TypeIcon = TYPE_ICONS[issue.type];
  const PriorityIcon = PRIORITY_ICONS[issue.priority];

  return (
    <li
      className="flex items-center gap-3 px-4 h-11"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
    >
      <TypeIcon
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: typeColors.icon }}
        aria-label={TYPE_LABELS[issue.type]}
      />
      <span className="flex-1 text-sm truncate" style={{ color: "var(--color-ink)" }}>
        {issue.title}
      </span>
      {issue.story_points !== null && (
        <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
          {issue.story_points}
          <span className="sr-only"> story points</span>
        </span>
      )}
      <PriorityIcon
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: priorityColors.icon }}
        aria-label={`${PRIORITY_LABELS[issue.priority]} priority`}
      />
    </li>
  );
}
