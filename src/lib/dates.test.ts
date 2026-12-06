import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isValidDateString, startOfMonth, startOfWeek } from './dates';

describe('dates', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts days between dates', () => {
    expect(daysBetween('2026-12-01', '2026-12-06')).toBe(5);
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-12-06')).toBe('2026-11-30'); // Sunday → previous Monday
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30');
  });

  it('finds the start of the month', () => {
    expect(startOfMonth('2026-12-06')).toBe('2026-12-01');
  });

  it('validates date strings', () => {
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-02-28')).toBe(true);
    expect(isValidDateString('28/02/2026')).toBe(false);
  });
});
