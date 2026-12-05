import { Navigate } from "react-router-dom";
import { useAuthContext } from "../lib/AuthContext";
import { Spinner } from "../components/ui/Spinner";
import { PageError } from "../components/ui/PageError";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoggedIn, loading, user, profileError, refreshUser } =
    useAuthContext();

  if (loading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        style={{ backgroundColor: "rgb(var(--background))" }}
      >
        <Spinner size="lg" />
      </div>
    );
  }

  // No session at all → go to login
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  // Profile request failed — offer a retry instead of treating the user as
  // new and sending them to onboarding
  if (profileError) {
    return (
      <div
        className="flex items-center justify-center min-h-screen p-6"
        style={{ backgroundColor: "rgb(var(--background))" }}
      >
        <PageError
          message="Couldn't load your profile. Check your connection and try again."
          onRetry={() => void refreshUser()}
        />
      </div>
    );
  }

  // Has session but no profile row → incomplete Google OAuth signup
  if (!user) return <Navigate to="/onboarding" replace />;

  return <>{children}</>;
}
