import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Pencil, Trash2, X } from "lucide-react";
import { issuesApi } from "../api/issues.api";
import { commentsApi } from "../api/comments.api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { PageError } from "../components/ui/PageError";
import { IssueKey } from "../components/ui/IssueKey";
import { allowedStatuses, getStatusColors, STATUS_LABELS } from "../utils/statusColors";
import {
  getPriorityColors,
  PRIORITY_ICONS,
  PRIORITY_LABELS,
} from "../utils/priorityColors";
import { getTypeColors, TYPE_ICONS, TYPE_LABELS } from "../utils/typeColors";
import { NotFoundError } from "../api/errors";
import type { IssueStatus } from "../types";
import { Modal } from "../components/ui/Modal";
import { EditIssueForm } from "../components/forms/EditIssueForm";
import { FormActions } from "../components/forms/fields";
import { MentionTextarea } from "../components/ui/MentionTextarea";
import type { MentionCandidate } from "../components/ui/MentionTextarea";
import { MentionText } from "../components/ui/MentionText";
import { useMembers } from "../hooks/useMembers";
import { formatDateOnly } from "../utils/dates";
import { isOverdue } from "../utils/overdue";

interface IssueDetailProps {
  issueId: string;
  projectId: string;
  onClose: () => void;
}

export function IssueDetail({ issueId, projectId, onClose }: IssueDetailProps) {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  // The comment waiting for delete confirmation, if any
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  // Project members: suggested when typing "@", and used to highlight
  // mentions in posted comments
  const { data: members } = useMembers(projectId);
  const mentionCandidates = useMemo<MentionCandidate[]>(
    () =>
      (members ?? [])
        .filter((m) => m.users && m.user_id !== user?.id) // not yourself
        .map((m) => ({
          id: m.user_id,
          name: m.users!.name,
          handle: m.users!.user_handle,
          avatarUrl: m.users!.avatar_seed,
        })),
    [members, user?.id]
  );
  const memberHandles = useMemo(
    () =>
      new Set(
        (members ?? []).flatMap((m) =>
          m.users ? [m.users.user_handle.toLowerCase()] : []
        )
      ),
    [members]
  );

  const {
    data: issue,
    isLoading: issueLoading,
    isError: issueError,
    error: issueErr,
    refetch,
  } = useQuery({
    queryKey: ["issue", issueId],
    queryFn: () => issuesApi.getOne(issueId),
    enabled: !!issueId,
  });

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ["comments", issueId],
    queryFn: () => commentsApi.getAll(issueId),
    enabled: !!issue,
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: (status: IssueStatus) =>
      issuesApi.updateStatus(issueId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issue", issueId] });
      queryClient.invalidateQueries({ queryKey: ["issues", projectId] });
      toast.success("Status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  const { mutate: addComment, isPending: commentPending } = useMutation({
    mutationFn: () => commentsApi.create(issueId, { content: comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", issueId] });
      setComment("");
      toast.success("Comment added");
    },
    onError: () => toast.error("Failed to add comment"),
  });

  const { mutate: deleteComment, isPending: deleting } = useMutation({
    mutationFn: (commentId: string) => commentsApi.delete(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", issueId] });
      setPendingDelete(null);
      toast.success("Comment deleted");
    },
    onError: () => toast.error("Failed to delete comment"),
  });

  // ── Error states ───────────────────────────────────────────────────────
  if (issueError && issueErr instanceof NotFoundError) {
    return (
      <div className="p-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
            This issue no longer exists
          </p>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
            It may have been deleted, or the link is wrong.
          </p>
        </div>
        <CloseButton onClose={onClose} />
      </div>
    );
  }

  if (issueError) {
    return (
      <div className="p-6">
        <PageError message="Failed to load issue" onRetry={refetch} />
      </div>
    );
  }

  // ── Loading ────────────────────────────────────────────────────────────
  if (issueLoading || !issue) {
    return (
      <div className="p-6 flex flex-col gap-4" aria-busy="true" aria-label="Loading issue">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  const statusColors = getStatusColors(issue.status);
  // The type's statuses, plus the current one if older data falls outside them
  const statusOptions = allowedStatuses(issue.type).includes(issue.status)
    ? allowedStatuses(issue.type)
    : [...allowedStatuses(issue.type), issue.status];
  const priorityColors = getPriorityColors(issue.priority);
  const typeColors = getTypeColors(issue.type);
  const TypeIcon = TYPE_ICONS[issue.type];
  const PriorityIcon = PRIORITY_ICONS[issue.priority];
  const overdue = isOverdue(issue);

  return (
    <div className="min-h-full" style={{ backgroundColor: "var(--color-paper)" }}>
      {/* Header: type, key, actions */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 h-14"
        style={{
          backgroundColor: "var(--color-paper)",
          borderBottom: "1px solid var(--color-rule)",
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: typeColors.text }}
          >
            <TypeIcon
              className="w-4 h-4"
              strokeWidth={1.75}
              style={{ color: typeColors.icon }}
              aria-hidden="true"
            />
            {TYPE_LABELS[issue.type]}
          </span>
          <IssueKey
            projectId={issue.project_id}
            issueNumber={issue.issue_number}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Pencil className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
            onClick={() => setEditOpen(true)}
          >
            Edit
          </Button>
          <CloseButton onClose={onClose} />
        </div>
      </div>

      {/* Side by side from 640px; on phones the details stack above the content */}
      <div className="flex flex-col-reverse sm:flex-row gap-6 px-4 sm:px-6 py-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <h1
            className="text-xl font-semibold mb-4 leading-snug"
            style={{ color: "var(--color-ink)", letterSpacing: "-0.01em" }}
          >
            {issue.title}
          </h1>

          {issue.description ? (
            <div
              className="text-sm leading-relaxed mb-8 whitespace-pre-wrap"
              style={{ color: "var(--color-ink-2)" }}
            >
              {issue.description}
            </div>
          ) : (
            <p className="text-sm mb-8" style={{ color: "var(--color-muted)" }}>
              No description yet
            </p>
          )}

          {/* Comments */}
          <section aria-labelledby="issue-comments">
            <div
              className="flex items-baseline gap-2 pt-6 mb-4"
              style={{ borderTop: "1px solid var(--color-rule)" }}
            >
              <h2
                id="issue-comments"
                className="text-sm font-semibold"
                style={{ color: "var(--color-ink)" }}
              >
                Comments
              </h2>
              {comments && (
                <span className="fig text-xs" style={{ color: "var(--color-muted)" }}>
                  {comments.length}
                </span>
              )}
            </div>

            {user && (
              <div className="flex gap-3 mb-6">
                <Avatar
                  name={user.name}
                  handle={user.user_handle}
                  avatarUrl={user.avatar_seed}
                  size="sm"
                  className="flex-shrink-0 mt-2"
                />
                <div className="flex-1 min-w-0">
                  <MentionTextarea
                    value={comment}
                    onChange={setComment}
                    candidates={mentionCandidates}
                    placeholder="Add a comment. Type @ to mention someone"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <Button
                      size="sm"
                      disabled={!comment.trim()}
                      loading={commentPending}
                      onClick={() => addComment()}
                    >
                      Add comment
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {commentsLoading && (
              <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading comments">
                {[1, 2].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <Skeleton className="h-3 w-32" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!commentsLoading && comments?.length === 0 && (
              <p className="text-sm" style={{ color: "var(--color-muted)" }}>
                No comments yet. Start the conversation above.
              </p>
            )}

            <ul className="flex flex-col gap-3">
              {comments?.map((c) => (
                <li key={c.id} className="stock-card flex gap-3 p-3">
                  {c.users && (
                    <Avatar
                      name={c.users.name}
                      handle={c.users.user_handle}
                      avatarUrl={c.users.avatar_seed}
                      size="sm"
                      className="flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span
                          className="text-xs font-medium truncate"
                          style={{ color: "var(--color-ink)" }}
                        >
                          {c.users?.name}
                        </span>
                        <span className="text-xs flex-shrink-0" style={{ color: "var(--color-muted)" }}>
                          {formatDistanceToNow(new Date(c.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      {user?.id === c.author_id && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(c.id)}
                          className="row-btn flex items-center justify-center w-7 h-7 -my-1 -mr-1 rounded-md flex-shrink-0"
                          style={{ color: "var(--color-muted)" }}
                          aria-label="Delete your comment"
                          title="Delete comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p
                      className="text-sm leading-relaxed whitespace-pre-wrap"
                      style={{ color: "var(--color-ink-2)" }}
                    >
                      <MentionText text={c.content} handles={memberHandles} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Details */}
        <aside className="w-full sm:w-52 flex-shrink-0" aria-label="Issue details">
          <dl className="stock-card p-4 flex flex-col gap-4">
            <div>
              <dt className="text-xs font-medium mb-1.5" style={{ color: "var(--color-muted)" }}>
                <label htmlFor="issue-status">Status</label>
              </dt>
              <dd>
                <select
                  id="issue-status"
                  value={issue.status}
                  onChange={(e) => updateStatus(e.target.value as IssueStatus)}
                  className="field field--sm w-full font-medium"
                  style={{ color: statusColors.text, borderColor: statusColors.border }}
                >
                  {statusOptions.map((value) => (
                    <option key={value} value={value}>
                      {STATUS_LABELS[value]}
                    </option>
                  ))}
                </select>
              </dd>
            </div>

            <DetailRow label="Priority">
              <span
                className="inline-flex items-center gap-1.5 text-sm"
                style={{ color: priorityColors.text }}
              >
                <PriorityIcon
                  className="w-4 h-4"
                  strokeWidth={1.75}
                  style={{ color: priorityColors.icon }}
                  aria-hidden="true"
                />
                {PRIORITY_LABELS[issue.priority]}
              </span>
            </DetailRow>

            <DetailRow label="Assignee">
              {issue.assignee ? (
                <span className="flex items-center gap-2 min-w-0">
                  <Avatar
                    name={issue.assignee.name}
                    handle={issue.assignee.user_handle}
                    avatarUrl={issue.assignee.avatar_seed}
                    size="sm"
                  />
                  <span className="text-sm truncate" style={{ color: "var(--color-ink)" }}>
                    {issue.assignee.name}
                  </span>
                </span>
              ) : (
                <span className="text-sm" style={{ color: "var(--color-muted)" }}>
                  Unassigned
                </span>
              )}
            </DetailRow>

            {issue.reporter && (
              <DetailRow label="Reporter">
                <span className="flex items-center gap-2 min-w-0">
                  <Avatar
                    name={issue.reporter.name}
                    handle={issue.reporter.user_handle}
                    avatarUrl={issue.reporter.avatar_seed}
                    size="sm"
                  />
                  <span className="text-sm truncate" style={{ color: "var(--color-ink)" }}>
                    {issue.reporter.name}
                  </span>
                </span>
              </DetailRow>
            )}

            {issue.story_points !== null && (
              <DetailRow label="Story points">
                <span className="fig text-sm" style={{ color: "var(--color-ink)" }}>
                  {issue.story_points}
                </span>
              </DetailRow>
            )}

            {issue.due_date && (
              <DetailRow label="Due date">
                <span
                  className="text-sm"
                  style={{ color: overdue ? "var(--color-error)" : "var(--color-ink)" }}
                >
                  <span className="tabular-nums">
                    {formatDateOnly(issue.due_date, { year: true })}
                  </span>
                  {overdue && <span className="block text-xs mt-0.5">Overdue</span>}
                </span>
              </DetailRow>
            )}

            <DetailRow label="Created">
              <span className="text-sm" style={{ color: "var(--color-ink-2)" }}>
                {formatDistanceToNow(new Date(issue.created_at), {
                  addSuffix: true,
                })}
              </span>
            </DetailRow>
          </dl>
        </aside>
      </div>

      {/* Edit Issue Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit issue"
        size="md"
      >
        <EditIssueForm
          issue={issue}
          projectId={projectId}
          onSuccess={() => {
            setEditOpen(false);
            queryClient.invalidateQueries({
              queryKey: ["issue", issueId],
            });
            queryClient.invalidateQueries({
              queryKey: ["issues", projectId],
            });
          }}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      {/* Delete comment confirmation */}
      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Delete comment"
        size="sm"
      >
        <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
          Your comment will be removed for everyone. This can’t be undone.
        </p>
        <FormActions>
          <Button type="button" variant="secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            loading={deleting}
            onClick={() => pendingDelete && deleteComment(pendingDelete)}
          >
            Delete comment
          </Button>
        </FormActions>
      </Modal>
    </div>
  );
}

// ─── Pieces ───────────────────────────────────────────────────────────────────

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium mb-1.5" style={{ color: "var(--color-muted)" }}>
        {label}
      </dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="row-btn flex items-center justify-center w-8 h-8 rounded-md flex-shrink-0"
      style={{ color: "var(--color-muted)" }}
      aria-label="Close issue"
    >
      <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
