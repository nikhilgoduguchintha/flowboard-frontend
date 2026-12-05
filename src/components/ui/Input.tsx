import { forwardRef, useId } from "react";
import { cn } from "../../lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, className, id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const noteId = `${inputId}-note`;
    const note = error ?? hint;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium"
            style={{ color: "var(--color-ink)" }}
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--color-muted)" }}
              aria-hidden="true"
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={note ? noteId : undefined}
            className={cn("field w-full", leftIcon && "pl-9", className)}
            {...props}
          />
        </div>

        {note && (
          <p
            id={noteId}
            className="text-xs"
            style={{ color: error ? "var(--color-error)" : "var(--color-muted)" }}
          >
            {note}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
