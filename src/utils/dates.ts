import { differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";

// Due dates and sprint dates are stored as plain calendar dates ("2026-03-07").
// `new Date("2026-03-07")` reads that as midnight UTC, which (a) marks an issue
// overdue during its own due day (from 05:30 in India) and (b) shows the
// previous day in time zones behind UTC. These helpers treat the value as a
// day on the user's own calendar instead.

/** A stored plain date as local midnight of that day */
export function parseDateOnly(value: string): Date {
  return parseISO(value);
}

/** Days from today to the date: negative once it has passed, 0 on the day itself */
export function daysUntil(value: string): number {
  return differenceInCalendarDays(parseDateOnly(value), startOfDay(new Date()));
}

/** True once the whole due day has passed; the due date itself is not overdue */
export function isPastDue(value: string | null | undefined): boolean {
  return !!value && daysUntil(value) < 0;
}

/** "Mar 7", or "Mar 7, 2026" with { year: true } */
export function formatDateOnly(value: string, options: { year?: boolean } = {}): string {
  return format(parseDateOnly(value), options.year ? "MMM d, yyyy" : "MMM d");
}
