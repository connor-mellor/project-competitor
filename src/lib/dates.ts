import type { DateString } from './types';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** Local calendar date (`YYYY-MM-DD`) for a Date. */
export function toDateString(d: Date = new Date()): DateString {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parses `YYYY-MM-DD` as a local-midnight Date. */
export function parseDate(date: DateString): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: DateString, days: number): DateString {
  const d = parseDate(date);
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** Whole days from `a` to `b` (positive when b is later). */
export function daysBetween(a: DateString, b: DateString): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86_400_000);
}

/** Monday of the week containing `date`. */
export function startOfWeek(date: DateString): DateString {
  const day = parseDate(date).getDay(); // 0 = Sunday
  return addDays(date, -((day + 6) % 7));
}

export function startOfMonth(date: DateString): DateString {
  return `${date.slice(0, 7)}-01`;
}

export function isValidDateString(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateString(parseDate(value)) === value;
}
