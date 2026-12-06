# Audit Findings

Baseline: No test suite exists in this repo (`package.json` has no `test` script). `pnpm build` (tsc -b && vite build) passes clean. `pnpm lint` reports 9 pre-existing errors / 4 warnings, unrelated to the issues below (React Compiler purity/effect rules on files not touched by this audit).
Final:    Build clean. Lint down to 8 errors / 4 warnings — the `react-hooks/purity` error on `VelocityChart.tsx` is resolved by fix #2; the remaining 8 errors/4 warnings are the same pre-existing, unrelated issues noted in Baseline.

## Summary
| # | Issue | Domain | Severity | Status |
|---|-------|--------|----------|--------|
| 1 | Logout never clears session | Security / Reliability | Critical | Fixed — 844515b |
| 2 | Velocity chart renders random data | Reliability / Correctness | High | Fixed — 74605f9 |
| 3 | SSE auth token passed in URL query string | Security | Medium | Diagnosed, not fixed |

## Fixed

### 1. Logout never clears the Supabase session
- **Location:** `src/hooks/useAuth.ts:36`
- **Root cause:** `logout()` calls `supabase.auth.setSession({ access_token: "", refresh_token: "" })` to clear the session. The Supabase JS SDK's `setSession` throws `AuthSessionMissingError` whenever either token is empty (verified in `node_modules/@supabase/auth-js/dist/module/GoTrueClient.js`, `_setSession`), so the call never succeeds and never clears the persisted session.
- **Trigger / exploit:** Click "Log out" in the sidebar. The thrown error is unhandled (the call sits in a bare `finally` block with nothing catching it, and the click handler `onClick={logout}` in `Sidebar.tsx` doesn't catch either), so `navigate("/login")` never runs and the session token stays valid in `localStorage`.
- **Impact:** High on shared/public machines — a user who believes they've logged out remains authenticated; the next person to open the app (or return to the tab) resumes the previous session.
- **Fix:** Replaced the `setSession` call with `supabase.auth.signOut({ scope: "local" })`, the SDK's actual sign-out method — clears the persisted session and fires the `SIGNED_OUT` event that `AuthContext` already listens for. The `local` scope ends only this device's session; the backend's logout call revokes the token server-side.
- **Why this fix:** Minimal, single-line, uses the SDK the way it's designed to be used instead of working around it. No change to the logout flow's shape (still calls the backend logout endpoint first, still clears the query cache, still navigates to `/login`).
- **Backwards compatibility:** No behavior change for the success path — this only fixes the path that was previously silently broken.

### 2. Velocity chart renders fabricated random data
- **Location:** `src/components/sections/AnalyticsPanel/VelocityChart.tsx:56`, `src/components/sections/AnalyticsPanel/index.tsx`
- **Root cause:** Bar heights are computed with `Math.random() * 80 + 20`, not from real sprint data. `AnalyticsPanel` already fetches `issues` (used correctly by the neighboring `BurndownChart`) but never passed it to `VelocityChart`, which was left with no real data source for its bars.
- **Trigger / exploit:** N/A (not an exploit) — simply open the Analytics panel on any project with 1+ closed sprints. The chart shows different fake bar heights on every re-render, misrepresenting team velocity to anyone using it for sprint planning.
- **Impact:** Medium-high — a visible, load-bearing metric in a planning tool is fabricated. Also independently flagged by ESLint's React Compiler purity rule (`react-hooks/purity`) as calling an impure function during render.
- **Fix:** `AnalyticsPanel` now passes `issues` into `VelocityChart`; `VelocityChart` computes real completed story points per sprint (`status === "done"`, summed `story_points`) and scales bar height against the max across the visible sprints.
- **Why this fix:** Uses data already fetched one component up — no new API calls, no schema changes, same two files that own the chart.
- **Backwards compatibility:** Visual layout unchanged; only the bar-height values now reflect real data. Sprints with zero completed points render a zero-height bar instead of a random one.

## Diagnosed, not fixed (time-boxed)

### 3. SSE auth token passed in URL query string
- **Location:** `src/hooks/useSSE.ts:23-27`
- **Root cause:** `EventSource` cannot send custom headers, so the live Supabase `access_token` is appended to the SSE URL as a query parameter to authenticate the stream.
- **Impact:** Access tokens in URLs are logged by servers/proxies/CDNs and retained in browser history — a real leak vector, though scoped to whoever can read those logs, not a remote attacker.
- **Proposed fix:** Backend issues a short-lived, single-use SSE ticket (e.g. `POST /api/events/ticket` returning a token valid for one connection, expiring in seconds) instead of accepting the full session `access_token`. Frontend fetches the ticket via the normal Authorization-header'd axios call, then opens `EventSource` with the ticket in the URL instead of the real session token. This confines the blast radius of a leaked URL to a single, short-lived, revocable credential instead of the user's live session.
- **Migration:** Ship the ticket endpoint additively (old token-in-URL path keeps working), switch the frontend to request+use a ticket, then remove the fallback once confirmed. Out of scope here since it requires a backend change this repo doesn't own.

## Notes on scale and maintainability
This is a client-only SPA backed by a separate API + Supabase; most of the systemic risk (authorization, rate limiting, query performance) lives in the backend this repo doesn't contain, so this audit is necessarily frontend-scoped. The two fixed issues share a pattern worth flagging: both were "looks fine, breaks silently" — a swallowed/unhandled rejection and an impure render — neither of which a type checker catches. Wiring up `pnpm lint`'s existing React Compiler purity/effect rules as a CI gate (there's no CI config in this repo currently) would have caught #2 automatically; it already did, this audit just needed to read the lint output. As usage grows, the `useOnlineStatus` hook's unscoped `queryClient.invalidateQueries()` on every reconnect is worth revisiting — it refetches the entire cache at once rather than just stale/visible queries.
