import { IssueKey } from "../../ui/IssueKey";
import { getTypeColors, TYPE_ICONS, TYPE_LABELS } from "../../../utils/typeColors";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../../../utils/priorityColors";
import { getStatusColors, STATUS_LABELS } from "../../../utils/statusColors";
import type { Issue } from "../../../types";

interface IssueRowProps {
  issue: Issue;
  projectId: string;
  onClick: () => void;
}

export function IssueRow({ issue, projectId, onClick }: IssueRowProps) {
  const typeColors = getTypeColors(issue.type);
  const priorityColors = getPriorityColors(issue.priority);
  const statusColors = getStatusColors(issue.status);
  const TypeIcon = TYPE_ICONS[issue.type];
  const PriorityIcon = PRIORITY_ICONS[issue.priority];

  return (
    <button
      type="button"
      onClick={onClick}
      className="row-btn flex items-center gap-3 w-full h-11 px-4 text-left"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
    >
      <TypeIcon
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: typeColors.icon }}
        aria-label={TYPE_LABELS[issue.type]}
      />
      <IssueKey
        projectId={projectId}
        issueNumber={issue.issue_number}
        className="flex-shrink-0"
      />
      <span
        className="flex-1 text-sm truncate"
        style={{ color: "var(--color-ink)" }}
      >
        {issue.title}
      </span>
      <span
        className="tag flex-shrink-0"
        style={{ color: statusColors.text, borderColor: statusColors.border }}
      >
        {STATUS_LABELS[issue.status]}
      </span>
      <PriorityIcon
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: priorityColors.icon }}
        aria-label={`${PRIORITY_LABELS[issue.priority]} priority`}
      />
    </button>
  );
}
