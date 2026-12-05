import { CalendarClock } from "lucide-react";
import { useIssues } from "../../../hooks/useIssues";
import { useIssueFilters } from "../../../hooks/useIssueFilters";
import { formatDistanceToNow } from "date-fns";

interface OverdueAlertProps {
  projectId: string;
}

export function OverdueAlert({ projectId }: OverdueAlertProps) {
  const { setIssueId } = useIssueFilters();
  const { data: issues } = useIssues(projectId);

  const overdue =
    issues?.filter(
      (i) =>
        i.due_date &&
        new Date(i.due_date) < new Date() &&
        i.status !== "done" &&
        i.status !== "closed"
    ) ?? [];

  if (overdue.length === 0) return null;

  return (
    <section className="stock-card mx-4 mt-4 p-4" aria-label="Overdue issues">
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock
          className="w-4 h-4 flex-shrink-0"
          strokeWidth={1.75}
          style={{ color: "var(--color-error)" }}
          aria-hidden="true"
        />
        <h2 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
          <span className="tabular-nums" style={{ color: "var(--color-error)" }}>
            {overdue.length}
          </span>{" "}
          overdue {overdue.length === 1 ? "issue" : "issues"}
        </h2>
      </div>

      <ul className="flex flex-col">
        {overdue.slice(0, 3).map((issue) => (
          <li key={issue.id}>
            <button
              type="button"
              onClick={() => setIssueId(issue.id)}
              className="row-btn flex items-center justify-between gap-3 w-full h-8 px-2 -mx-2 rounded-md text-left"
            >
              <span className="text-sm truncate flex-1" style={{ color: "var(--color-ink-2)" }}>
                {issue.title}
              </span>
              <span className="text-xs flex-shrink-0" style={{ color: "var(--color-error)" }}>
                due{" "}
                {formatDistanceToNow(new Date(issue.due_date!), {
                  addSuffix: true,
                })}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {overdue.length > 3 && (
        <p className="text-xs mt-1" style={{ color: "var(--color-muted)" }}>
          {overdue.length - 3} more not shown
        </p>
      )}
    </section>
  );
}
