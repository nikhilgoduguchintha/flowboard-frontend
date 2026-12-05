import { useQueryState } from "nuqs";
import { cn } from "../../lib/utils";

interface ProjectNavProps {
  projectId: string;
}

const TABS = [
  { key: "board", label: "Board" },
  { key: "backlog", label: "Backlog" },
  { key: "settings", label: "Settings" },
] as const;

// type TabKey = (typeof TABS)[number]["key"];

export function ProjectNav({ projectId: _ }: ProjectNavProps) {
  const [view, setView] = useQueryState("view", {
    defaultValue: "board",
  });

  return (
    <div
      className="flex items-center gap-1 px-4"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => setView(tab.key)}
          aria-current={view === tab.key ? "page" : undefined}
          className={cn(
            "row-btn px-3 py-2.5 text-sm font-medium rounded-t-md",
            "border-b-2 -mb-px"
          )}
          style={{
            borderBottomColor:
              view === tab.key ? "var(--color-ink)" : "transparent",
            color:
              view === tab.key ? "var(--color-ink)" : "var(--color-muted)",
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
