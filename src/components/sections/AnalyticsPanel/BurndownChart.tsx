import { differenceInDays, format } from "date-fns";
import type { Sprint, Issue } from "../../../types";
import { parseDateOnly } from "../../../utils/dates";

interface BurndownChartProps {
  projectId: string;
  sprint: Sprint;
  issues: Issue[];
}

export function BurndownChart({ sprint, issues }: BurndownChartProps) {
  if (!sprint.start_date || !sprint.end_date) {
    return (
      <section className="stock-card p-4" aria-label="Burndown">
        <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--color-ink)" }}>
          Burndown
        </h3>
        <p className="text-sm" style={{ color: "var(--color-muted)" }}>
          Set start and end dates on the sprint to see its burndown
        </p>
      </section>
    );
  }

  const startDate = parseDateOnly(sprint.start_date);
  const endDate = parseDateOnly(sprint.end_date);
  const totalPoints = issues.reduce((sum, i) => sum + (i.story_points ?? 0), 0);
  const donePoints = issues
    .filter((i) => i.status === "done")
    .reduce((sum, i) => sum + (i.story_points ?? 0), 0);

  const totalDays = differenceInDays(endDate, startDate) || 1;
  const elapsed = Math.min(differenceInDays(new Date(), startDate), totalDays);
  const remaining = totalPoints - donePoints;
  const ideal = totalPoints - (totalPoints / totalDays) * elapsed;
  const progress =
    totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;

  return (
    <section className="stock-card p-4" aria-label={`Burndown for ${sprint.name}`}>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h3 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
          Burndown
        </h3>
        <span className="text-xs truncate" style={{ color: "var(--color-muted)" }}>
          {sprint.name}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-between text-xs" style={{ color: "var(--color-ink-2)" }}>
          <span><span className="tabular-nums">{donePoints}</span> pts done</span>
          <span><span className="tabular-nums">{remaining}</span> pts left</span>
        </div>

        <div
          className="meter"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Points completed"
        >
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="flex justify-between text-xs" style={{ color: "var(--color-muted)" }}>
          <span><span className="tabular-nums">{progress}%</span> complete</span>
          <span>On the ideal line: <span className="tabular-nums">{Math.round(ideal)}</span> pts left</span>
        </div>

        <div
          className="flex justify-between text-xs pt-2"
          style={{ color: "var(--color-muted)", borderTop: "1px solid var(--color-rule)" }}
        >
          <span className="tabular-nums">{format(startDate, "MMM d")}</span>
          <span>
            Day <span className="tabular-nums">{elapsed}</span> of <span className="tabular-nums">{totalDays}</span>
          </span>
          <span className="tabular-nums">{format(endDate, "MMM d")}</span>
        </div>
      </div>
    </section>
  );
}
