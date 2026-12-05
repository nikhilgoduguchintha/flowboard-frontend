import axios from "axios";
import { supabase } from "../lib/supabase";
import { createApiError, NetworkError, AuthError } from "./errors";

// ─── Axios Instance ───────────────────────────────────────────────────────────

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL as string,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Retries ──────────────────────────────────────────────────────────────────
// Deliberately none at this layer. Reads are retried by React Query
// (lib/queryClient.ts: network errors and 5xx, max 2 retries). Writes
// (POST/PATCH/DELETE) are never retried: a request that timed out or got a
// 5xx may still have been applied, and retrying could create duplicates.
// Retrying here as well multiplied attempts (3 × 3 = up to 12 per read).

// ─── Request Interceptor — Attach Token ──────────────────────────────────────

axiosInstance.interceptors.request.use(async (config) => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// ─── Response Interceptor — Handle 401 ───────────────────────────────────────

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Skip refresh logic entirely for auth routes
    const isAuthRoute = originalRequest.url?.includes("/auth/");
    if (isAuthRoute) {
      return Promise.reject(error);
    }

    // Token expired — try refresh once
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const { data, error: refreshError } =
        await supabase.auth.refreshSession();

      if (refreshError || !data.session) {
        // Refresh failed — sign out and redirect
        await supabase.auth.signOut();
        window.location.href = "/login";
        return Promise.reject(new AuthError());
      }

      // Retry with new token
      originalRequest.headers.Authorization = `Bearer ${data.session.access_token}`;
      return axiosInstance(originalRequest);
    }

    return Promise.reject(error);
  }
);

// ─── makeApiCall ──────────────────────────────────────────────────────────────

interface ApiCallConfig {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  url: string;
  body?: unknown;
  params?: Record<string, unknown>;
  unwrap?: string | string[];
}

export async function makeApiCall<T>({
  method,
  url,
  body,
  params,
  unwrap,
}: ApiCallConfig): Promise<T> {
  try {
    const response = await axiosInstance.request({
      method,
      url,
      data: body,
      params,
    });

    // Unwrap specific field if requested
    if (unwrap) {
      if (Array.isArray(unwrap)) {
        // Return object with all requested keys
        return unwrap.reduce((acc, key) => {
          acc[key] = response.data[key];
          return acc;
        }, {} as Record<string, unknown>) as T;
      }
      return response.data[unwrap] as T;
    }

    return response.data as T;
  } catch (error) {
    // No response — network error
    if (!axios.isAxiosError(error) || !error.response) {
      throw new NetworkError();
    }

    const status = error.response.status;
    const message =
      error.response.data?.error ?? "An unexpected error occurred";
    const fields = error.response.data?.fields;

    throw createApiError(status, message, fields);
  }
}
