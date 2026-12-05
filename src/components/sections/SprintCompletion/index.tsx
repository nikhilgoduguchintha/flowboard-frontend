import { useSprints, useCloseSprint } from "../../../hooks/useSprints";
import { useIssues } from "../../../hooks/useIssues";
import { CompletionStats } from "./CompletionStats";
import { Button } from "../../ui/Button";
import { Skeleton } from "../../ui/Skeleton";

interface SprintCompletionProps {
  projectId: string;
}

export function SprintCompletion({ projectId }: SprintCompletionProps) {
  const { data: sprints, isLoading } = useSprints(projectId);
  const closedSprint =
    sprints?.find((s) => s.status === "closed") ?? sprints?.[0];

  const { data: issues } = useIssues(projectId, {
    sprintId: closedSprint?.id,
  });

  const { mutate: closeSprint, isPending } = useCloseSprint(projectId);
  const activeSprint = sprints?.find((s) => s.status === "active");

  if (isLoading) return <Skeleton className="h-32 mx-4 mt-4 rounded-lg" />;

  return (
    <section className="stock-card mx-4 mt-4 p-5" aria-labelledby="sprint-completion">
      <div className="flex items-center justify-between mb-4">
        <h2 id="sprint-completion" className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
          Sprint completion
        </h2>

        {activeSprint && (
          <Button
            size="sm"
            variant="secondary"
            loading={isPending}
            onClick={() => closeSprint(activeSprint.id)}
          >
            Close sprint
          </Button>
        )}
      </div>

      {issues && <CompletionStats issues={issues} />}
    </section>
  );
}
