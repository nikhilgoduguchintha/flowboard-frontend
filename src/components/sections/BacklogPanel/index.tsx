import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, useState } from "react";
import { useIssues } from "../../../hooks/useIssues";
import { useIssueFilters } from "../../../hooks/useIssueFilters";
import { BacklogRow } from "./BacklogRow";
import { BacklogFilters } from "./BacklogFilters";
import { RowSkeleton } from "../../ui/Skeleton";
import { PageError } from "../../ui/PageError";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import { CreateIssueForm } from "../../forms/CreateIssueForm";
import { Plus } from "lucide-react";

interface BacklogPanelProps {
  projectId: string;
}

export function BacklogPanel({ projectId }: BacklogPanelProps) {
  const { type, priority, assignee, setIssueId, hasActiveFilters, clearFilters } =
    useIssueFilters();
  const parentRef = useRef<HTMLDivElement>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const {
    data: issues,
    isLoading,
    isError,
    refetch,
  } = useIssues(projectId, {
    type: type || undefined,
    assigneeId: assignee || undefined,
  });

  // Filter by priority client-side
  const filtered =
    issues?.filter((i) => (priority ? i.priority === priority : true)) ?? [];

  // TanStack Virtual for long backlogs
  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  return (
    // Sized by its rows, not the screen, so the sections below follow on
    <div className="flex flex-col">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--color-rule)" }}
      >
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
            Backlog
          </h2>
          {!isLoading && (
            <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
              {filtered.length}
            </span>
          )}
        </div>
        <Button
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
          onClick={() => setCreateOpen(true)}
        >
          Create issue
        </Button>
      </div>

      {/* Filters */}
      <BacklogFilters projectId={projectId} />

      {/* Content */}
      {isLoading && (
        <div className="flex-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="p-6">
          <PageError message="Failed to load backlog" onRetry={refetch} />
        </div>
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 flex-1 py-16">
          <div className="text-center">
            <p className="text-sm font-medium mb-1" style={{ color: "var(--color-ink)" }}>
              {hasActiveFilters ? "No issues match these filters" : "The backlog is empty"}
            </p>
            <p className="text-sm" style={{ color: "var(--color-muted)" }}>
              {hasActiveFilters
                ? "Try another filter, or clear them to see every issue"
                : "Issues you create land here until a sprint picks them up"}
            </p>
          </div>
          {hasActiveFilters && (
            <Button size="sm" variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {/* Virtualised list */}
      {!isLoading && !isError && filtered.length > 0 && (
        // Grows with its rows up to 60% of the screen, then scrolls inside
        <div ref={parentRef} className="overflow-auto" style={{ maxHeight: "60vh" }}>
          <div
            style={{ height: virtualizer.getTotalSize(), position: "relative" }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <div
                key={virtualRow.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <BacklogRow
                  issue={filtered[virtualRow.index]}
                  projectId={projectId}
                  onClick={() => setIssueId(filtered[virtualRow.index].id)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Issue Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create issue"
        size="md"
      >
        <CreateIssueForm
          projectId={projectId}
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
