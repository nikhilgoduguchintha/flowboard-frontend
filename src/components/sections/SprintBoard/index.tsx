import { useState } from "react";
import { useIssues, useUpdateIssueStatus } from "../../../hooks/useIssues";
import { useIssueFilters } from "../../../hooks/useIssueFilters";
import { useActiveSprint } from "../../../hooks/useSprints";
import { BoardColumn } from "./BoardColumn";
import { BoardSkeleton } from "../../ui/Skeleton";
import { PageError } from "../../ui/PageError";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import { CreateIssueForm } from "../../forms/CreateIssueForm";
import type { Issue, IssueStatus } from "../../../types";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { IssueCard } from "../../ui/IssueCard";
import { CalendarDays, Clock, Plus, TriangleAlert } from "lucide-react";
import { differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";

interface SprintBoardProps {
  projectId: string;
  sprintStatus: string;
}

const COLUMNS: { status: IssueStatus; label: string }[] = [
  { status: "todo", label: "To do" },
  { status: "in_progress", label: "In progress" },
  { status: "in_review", label: "In review" },
  { status: "done", label: "Done" },
];

// ─── Sprint Meta ──────────────────────────────────────────────────────────────

// Sprint dates are plain dates ("2026-03-07"). parseISO reads them as local
// dates; new Date() would read them as UTC midnight, which shifts them a day
// in some time zones and ends the sprint at the start of its last day.
function formatDate(dateStr: string) {
  return format(parseISO(dateStr), "MMM d");
}

type SprintTiming =
  | { kind: "running"; label: string; tone: "muted" | "warning" }
  | { kind: "overrun"; label: string; daysPast: number };

// A sprint stays active until a manager closes it, even after its end date.
// The end date counts as a working day: the sprint runs until it is over.
function getSprintTiming(endDate: string): SprintTiming {
  const today = startOfDay(new Date());
  const end = startOfDay(parseISO(endDate));
  const daysLeft = differenceInCalendarDays(end, today);

  if (daysLeft < 0) {
    const daysPast = -daysLeft;
    return {
      kind: "overrun",
      daysPast,
      label: `Past end date by ${daysPast} ${daysPast === 1 ? "day" : "days"}`,
    };
  }
  if (daysLeft === 0) return { kind: "running", label: "Last day", tone: "warning" };
  return {
    kind: "running",
    label: `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`,
    tone: daysLeft <= 2 ? "warning" : "muted",
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function SprintBoard({ projectId, sprintStatus }: SprintBoardProps) {
  const { sprintId, setIssueId } = useIssueFilters();
  const [activeIssue, setActiveIssue] = useState<Issue | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const { activeSprint } = useActiveSprint(projectId);

  const {
    data: issues,
    isLoading,
    isError,
    refetch,
  } = useIssues(projectId, {
    sprintId: sprintId || undefined,
  });

  const { mutate: updateStatus } = useUpdateIssueStatus(projectId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const issue = issues?.find((i) => i.id === event.active.id);
    if (issue) setActiveIssue(issue);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveIssue(null);
    if (!over) return;

    const issueId = active.id as string;
    const newStatus = over.id as IssueStatus;
    const issue = issues?.find((i) => i.id === issueId);

    if (issue && issue.status !== newStatus) {
      updateStatus({ issueId, status: newStatus });
    }
  };

  if (isLoading) return <BoardSkeleton />;
  if (isError)
    return (
      <div className="p-6">
        <PageError message="Failed to load sprint board" onRetry={refetch} />
      </div>
    );

  const issuesByStatus = (status: IssueStatus) =>
    issues?.filter((i) => i.status === status) ?? [];

  return (
    <div className="flex flex-col h-full">
      {/* Board toolbar */}
      <div
        className="flex items-center justify-between gap-4 px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--color-rule)" }}
      >
        <div className="flex items-center gap-3 flex-wrap">
          {/* Title + status */}
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
              {activeSprint?.name ?? "Sprint board"}
            </h2>
            <span className="tag" style={{ color: "var(--color-ink-2)", borderColor: "var(--color-ink-2)" }}>
              {sprintStatus.charAt(0).toUpperCase() + sprintStatus.slice(1)}
            </span>
          </div>

          {/* Sprint dates + time remaining */}
          {activeSprint?.start_date && activeSprint?.end_date && (
            <div className="flex items-center gap-3 text-xs" style={{ color: "var(--color-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">
                  {formatDate(activeSprint.start_date)} to {formatDate(activeSprint.end_date)}
                </span>
              </span>
              {(() => {
                const timing = getSprintTiming(activeSprint.end_date);
                if (timing.kind === "overrun") {
                  return (
                    <span
                      className="tag"
                      style={{ color: "var(--color-warning)", borderColor: "var(--color-warning)" }}
                      title="This sprint is still open. A project manager needs to close it."
                    >
                      <TriangleAlert className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {timing.label}
                    </span>
                  );
                }
                return (
                  <span
                    className="inline-flex items-center gap-1.5 font-medium"
                    style={{
                      color: timing.tone === "warning" ? "var(--color-warning)" : "var(--color-muted)",
                    }}
                  >
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {timing.label}
                  </span>
                );
              })()}
            </div>
          )}
        </div>

        <Button
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
          onClick={() => setCreateOpen(true)}
        >
          Add issue
        </Button>
      </div>

      {/* Board columns */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 p-4 overflow-x-auto flex-1">
          {COLUMNS.map((col) => (
            <BoardColumn
              key={col.status}
              status={col.status}
              label={col.label}
              issues={issuesByStatus(col.status)}
              projectId={projectId}
              onIssueClick={(issueId) => setIssueId(issueId)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeIssue && (
            <IssueCard
              issue={activeIssue}
              projectId={projectId}
              dragging
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* Create Issue Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create issue"
        size="md"
      >
        <CreateIssueForm
          projectId={projectId}
          sprintId={sprintId || undefined}
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
