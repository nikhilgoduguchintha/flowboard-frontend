import { cloneElement, isValidElement, useId } from "react";

// Shared form pieces. Every control takes the .field style from globals.css;
// labels are sentence case and wired to their control.

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  /** Exactly one control; it receives the id, aria-invalid and aria-describedby */
  children: React.ReactElement<Record<string, unknown>>;
}

export function FormField({ label, error, hint, children }: FormFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? noteId : undefined,
      })
    : children;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
        {label}
      </label>
      {control}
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

export function FormSelect({
  children,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`field w-full ${className ?? ""}`}>
      {children}
    </select>
  );
}

export function FormTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`field w-full ${className ?? ""}`} />;
}

// A labelled rule between groups of fields
export function FormSection({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 pt-1">
      <span className="text-xs font-medium" style={{ color: "var(--color-muted)" }}>
        {label}
      </span>
      <div className="flex-1 h-px" style={{ backgroundColor: "var(--color-rule)" }} />
    </div>
  );
}

// The row of actions at the foot of a form
export function FormActions({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div
      className="flex gap-3 justify-end items-center pt-4 mt-1"
      style={{ borderTop: "1px solid var(--color-rule)" }}
    >
      {note && (
        <span className="mr-auto text-xs" style={{ color: "var(--color-muted)" }} aria-live="polite">
          {note}
        </span>
      )}
      {children}
    </div>
  );
}
