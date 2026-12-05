import { cn } from "../../lib/utils";
import { Spinner } from "./Spinner";
import type { ButtonVariant } from "../../types";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Letterpress card controls (globals.css): the primary is ink board stock,
// the rest are cotton cards; ghost stays flat for toolbars.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn--ink",
  secondary: "btn--card",
  outline: "btn--card",
  destructive: "btn--card btn--danger",
  ghost: "btn--ghost",
};

const SIZE_CLASSES = {
  sm: "btn--sm",
  md: "",
  lg: "btn--lg",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={cn(
        "btn",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
