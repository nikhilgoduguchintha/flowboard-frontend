import { useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useQuery } from "@tanstack/react-query";
import { makeApiCall } from "../../../api/makeApiCall";
import { ENDPOINTS } from "../../../api/endpoints";
import { ActivityItem } from "./ActivityItem";
import type { ActivityLookups } from "./ActivityItem";
import { useMembers } from "../../../hooks/useMembers";
import { useIssues } from "../../../hooks/useIssues";
import { RowSkeleton } from "../../ui/Skeleton";
import { PageError } from "../../ui/PageError";

interface ActivityFeedProps {
  projectId: string;
}

export interface ActivityEvent {
  id: string;
  payload: {
    table_name: string;
    event_type: string;
    record: Record<string, unknown> | null;
    old_record: Record<string, unknown> | null;
  };
  created_at: string;
}

export function ActivityFeed({ projectId }: ActivityFeedProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const {
    data: events,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["activity", projectId],
    // Served by the backend, which checks membership and filters by project.
    queryFn: () =>
      makeApiCall<ActivityEvent[]>({
        method: "GET",
        url: ENDPOINTS.activity.getAll(projectId),
        unwrap: "events",
      }),
    staleTime: 30_000,
    enabled: !!projectId,
  });

  // Names for the IDs stored in events (comment authors, assignees, members,
  // commented issues). Both lists are already loaded elsewhere on the page.
  const { data: members } = useMembers(projectId);
  const { data: issues } = useIssues(projectId);
  const lookups = useMemo<ActivityLookups>(() => {
    const names = new Map(
      (members ?? []).flatMap((m) => (m.users ? [[m.user_id, m.users.name]] : []))
    );
    const titles = new Map((issues ?? []).map((i) => [i.id, i.title]));
    return {
      userName: (id) => names.get(id as string),
      issueTitle: (id) => titles.get(id as string),
    };
  }, [members, issues]);

  const virtualizer = useVirtualizer({
    count: events?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56,
    overscan: 5,
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgb(var(--border))" }}
      >
        <span
          className="text-sm font-medium"
          style={{ color: "rgb(var(--text-primary))" }}
        >
          Activity
        </span>
      </div>

      {/* Content */}
      {isLoading && (
        <div>
          {[1, 2, 3].map((i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="p-4">
          <PageError message="Failed to load activity" onRetry={refetch} />
        </div>
      )}

      {!isLoading && !isError && (events?.length ?? 0) === 0 && (
        <div className="flex items-center justify-center flex-1">
          <p className="text-sm" style={{ color: "rgb(var(--text-tertiary))" }}>
            No activity yet
          </p>
        </div>
      )}

      {/* Virtualised feed */}
      {!isLoading && !isError && (events?.length ?? 0) > 0 && (
        <div ref={parentRef} className="flex-1 overflow-auto">
          <div
            style={{ height: virtualizer.getTotalSize(), position: "relative" }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <div
                key={virtualRow.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <ActivityItem event={events![virtualRow.index]} lookups={lookups} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
