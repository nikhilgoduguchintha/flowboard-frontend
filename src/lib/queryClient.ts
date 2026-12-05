import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";

const MAX_QUERY_RETRIES = 2;

// Retry only failures that might succeed on a second try: network errors and
// 5xx. A 4xx (incl. 429 rate limiting, 401, 403, 404, 400) will fail the same
// way again — and retrying a 429 just spends more of the rate-limit budget.
function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < MAX_QUERY_RETRIES;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30 seconds — data considered fresh
      gcTime: 300_000, // 5 minutes — keep in cache after unmount
      retry: shouldRetryQuery,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
      refetchOnWindowFocus: false, // don't refetch on tab switch
      refetchOnReconnect: true, // refetch when back online
    },
    mutations: {
      retry: 0, // never retry mutations — side effects should not be duplicated
    },
  },
});
