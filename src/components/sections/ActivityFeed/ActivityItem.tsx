import { Activity, FileText, Flag, MessageSquare, UserRound, type LucideIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { STATUS_LABELS } from "../../../utils/statusColors";
import type { IssueStatus } from "../../../types";

interface ActivityEvent {
  id: string;
  payload: {
    table_name: string;
    event_type: string;
    record: Record<string, unknown> | null;
    old_record: Record<string, unknown> | null;
  };
  created_at: string;
}

// Resolves IDs stored in events to names. Returns undefined when unknown
// (e.g. a deleted issue or a member who has since left).
export interface ActivityLookups {
  userName: (userId: unknown) => string | undefined;
  issueTitle: (issueId: unknown) => string | undefined;
}

interface ActivityItemProps {
  event: ActivityEvent;
  lookups: ActivityLookups;
}

function statusLabel(status: unknown): string {
  return STATUS_LABELS[status as IssueStatus] ?? String(status ?? "unknown");
}

function capitalize(value: unknown): string {
  const text = String(value ?? "");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getActivityLabel(event: ActivityEvent, lookups: ActivityLookups): string {
  const { table_name, event_type, record, old_record } = event.payload;
  const row = record ?? old_record ?? {};

  switch (table_name) {
    case "issues": {
      const title = (row.title as string) ?? "An issue";
      if (event_type === "INSERT") return `Issue "${title}" was created`;
      if (event_type === "DELETE") return `Issue "${title}" was deleted`;
      if (record?.status !== old_record?.status) {
        return `"${title}" moved to ${statusLabel(record?.status)}`;
      }
      if (record?.assignee_id !== old_record?.assignee_id) {
        if (!record?.assignee_id) return `"${title}" was unassigned`;
        const assignee = lookups.userName(record.assignee_id);
        return assignee
          ? `"${title}" was assigned to ${assignee}`
          : `"${title}" was reassigned`;
      }
      return `"${title}" was updated`;
    }
    case "sprints": {
      const name = (row.name as string) ?? "A sprint";
      if (event_type === "INSERT") return `Sprint "${name}" was created`;
      if (event_type === "DELETE") return `Sprint "${name}" was deleted`;
      if (record?.status !== old_record?.status) {
        if (record?.status === "active") return `Sprint "${name}" started`;
        if (record?.status === "closed") return `Sprint "${name}" was closed`;
        return `Sprint "${name}" is now ${capitalize(record?.status)}`;
      }
      return `Sprint "${name}" was updated`;
    }
    case "comments": {
      const who = lookups.userName(row.author_id) ?? "Someone";
      const issue = lookups.issueTitle(row.issue_id);
      const on = issue ? ` on "${issue}"` : "";
      if (event_type === "DELETE") return `${who} deleted a comment${on}`;
      return `${who} commented${on}`;
    }
    case "project_members": {
      const member = lookups.userName(row.user_id);
      if (event_type === "INSERT")
        return member ? `${member} joined the project` : "A new member joined the project";
      if (event_type === "DELETE")
        return member ? `${member} left the project` : "A member left the project";
      return member
        ? `${member}'s role changed to ${capitalize(record?.role)}`
        : "A member's role was updated";
    }
    default:
      return `${table_name ?? "Unknown"} ${
        event_type?.toLowerCase() ?? "updated"
      }`;
  }
}

// Looked up from a constant map (not created per render), per React Compiler rules
const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  issues: FileText,
  sprints: Flag,
  comments: MessageSquare,
  project_members: UserRound,
};

export function ActivityItem({ event, lookups }: ActivityItemProps) {
  const tableName = event.payload?.table_name;
  const Icon = ACTIVITY_ICONS[tableName] ?? Activity;

  return (
    <div
      className="flex items-start gap-3 px-4 py-3"
      style={{ borderBottom: "1px solid var(--color-rule)" }}
    >
      <Icon
        className="w-4 h-4 flex-shrink-0 mt-0.5"
        strokeWidth={1.75}
        style={{ color: "var(--color-muted)" }}
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm" style={{ color: "var(--text-primary)" }}>
          {getActivityLabel(event, lookups)}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
          {formatDistanceToNow(new Date(event.created_at), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}
