import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { useSprints, useStartSprint } from "../../../hooks/useSprints";
import { useIssues, useUpdateIssue } from "../../../hooks/useIssues";
import { PlanningIssueRow } from "./PlanningIssueRow";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import { Skeleton } from "../../ui/Skeleton";
import { CreateSprintForm } from "../../forms/CreateSprintForm";
import { formatDateOnly } from "../../../utils/dates";
import { isSettled } from "../../../utils/overdue";

interface SprintPlanningProps {
  projectId: string;
}

// How many unplanned backlog issues to offer at once; the full backlog is
// listed below this section
const BACKLOG_PREVIEW = 10;

// The next sprint: create it, pull issues in from the backlog, then start it
// once the running sprint is closed. Managers only (the layout rule).
export function SprintPlanning({ projectId }: SprintPlanningProps) {
  const [createOpen, setCreateOpen] = useState(false);

  const { data: sprints, isLoading: sprintsLoading } = useSprints(projectId);
  // All issues: the backlog is the ones with no sprint, which the API
  // can't filter for, so it is worked out here
  const { data: issues, isLoading: issuesLoading } = useIssues(projectId);

  const planningSprint = sprints?.find((s) => s.status === "planning");
  const activeSprint = sprints?.find((s) => s.status === "active");

  const { mutate: startSprint, isPending: starting } = useStartSprint(projectId);
  const {
    mutate: updateIssue,
    isPending: moving,
    variables: moveVars,
  } = useUpdateIssue(projectId);

  const isLoading = sprintsLoading || issuesLoading;

  const planned = planningSprint
    ? (issues?.filter((i) => i.sprint_id === planningSprint.id) ?? [])
    : [];
  const unplanned =
    issues?.filter((i) => !i.sprint_id && !isSettled(i.status)) ?? [];
  const plannedPoints = planned.reduce((sum, i) => sum + (i.story_points ?? 0), 0);

  const moveIssue = (issueId: string, sprintId: string | null) =>
    updateIssue({ issueId, payload: { sprintId } });
  const isMoving = (issueId: string) => moving && moveVars?.issueId === issueId;

  return (
    <section
      className="p-4 flex flex-col gap-4"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
      aria-labelledby="sprint-planning"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h2 id="sprint-planning" className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
          Sprint planning
        </h2>

        {planningSprint && (
          <div className="flex items-center gap-3">
            {activeSprint && (
              <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                Close {activeSprint.name} to start this sprint
              </p>
            )}
            <Button
              size="sm"
              loading={starting}
              disabled={!!activeSprint}
              onClick={() => startSprint(planningSprint.id)}
            >
              Start sprint
            </Button>
          </div>
        )}
      </div>

      {isLoading && <Skeleton className="h-24 rounded-lg" />}

      {/* No sprint planned yet */}
      {!isLoading && !planningSprint && (
        <div className="stock-card flex flex-col items-center text-center py-8 px-4">
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--color-ink)" }}>
            No sprint planned
          </p>
          <p className="text-sm mb-4" style={{ color: "var(--color-muted)" }}>
            Create the next sprint, then pull issues in from the backlog
          </p>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            Create sprint
          </Button>
        </div>
      )}

      {/* The sprint being planned and its issues */}
      {!isLoading && planningSprint && (
        <div className="stock-card overflow-hidden">
          <div className="p-4" style={{ borderBottom: "1px solid var(--color-rule)" }}>
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                {planningSprint.name}
              </p>
              <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                <span className="tabular-nums">{planned.length}</span>{" "}
                {planned.length === 1 ? "issue" : "issues"},{" "}
                <span className="tabular-nums">{plannedPoints}</span>{" "}
                {plannedPoints === 1 ? "point" : "points"}
              </p>
            </div>
            {planningSprint.goal && (
              <p className="text-sm mt-1" style={{ color: "var(--color-ink-2)" }}>
                {planningSprint.goal}
              </p>
            )}
            {planningSprint.start_date && planningSprint.end_date && (
              <p
                className="inline-flex items-center gap-1.5 text-xs mt-2"
                style={{ color: "var(--color-muted)" }}
              >
                <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">
                  {formatDateOnly(planningSprint.start_date)} to{" "}
                  {formatDateOnly(planningSprint.end_date)}
                </span>
              </p>
            )}
          </div>

          {planned.length === 0 ? (
            <p className="px-4 py-6 text-sm text-center" style={{ color: "var(--color-muted)" }}>
              No issues yet. Add them from the backlog below.
            </p>
          ) : (
            <ul>
              {planned.map((issue) => (
                <PlanningIssueRow
                  key={issue.id}
                  issue={issue}
                  projectId={projectId}
                  action={{
                    label: "Remove",
                    onClick: () => moveIssue(issue.id, null),
                    pending: isMoving(issue.id),
                  }}
                />
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Unplanned backlog issues to pull in */}
      {!isLoading && planningSprint && unplanned.length > 0 && (
        <div>
          <div className="flex items-baseline gap-2 mb-2">
            <h3 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
              Not in a sprint
            </h3>
            <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
              {unplanned.length}
            </span>
          </div>
          <ul className="stock-card overflow-hidden">
            {unplanned.slice(0, BACKLOG_PREVIEW).map((issue) => (
              <PlanningIssueRow
                key={issue.id}
                issue={issue}
                projectId={projectId}
                action={{
                  label: "Add",
                  onClick: () => moveIssue(issue.id, planningSprint.id),
                  pending: isMoving(issue.id),
                }}
              />
            ))}
          </ul>
          {unplanned.length > BACKLOG_PREVIEW && (
            <p className="text-xs mt-2" style={{ color: "var(--color-muted)" }}>
              Showing the first <span className="tabular-nums">{BACKLOG_PREVIEW}</span> of{" "}
              <span className="tabular-nums">{unplanned.length}</span>. To plan another, open it and
              set its sprint.
            </p>
          )}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create sprint" size="sm">
        <CreateSprintForm
          projectId={projectId}
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>
    </section>
  );
}
