import { cn } from "../../lib/utils";
import type { BadgeVariant } from "../../types";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  /** Kept for callers; status dots are no longer drawn */
  dot?: boolean;
  className?: string;
}

// An ink outline; colour only where the state means something.
const VARIANT_STYLES: Record<BadgeVariant, { text: string; border: string }> = {
  default: { text: "var(--color-muted)", border: "var(--color-rule-2)" },
  success: { text: "var(--color-paid)", border: "var(--color-paid)" },
  warning: { text: "var(--color-warning)", border: "var(--color-warning)" },
  error: { text: "var(--color-error)", border: "var(--color-error)" },
  info: { text: "var(--color-ink)", border: "var(--color-ink-2)" },
  purple: { text: "var(--color-ink)", border: "var(--color-ink-2)" },
};

export function Badge({
  label,
  variant = "default",
  className,
}: BadgeProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <span
      className={cn("tag", className)}
      style={{ color: styles.text, borderColor: styles.border }}
    >
      {label}
    </span>
  );
}
