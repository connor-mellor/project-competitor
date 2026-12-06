// Pure scoring/stat helpers — rules in docs/data-model.md. No React, no storage.
import { addDays, startOfMonth, startOfWeek } from './dates';
import type { ActivityType, Board, DateString, Log, User } from './types';

/** Distinct logged dates within [from, to] (inclusive; either bound optional), sorted ascending. */
export function loggedDates(logs: Log[], from?: DateString | null, to?: DateString | null) {
  const dates = new Set<DateString>();
  for (const log of logs) {
    if (from && log.date < from) continue;
    if (to && log.date > to) continue;
    dates.add(log.date);
  }
  return [...dates].sort();
}

export function daysLogged(logs: Log[], from?: DateString | null, to?: DateString | null) {
  return loggedDates(logs, from, to).length;
}

/**
 * Consecutive logged days ending today — or ending yesterday if today isn't logged yet
 * (the streak survives until the day is over).
 */
export function currentStreak(logs: Log[], today: DateString): number {
  const dates = new Set(logs.map((l) => l.date));
  let day = dates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (dates.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function bestStreak(logs: Log[]): number {
  const dates = loggedDates(logs);
  let best = 0;
  let run = 0;
  let prev: DateString | null = null;
  for (const date of dates) {
    run = prev && addDays(prev, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** The last day a board counts: its end date, or today if open-ended / not yet ended. */
export function boardPeriodEnd(board: Pick<Board, 'ends_at'>, today: DateString): DateString {
  return board.ends_at && board.ends_at < today ? board.ends_at : today;
}

export function isBoardEnded(board: Pick<Board, 'ends_at'>, today: DateString): boolean {
  return !!board.ends_at && board.ends_at < today;
}

export interface RankedMember {
  user: User;
  rank: number;
  days: number;
  streak: number;
  logged_today: boolean;
  latest_log: Log | null;
}

/**
 * Ranks board members by days logged in the board's period, then current streak, then name.
 * Members with equal days and streak share a rank (1, 2, 2, 4).
 */
export function rankMembers(
  board: Pick<Board, 'starts_at' | 'ends_at'>,
  members: User[],
  logs: Log[],
  today: DateString
): RankedMember[] {
  const end = boardPeriodEnd(board, today);
  const rows = members.map((user) => {
    const userLogs = logs.filter(
      (l) => l.user_id === user.id && l.date >= board.starts_at && l.date <= end
    );
    const latest = userLogs.reduce<Log | null>(
      (acc, l) => (!acc || l.date > acc.date ? l : acc),
      null
    );
    return {
      user,
      rank: 0,
      days: daysLogged(userLogs),
      streak: currentStreak(userLogs, end),
      logged_today: userLogs.some((l) => l.date === today),
      latest_log: latest,
    };
  });

  rows.sort(
    (a, b) => b.days - a.days || b.streak - a.streak || a.user.name.localeCompare(b.user.name)
  );

  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    row.rank = prev && prev.days === row.days && prev.streak === row.streak ? prev.rank : i + 1;
  });

  return rows;
}

/** Number of logged days per activity, most frequent first. */
export function activityBreakdown(logs: Log[]): { activity: ActivityType; count: number }[] {
  const counts = new Map<ActivityType, number>();
  for (const log of logs) counts.set(log.activity, (counts.get(log.activity) ?? 0) + 1);
  return [...counts.entries()]
    .map(([activity, count]) => ({ activity, count }))
    .sort((a, b) => b.count - a.count || a.activity.localeCompare(b.activity));
}

export interface StatsSummary {
  total_days: number;
  current_streak: number;
  best_streak: number;
  this_week: number;
  this_month: number;
}

export function summarize(logs: Log[], today: DateString): StatsSummary {
  return {
    total_days: daysLogged(logs),
    current_streak: currentStreak(logs, today),
    best_streak: bestStreak(logs),
    this_week: daysLogged(logs, startOfWeek(today), today),
    this_month: daysLogged(logs, startOfMonth(today), today),
  };
}

export interface HeatmapDay {
  date: DateString;
  logged: boolean;
  /** After today — rendered empty and not interactive. */
  future: boolean;
}

/**
 * Calendar grid for the last `weeks` weeks: one array per week (Mon→Sun), oldest first,
 * the last week being the one that contains today.
 */
export function heatmapWeeks(logs: Log[], today: DateString, weeks = 12): HeatmapDay[][] {
  const logged = new Set(logs.map((l) => l.date));
  const firstMonday = addDays(startOfWeek(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(firstMonday, w * 7 + d);
      return { date, logged: logged.has(date), future: date > today };
    })
  );
}
