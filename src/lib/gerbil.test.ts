import { describe, expect, it } from 'vitest';
import {
  GERBIL_LINES,
  ON_FIRE_STREAK,
  gerbilLine,
  gerbilMood,
  gerbilQuietNudge,
  type GerbilContext,
} from './gerbil';

const ctx = (over: Partial<GerbilContext>): GerbilContext => ({
  loggedToday: false,
  streak: 0,
  daysSinceLast: null,
  ...over,
});

describe('gerbilMood', () => {
  it('is fresh when you have never logged', () => {
    expect(gerbilMood(ctx({}))).toBe('fresh');
  });

  it('is logged after logging today, on fire with a long streak', () => {
    expect(gerbilMood(ctx({ loggedToday: true, streak: 1, daysSinceLast: 0 }))).toBe('logged');
    expect(gerbilMood(ctx({ loggedToday: true, streak: ON_FIRE_STREAK, daysSinceLast: 0 }))).toBe(
      'onFire'
    );
  });

  it('is at risk when a streak is alive but today is not logged', () => {
    expect(gerbilMood(ctx({ streak: 3, daysSinceLast: 1 }))).toBe('atRisk');
  });

  it('is slacking once the streak has broken', () => {
    expect(gerbilMood(ctx({ streak: 0, daysSinceLast: 4 }))).toBe('slacking');
  });
});

describe('gerbilLine', () => {
  it('gives the same line for the same seed and steps through lines by offset', () => {
    const c = ctx({ streak: 0, daysSinceLast: 4 });
    expect(gerbilLine(c, '2026-12-07:alex')).toBe(gerbilLine(c, '2026-12-07:alex'));
    const lines = [0, 1, 2].map((o) => gerbilLine(c, 'seed', o));
    expect(new Set(lines).size).toBe(GERBIL_LINES.slacking.length);
  });

  it('fills in the streak and the days since the last log', () => {
    const atRisk = [0, 1, 2].map((o) => gerbilLine(ctx({ streak: 6, daysSinceLast: 1 }), 's', o));
    expect(atRisk).toContain('6-day streak on the line. No pressure.');
    const slack = [0, 1, 2].map((o) => gerbilLine(ctx({ daysSinceLast: 9 }), 's', o));
    expect(slack).toContain('9 days off. The gerbil has noted your absence.');
    expect([...atRisk, ...slack].join(' ')).not.toMatch(/\{[nd]\}/);
  });
});

describe('gerbilQuietNudge', () => {
  it('names quiet members, or says nothing', () => {
    expect(gerbilQuietNudge([])).toBeNull();
    expect(gerbilQuietNudge(['Jordan'])).toBe('Jordan, the gerbil has noted your absence.');
    expect(gerbilQuietNudge(['Jordan', 'Casey', 'Sam'])).toBe(
      'Jordan, Casey and Sam: the gerbil has noted your absence.'
    );
  });
});
