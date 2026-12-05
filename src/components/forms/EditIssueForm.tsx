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
import type { Issue, IssueStatus, IssuePriority } from "../../types";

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

// ─── Reusable field wrapper ───────────────────────────────────────────────────
function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: "rgb(var(--text-tertiary))" }}
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs" style={{ color: "rgb(var(--error))" }}>
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Reusable select ─────────────────────────────────────────────────────────
function FormSelect({
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full px-3 py-2 text-sm rounded-lg transition-colors focus:outline-2"
      style={{
        backgroundColor: "rgb(var(--surface-alt))",
        color: "rgb(var(--text-primary))",
        border: "1px solid rgb(var(--border))",
      }}
    >
      {children}
    </select>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────
function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div
        className="flex-1 h-px"
        style={{ backgroundColor: "rgb(var(--border))" }}
      />
      <span
        className="text-xs font-medium"
        style={{ color: "rgb(var(--text-tertiary))" }}
      >
        {label}
      </span>
      <div
        className="flex-1 h-px"
        style={{ backgroundColor: "rgb(var(--border))" }}
      />
    </div>
  );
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
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {/* Title */}
      <Input
        label="Title"
        error={errors.title?.message}
        {...register("title")}
      />

      {/* Description */}
      <FormField label="Description" error={errors.description?.message}>
        <textarea
          {...register("description")}
          rows={4}
          className="w-full px-3 py-2 text-sm rounded-lg resize-none transition-colors focus:outline-2"
          style={{
            backgroundColor: "rgb(var(--surface-alt))",
            color: "rgb(var(--text-primary))",
            border: "1px solid rgb(var(--border))",
          }}
        />
      </FormField>

      <Divider label="Details" />

      {/* Priority + Status */}
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Priority" error={errors.priority?.message}>
          <FormSelect {...register("priority")}>
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🟠 High</option>
            <option value="critical">🔴 Critical</option>
          </FormSelect>
        </FormField>

        <FormField label="Status" error={errors.status?.message}>
          <FormSelect {...register("status")}>
            <option value="backlog">Backlog</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="in_review">In Review</option>
            <option value="testing">Testing</option>
            <option value="done">Done</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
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
      <div
        className="flex gap-3 justify-end items-center pt-3 mt-1"
        style={{ borderTop: "1px solid rgb(var(--border))" }}
      >
        {/* Explain why Save is disabled — it only enables once a field changes */}
        {!isDirty && (
          <span
            className="mr-auto text-xs"
            style={{ color: "rgb(var(--text-tertiary))" }}
            aria-live="polite"
          >
            No changes to save
          </span>
        )}
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={isPending} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
    </FormOptionsGate>
  );
}
