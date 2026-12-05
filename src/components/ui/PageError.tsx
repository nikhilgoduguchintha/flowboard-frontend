import { CircleAlert, RotateCw } from "lucide-react";
import { Button } from "./Button";

interface PageErrorProps {
  message?: string;
  onRetry?: () => void;
}

// An inline error inside a panel or modal: what failed, and a retry.
export function PageError({
  message = "Failed to load data",
  onRetry,
}: PageErrorProps) {
  return (
    <div role="alert" className="stock-card flex flex-col items-center text-center py-10 px-4">
      <CircleAlert
        className="w-5 h-5 mb-3"
        strokeWidth={1.75}
        style={{ color: "var(--color-error)" }}
        aria-hidden="true"
      />
      <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
        {message}
      </p>
      <p className="text-xs mt-1" style={{ color: "var(--color-muted)" }}>
        Check your connection, then try again.
      </p>

      {onRetry && (
        <Button
          size="sm"
          variant="secondary"
          className="mt-4"
          leftIcon={<RotateCw className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}
