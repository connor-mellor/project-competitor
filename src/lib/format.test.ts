import { describe, expect, it } from 'vitest';
import { daysLeftLabel, ordinal, relativeDay } from './format';

const TODAY = '2026-12-06';

describe('daysLeftLabel', () => {
  it.each([
    [null, 'Ongoing'],
    ['2026-12-05', 'Ended'],
    ['2026-12-06', 'Last day'],
    ['2026-12-07', '1 day left'],
    ['2026-12-30', '24 days left'],
  ])('%s → %s', (ends_at, label) => {
    expect(daysLeftLabel({ ends_at }, TODAY)).toBe(label);
  });
});

describe('relativeDay', () => {
  it('describes recent and older dates', () => {
    expect(relativeDay('2026-12-06', TODAY)).toBe('Today');
    expect(relativeDay('2026-12-05', TODAY)).toBe('Yesterday');
    expect(relativeDay('2026-12-02', TODAY)).toBe('4 days ago');
    expect(relativeDay('2026-11-12', TODAY)).toBe('12 Nov');
  });
});

describe('ordinal', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [12, '12th'],
    [13, '13th'],
    [21, '21st'],
    [102, '102nd'],
  ])('%i → %s', (n, s) => expect(ordinal(n)).toBe(s));
});
