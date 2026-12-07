import { beforeEach, describe, expect, it } from 'vitest';
import { auth, listLogs } from '@/lib/mockDb';
import { toDateString } from '@/lib/dates';
import { summarize } from '@/lib/stats';
import { act } from 'react';
import { flush, renderApp, text } from '@/test/render';

function tile(c: HTMLElement, label: string) {
  const el = [...c.querySelectorAll('div')].find(
    (d) => d.firstElementChild && text(d.firstElementChild) === label && d.children.length >= 2
  );
  return text(el?.children[1]);
}

describe('Stats page (overall)', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  it('shows stat tiles that match the stats helpers', async () => {
    const expected = summarize(await listLogs(), toDateString());
    const c = await renderApp('/stats');
    expect(tile(c, 'Total days')).toBe(String(expected.total_days));
    expect(tile(c, 'Current streak')).toBe(String(expected.current_streak));
    expect(tile(c, 'Best streak')).toBe(String(expected.best_streak));
    expect(tile(c, 'This week')).toBe(String(expected.this_week));
    expect(tile(c, 'This month')).toBe(String(expected.this_month));
  });

  it('renders a 12-week heatmap, activity breakdown and the 10 latest logs', async () => {
    const c = await renderApp('/stats');
    expect(c.querySelectorAll('[data-date]')).toHaveLength(84);
    expect(c.querySelectorAll(`[data-date="${toDateString()}"]`)).toHaveLength(1);
    const bars = c.querySelectorAll('[aria-label="Activity breakdown"] li');
    expect(bars.length).toBeGreaterThan(1);
    expect(c.querySelectorAll('[aria-label="Recent logs"] li')).toHaveLength(10);
  });

  it('shows an empty state for a new user', async () => {
    await auth.signUp('fresh@example.com', 'secret1');
    const c = await renderApp('/stats');
    expect(tile(c, 'Total days')).toBe('0');
    expect(c.textContent).toMatch(/Nothing to count yet/);
  });
});

describe('Stats page (board filter)', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  async function change(select: HTMLSelectElement, value: string) {
    await act(async () => {
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await flush();
  }

  it('filters to a board from ?board= and shows my rank there', async () => {
    const c = await renderApp('/stats?board=board-office');
    expect((c.querySelector('#stats-board') as HTMLSelectElement).value).toBe('board-office');
    expect(tile(c, 'Board rank')).toBe('1st');
    expect(c.textContent).toMatch(/of 3/);
    const board = (await listLogs({ boardId: 'board-office', userId: 'user-alex' })).length;
    expect(tile(c, 'Days on board')).toBe(String(board));
  });

  it('switches between boards and overall with the selector', async () => {
    const c = await renderApp('/stats');
    const select = c.querySelector('#stats-board') as HTMLSelectElement;
    const overall = tile(c, 'Total days');
    await change(select, 'board-house');
    expect(tile(c, 'Board rank')).toMatch(/\d+(st|nd|rd|th)/);
    expect(Number(tile(c, 'Days on board'))).toBeLessThanOrEqual(Number(overall));
    await change(select, '');
    expect(tile(c, 'Total days')).toBe(overall);
    expect(c.textContent).not.toMatch(/Board rank/);
  });

  it("falls back to overall for a board I'm not on", async () => {
    const c = await renderApp('/stats?board=board-nope');
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/isn't one of yours/);
    expect(tile(c, 'Total days')).not.toBe('');
  });
});
