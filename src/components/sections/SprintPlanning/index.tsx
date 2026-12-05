import { useState } from "react";
import { useSprints, useStartSprint } from "../../../hooks/useSprints";
import { useIssues } from "../../../hooks/useIssues";
import { PlanningIssueRow } from "./PlanningIssueRow";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Skeleton } from "../../ui/Skeleton";
import { FormActions } from "../../forms/fields";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface SprintPlanningProps {
  projectId: string;
}

const sprintSchema = z.object({
  name: z.string().min(2, "Sprint name is required"),
  goal: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type SprintFormValues = z.infer<typeof sprintSchema>;

export function SprintPlanning({ projectId }: SprintPlanningProps) {
  const [createOpen, setCreateOpen] = useState(false);

  const { data: sprints, isLoading: sprintsLoading } = useSprints(projectId);
  const { data: backlog, isLoading: backlogLoading } = useIssues(projectId, {
    sprintId: "",
  });

  const planningSprint = sprints?.find((s) => s.status === "planning");
  const { mutate: startSprint, isPending: starting } =
    useStartSprint(projectId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SprintFormValues>({ resolver: zodResolver(sprintSchema) });

  const isLoading = sprintsLoading || backlogLoading;

  return (
    <section className="p-4 flex flex-col gap-4" aria-labelledby="sprint-planning">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 id="sprint-planning" className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
          Sprint planning
        </h2>

        {planningSprint && (
          <Button
            size="sm"
            loading={starting}
            onClick={() => startSprint(planningSprint.id)}
          >
            Start sprint
          </Button>
        )}
      </div>

      {/* Sprint details */}
      {isLoading && <Skeleton className="h-20 rounded-lg" />}

      {!isLoading && planningSprint && (
        <div className="stock-card p-4">
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--color-ink)" }}>
            {planningSprint.name}
          </p>
          {planningSprint.goal && (
            <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
              {planningSprint.goal}
            </p>
          )}
          <p className="text-xs mt-3" style={{ color: "var(--color-muted)" }}>
            {backlog?.filter((i) => i.sprint_id === planningSprint.id).length ??
              0}{" "}
            issues planned
          </p>
        </div>
      )}

      {!isLoading && !planningSprint && (
        <div className="stock-card flex flex-col items-center text-center py-10 px-4">
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--color-ink)" }}>
            No sprint planned
          </p>
          <p className="text-sm mb-4" style={{ color: "var(--color-muted)" }}>
            Create a sprint, then pull issues in from the backlog
          </p>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            Create sprint
          </Button>
        </div>
      )}

      {/* Backlog issues */}
      {backlog && backlog.length > 0 && (
        <div>
          <div className="flex items-baseline gap-2 mb-2">
            <h3 className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
              Backlog
            </h3>
            <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
              {backlog.length}
            </span>
          </div>
          <ul className="stock-card overflow-hidden">
            {backlog.slice(0, 10).map((issue) => (
              <PlanningIssueRow
                key={issue.id}
                issue={issue}
                projectId={projectId}
                sprintId={planningSprint?.id}
              />
            ))}
          </ul>
        </div>
      )}

      {/* Create Sprint Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          reset();
        }}
        title="Create sprint"
        size="sm"
      >
        <form
          onSubmit={handleSubmit(() => {
            setCreateOpen(false);
            reset();
          })}
          className="flex flex-col gap-4"
        >
          <Input
            label="Sprint name"
            placeholder="Sprint 1"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Goal"
            placeholder="What should this sprint deliver"
            {...register("goal")}
          />
          <Input label="Start date" type="date" {...register("startDate")} />
          <Input label="End date" type="date" {...register("endDate")} />
          <FormActions>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setCreateOpen(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Create sprint</Button>
          </FormActions>
        </form>
      </Modal>
    </section>
  );
}
