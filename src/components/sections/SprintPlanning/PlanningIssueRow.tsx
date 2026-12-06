import { getTypeColors, TYPE_ICONS, TYPE_LABELS } from "../../../utils/typeColors";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../../../utils/priorityColors";
import { IssueKey } from "../../ui/IssueKey";
import { Button } from "../../ui/Button";
import type { Issue } from "../../../types";

interface PlanningIssueRowProps {
  issue: Issue;
  projectId: string;
  /** The row's one action: add the issue to the sprint, or take it out */
  action: {
    label: string;
    onClick: () => void;
    pending: boolean;
  };
}

export function PlanningIssueRow({ issue, projectId, action }: PlanningIssueRowProps) {
  const typeColors = getTypeColors(issue.type);
  const priorityColors = getPriorityColors(issue.priority);
  const TypeIcon = TYPE_ICONS[issue.type];
  const PriorityIcon = PRIORITY_ICONS[issue.priority];

  return (
    <li
      className="flex items-center gap-3 px-4 h-12"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
    >
      <TypeIcon
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: typeColors.icon }}
        aria-label={TYPE_LABELS[issue.type]}
      />
      <IssueKey projectId={projectId} issueNumber={issue.issue_number} />
      <span className="flex-1 min-w-0 text-sm truncate" style={{ color: "var(--color-ink)" }}>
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
      <Button
        size="sm"
        variant="ghost"
        loading={action.pending}
        onClick={action.onClick}
        aria-label={`${action.label}: ${issue.title}`}
      >
        {action.label}
      </Button>
    </li>
  );
}
