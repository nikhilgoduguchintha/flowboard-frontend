import { useDroppable } from "@dnd-kit/core";
import { BoardCard } from "./BoardCard";
import { cn } from "../../../lib/utils";
import type { Issue, IssueStatus } from "../../../types";

interface BoardColumnProps {
  status: IssueStatus;
  label: string;
  issues: Issue[];
  projectId: string;
  onIssueClick: (issueId: string) => void;
}

export function BoardColumn({
  status,
  label,
  issues,
  projectId,
  onIssueClick,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section className="flex flex-col w-64 flex-shrink-0" aria-label={`${label}, ${issues.length} issues`}>
      {/* Column header */}
      <div className="flex items-baseline gap-2 px-1 mb-3">
        <h3 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
          {label}
        </h3>
        <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
          {issues.length}
        </span>
      </div>

      {/* Drop zone: a groove pressed into the paper */}
      <div
        ref={setNodeRef}
        className={cn(
          "groove flex flex-col gap-2.5 flex-1 p-2 min-h-32",
          isOver && "groove--over"
        )}
      >
        {issues.length === 0 && (
          <div className="flex items-center justify-center h-20">
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>
              {isOver ? "Drop here" : "No issues"}
            </p>
          </div>
        )}

        {issues.map((issue) => (
          <BoardCard
            key={issue.id}
            issue={issue}
            projectId={projectId}
            onClick={() => onIssueClick(issue.id)}
          />
        ))}
      </div>
    </section>
  );
}
