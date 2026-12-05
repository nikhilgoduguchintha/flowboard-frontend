import { useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Avatar } from "./Avatar";
import { IssueKey } from "./IssueKey";
import { getTypeColors, TYPE_ICONS, TYPE_LABELS } from "../../utils/typeColors";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../../utils/priorityColors";
import type { Issue } from "../../types";

interface IssueCardProps {
  issue: Issue;
  projectId: string;
  onClick?: () => void;
  dragging?: boolean;
  className?: string;
}

// An issue as a cotton index card: key and priority across the top,
// the title, then type, points and assignee along the foot.
export function IssueCard({
  issue,
  projectId,
  onClick,
  dragging = false,
  className,
}: IssueCardProps) {
  const navigate = useNavigate();
  const typeColors = getTypeColors(issue.type);
  const priorityColors = getPriorityColors(issue.priority);
  const TypeIcon = TYPE_ICONS[issue.type];
  const PriorityIcon = PRIORITY_ICONS[issue.priority];

  const isOverdue =
    !!issue.due_date &&
    new Date(issue.due_date) < new Date() &&
    issue.status !== "done";

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/issue/${issue.id}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "stock-card stock-card--interactive p-3",
        dragging && "stock-card--lifted",
        className
      )}
    >
      {/* Top row: issue key + priority */}
      <div className="flex items-center justify-between mb-2">
        <IssueKey projectId={projectId} issueNumber={issue.issue_number} />
        <span
          className="flex items-center"
          style={{ color: priorityColors.icon }}
          title={`${PRIORITY_LABELS[issue.priority]} priority`}
        >
          <PriorityIcon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">{PRIORITY_LABELS[issue.priority]} priority</span>
        </span>
      </div>

      {/* Title */}
      <p
        className="text-sm font-medium leading-snug mb-3 line-clamp-2"
        style={{ color: "var(--color-print)" }}
      >
        {issue.title}
      </p>

      {/* Foot: type + points + assignee */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs"
          style={{ color: typeColors.text }}
        >
          <TypeIcon
            className="w-3.5 h-3.5"
            strokeWidth={1.75}
            style={{ color: typeColors.icon }}
            aria-hidden="true"
          />
          {TYPE_LABELS[issue.type]}
        </span>

        <div className="flex items-center gap-2">
          {issue.story_points !== null && (
            <span
              className="fig text-xs"
              style={{ color: "var(--color-muted)" }}
              title={`${issue.story_points} story points`}
            >
              {issue.story_points}
              <span className="sr-only"> story points</span>
            </span>
          )}

          {issue.assignee ? (
            <Avatar
              name={issue.assignee.name}
              handle={issue.assignee.user_handle}
              avatarUrl={issue.assignee.avatar_seed}
              size="sm"
            />
          ) : (
            <div
              className="w-6 h-6 rounded-full border border-dashed"
              style={{ borderColor: "var(--color-rule-2)" }}
              title="Unassigned"
            />
          )}
        </div>
      </div>

      {/* Due date warning */}
      {isOverdue && (
        <div
          className="mt-3 pt-2 text-xs font-medium"
          style={{
            color: "var(--color-error)",
            borderTop: "1px solid var(--color-rule)",
          }}
        >
          Overdue since{" "}
          <span className="tabular-nums">
            {new Date(issue.due_date!).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      )}
    </div>
  );
}
