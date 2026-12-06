import { daysBetween, parseDate } from './dates';
import type { Board, DateString } from './types';

/** "Ongoing", "Ended", "Last day" or "N days left" for a board. */
export function daysLeftLabel(board: Pick<Board, 'ends_at'>, today: DateString): string {
  if (!board.ends_at) return 'Ongoing';
  const left = daysBetween(today, board.ends_at);
  if (left < 0) return 'Ended';
  if (left === 0) return 'Last day';
  return `${left} ${left === 1 ? 'day' : 'days'} left`;
}

/** "Today", "Yesterday", "3 days ago" or "12 Nov". */
export function relativeDay(date: DateString, today: DateString): string {
  const ago = daysBetween(date, today);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  if (ago > 1 && ago < 7) return `${ago} days ago`;
  return parseDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
