import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { ActionRegistry } from "../actions/ActionRegistry";

// Reconnect delays: 2s, 4s, 8s, 16s, then every 30s (plus a little jitter so
// many tabs don't reconnect in lockstep after a server restart)
const BASE_DELAY_MS = 2_000;
const MAX_DELAY_MS = 30_000;

function reconnectDelay(attempt: number): number {
  const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return delay + Math.random() * 1_000;
}

// One live-update (SSE) connection per project page.
//
// All state lives inside the effect run, so React StrictMode's
// mount → unmount → mount (and switching projects) can't leave a connection
// open: a run that was cleaned up never opens one, even if cleanup happened
// while it was still waiting for the session.
export function useSSE(projectId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!projectId) return;

    let disposed = false; // effect cleaned up
    let revoked = false; // removed from the project — never reconnect
    let connecting = false; // a connect() is waiting for the session
    let es: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let connectedBefore = false;

    const scheduleReconnect = () => {
      if (disposed || revoked) return;
      clearTimeout(retryTimer);
      retryTimer = setTimeout(connect, reconnectDelay(attempt));
      attempt++;
    };

    async function connect() {
      if (disposed || revoked || es || connecting) return;
      clearTimeout(retryTimer);

      // Fresh token on every attempt — the old one may have expired
      connecting = true;
      const {
        data: { session },
      } = await supabase.auth.getSession();
      connecting = false;

      // Cleaned up while waiting: don't open a connection nobody will close
      if (disposed || revoked || es) return;
      if (!session?.access_token) return; // logged out

      const url = new URL(`${import.meta.env.VITE_BACKEND_URL}/api/events`);
      url.searchParams.set("token", session.access_token);
      url.searchParams.set("projectId", projectId);

      const source = new EventSource(url.toString());
      es = source;

      source.onopen = () => {
        attempt = 0;
        // Catch up on whatever changed while disconnected. Not on the first
        // connect: the page has just loaded its data.
        // (Refetches only what's on screen; the rest is just marked stale.)
        if (connectedBefore) void queryClient.invalidateQueries();
        connectedBefore = true;
      };

      source.addEventListener("update", (e: MessageEvent) => {
        try {
          const { actions } = JSON.parse(e.data) as {
            actions: Array<{ type: string; [key: string]: unknown }>;
          };
          ActionRegistry.execute(actions, projectId);
        } catch {
          // silently ignore malformed update events
        }
      });

      source.addEventListener("notification", (e: MessageEvent) => {
        try {
          // Personal notification (currently only @mentions). Build the
          // action explicitly: spreading the payload used to let its own
          // `type` field overwrite the action type, so nothing was shown.
          const data = JSON.parse(e.data) as {
            kind?: string;
            message?: string;
            commentId?: string;
          };
          if (!data.message) return;
          ActionRegistry.execute(
            [
              {
                type: "notify_mentions",
                message: data.message,
                mentions: [],
                // Same comment → same toast id, so it isn't shown twice
                toastId: data.commentId ? `mention-${data.commentId}` : undefined,
              },
            ],
            projectId
          );
        } catch {
          // silently ignore malformed notification events
        }
      });

      // Server closed the stream because we lost access to this project
      // (removed as a member) — reconnecting would only get a 403
      source.addEventListener("revoked", (e: MessageEvent) => {
        revoked = true;
        source.close();
        es = null;
        try {
          const { message } = JSON.parse(e.data) as { message?: string };
          ActionRegistry.execute(
            [
              {
                type: "show_notification",
                message: message ?? "You were removed from this project",
                variant: "warning",
              },
            ],
            projectId
          );
        } catch {
          // ignore malformed payload
        }
      });

      // Connection lost (server restart, network drop, deploy). We close it
      // and manage retries ourselves, with backoff and no upper limit, so
      // live updates always come back once the server does.
      source.onerror = () => {
        source.close();
        if (es === source) es = null;
        scheduleReconnect();
      };
    }

    // Back on the tab, or back online: reconnect now instead of waiting out
    // the backoff
    const reconnectNow = () => {
      if (disposed || revoked || es) return;
      if (document.visibilityState !== "visible") return;
      attempt = 0;
      void connect();
    };

    document.addEventListener("visibilitychange", reconnectNow);
    window.addEventListener("online", reconnectNow);

    void connect();

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      es?.close();
      es = null;
      document.removeEventListener("visibilitychange", reconnectNow);
      window.removeEventListener("online", reconnectNow);
    };
  }, [projectId, queryClient]);
}
