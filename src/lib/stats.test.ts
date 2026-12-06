import { describe, expect, it } from 'vitest';
import {
  activityBreakdown,
  bestStreak,
  currentStreak,
  daysLogged,
  heatmapWeeks,
  rankMembers,
  summarize,
} from './stats';
import type { ActivityType, Log, User } from './types';

const TODAY = '2026-12-06'; // a Sunday

function log(user_id: string, date: string, activity: ActivityType = 'gym'): Log {
  return {
    id: `${user_id}-${date}-${activity}`,
    user_id,
    date,
    activity,
    duration_min: null,
    note: null,
    created_at: `${date}T12:00:00.000Z`,
    updated_at: `${date}T12:00:00.000Z`,
  };
}

function user(id: string, name: string): User {
  return { id, name, email: `${id}@x.com`, icon: '💪', created_at: '' };
}

describe('daysLogged', () => {
  it('counts distinct dates within an inclusive range', () => {
    const logs = [log('a', '2026-12-01'), log('a', '2026-12-01', 'run'), log('a', '2026-12-03')];
    expect(daysLogged(logs)).toBe(2);
    expect(daysLogged(logs, '2026-12-02', '2026-12-03')).toBe(1);
    expect(daysLogged(logs, '2026-12-03', '2026-12-03')).toBe(1);
  });
});

describe('currentStreak', () => {
  it('counts back from today when today is logged', () => {
    const logs = ['2026-12-04', '2026-12-05', '2026-12-06'].map((d) => log('a', d));
    expect(currentStreak(logs, TODAY)).toBe(3);
  });

  it('survives until the day is over when today is not logged yet', () => {
    const logs = ['2026-12-04', '2026-12-05'].map((d) => log('a', d));
    expect(currentStreak(logs, TODAY)).toBe(2);
  });

  it('is 0 when neither today nor yesterday is logged', () => {
    expect(currentStreak([log('a', '2026-12-04')], TODAY)).toBe(0);
  });
});

describe('bestStreak', () => {
  it('finds the longest run of consecutive dates', () => {
    const dates = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-11'];
    expect(bestStreak(dates.map((d) => log('a', d)))).toBe(3);
    expect(bestStreak([])).toBe(0);
  });

  it('handles month boundaries', () => {
    expect(bestStreak(['2026-11-30', '2026-12-01'].map((d) => log('a', d)))).toBe(2);
  });
});

describe('rankMembers', () => {
  const board = { starts_at: '2026-12-01', ends_at: null };
  const members = [user('a', 'Alex'), user('b', 'Bea'), user('c', 'Cal'), user('d', 'Dee')];

  it('ranks by days, then streak, then name, and ties share a rank', () => {
    const logs = [
      // Alex: 3 days, streak 1
      log('a', '2026-12-01'),
      log('a', '2026-12-02'),
      log('a', '2026-12-06'),
      // Bea: 3 days, streak 3
      log('b', '2026-12-04'),
      log('b', '2026-12-05'),
      log('b', '2026-12-06'),
      // Cal & Dee: 1 day each, same streak → tie
      log('c', '2026-12-01'),
      log('d', '2026-12-02'),
      // before the board started — must not count
      log('d', '2026-11-30'),
    ];
    const ranked = rankMembers(board, members, logs, TODAY);
    expect(ranked.map((r) => [r.user.name, r.rank, r.days])).toEqual([
      ['Bea', 1, 3],
      ['Alex', 2, 3],
      ['Cal', 3, 1],
      ['Dee', 3, 1],
    ]);
    expect(ranked[0].logged_today).toBe(true);
    expect(ranked[2].logged_today).toBe(false);
    expect(ranked[3].latest_log?.date).toBe('2026-12-02');
  });

  it('ignores logs after the board ended', () => {
    const ended = { starts_at: '2026-11-01', ends_at: '2026-11-30' };
    const ranked = rankMembers(ended, [members[0]], [log('a', '2026-12-01')], TODAY);
    expect(ranked[0].days).toBe(0);
    expect(ranked[0].logged_today).toBe(false);
  });
});

describe('activityBreakdown', () => {
  it('counts per activity, most frequent first', () => {
    const logs = [log('a', '2026-12-01', 'run'), log('a', '2026-12-02'), log('a', '2026-12-03')];
    expect(activityBreakdown(logs)).toEqual([
      { activity: 'gym', count: 2 },
      { activity: 'run', count: 1 },
    ]);
  });
});

describe('summarize', () => {
  it('computes week (Mon–Sun) and month totals', () => {
    const logs = ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-06'].map((d) => log('a', d));
    expect(summarize(logs, TODAY)).toEqual({
      total_days: 4,
      current_streak: 1,
      best_streak: 3,
      this_week: 3,
      this_month: 2,
    });
  });
});

describe('heatmapWeeks', () => {
  it('builds Monday-first weeks ending with the current week', () => {
    const weeks = heatmapWeeks([log('a', '2026-12-01'), log('a', '2026-11-16')], TODAY, 3);
    expect(weeks).toHaveLength(3);
    expect(weeks.map((w) => w[0].date)).toEqual(['2026-11-16', '2026-11-23', '2026-11-30']);
    expect(weeks[2][6]).toEqual({ date: '2026-12-06', logged: false, future: false }); // Sunday = today
    expect(weeks[0][0].logged).toBe(true);
    expect(weeks[2][1].logged).toBe(true);
  });

  it('marks days after today as future', () => {
    const weeks = heatmapWeeks([], '2026-12-02', 1); // Wednesday
    expect(weeks[0].map((d) => d.future)).toEqual([false, false, false, true, true, true, true]);
  });
});
