import { useSprints } from "../../../hooks/useSprints";
import { useIssues } from "../../../hooks/useIssues";
import { CompletionStats } from "./CompletionStats";
import { Skeleton } from "../../ui/Skeleton";

interface SprintCompletionProps {
  projectId: string;
}

export function SprintCompletion({ projectId }: SprintCompletionProps) {
  const { data: sprints, isLoading } = useSprints(projectId);
  // Sprints arrive newest first, so this is the one closed most recently
  const closedSprint = sprints?.find((s) => s.status === "closed");

  const { data: issues } = useIssues(
    projectId,
    { sprintId: closedSprint?.id },
    { enabled: !!closedSprint }
  );

  if (isLoading) return <Skeleton className="h-32 mx-4 mt-4 rounded-lg" />;

  return (
    <section className="stock-card mx-4 mt-4 p-5" aria-labelledby="sprint-completion">
      <h2 id="sprint-completion" className="text-base font-semibold mb-4" style={{ color: "var(--color-ink)" }}>
        {closedSprint ? `${closedSprint.name} closed` : "Sprint completion"}
      </h2>

      {issues && <CompletionStats issues={issues} />}
    </section>
  );
}
