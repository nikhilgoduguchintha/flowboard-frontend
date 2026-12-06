import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateIssue } from "../../hooks/useIssues";
import { useMembers } from "../../hooks/useMembers";
import { useSprints } from "../../hooks/useSprints";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { applyServerFieldErrors } from "../../utils/formErrors";
import { FormOptionsGate } from "./FormOptionsGate";
import { FormActions, FormField, FormSection, FormSelect, FormTextarea } from "./fields";
import type { Issue, IssueStatus, IssuePriority } from "../../types";
import { allowedStatuses, STATUS_LABELS } from "../../utils/statusColors";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().nullable().optional(),
  priority: z.enum(["critical", "high", "medium", "low"]),
  status: z.enum([
    "backlog",
    "todo",
    "in_progress",
    "in_review",
    "testing",
    "done",
    "resolved",
    "closed",
  ]),
  assigneeId: z.string().nullable().optional(),
  sprintId: z.string().nullable().optional(),
  // An empty input means "no estimate" — keep it null instead of coercing to 0
  storyPoints: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined ? null : Number(val),
    z
      .number()
      .int("Story points must be a whole number")
      .min(0)
      .max(100)
      .nullable()
  ),
  dueDate: z.string().nullable().optional(),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

// Fields this form renders — server errors for these are shown inline
const EDIT_FIELDS = [
  "title",
  "description",
  "priority",
  "status",
  "assigneeId",
  "sprintId",
  "storyPoints",
  "dueDate",
] as const;

// Empty <select>/<input> values arrive as "" — the API (and Postgres uuid/date
// columns) need null to mean "unset".
function emptyToNull(value: string | null | undefined): string | null {
  return value === undefined || value === null || value.trim() === ""
    ? null
    : value;
}

interface EditIssueFormProps {
  issue: Issue;
  projectId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

// ─── Form ─────────────────────────────────────────────────────────────────────
export function EditIssueForm({
  issue,
  projectId,
  onSuccess,
  onCancel,
}: EditIssueFormProps) {
  const { mutate: updateIssue, isPending } = useUpdateIssue(projectId);
  const membersQuery = useMembers(projectId);
  const sprintsQuery = useSprints(projectId);
  const members = membersQuery.data;
  const sprints = sprintsQuery.data;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: issue.title,
      description: issue.description,
      priority: issue.priority,
      status: issue.status,
      assigneeId: issue.assignee_id,
      sprintId: issue.sprint_id,
      storyPoints: issue.story_points,
      // <input type="date"> needs YYYY-MM-DD
      dueDate: issue.due_date?.slice(0, 10) ?? "",
    },
  });

  // The type's statuses, plus the current one if older data falls outside them
  const statusOptions = allowedStatuses(issue.type).includes(issue.status)
    ? allowedStatuses(issue.type)
    : [...allowedStatuses(issue.type), issue.status];

  const onSubmit = (values: FormValues) => {
    updateIssue(
      {
        issueId: issue.id,
        payload: {
          title: values.title,
          description: emptyToNull(values.description),
          priority: values.priority as IssuePriority,
          status: values.status as IssueStatus,
          assigneeId: emptyToNull(values.assigneeId),
          sprintId: emptyToNull(values.sprintId),
          storyPoints: values.storyPoints ?? null,
          dueDate: emptyToNull(values.dueDate),
        },
      },
      {
        onSuccess,
        onError: (err) =>
          applyServerFieldErrors(err, setError, EDIT_FIELDS),
      }
    );
  };

  return (
    // Fields mount only after members & sprints load, so the Assignee/Sprint
    // selects get their default values while their options exist
    <FormOptionsGate
      loading={membersQuery.isPending || sprintsQuery.isPending}
      error={membersQuery.isError || sprintsQuery.isError}
      onRetry={() => {
        if (membersQuery.isError) void membersQuery.refetch();
        if (sprintsQuery.isError) void sprintsQuery.refetch();
      }}
    >
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Title */}
      <Input
        label="Title"
        error={errors.title?.message}
        {...register("title")}
      />

      {/* Description */}
      <FormField label="Description" error={errors.description?.message}>
        <FormTextarea
          {...register("description")}
          rows={4}
        />
      </FormField>

      <FormSection label="Details" />

      {/* Priority + Status */}
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Priority" error={errors.priority?.message}>
          <FormSelect {...register("priority")}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </FormSelect>
        </FormField>

        <FormField label="Status" error={errors.status?.message}>
          <FormSelect {...register("status")}>
            {statusOptions.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </div>

      {/* Assignee */}
      <FormField label="Assignee" error={errors.assigneeId?.message}>
        <FormSelect {...register("assigneeId")}>
          <option value="">Unassigned</option>
          {members?.map((m) => (
            <option key={m.user_id} value={m.user_id}>
              {m.users?.name ?? m.user_id}
            </option>
          ))}
        </FormSelect>
      </FormField>

      {/* Sprint */}
      <FormField label="Sprint" error={errors.sprintId?.message}>
        <FormSelect {...register("sprintId")}>
          <option value="">Backlog (no sprint)</option>
          {sprints
            ?.filter((s) => s.status !== "closed")
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.status})
              </option>
            ))}
        </FormSelect>
      </FormField>

      {/* Story points + Due date */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Story points"
          type="number"
          placeholder="0"
          error={errors.storyPoints?.message}
          {...register("storyPoints")}
        />
        <Input
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register("dueDate")}
        />
      </div>

      {/* Actions */}
      {/* The note explains why Save is disabled: it enables once a field changes */}
      <FormActions note={!isDirty ? "No changes to save" : undefined}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={isPending} disabled={!isDirty}>
          Save changes
        </Button>
      </FormActions>
    </form>
    </FormOptionsGate>
  );
}
