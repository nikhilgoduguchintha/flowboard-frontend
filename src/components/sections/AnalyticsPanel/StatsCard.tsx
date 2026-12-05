interface StatsCardProps {
  label: string;
  value: number;
  /** Colours the figure only when it needs attention (e.g. open bugs above 0) */
  alert?: boolean;
  sub?: string;
}

// A stat is a label, a figure and what it compares to. Nothing else.
export function StatsCard({ label, value, alert = false, sub }: StatsCardProps) {
  return (
    <div className="stock-card p-4">
      <p className="text-xs font-medium mb-2" style={{ color: "var(--color-muted)" }}>
        {label}
      </p>
      <p
        className="fig text-2xl"
        style={{ color: alert && value > 0 ? "var(--color-error)" : "var(--color-ink)" }}
      >
        {value}
      </p>
      {sub && (
        <p className="text-xs mt-1" style={{ color: "var(--color-muted)" }}>
          {sub}
        </p>
      )}
    </div>
  );
}
