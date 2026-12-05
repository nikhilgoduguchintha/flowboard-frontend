import { Bug } from "lucide-react";
import { useIssues } from "../../../hooks/useIssues";
import { useIssueFilters } from "../../../hooks/useIssueFilters";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../../../utils/priorityColors";
import { isSettled } from "../../../utils/overdue";

interface OpenBugsAlertProps {
  projectId: string;
  openBugs: number;
}

export function OpenBugsAlert({ projectId, openBugs }: OpenBugsAlertProps) {
  const { setView, setType, setIssueId } = useIssueFilters();
  const { data: issues } = useIssues(projectId, { type: "bug" });

  const openBugsList = issues?.filter((i) => !isSettled(i.status)) ?? [];

  if (openBugs === 0) return null;

  return (
    <section className="stock-card mx-4 mt-4 p-4" aria-label="Open bugs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bug
            className="w-4 h-4 flex-shrink-0"
            strokeWidth={1.75}
            style={{ color: "var(--color-error)" }}
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
            <span className="tabular-nums" style={{ color: "var(--color-error)" }}>
              {openBugs}
            </span>{" "}
            open {openBugs === 1 ? "bug" : "bugs"}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            void setView("backlog");
            void setType("bug");
          }}
          className="link-quiet text-xs"
        >
          View all bugs
        </button>
      </div>

      <ul className="flex flex-col">
        {openBugsList.slice(0, 3).map((issue) => {
          const PriorityIcon = PRIORITY_ICONS[issue.priority];
          return (
            <li key={issue.id}>
              <button
                type="button"
                onClick={() => setIssueId(issue.id)}
                className="row-btn flex items-center gap-2 w-full h-8 px-2 -mx-2 rounded-md text-left"
              >
                <PriorityIcon
                  className="w-4 h-4 flex-shrink-0"
                  strokeWidth={1.75}
                  style={{ color: getPriorityColors(issue.priority).icon }}
                  aria-label={`${PRIORITY_LABELS[issue.priority]} priority`}
                />
                <span className="text-sm truncate" style={{ color: "var(--color-ink-2)" }}>
                  {issue.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
