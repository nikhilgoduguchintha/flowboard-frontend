import { useDraggable } from "@dnd-kit/core";
import { IssueCard } from "../../ui/IssueCard";
import type { Issue } from "../../../types";

interface BoardCardProps {
  issue: Issue;
  projectId: string;
  onClick: () => void;
}

export function BoardCard({ issue, projectId, onClick }: BoardCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: issue.id,
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      <IssueCard
        issue={issue}
        projectId={projectId}
        onClick={onClick}
        dragging={isDragging}
      />
    </div>
  );
}
