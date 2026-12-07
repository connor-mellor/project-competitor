import { beforeEach, describe, expect, it } from 'vitest';
import { auth, upsertTodayLog } from '@/lib/mockDb';
import { heading, renderApp, text } from '@/test/render';

describe('Board detail page', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  it('shows the board header, countdown and ranked members', async () => {
    const c = await renderApp('/boards/board-office');
    expect(heading(c)).toBe('Office Lifters');
    expect(c.textContent).toMatch(/3 members · 24 days left/);
    expect(c.textContent).toMatch(/Days Left/); // countdown bar
    const rows = [...c.querySelectorAll('ol[aria-label="Standings"] > li')];
    expect(rows).toHaveLength(3);
    expect(text(rows[0])).toMatch(/^01.*Alex/);
  });

  it('highlights me and marks who logged today', async () => {
    const c = await renderApp('/boards/board-office');
    const me = c.querySelector('li[aria-current="true"]');
    expect(text(me)).toMatch(/AlexYou/);
    expect(text(me)).not.toMatch(/✓ Today/); // seed: Alex hasn't logged today
    expect(c.textContent).toMatch(/1 of 3 logged today/); // Sam has
  });

  it('updates when I log today and shows the latest activity and note', async () => {
    await upsertTodayLog({ activity: 'swim', duration_min: 45, note: 'Lengths!' });
    const c = await renderApp('/boards/board-office');
    const me = c.querySelector('li[aria-current="true"]');
    expect(text(me)).toMatch(/✓ Today/);
    expect(text(me)).toMatch(/🏊 Swim · 45 min · Today“Lengths!”/);
    expect(c.textContent).toMatch(/2 of 3 logged today/);
  });

  it("shows not found for boards I'm not on", async () => {
    await auth.signIn('jordan@example.com', 'x');
    const c = await renderApp('/boards/board-house');
    expect(c.textContent).toMatch(/Board not found/);
  });
});
