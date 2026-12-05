import type { Issue, Sprint } from "../../../types";

interface VelocityChartProps {
  sprints: Sprint[];
  issues: Issue[];
}

export function VelocityChart({ sprints, issues }: VelocityChartProps) {
  const closed = sprints.filter((s) => s.status === "closed").slice(-5); // last 5 sprints

  const completedPoints = (sprintId: string) =>
    issues
      .filter((i) => i.sprint_id === sprintId && i.status === "done")
      .reduce((sum, i) => sum + (i.story_points ?? 0), 0);

  const maxPoints = Math.max(1, ...closed.map((s) => completedPoints(s.id)));

  if (closed.length === 0) {
    return (
      <section className="stock-card p-4" aria-label="Velocity">
        <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--color-ink)" }}>
          Velocity
        </h3>
        <p className="text-sm" style={{ color: "var(--color-muted)" }}>
          Close a sprint to start tracking velocity
        </p>
      </section>
    );
  }

  return (
    <section className="stock-card p-4" aria-label="Velocity">
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h3 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
          Velocity
        </h3>
        <span className="text-xs" style={{ color: "var(--color-muted)" }}>
          Points done, last <span className="tabular-nums">{closed.length}</span>{" "}
          {closed.length === 1 ? "sprint" : "sprints"}
        </span>
      </div>

      {/* The latest sprint is ink; earlier ones step back */}
      <ul className="flex items-end gap-2 h-28">
        {closed.map((sprint, i) => {
          const points = completedPoints(sprint.id);
          const latest = i === closed.length - 1;
          return (
            <li key={sprint.id} className="flex flex-col items-center gap-1 flex-1 h-full">
              <span className="fig text-xs" style={{ color: latest ? "var(--color-ink)" : "var(--color-muted)" }}>
                {points}
              </span>
              <div className="flex-1 w-full flex items-end">
                <div
                  className="w-full rounded-t"
                  title={`${sprint.name}: ${points} points completed`}
                  style={{
                    height: `${Math.max(2, (points / maxPoints) * 100)}%`,
                    backgroundColor: latest ? "var(--color-ink-2)" : "var(--color-rule-2)",
                  }}
                />
              </div>
              <span
                className="text-xs truncate w-full text-center"
                style={{ color: "var(--color-muted)" }}
              >
                {sprint.name}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
