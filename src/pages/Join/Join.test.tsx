import { beforeEach, describe, expect, it } from 'vitest';
import { auth, getBoardMembers, listMyBoards } from '@/lib/mockDb';
import {
  byText,
  click,
  flush,
  heading,
  labelled,
  renderApp,
  submit,
  text,
  type,
} from '@/test/render';

describe('Invites and joining', () => {
  beforeEach(async () => {
    await auth.signIn('casey@example.com', 'x'); // Casey is only on Housemates
  });

  it('shows the invite code and copies the link', async () => {
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (s: string) => void (copied = s) },
      configurable: true,
    });
    const c = await renderApp('/boards/board-house');
    expect(c.textContent).toMatch(/SWEAT7/);
    await click(byText(c, 'button', 'Copy link'));
    expect(copied).toBe(`${window.location.origin}/join/SWEAT7`);
    expect(text(c.querySelector('[role="status"]'))).toBe('Link copied');
  });

  it('joins by code from the boards page', async () => {
    const c = await renderApp('/boards');
    await type(labelled(c, 'Join with a code'), 'pump42');
    await submit(c.querySelector('form')!);
    expect(heading(c)).toBe('Office Lifters');
    const members = await getBoardMembers('board-office');
    expect(members.map((m) => m.user_id)).toContain('user-casey');
  });

  it('shows an inline error for a bad code', async () => {
    const c = await renderApp('/boards');
    await type(labelled(c, 'Join with a code'), 'NOPE22');
    await submit(c.querySelector('form')!);
    expect(c.textContent).toMatch(/Invite code not found/);
    expect(heading(c)).toBe('My boards');
  });

  it('joins via /join/:code and opens the board', async () => {
    const c = await renderApp('/join/PUMP42');
    expect(heading(c)).toBe('Office Lifters');
    expect((await listMyBoards()).map((b) => b.id)).toContain('board-office');
  });

  it('keeps the invite link through login', async () => {
    await auth.signOut();
    const c = await renderApp('/join/PUMP42');
    expect(c.textContent).toMatch(/log in/i);
    await auth.signIn('casey@example.com', 'x');
    await flush();
    expect(heading(c)).toBe('Office Lifters');
  });

  it('shows an error for an invalid /join link', async () => {
    const c = await renderApp('/join/ZZZZZZ');
    expect(text(c.querySelector('[role="alert"]'))).toBe('Invite code not found');
  });
});
