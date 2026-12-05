import { useState } from "react";
import { Archive, UserPlus } from "lucide-react";
import { useMembers, useRemoveMember } from "../hooks/useMembers";
import { useAuth } from "../hooks/useAuth";
import { useProject } from "../hooks/useProject";
import { useArchiveProject } from "../hooks/useProject";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { InviteMemberForm } from "../components/forms/InviteMemberForm";
import { Skeleton } from "../components/ui/Skeleton";

interface SettingsProps {
  projectId: string;
}

export function Settings({ projectId }: SettingsProps) {
  const { user } = useAuth();
  const { data: project } = useProject(projectId);
  const { data: members, isLoading: membersLoading } = useMembers(projectId);
  const { mutate: removeMember } = useRemoveMember(projectId);
  const { mutate: archiveProject } = useArchiveProject(projectId);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const isManager =
    members?.find((m) => m.users?.id === user?.id)?.role === "manager";
  const projectType = project?.type
    ? project.type.charAt(0).toUpperCase() + project.type.slice(1)
    : "";

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 flex flex-col gap-10">
      {/* Members */}
      <section aria-labelledby="settings-members">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="min-w-0">
            <h2
              id="settings-members"
              className="text-base font-semibold"
              style={{ color: "var(--color-ink)" }}
            >
              Members
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
              Who can open and work in this project
            </p>
          </div>
          {isManager && (
            <Button
              size="sm"
              leftIcon={<UserPlus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
              onClick={() => setInviteOpen(true)}
            >
              Invite member
            </Button>
          )}
        </div>

        <div className="stock-card overflow-hidden">
          {membersLoading && (
            <ul aria-label="Loading members">
              {[1, 2, 3].map((i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 px-4 h-16"
                  style={{ borderTop: i === 1 ? "none" : "1px solid var(--color-rule)" }}
                >
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!membersLoading && members?.length === 0 && (
            <p className="px-4 py-6 text-sm" style={{ color: "var(--color-muted)" }}>
              No members yet. Invite someone to start working together.
            </p>
          )}

          {!membersLoading && (members?.length ?? 0) > 0 && (
            <ul>
              {members?.map((member, idx) => {
                const isYou = member.user_id === user?.id;
                return (
                  <li
                    key={member.user_id}
                    className="flex items-center gap-3 px-4 h-16"
                    style={{
                      borderTop: idx === 0 ? "none" : "1px solid var(--color-rule)",
                    }}
                  >
                    <Avatar
                      name={member.users?.name ?? ""}
                      handle={member.users?.user_handle ?? ""}
                      avatarUrl={member.users?.avatar_seed}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--color-ink)" }}
                      >
                        {member.users?.name}
                        {isYou && (
                          <span className="ml-1.5 font-normal" style={{ color: "var(--color-muted)" }}>
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="text-xs capitalize" style={{ color: "var(--color-muted)" }}>
                        {member.role}
                      </p>
                    </div>

                    {/* Managers can remove others, not themselves */}
                    {isManager && !isYou && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="btn--ghost-danger"
                        aria-label={`Remove ${member.users?.name ?? "member"} from the project`}
                        onClick={() => removeMember(member.user_id)}
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* General */}
      {isManager && project && (
        <section aria-labelledby="settings-general">
          <h2
            id="settings-general"
            className="text-base font-semibold mb-4"
            style={{ color: "var(--color-ink)" }}
          >
            General
          </h2>
          <dl className="stock-card grid grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="px-4 py-3 text-sm" style={{ color: "var(--color-muted)" }}>
              Name
            </dt>
            <dd className="px-4 py-3 text-sm font-medium truncate" style={{ color: "var(--color-ink)" }}>
              {project.name}
            </dd>
            <dt
              className="px-4 py-3 text-sm"
              style={{ color: "var(--color-muted)", borderTop: "1px solid var(--color-rule)" }}
            >
              Key
            </dt>
            <dd
              className="fig px-4 py-3 text-sm"
              style={{ color: "var(--color-ink)", borderTop: "1px solid var(--color-rule)" }}
            >
              {project.key}
            </dd>
            <dt
              className="px-4 py-3 text-sm"
              style={{ color: "var(--color-muted)", borderTop: "1px solid var(--color-rule)" }}
            >
              Type
            </dt>
            <dd
              className="px-4 py-3 text-sm"
              style={{ color: "var(--color-ink)", borderTop: "1px solid var(--color-rule)" }}
            >
              {projectType}
            </dd>
          </dl>
        </section>
      )}

      {/* Danger zone */}
      {isManager && (
        <section aria-labelledby="settings-danger">
          <h2
            id="settings-danger"
            className="text-base font-semibold mb-4"
            style={{ color: "var(--color-ink)" }}
          >
            Danger zone
          </h2>
          <div className="stock-card p-4 flex items-center justify-between gap-6">
            <div className="min-w-0">
              <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                Archive project
              </p>
              <p className="text-sm mt-0.5" style={{ color: "var(--color-muted)" }}>
                Hides the project from your dashboard
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              className="flex-shrink-0"
              leftIcon={<Archive className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
              onClick={() => setConfirmArchive(true)}
            >
              Archive
            </Button>
          </div>
        </section>
      )}

      {/* Invite modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite member"
        size="sm"
      >
        <InviteMemberForm
          projectId={projectId}
          onSuccess={() => setInviteOpen(false)}
          onCancel={() => setInviteOpen(false)}
        />
      </Modal>

      {/* Archive confirmation modal */}
      <Modal
        open={confirmArchive}
        onClose={() => setConfirmArchive(false)}
        title="Archive project?"
        size="sm"
      >
        <p className="text-sm mb-6" style={{ color: "var(--color-ink-2)" }}>
          This will hide the project from your dashboard. You can contact
          support to restore it.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setConfirmArchive(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              archiveProject();
              setConfirmArchive(false);
            }}
          >
            Archive
          </Button>
        </div>
      </Modal>
    </div>
  );
}
