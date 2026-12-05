import { useIssueFilters } from "../../../hooks/useIssueFilters";
import { useMembers } from "../../../hooks/useMembers";
import { Button } from "../../ui/Button";
import type { IssueType, IssuePriority } from "../../../types";

interface BacklogFiltersProps {
  projectId: string;
}

export function BacklogFilters({ projectId }: BacklogFiltersProps) {
  const {
    type,
    setType,
    priority,
    setPriority,
    assignee,
    setAssignee,
    clearFilters,
    hasActiveFilters,
  } = useIssueFilters();

  const { data: members } = useMembers(projectId);

  return (
    <div
      role="group"
      aria-label="Backlog filters"
      className="flex items-center gap-2 px-4 py-2.5 flex-wrap flex-shrink-0"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
    >
      {/* Type filter */}
      <select
        value={type}
        onChange={(e) => setType(e.target.value as IssueType | "")}
        className="field field--sm"
        aria-label="Filter by type"
      >
        <option value="">All types</option>
        <option value="epic">Epic</option>
        <option value="story">Story</option>
        <option value="task">Task</option>
        <option value="bug">Bug</option>
        <option value="subtask">Subtask</option>
      </select>

      {/* Priority filter */}
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as IssuePriority | "")}
        className="field field--sm"
        aria-label="Filter by priority"
      >
        <option value="">All priorities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      {/* Assignee filter */}
      <select
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        className="field field--sm"
        aria-label="Filter by assignee"
      >
        <option value="">All assignees</option>
        {members?.map((m) => (
          <option key={m.user_id} value={m.user_id}>
            {m.users?.name ?? m.user_id}
          </option>
        ))}
      </select>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button size="sm" variant="ghost" onClick={clearFilters}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
