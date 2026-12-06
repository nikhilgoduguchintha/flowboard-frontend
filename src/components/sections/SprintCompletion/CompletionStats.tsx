import type { Issue } from "../../../types";
import { isSettled } from "../../../utils/overdue";

interface CompletionStatsProps {
  issues: Issue[];
}

// Done is the settled state, so it alone takes the coral ink.
export function CompletionStats({ issues }: CompletionStatsProps) {
  const total = issues.length;
  // Resolved and closed count as finished, like done
  const done = issues.filter((i) => isSettled(i.status)).length;
  const incomplete = total - done;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  const stats = [
    { label: "Done", value: done, color: "var(--color-paid)" },
    { label: "Moved to backlog", value: incomplete, color: "var(--color-ink)" },
    { label: "Total", value: total, color: "var(--color-ink)" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex justify-between text-xs mb-1.5" style={{ color: "var(--color-ink-2)" }}>
          <span>
            <span className="tabular-nums">{done}</span> of{" "}
            <span className="tabular-nums">{total}</span> issues done
          </span>
          <span className="tabular-nums">{percent}%</span>
        </div>
        <div
          className="meter"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Issues done"
        >
          <span style={{ width: `${percent}%` }} />
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          // dt before dd for valid markup; flex-col-reverse puts the figure on top
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
              {stat.label}
            </dt>
            <dd className="fig text-xl" style={{ color: stat.color }}>
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
