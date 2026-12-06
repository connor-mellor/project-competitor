import { beforeEach, describe, expect, it } from 'vitest';
import { auth, listMyBoards } from '@/lib/mockDb';
import { addDays, toDateString } from '@/lib/dates';
import { byText, click, heading, labelled, renderApp, submit, text, type } from '@/test/render';

describe('New board page', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  it('is reachable from the boards page', async () => {
    const c = await renderApp('/boards');
    await click(byText(c, 'a', '+ New board'));
    expect(heading(c)).toBe('NEW BOARD');
  });

  it('creates a board and opens it', async () => {
    const c = await renderApp('/boards/new');
    await type(labelled(c, 'Board name'), 'Lunch Crew');
    await click(
      [...c.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
        (r) => r.value === '🏆'
      )!
    );
    await click(byText(c, 'button', '30 days'));
    await submit(c.querySelector('form')!);

    const created = (await listMyBoards()).find((b) => b.name === 'Lunch Crew');
    expect(created).toMatchObject({
      icon: '🏆',
      role: 'owner',
      ends_at: addDays(toDateString(), 30),
    });
    expect(heading(c)).not.toBe('NEW BOARD');
  });

  it('shows validation errors inline', async () => {
    const c = await renderApp('/boards/new');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/1–40 characters/);
    expect(heading(c)).toBe('NEW BOARD');
  });
});
