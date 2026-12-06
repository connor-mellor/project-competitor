import { beforeEach, describe, expect, it } from 'vitest';
import { auth, listLogs } from '@/lib/mockDb';
import { toDateString } from '@/lib/dates';
import { summarize } from '@/lib/stats';
import { renderApp, text } from '@/test/render';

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
    expect(c.textContent).toMatch(/No logs yet/);
  });
});
