import { Spinner } from "../ui/Spinner";
import { PageError } from "../ui/PageError";

// Holds back a form until the data its <select> options come from has loaded.
//
// Why: react-hook-form sets each field's default value once, when the field
// mounts. If a <select>'s options aren't there yet, the browser can't select
// the default and falls back to the first option ("Unassigned", "Backlog") —
// and stays there after the options arrive. Saving then silently clears the
// value. Rendering the fields only once the options exist avoids that.

interface FormOptionsGateProps {
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  children: React.ReactNode;
}

export function FormOptionsGate({
  loading,
  error,
  onRetry,
  children,
}: FormOptionsGateProps) {
  if (error) {
    return (
      <PageError
        message="Couldn't load project members and sprints for this form"
        onRetry={onRetry}
      />
    );
  }

  if (loading) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 py-16"
        role="status"
        aria-live="polite"
      >
        <Spinner size="md" />
        <span className="text-sm" style={{ color: "rgb(var(--text-tertiary))" }}>
          Loading form…
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
