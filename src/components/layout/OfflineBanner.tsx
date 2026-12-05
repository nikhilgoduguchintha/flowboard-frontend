import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";

export function OfflineBanner() {
  const { isOnline } = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium"
      style={{
        backgroundColor: "var(--warning-light)",
        color: "var(--color-ink)",
        borderBottom: "1px solid var(--color-rule-2)",
      }}
    >
      <WifiOff
        className="w-4 h-4 flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: "var(--color-warning)" }}
        aria-hidden="true"
      />
      You are offline. Changes will resume when your connection is back.
    </div>
  );
}
