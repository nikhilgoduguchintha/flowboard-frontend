import { useIssues } from "../../../hooks/useIssues";
import { useAuth } from "../../../hooks/useAuth";
import { useIssueFilters } from "../../../hooks/useIssueFilters";
import { IssueRow } from "./IssueRow";
import { RowSkeleton } from "../../ui/Skeleton";
import { PageError } from "../../ui/PageError";

interface MyIssuesProps {
  projectId: string;
}

export function MyIssues({ projectId }: MyIssuesProps) {
  const { user } = useAuth();
  const { setIssueId } = useIssueFilters();

  const {
    data: issues,
    isLoading,
    isError,
    refetch,
  } = useIssues(projectId, {
    assigneeId: user?.id,
  });

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--color-rule)" }}
      >
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
            My issues
          </h2>
          {!isLoading && (
            <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
              {issues?.length ?? 0}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading && (
        <div>
          {[1, 2, 3].map((i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="p-4">
          <PageError message="Failed to load your issues" onRetry={refetch} />
        </div>
      )}

      {!isLoading && !isError && issues?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10">
          <p
            className="text-sm font-medium mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            No issues assigned to you
          </p>
          <p
            className="text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Issues assigned to you will appear here
          </p>
        </div>
      )}

      {!isLoading && !isError && (issues?.length ?? 0) > 0 && (
        <div className="overflow-auto max-h-80">
          {issues?.map((issue) => (
            <IssueRow
              key={issue.id}
              issue={issue}
              projectId={projectId}
              onClick={() => setIssueId(issue.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
