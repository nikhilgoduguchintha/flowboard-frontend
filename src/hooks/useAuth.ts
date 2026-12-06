import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { authApi } from "../api/auth.api";
import { useToast } from "./useToast";
import { AuthContext } from "../lib/AuthContext";

export function useAuth() {
  const context = useContext(AuthContext);
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const login = async (email: string, password: string) => {
    try {
      const { session } = await authApi.login({ email, password });
      await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      });
      navigate("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
      throw err;
    }
  };

  const logout = async () => {
    try {
      // Backend revokes the session's refresh token server-side
      await authApi.logout();
    } catch {
      // Still log out locally if the backend is unreachable
    } finally {
      // Clear the stored session. scope "local" skips a second revoke call;
      // it removes the tokens even when offline and fires SIGNED_OUT, which
      // resets AuthContext. (setSession with empty tokens throws and clears
      // nothing, which is why logout used to bounce back to the dashboard.)
      await supabase.auth.signOut({ scope: "local" });
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  };

  const signup = async (payload: {
    email: string;
    password: string;
    name: string;
    userHandle: string;
    isManager?: boolean;
  }) => {
    try {
      // The account can't sign in until the emailed link is clicked; the
      // signup page then shows where the link went
      await authApi.signup(payload);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Signup failed");
      throw err;
    }
  };

  return {
    ...context,
    login,
    logout,
    signup,
  };
}
