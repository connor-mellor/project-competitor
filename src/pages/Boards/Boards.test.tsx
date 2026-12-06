import { beforeEach, describe, expect, it } from 'vitest';
import { auth, leaveBoard, deleteBoard } from '@/lib/mockDb';
import { renderApp, text } from '@/test/render';

describe('Boards page', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  it('lists my boards with members, time left, role and my rank', async () => {
    const c = await renderApp('/boards');
    const rows = [...c.querySelectorAll('ul a')];
    expect(rows.map((r) => r.getAttribute('href'))).toEqual([
      '/boards/board-house',
      '/boards/board-office',
    ]);
    expect(text(rows[0])).toMatch(/Housemates.*3 members · Ongoing/);
    expect(text(rows[1])).toMatch(/Office Lifters.*3 members · 24 days left · Owner/);
    // Seed data: Alex logs most often, so leads both boards.
    expect(text(rows[1].querySelector('[aria-label^="You are ranked"]'))).toBe('1st');
  });

  it('shows an empty state with no boards', async () => {
    await leaveBoard('board-house');
    await deleteBoard('board-office');
    const c = await renderApp('/boards');
    expect(c.textContent).toMatch(/No boards yet/);
    expect(c.querySelector('a[href="/boards/new"]')).not.toBeNull();
  });
});
