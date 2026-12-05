import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ValidationError } from "../api/errors";

// Copies field-level errors from a 400 response ({ error, fields }) onto a
// react-hook-form instance, so each message shows under its input.
// Only fields the form actually renders are applied; returns true if any were.

export function applyServerFieldErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  formFields: readonly Path<T>[]
): boolean {
  if (!(err instanceof ValidationError)) return false;

  let applied = false;
  for (const [field, message] of Object.entries(err.fields ?? {})) {
    if ((formFields as readonly string[]).includes(field)) {
      setError(field as Path<T>, { type: "server", message });
      applied = true;
    }
  }
  return applied;
}

// True when the error carries per-field messages the form can show inline.
export function hasFieldErrors(err: unknown): boolean {
  return (
    err instanceof ValidationError && Object.keys(err.fields ?? {}).length > 0
  );
}
