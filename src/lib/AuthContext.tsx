import { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import { supabase } from "./supabase";
import type { User } from "../types";
import type { Session } from "@supabase/supabase-js";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isLoggedIn: boolean;
  // True when the profile could not be loaded (network/server error) — as
  // opposed to user === null with no error, which means no profile exists yet
  profileError: boolean;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  isLoggedIn: false,
  profileError: false,
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const sessionRef = useRef<Session | null>(null);
  // Which user the current profile (or in-flight fetch) belongs to
  const profileUserId = useRef<string | null>(null);

  // Loads the profile for userId. `background` keeps the current UI on screen
  // (no loading state) — used for re-fetches when a profile is already shown.
  const loadProfile = useCallback(
    async (userId: string, background: boolean) => {
      profileUserId.current = userId;
      if (!background) setProfileLoading(true);

      // maybeSingle: "no row" is data === null without an error, so a missing
      // profile (→ onboarding) is told apart from a failed request (→ retry)
      const { data: profile, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      // Ignore the response if the user changed while it was in flight
      if (profileUserId.current !== userId) return;

      if (error) {
        // Keep an already-loaded profile on a failed background refresh
        if (!background) {
          setUser(null);
          setProfileError(true);
        }
      } else {
        setUser(profile ?? null);
        setProfileError(false);
      }
      setProfileLoading(false);
    },
    []
  );

  // Re-fetch the profile (used after onboarding completes, and to retry)
  const refreshUser = useCallback(async () => {
    const currentSession = sessionRef.current;
    if (!currentSession) return;
    await loadProfile(currentSession.user.id, false);
  }, [loadProfile]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      sessionRef.current = session;
      setAuthLoading(false);

      if (!session) {
        profileUserId.current = null;
        setUser(null);
        setProfileError(false);
        setProfileLoading(false);
        return;
      }

      // Supabase re-emits SIGNED_IN (and TOKEN_REFRESHED) with the same user
      // whenever the tab becomes visible again. Only fetch the profile when
      // the user actually changed — a login or an account switch. Fetching
      // on every event used to put the whole app behind a spinner on each
      // tab switch, unmounting open forms.
      if (profileUserId.current === session.user.id) return;

      // Mark loading now (same render as authLoading=false), so the app never
      // sees "logged in, not loading, no profile" and redirects to onboarding.
      // The fetch itself is deferred: Supabase holds a lock while running
      // this callback, and querying from inside it can deadlock.
      profileUserId.current = session.user.id;
      setProfileLoading(true);
      setTimeout(() => void loadProfile(session.user.id, false), 0);
    });

    return () => {
      subscription.unsubscribe();
      profileUserId.current = null;
    };
  }, [loadProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading: authLoading || profileLoading,
        isLoggedIn: !!session,
        profileError,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
